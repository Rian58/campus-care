<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\AppCache;
use App\Support\CsvExporter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $users = $this->buildFilteredQuery($request)
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        $filterOptions = Cache::remember('admin.users.filter_options', 120, function () {
            $prodis = User::where('role', 'mahasiswa')
                ->whereNotNull('prodi')
                ->where('prodi', '!=', '')
                ->distinct()
                ->orderBy('prodi')
                ->pluck('prodi')
                ->all();

            $angkatans = User::where('role', 'mahasiswa')
                ->whereNotNull('angkatan')
                ->distinct()
                ->orderByDesc('angkatan')
                ->pluck('angkatan')
                ->map(fn ($y) => (string) $y)
                ->all();

            return compact('prodis', 'angkatans');
        });

        $stats = Cache::remember('admin.users.stats', 60, function () {
            $weekStart = now()->subDays(7)->toDateTimeString();
            $row = DB::table('users')
                ->where('role', 'mahasiswa')
                ->selectRaw("
                    COUNT(*) AS total,
                    SUM(CASE WHEN is_active THEN 1 ELSE 0 END) AS active,
                    SUM(CASE WHEN NOT is_active THEN 1 ELSE 0 END) AS inactive,
                    SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS new_this_week
                ", [$weekStart])
                ->first();

            return [
                'total'         => (int) ($row->total ?? 0),
                'active'        => (int) ($row->active ?? 0),
                'inactive'      => (int) ($row->inactive ?? 0),
                'new_this_week' => (int) ($row->new_this_week ?? 0),
            ];
        });

        return Inertia::render('Admin/UserAdminView', [
            'users'         => $users,
            'stats'         => $stats,
            'filters'       => $request->only(['search', 'prodi', 'angkatan', 'is_active']),
            'filterOptions' => $filterOptions,
        ]);
    }

    public function toggleActive(User $user)
    {
        if ($user->role !== 'mahasiswa') {
            abort(403, 'Aksi tidak diizinkan.');
        }

        $user->update(['is_active' => !$user->is_active]);
        AppCache::forgetUserCaches();

        return redirect()->back()->with('success', 'Status pengguna berhasil diperbarui.');
    }

    public function resetPassword(User $user)
    {
        if ($user->role !== 'mahasiswa') {
            abort(403, 'Aksi tidak diizinkan.');
        }

        $newPassword = Str::random(10);
        $user->update(['password' => Hash::make($newPassword)]);

        return redirect()->back()->with('success', "Password berhasil di-reset. Password baru sementara: {$newPassword}");
    }

    public function export(Request $request): StreamedResponse
    {
        $rows = $this->buildFilteredQuery($request)
            ->orderBy('name')
            ->get(['name', 'nim', 'email', 'prodi', 'angkatan', 'is_active', 'created_at'])
            ->map(fn (User $u) => [
                $u->name,
                $u->nim ?? '-',
                $u->email,
                $u->prodi ?? '-',
                $u->angkatan ?? '-',
                $u->is_active ? 'Aktif' : 'Nonaktif',
                $u->created_at?->format('Y-m-d H:i') ?? '-',
            ]);

        return CsvExporter::download(
            'data-mahasiswa-' . now()->format('Ymd-His') . '.csv',
            ['Nama', 'NIM', 'Email', 'Program Studi', 'Angkatan', 'Status', 'Terdaftar'],
            $rows,
        );
    }

    private function buildFilteredQuery(Request $request)
    {
        $query = User::where('role', 'mahasiswa');

        if ($request->filled('search')) {
            $search = $request->search;
            $likeOp = DB::getDriverName() === 'pgsql' ? 'ilike' : 'like';
            $query->where(function ($q) use ($search, $likeOp) {
                $q->where('name', $likeOp, "%{$search}%")
                  ->orWhere('nim', $likeOp, "%{$search}%")
                  ->orWhere('email', $likeOp, "%{$search}%");
            });
        }

        if ($request->filled('prodi')) {
            $query->where('prodi', $request->prodi);
        }

        if ($request->filled('angkatan')) {
            $query->where('angkatan', $request->angkatan);
        }

        if ($request->filled('is_active')) {
            $activeFlag = $request->input('is_active');
            $isActive = match (strtolower((string) $activeFlag)) {
                '1', 'true', 'aktif' => true,
                '0', 'false', 'nonaktif' => false,
                default => null,
            };
            if ($isActive !== null) {
                $query->where('is_active', $isActive);
            }
        }

        return $query;
    }
}
