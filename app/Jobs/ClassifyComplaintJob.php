<?php

namespace App\Jobs;

use App\Models\Complaint;
use App\Services\AiClassifierService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ClassifyComplaintJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Jumlah percobaan ulang jika job gagal.
     */
    public int $tries = 3;

    /**
     * Timeout dalam detik sebelum job dianggap gagal.
     */
    public int $timeout = 60;

    /**
     * Jeda (detik) sebelum retry jika gagal: 5s, 15s, 30s.
     *
     * @var array<int, int>
     */
    public array $backoff = [5, 15, 30];

    public function __construct(
        private readonly Complaint $complaint,
    ) {}

    /**
     * Jalankan AI classification secara asinkron.
     */
    public function handle(AiClassifierService $classifier): void
    {
        // Pastikan complaint masih ada sebelum diproses
        if (! $this->complaint->exists) {
            return;
        }

        try {
            $result = $classifier->classify(
                $this->complaint->description,
                $this->complaint->title,
            );

            $this->complaint->update([
                'ai_category_code' => $result['category_code'],
                'ai_priority'      => $result['priority'],
                'ai_confidence'    => $result['confidence'] * 100,
                'ai_explanation'   => $result['explanation'],
                'ai_metadata'      => $result['metadata'] ?? null,
                'analyzed_at'      => now(),
            ]);
        } catch (\Throwable $e) {
            Log::error('ClassifyComplaintJob gagal.', [
                'complaint_id' => $this->complaint->id,
                'attempt'      => $this->attempts(),
                'error'        => $e->getMessage(),
            ]);

            // Jika sudah habis semua percobaan, simpan fallback
            if ($this->attempts() >= $this->tries) {
                $this->complaint->update([
                    'ai_category_code' => null,
                    'ai_priority'      => null,
                    'ai_explanation'   => 'Klasifikasi otomatis tidak tersedia. Menunggu verifikasi admin.',
                    'analyzed_at'      => now(),
                ]);

                return;
            }

            throw $e;
        }
    }
}
