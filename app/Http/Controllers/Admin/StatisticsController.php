<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\User;
use App\Support\CategoryMetadata;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class StatisticsController extends Controller
{
    /**
     * Durasi cache dalam detik untuk halaman statistik.
     */
    private const CACHE_TTL = 300;

    public function index(Request $request): \Inertia\Response
    {
        $days      = max(1, min(365, (int) $request->input('period', 30)));
        $startDate = Carbon::now()->subDays($days)->startOfDay();
        $cacheKey  = "admin.statistics.period_{$days}";

        // Seluruh nilai yang di-cache wajib berupa plain PHP array (bukan Collection / Model)
        // agar aman dengan `serializable_classes => false` di Laravel 13.
        $data = Cache::remember($cacheKey, self::CACHE_TTL, function () use ($startDate) {
            return [
                'stats'       => $this->getStats($startDate),
                'charts'      => $this->getCharts($startDate),
                'technicians' => $this->getTechnicianPerformance(),
            ];
        });

        return Inertia::render('Admin/Statistics', [
            'period'      => $days,
            'stats'       => $data['stats'],
            'charts'      => $data['charts'],
            'technicians' => $data['technicians'],
        ]);
    }

    /**
     * Hitung semua statistik utama dalam 1 query tunggal.
     */
    private function getStats(Carbon $startDate): array
    {
        $isPgsql = DB::getDriverName() === 'pgsql';
        $avgExpr = $isPgsql
            ? 'AVG(CASE WHEN status = \'selesai\' AND resolved_at IS NOT NULL AND resolved_at >= created_at THEN EXTRACT(EPOCH FROM (resolved_at - created_at)) / 86400 END)'
            : 'AVG(CASE WHEN status = \'selesai\' AND resolved_at IS NOT NULL AND resolved_at >= created_at THEN (julianday(resolved_at) - julianday(created_at)) END)';

        $result = DB::table('complaints')
            ->whereNull('deleted_at')
            ->where('created_at', '>=', $startDate)
            ->selectRaw("
                COUNT(*) AS total,
                SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS resolved,
                SUM(CASE WHEN status IN ('baru', 'diverifikasi', 'dalam-proses') THEN 1 ELSE 0 END) AS active,
                {$avgExpr} AS avg_resolution_days
            ")
            ->first();

        $total    = (int) ($result->total ?? 0);
        $resolved = (int) ($result->resolved ?? 0);

        return [
            'total_complaints'        => $total,
            'resolution_rate'         => $total > 0 ? round(($resolved / $total) * 100, 1) : 0.0,
            'active_complaints'       => (int) ($result->active ?? 0),
            'average_resolution_days' => !empty($result->avg_resolution_days)
                ? round((float) $result->avg_resolution_days, 1)
                : 0.0,
        ];
    }

    /**
     * Kumpulkan semua data chart sebagai plain array.
     */
    private function getCharts(Carbon $startDate): array
    {
        return [
            'monthly_trend'         => $this->getMonthlyTrend(),
            'category_distribution' => $this->getCategoryDistribution($startDate),
            'top_locations'         => $this->getTopLocations($startDate),
        ];
    }

    /**
     * Tren bulanan 6 bulan terakhir (tanpa hidrasi Eloquent model).
     */
    private function getMonthlyTrend(): array
    {
        $isPgsql   = DB::getDriverName() === 'pgsql';
        $monthExpr = $isPgsql
            ? "TO_CHAR(created_at, 'Mon YYYY')"
            : "strftime('%Y-%m', created_at)";

        return DB::table('complaints')
            ->whereNull('deleted_at')
            ->where('created_at', '>=', Carbon::now()->subMonths(6)->startOfMonth())
            ->selectRaw("{$monthExpr} AS month, COUNT(*) AS count, MIN(created_at) AS sort_date")
            ->groupBy(DB::raw($monthExpr))
            ->orderBy('sort_date')
            ->get()
            ->map(fn ($row) => [
                'month'     => $row->month,
                'count'     => (int) $row->count,
                'sort_date' => $row->sort_date,
            ])
            ->values()
            ->all();
    }

    /**
     * Distribusi kategori top 5.
     */
    private function getCategoryDistribution(Carbon $startDate): array
    {
        $categoryNames = Category::pluck('name', 'id');

        $rows = DB::table('complaints')
            ->whereNull('deleted_at')
            ->where('created_at', '>=', $startDate)
            ->select('category_id', 'ai_category_code', DB::raw('COUNT(*) AS count'))
            ->groupBy('category_id', 'ai_category_code')
            ->get();

        $totals = [];
        foreach ($rows as $row) {
            $name = $row->category_id
                ? ($categoryNames[$row->category_id] ?? 'Kategori Lainnya')
                : (CategoryMetadata::label($row->ai_category_code) ?? 'Uncategorized');

            $totals[$name] = ($totals[$name] ?? 0) + (int) $row->count;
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
    }

    /**
     * Top 5 lokasi dengan keluhan terbanyak.
     */
    private function getTopLocations(Carbon $startDate): array
    {
        return DB::table('complaints')
            ->whereNull('deleted_at')
            ->where('created_at', '>=', $startDate)
            ->select('location_building', DB::raw('COUNT(*) AS count'))
            ->groupBy('location_building')
            ->orderByDesc('count')
            ->take(5)
            ->get()
            ->map(fn ($row) => [
                'location_building' => $row->location_building ?: 'Tidak disebutkan',
                'count'             => (int) $row->count,
            ])
            ->values()
            ->all();
    }

    /**
     * Performa teknisi menggunakan 1 query agregasi ke DB.
     */
    private function getTechnicianPerformance(): array
    {
        $technicians = User::where('role', 'technician')
            ->where('is_active', true)
            ->select('id', 'name', 'prodi')
            ->get();

        if ($technicians->isEmpty()) {
            return [];
        }

        $isPgsql = DB::getDriverName() === 'pgsql';
        $avgExpr = $isPgsql
            ? 'AVG(CASE WHEN status = \'selesai\' AND resolved_at IS NOT NULL AND resolved_at >= created_at THEN EXTRACT(EPOCH FROM (resolved_at - created_at)) / 86400 END)'
            : 'AVG(CASE WHEN status = \'selesai\' AND resolved_at IS NOT NULL AND resolved_at >= created_at THEN (julianday(resolved_at) - julianday(created_at)) END)';

        $stats = DB::table('complaints')
            ->whereNull('deleted_at')
            ->whereIn('assigned_to', $technicians->pluck('id'))
            ->selectRaw("
                assigned_to,
                COUNT(*) AS assigned,
                SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS resolved,
                {$avgExpr} AS avg_days
            ")
            ->groupBy('assigned_to')
            ->get()
            ->keyBy('assigned_to');

        return $technicians->map(function (User $tech) use ($stats) {
            $techStats = $stats->get($tech->id);
            $assigned  = (int) ($techStats?->assigned ?? 0);
            $resolved  = (int) ($techStats?->resolved ?? 0);

            return [
                'id'              => $tech->id,
                'name'            => $tech->name,
                'specialty'       => $tech->prodi ?: 'Teknisi Umum',
                'specialization'  => $tech->prodi ?: 'Teknisi Umum',
                'assigned'        => $assigned,
                'resolved'        => $resolved,
                'completion_rate' => $assigned > 0 ? (int) round(($resolved / $assigned) * 100) : 0,
                'avg_days'        => !empty($techStats?->avg_days) ? round((float) $techStats->avg_days, 1) : 0,
                'satisfaction'    => null,
                'rating'          => $assigned > 0 ? round(($resolved / $assigned) * 100) . '%' : 'Baru',
            ];
        })->values()->all();
    }
}
