<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    private const VALID_SECTIONS = [
        'pusat-bantuan',
        'panduan-pengguna',
        'faq',
        'kontak',
        'kebijakan-privasi',
        'syarat-ketentuan',
    ];

    public function helpCenter(string $section = 'pusat-bantuan'): Response
    {
        if (! in_array($section, self::VALID_SECTIONS, true)) {
            abort(404);
        }

        $categories = Cache::remember('help.public_categories', 120, function () {
            return Category::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code', 'description'])
                ->toArray();
        });

        return Inertia::render('HelpCenter', [
            'activeSection' => $section,
            'categories'    => $categories,
            'systemInfo'    => [
                'institution'  => 'Universitas Pancasakti Tegal',
                'unit'         => 'Unit Sarana Prasarana & UPT TIK',
                'email'        => 'support@campuscare.ac.id',
                'phone'        => '(0283) 123-4567',
                'office_hours' => 'Senin – Jumat, 08:00 – 16:00 WIB',
                'address'      => 'Jl. Halmahera KM. 1, Mintaragen, Kota Tegal, Jawa Tengah',
            ],
        ]);
    }

    public function comingSoon(string $page): Response
    {
        return $this->helpCenter($page);
    }
}
