<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Complaint;
use Illuminate\Http\Request;
use Inertia\Inertia;

use App\Support\CategoryMetadata;

class AiAnalysisController extends Controller
{
    public function show(Complaint $complaint)
    {
        if ($complaint->user_id !== auth()->id()) {
            abort(403);
        }
        
        $complaint->load('attachments', 'category');
        
        $aiCode = $complaint->ai_category_code ?? 'FAC';
        $meta = CategoryMetadata::get($aiCode);
        
        // Map AI fields to display format
        $analysis = [
            'category' => $complaint->category?->name 
                          ?? $this->mapCategoryCode($aiCode),
            'category_code' => $aiCode,
            'category_description' => $meta['description'],
            'tags' => $meta['tags'],
            'priority' => ucfirst($complaint->ai_priority ?? 'sedang'),
            'priority_note' => $meta['priority_note'],
            'priority_sla' => $this->getSlaText($complaint->ai_priority),
            'unit' => match ($aiCode) {
                'JAR' => 'Pusat Jaringan & IT',
                'KEB' => 'Tim Kebersihan',
                'PRK' => 'Tim Media & Pembelajaran',
                default => 'Tim Sarpras (Sarana & Prasarana)'
            },
            'unit_detail' => $this->getUnitDetail($aiCode, $complaint->location_building),
            'technician_note' => $meta['technician_note'],
            'confidence' => $complaint->ai_confidence ?? 0,
            'explanation' => $complaint->ai_explanation 
                             ?? 'Analisis sedang diproses.',
            'source' => $complaint->ai_metadata['source'] ?? 'unknown',
        ];
        
        return Inertia::render('Student/AiAnalysis', [
            'complaint' => $complaint,
            'analysis' => $analysis,
        ]);
    }

    protected function mapCategoryCode($code)
    {
        $map = [
            'FAC' => 'Fasilitas — AC / Pendingin',
            'JAR' => 'Jaringan & Internet',
            'SAN' => 'Fasilitas Sanitasi',
            'KEB' => 'Kebersihan',
            'KEL' => 'Kelistrikan',
            'PRK' => 'Perangkat Pembelajaran',
            'FUR' => 'Furnitur',
        ];
        
        return $map[$code] ?? 'Kategori Umum';
    }

    protected function getSlaText($priority)
    {
        return match ($priority) {
            'tinggi' => 'Kurang dari 1 hari kerja',
            'rendah' => '3–5 hari kerja',
            default => '1–2 hari kerja',
        };
    }

    protected function getUnitDetail($code, $building)
    {
        $unitName = match ($code) {
            'FAC' => 'Sub Bidang HVAC & Fasilitas',
            'JAR' => 'Pusat Jaringan & IT',
            'SAN' => 'Sub Bidang Sanitasi & Air',
            'KEB' => 'Tim Kebersihan Kampus',
            'KEL' => 'Sub Bidang Kelistrikan',
            'PRK' => 'Tim Dukungan Akademik',
            'FUR' => 'Sub Bidang Logistik & Furnitur',
            default => 'Tim Sarpras Umum'
        };

        return "Unit Kerja: {$unitName} · " . ($building ?? 'Area Kampus');
    }
}
