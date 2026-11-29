<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

class AppCache
{
    private const STATISTIC_PERIODS = [7, 30, 90, 180, 365];

    /**
     * Bersihkan seluruh cache terkait pengaduan, dashboard, landing, dan statistik.
     */
    public static function forgetComplaintCaches(): void
    {
        $keys = [
            'admin.complaint_stats',
            'admin.dashboard.stats',
            'admin.dashboard.trend_7d',
            'admin.dashboard.perlu_tindakan',
            'admin.dashboard.pengaduan_terbaru',
            'admin.dashboard.category_breakdown',
            'admin.categories.list',
            'landing.page_data',
        ];

        foreach (self::STATISTIC_PERIODS as $days) {
            $keys[] = "admin.statistics.period_{$days}";
        }

        foreach ($keys as $key) {
            Cache::forget($key);
        }
    }

    /**
     * Bersihkan cache daftar dan statistik kategori.
     */
    public static function forgetCategoryCaches(): void
    {
        Cache::forget('admin.categories.list');
        Cache::forget('admin.dashboard.category_breakdown');
        Cache::forget('landing.page_data');
    }

    /**
     * Bersihkan cache ringkasan pengguna & teknisi.
     */
    public static function forgetUserCaches(): void
    {
        Cache::forget('admin.users.stats');
        Cache::forget('admin.users.filter_options');
        Cache::forget('admin.technicians.stats');
        Cache::forget('developer.dashboard.stats');
        Cache::forget('developer.dashboard.admins');
        Cache::forget('developer.users.stats');
    }

    /**
     * Bersihkan cache notifikasi header untuk pengguna tertentu.
     */
    public static function forgetNotificationCache(?int $userId): void
    {
        if ($userId !== null) {
            Cache::forget("user.{$userId}.notifications");
        }
    }

    /**
     * Bersihkan seluruh cache aplikasi yang aman tanpa menghapus session pengguna.
     */
    public static function forgetAll(): void
    {
        self::forgetComplaintCaches();
        self::forgetCategoryCaches();
        self::forgetUserCaches();
        Cache::forget('help.public_categories');
    }
}

