<?php

namespace App\Http\Controllers\Developer;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\StatusLog;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $stats = Cache::remember('developer.dashboard.stats', 60, function () {
            $row = DB::table('users')
                ->selectRaw("
                    COUNT(*) AS total_users,
                    SUM(CASE WHEN role = 'mahasiswa' THEN 1 ELSE 0 END) AS total_mahasiswa,
                    SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS total_admin,
                    SUM(CASE WHEN role = 'developer' THEN 1 ELSE 0 END) AS total_developer
                ")
                ->first();

            return [
                'total_users'     => (int) ($row->total_users ?? 0),
                'total_mahasiswa' => (int) ($row->total_mahasiswa ?? 0),
                'total_admin'     => (int) ($row->total_admin ?? 0),
                'total_developer' => (int) ($row->total_developer ?? 0),
                'system_status'   => 'Online',
            ];
        });

        $activityLog = [];
        if (class_exists(ActivityLog::class)) {
            $activityLog = ActivityLog::with('user:id,name')
                ->latest()
                ->take(6)
                ->get()
                ->map(function (ActivityLog $log) {
                    $actor = $log->user?->name ? "{$log->user->name}: " : '';
                    return [
                        'id'   => 'act-' . $log->id,
                        'text' => $actor . $log->action,
                        'time' => $log->created_at?->diffForHumans() ?? '-',
                        'dot'  => 'bg-primary',
                    ];
                })
                ->all();
        }

        if (empty($activityLog)) {
            $activityLog = StatusLog::with(['changer:id,name', 'complaint:id,ticket_code'])
                ->latest()
                ->take(6)
                ->get()
                ->map(function (StatusLog $log) {
                    $actor  = $log->changer?->name ?? 'Sistem';
                    $ticket = $log->complaint?->ticket_code ?? 'Tiket';
                    $status = str_replace('-', ' ', (string) $log->to_status);
                    $dot    = match ($log->to_status) {
                        'selesai'      => 'bg-success',
                        'ditolak'      => 'bg-error',
                        'dalam-proses' => 'bg-warning',
                        default        => 'bg-primary',
                    };

                    return [
                        'id'   => 'st-' . $log->id,
                        'text' => "{$actor} memperbarui {$ticket} ke status {$status}" . ($log->note ? " ({$log->note})" : ''),
                        'time' => $log->created_at?->diffForHumans() ?? '-',
                        'dot'  => $dot,
                    ];
                })
                ->all();
        }

        $admins = Cache::remember('developer.dashboard.admins', 60, function () {
            return User::where('role', 'admin')
                ->latest()
                ->get(['id', 'name', 'email', 'role', 'is_active', 'created_at'])
                ->toArray();
        });

        return Inertia::render('Developer/Dashboard', [
            'stats'        => $stats,
            'activity_log' => $activityLog,
            'admins'       => $admins,
        ]);
    }
}
