<?php

namespace App\Support;

class CategoryMetadata
{
    private const LABELS = [
        'FAC' => 'Fasilitas — AC / Pendingin',
        'JAR' => 'Jaringan & Internet',
        'SAN' => 'Fasilitas Sanitasi',
        'KEB' => 'Kebersihan',
        'KEL' => 'Kelistrikan',
        'PRK' => 'Perangkat Pembelajaran',
        'FUR' => 'Furnitur',
    ];

    public static function label(?string $code): ?string
    {
        return $code ? (self::LABELS[strtoupper($code)] ?? null) : null;
    }

    public static function get(string $code): array
    {
        return match ($code) {
            'FAC' => [
                'description' => 'Kompresor blower dan modul pendingin terdeteksi sebagai masalah fasilitas inti.',
                'tags' => ['HVAC & Ventilasi', 'Ruang Kelas Aktif'],
                'priority_note' => 'Mengganggu kenyamanan ruang kelas perkuliahan namun tidak membahayakan keselamatan secara langsung.',
                'technician_note' => '3 Teknisi HVAC Siaga',
            ],
            'JAR' => [
                'description' => 'Koneksi jaringan dan akses internet terdeteksi sebagai masalah utama.',
                'tags' => ['WiFi & Konektivitas', 'Internet Kampus'],
                'priority_note' => 'Mengganggu akses akademik dan administrasi online, memerlukan penanganan cepat.',
                'technician_note' => '2 Teknisi IT Siaga',
            ],
            'SAN' => [
                'description' => 'Instalasi sanitasi dan saluran air terdeteksi sebagai sumber kendala.',
                'tags' => ['Sanitasi & Plumbing', 'Fasilitas Air'],
                'priority_note' => 'Berdampak pada kebersihan dan kesehatan pengguna fasilitas kampus.',
                'technician_note' => '2 Teknisi Plumbing Siaga',
            ],
            'KEB' => [
                'description' => 'Kebersihan ruangan dan area umum terdeteksi sebagai keluhan utama.',
                'tags' => ['Kebersihan Ruangan', 'Area Umum'],
                'priority_note' => 'Mengganggu kenyamanan visual dan higienitas area kampus.',
                'technician_note' => '4 Petugas Kebersihan Siaga',
            ],
            'KEL' => [
                'description' => 'Instalasi listrik dan sistem penerangan terdeteksi sebagai sumber kendala.',
                'tags' => ['Kelistrikan', 'Penerangan'],
                'priority_note' => 'Berisiko terhadap keselamatan jika dibiarkan, terutama pada area gelap.',
                'technician_note' => '2 Teknisi Listrik Siaga',
            ],
            'PRK' => [
                'description' => 'Perangkat pembelajaran dan alat kelas terdeteksi sebagai kendala utama.',
                'tags' => ['Perangkat Kelas', 'Media Pembelajaran'],
                'priority_note' => 'Menghambat jalannya kegiatan perkuliahan dan presentasi akademik.',
                'technician_note' => '1 Teknisi Media Siaga',
            ],
            'FUR' => [
                'description' => 'Furnitur ruangan terdeteksi mengalami kerusakan atau penurunan fungsi.',
                'tags' => ['Furnitur', 'Perabot Ruangan'],
                'priority_note' => 'Mengurangi kenyamanan pengguna fasilitas namun dapat ditangani bertahap.',
                'technician_note' => '2 Teknisi Umum Siaga',
            ],
            default => [
                'description' => 'Kategori telah dianalisis berdasarkan isi laporan pengguna.',
                'tags' => ['Fasilitas Kampus'],
                'priority_note' => 'Mengganggu aktivitas kampus sesuai tingkat keparahan yang dilaporkan.',
                'technician_note' => 'Teknisi Siaga',
            ],
        };
    }
}
