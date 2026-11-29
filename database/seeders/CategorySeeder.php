<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Fasilitas — AC / Pendingin',
                'code' => 'FAC',
                'description' => 'Permasalahan AC, ventilasi, dan sistem pendingin ruangan.',
                'icon' => 'wind',
                'keywords' => ['ac', 'pendingin', 'dingin', 'blower', 'panas', 'ventilasi'],
                'is_active' => true,
            ],
            [
                'name' => 'Jaringan & Internet',
                'code' => 'JAR',
                'description' => 'Koneksi WiFi, jaringan kabel, dan akses internet kampus.',
                'icon' => 'wifi',
                'keywords' => ['wifi', 'internet', 'jaringan', 'koneksi', 'lambat', 'putus'],
                'is_active' => true,
            ],
            [
                'name' => 'Fasilitas Sanitasi',
                'code' => 'SAN',
                'description' => 'Toilet, wastafel, air bersih, dan fasilitas kebersihan.',
                'icon' => 'droplet',
                'keywords' => ['toilet', 'wastafel', 'air', 'pipa', 'bocor', 'kran'],
                'is_active' => true,
            ],
            [
                'name' => 'Kebersihan',
                'code' => 'KEB',
                'description' => 'Kebersihan ruangan, koridor, dan area umum kampus.',
                'icon' => 'sparkles',
                'keywords' => ['kotor', 'sampah', 'debu', 'bersih'],
                'is_active' => true,
            ],
            [
                'name' => 'Kelistrikan',
                'code' => 'KEL',
                'description' => 'Lampu, instalasi listrik, dan sumber daya ruangan.',
                'icon' => 'zap',
                'keywords' => ['lampu', 'mati', 'padam', 'listrik', 'gelap', 'korsleting'],
                'is_active' => true,
            ],
            [
                'name' => 'Perangkat Pembelajaran',
                'code' => 'PRK',
                'description' => 'Proyektor, komputer, dan perangkat pendukung perkuliahan.',
                'icon' => 'monitor',
                'keywords' => ['proyektor', 'komputer', 'monitor', 'layar', 'speaker'],
                'is_active' => true,
            ],
            [
                'name' => 'Furnitur',
                'code' => 'FUR',
                'description' => 'Kursi, meja, dan perabot ruangan.',
                'icon' => 'armchair',
                'keywords' => ['kursi', 'meja', 'rusak', 'patah', 'goyang'],
                'is_active' => true,
            ],
        ];

        foreach ($categories as $data) {
            Category::updateOrCreate(
                ['code' => $data['code']],
                $data
            );
        }
    }
}
