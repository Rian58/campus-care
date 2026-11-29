<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Complaint;
use App\Support\CategoryMetadata;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Durasi cache dalam detik untuk data dashboard.
     */
    private const STATS_TTL   = 120;
    private const TREND_TTL   = 300;
    private const SIDEBAR_TTL = 60;

    public function index(): \Inertia\Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats'              => $this->getStats(),
            'trend'              => $this->getDailyTrend(),
            'perlu_tindakan'     => $this->getPerluTindakan(),
            'pengaduan_terbaru'  => $this->getPengaduanTerbaru(),
            'category_breakdown' => $this->getCategoryBreakdown(),
        ]);
    }

    /**
     * Statistik ringkasan dashboard dengan cache (plain array agar aman dari __PHP_Incomplete_Class).
     */
    private function getStats(): array
    {
        return Cache::remember('admin.dashboard.stats', self::STATS_TTL, function () {
            $monthStart = now()->startOfMonth()->toDateTimeString();

            $counts = DB::table('complaints')
                ->whereNull('deleted_at')
                ->selectRaw("
                    COUNT(*) AS total_complaints,
                    SUM(CASE WHEN status = 'baru' THEN 1 ELSE 0 END) AS new_complaints,
                    SUM(CASE WHEN status IN ('diverifikasi', 'dalam-proses') THEN 1 ELSE 0 END) AS in_progress,
                    SUM(CASE WHEN status = 'selesai' AND updated_at >= ? THEN 1 ELSE 0 END) AS resolved_this_month
                ", [$monthStart])
                ->first();

            return [
                'total_complaints'    => (int) ($counts->total_complaints ?? 0),
                'new_complaints'      => (int) ($counts->new_complaints ?? 0),
                'in_progress'         => (int) ($counts->in_progress ?? 0),
                'resolved_this_month' => (int) ($counts->resolved_this_month ?? 0),
            ];
        });
    }

    /**
     * Tren harian 7 hari terakhir menggunakan 1 query GROUP BY pada Query Builder.
     */
    private function getDailyTrend(): array
    {
        return Cache::remember('admin.dashboard.trend_7d', self::TREND_TTL, function () {
            $rows = DB::table('complaints')
                ->whereNull('deleted_at')
                ->selectRaw('DATE(created_at) AS date, COUNT(*) AS count')
                ->where('created_at', '>=', now()->subDays(6)->startOfDay())
                ->groupBy(DB::raw('DATE(created_at)'))
                ->orderBy('date')
                ->get()
                ->keyBy('date');

            return collect(range(6, 0))->map(function (int $daysAgo) use ($rows) {
                $dt    = now()->subDays($daysAgo);
                $date  = $dt->toDateString();
                $count = $rows->get($date)?->count ?? 0;

                return [
                    'day'   => $dt->translatedFormat('D'),
                    'date'  => $date,
                    'count' => (int) $count,
                ];
            })->values()->all();
        });
    }

    /**
     * 3 pengaduan baru yang perlu tindakan segera (disimpan sebagai plain array di cache).
     */
    private function getPerluTindakan(): array
    {
        return Cache::remember('admin.dashboard.perlu_tindakan', self::SIDEBAR_TTL, function () {
            return Complaint::with('category:id,name', 'user:id,name')
                ->where('status', 'baru')
                ->latest()
                ->take(3)
                ->get(['id', 'ticket_code', 'title', 'category_id', 'ai_category_code', 'user_id', 'created_at'])
                ->toArray();
        });
    }

    /**
     * 5 pengaduan terbaru dari semua status (disimpan sebagai plain array di cache).
     */
    private function getPengaduanTerbaru(): array
    {
        return Cache::remember('admin.dashboard.pengaduan_terbaru', self::SIDEBAR_TTL, function () {
            return Complaint::with('category:id,name', 'user:id,name')
                ->latest()
                ->take(5)
                ->get(['id', 'ticket_code', 'title', 'status', 'priority', 'ai_priority', 'category_id', 'ai_category_code', 'user_id', 'created_at'])
                ->toArray();
        });
    }

    /**
     * 5 kategori dengan keluhan terbanyak (disimpan sebagai plain array di cache).
     */
    private function getCategoryBreakdown(): array
    {
        return Cache::remember('admin.dashboard.category_breakdown', self::STATS_TTL, function () {
            $categoryNames = Category::pluck('name', 'id');

            $grouped = DB::table('complaints')
                ->whereNull('deleted_at')
                ->select('category_id', 'ai_category_code', DB::raw('COUNT(*) AS count'))
                ->groupBy('category_id', 'ai_category_code')
                ->get();

            $totals = [];
            foreach ($grouped as $row) {
                $label = $row->category_id
                    ? ($categoryNames[$row->category_id] ?? 'Kategori Lainnya')
                    : (CategoryMetadata::label($row->ai_category_code) ?? 'Uncategorized');

                $totals[$label] = ($totals[$label] ?? 0) + (int) $row->count;
            }

            arsort($totals);

            return collect($totals)
                ->take(5)
                ->map(fn (int $count, string $name) => [
                    'name'  => $name,
                    'count' => $count,
                ])
                ->values()
                ->all();
        });
    }
}
