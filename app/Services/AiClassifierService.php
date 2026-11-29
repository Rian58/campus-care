<?php

namespace App\Services;

use App\Models\Category;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiClassifierService
{
    /**
     * Daftar kategori dan keyword untuk fallback klasifikasi berbasis teks.
     */
    private const CATEGORIES = [
        'FAC' => ['ac', 'pendingin', 'dingin', 'blower', 'panas', 'ventilasi'],
        'JAR' => ['wifi', 'internet', 'jaringan', 'koneksi', 'lambat', 'putus'],
        'SAN' => ['toilet', 'wastafel', 'air', 'pipa', 'bocor', 'kran'],
        'KEB' => ['kotor', 'sampah', 'debu', 'bersih'],
        'KEL' => ['lampu', 'mati', 'padam', 'listrik', 'gelap', 'korsleting'],
        'PRK' => ['proyektor', 'komputer', 'monitor', 'layar', 'speaker'],
        'FUR' => ['kursi', 'meja', 'rusak', 'patah', 'goyang'],
    ];

    private const URGENT_KEYWORDS = [
        'mati total', 'darurat', 'bahaya', 'kebakaran', 'korsleting', 'bocor parah',
    ];

    private const LOW_PRIORITY_KEYWORDS = ['kotor sedikit', 'cat', 'kosmetik'];

    /**
     * Klasifikasi teks pengaduan. Mencoba via Gemini API, dengan fallback berbasis keyword.
     */
    public function classify(string $text, ?string $title = null): array
    {
        $fullText = trim("{$title}\n\n{$text}");

        try {
            return $this->classifyViaGemini($fullText);
        } catch (\Throwable $e) {
            Log::warning('Gemini API gagal, menggunakan klasifikasi keyword.', [
                'error' => $e->getMessage(),
            ]);

            return $this->classifyViaKeyword($fullText);
        }
    }

    /**
     * Klasifikasi via Gemini API.
     *
     * @throws \Exception Jika API key tidak valid, response gagal, atau JSON tidak dapat di-parse.
     */
    protected function classifyViaGemini(string $text): array
    {
        $apiKey = config('services.gemini.api_key');
        $model  = config('services.gemini.model', 'gemini-2.0-flash');

        if (empty($apiKey)) {
            throw new \RuntimeException('Gemini API key belum dikonfigurasi.');
        }

        $endpoint = sprintf(
            '%s/%s:generateContent',
            config('services.gemini.endpoint'),
            $model,
        );

        $response = Http::timeout(config('services.gemini.timeout', 15))
            ->when(! env('HTTP_VERIFY_SSL', true), fn ($client) => $client->withoutVerifying())
            ->withHeaders([
                'Content-Type'   => 'application/json',
                'x-goog-api-key' => $apiKey,
            ])
            ->post($endpoint, $this->buildGeminiPayload($text));

        if ($response->failed()) {
            throw new \RuntimeException('Gemini API response gagal: ' . $response->body());
        }

        return $this->parseGeminiResponse($response->json(), $model);
    }

    /**
     * Bangun payload untuk Gemini API.
     */
    private function buildGeminiPayload(string $text): array
    {
        $systemPrompt = $this->buildSystemPrompt();

        return [
            'system_instruction' => [
                'parts' => [['text' => $systemPrompt]],
            ],
            'contents' => [
                ['parts' => [['text' => $text]]],
            ],
            'generationConfig' => [
                'response_mime_type' => 'application/json',
                'temperature'        => 0.2,
                'maxOutputTokens'    => 500,
            ],
        ];
    }

    /**
     * Bangun system prompt dinamis dari daftar kategori.
     */
    private function buildSystemPrompt(): string
    {
        $categoryList = collect(self::CATEGORIES)
            ->map(fn ($keywords, $code) => "- {$code}: " . implode(', ', $keywords))
            ->implode("\n");

        return <<<PROMPT
Anda adalah sistem klasifikasi pengaduan fasilitas kampus Universitas Pancasakti Tegal.
Tugas Anda: analisis laporan pengaduan dan tentukan:
1. Kategori paling sesuai
2. Tingkat prioritas (tinggi/sedang/rendah)
3. Tingkat kepercayaan (0.0 - 1.0)
4. Penjelasan singkat dalam Bahasa Indonesia (1-2 kalimat)

Kategori tersedia:
{$categoryList}

Prioritas:
- tinggi: mengganggu aktivitas akademik utama / berbahaya / darurat
- sedang: mengganggu kenyamanan namun tidak darurat
- rendah: kosmetik / dapat ditunda

Balas HANYA dalam format JSON:
{"category":"FAC","priority":"tinggi","confidence":0.94,"explanation":"Penjelasan singkat."}
PROMPT;
    }

    /**
     * Parse dan validasi response dari Gemini.
     *
     * @throws \RuntimeException Jika struktur response tidak valid atau JSON gagal di-parse.
     */
    private function parseGeminiResponse(array $data, string $model): array
    {
        $jsonText = $data['candidates'][0]['content']['parts'][0]['text'] ?? null;

        if ($jsonText === null) {
            throw new \RuntimeException('Struktur response Gemini tidak valid.');
        }

        $result = json_decode($jsonText, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new \RuntimeException('Gagal parse JSON dari Gemini: ' . json_last_error_msg());
        }

        return [
            'category_code' => $result['category'] ?? null,
            'priority'      => $result['priority'] ?? 'sedang',
            'confidence'    => (float) ($result['confidence'] ?? 0.0),
            'explanation'   => $result['explanation'] ?? '',
            'metadata'      => ['source' => 'gemini', 'model' => $model],
        ];
    }

    /**
     * Klasifikasi berbasis pencocokan kata kunci sebagai fallback.
     */
    protected function classifyViaKeyword(string $text): array
    {
        $textLower    = strtolower($text);
        $bestCategory = null;
        $maxScore     = 0;

        foreach (self::CATEGORIES as $code => $keywords) {
            $score = array_sum(array_map(
                fn ($keyword) => substr_count($textLower, $keyword),
                $keywords,
            ));

            if ($score > $maxScore) {
                $maxScore     = $score;
                $bestCategory = $code;
            }
        }

        $priority    = $this->detectPriorityFromText($textLower);
        $explanation = $bestCategory
            ? 'Klasifikasi berbasis pencocokan kata kunci.'
            : 'Tidak ada kata kunci yang cocok ditemukan.';

        return [
            'category_code' => $bestCategory,
            'priority'      => $priority,
            'confidence'    => $maxScore > 0 ? min(0.7, 0.4 + ($maxScore * 0.1)) : 0.0,
            'explanation'   => $explanation,
            'metadata'      => ['source' => 'keyword_fallback'],
        ];
    }

    /**
     * Deteksi prioritas dari teks menggunakan daftar kata kunci.
     */
    private function detectPriorityFromText(string $textLower): string
    {
        foreach (self::URGENT_KEYWORDS as $keyword) {
            if (str_contains($textLower, $keyword)) {
                return 'tinggi';
            }
        }

        foreach (self::LOW_PRIORITY_KEYWORDS as $keyword) {
            if (str_contains($textLower, $keyword)) {
                return 'rendah';
            }
        }

        return 'sedang';
    }
}
