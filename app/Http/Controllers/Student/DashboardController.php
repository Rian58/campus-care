<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        // Gabungkan 3 query count menjadi 1 query agregasi
        $row = DB::table('complaints')
            ->whereNull('deleted_at')
            ->where('user_id', $user->id)
            ->selectRaw("
                COUNT(*) AS total,
                SUM(CASE WHEN status IN ('diverifikasi', 'dalam-proses') THEN 1 ELSE 0 END) AS in_progress,
                SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS resolved
            ")
            ->first();

        $stats = [
            'total'       => (int) ($row->total ?? 0),
            'in_progress' => (int) ($row->in_progress ?? 0),
            'resolved'    => (int) ($row->resolved ?? 0),
        ];

        $latestComplaint = $user->complaints()
            ->with(['category', 'assignee'])
            ->latest('created_at')
            ->first();

        $recentComplaints = $user->complaints()
            ->with('category')
            ->latest('created_at')
            ->take(3)
            ->get();

        return Inertia::render('Student/Dashboard', [
            'stats'            => $stats,
            'latestComplaint'  => $latestComplaint,
            'recentComplaints' => $recentComplaints,
        ]);
    }
}
