<?php

namespace App\Http\Controllers\Developer;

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
        $users = $this->buildFilteredQuery($request)->latest()->paginate(15)->withQueryString();

        $stats = Cache::remember('developer.users.stats', 60, function () {
            $row = DB::table('users')
                ->selectRaw("
                    COUNT(*) AS total,
                    SUM(CASE WHEN role = 'mahasiswa' THEN 1 ELSE 0 END) AS mahasiswa,
                    SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS admin,
                    SUM(CASE WHEN role = 'developer' THEN 1 ELSE 0 END) AS developer
                ")
                ->first();

            return [
                'total'     => (int) ($row->total ?? 0),
                'mahasiswa' => (int) ($row->mahasiswa ?? 0),
                'admin'     => (int) ($row->admin ?? 0),
                'developer' => (int) ($row->developer ?? 0),
            ];
        });

        return Inertia::render('Developer/UserDeveloperView', [
            'users'   => $users,
            'stats'   => $stats,
            'filters' => $request->only(['role', 'search', 'is_active']),
        ]);
    }

    public function storeAdmin(Request $request)
    {
        $request->merge([
            'name' => trim(strip_tags($request->name ?? '')),
            'email' => trim(strip_tags($request->email ?? '')),
        ]);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'min:3',
                'max:100',
                'regex:/^[\pL\s\'\.,\-]+$/u',
            ],
            'email' => 'required|email|unique:users,email',
            'password' => ['required', 'confirmed', \Illuminate\Validation\Rules\Password::defaults()],
        ], [
            'name.required' => 'Nama admin wajib diisi.',
            'name.regex' => 'Nama hanya boleh berisi huruf dan tanda baca nama (tidak boleh mengandung angka atau simbol).',
            'email.required' => 'Email admin wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email ini sudah digunakan oleh akun lain.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'admin',
            'is_active' => true,
        ]);
        AppCache::forgetUserCaches();

        return redirect()->back()->with('success', 'Admin berhasil ditambahkan.');
    }

    public function destroy(User $user)
    {
        // Guards
        if ($user->id === auth()->id()) {
            return redirect()->back()->with('error', 
                'Anda tidak dapat menghapus akun Anda sendiri.');
        }
        
        if ($user->role === 'developer') {
            return redirect()->back()->with('error', 
                'Akun developer tidak dapat dihapus.');
        }
        
        $user->delete();
        AppCache::forgetUserCaches();
        
        return redirect()->back()->with('success', 
            'Akun berhasil dihapus.');
    }

    public function toggleActive(User $user)
    {
        // Prevent self-deactivation
        if ($user->id === auth()->id()) {
            return redirect()->back()->with('error', 
                'Anda tidak dapat menonaktifkan akun Anda sendiri.');
        }
        
        $user->is_active = !$user->is_active;
        $user->save();
        AppCache::forgetUserCaches();
        
        return redirect()->back()->with('success', 
            'Status akun berhasil diubah.');
    }

    public function resetPassword(User $user)
    {
        if ($user->role === 'developer' && $user->id !== auth()->id()) {
            return redirect()->back()->with('error', 'Anda tidak dapat mereset password akun developer lain.');
        }

        $tempPassword = 'CampusCare' . Str::upper(Str::random(4));
        $user->password = Hash::make($tempPassword);
        $user->save();
        
        return redirect()->back()->with('success', 
            "Password sementara untuk {$user->name}: {$tempPassword}");
    }

    public function export(Request $request): StreamedResponse
    {
        $rows = $this->buildFilteredQuery($request)
            ->latest()
            ->get(['name', 'nim', 'email', 'role', 'prodi', 'is_active', 'created_at'])
            ->map(fn (User $u) => [
                $u->name,
                $u->nim ?? '-',
                $u->email,
                $u->role,
                $u->prodi ?? '-',
                $u->is_active ? 'Aktif' : 'Nonaktif',
                $u->created_at?->format('Y-m-d H:i') ?? '-',
            ]);

        return CsvExporter::download(
            'data-pengguna-' . now()->format('Ymd-His') . '.csv',
            ['Nama', 'NIM', 'Email', 'Role', 'Prodi / Spesialisasi', 'Status', 'Terdaftar'],
            $rows,
        );
    }

    public function bulkAction(Request $request)
    {
        $validated = $request->validate([
            'action' => 'required|in:activate,deactivate,delete',
            'ids'    => 'required|array|min:1',
            'ids.*'  => 'integer|exists:users,id',
        ]);

        $targetQuery = User::whereIn('id', $validated['ids'])
            ->where('id', '!=', auth()->id());

        $affected = match ($validated['action']) {
            'activate'   => $targetQuery->update(['is_active' => true]),
            'deactivate' => (clone $targetQuery)->where('role', '!=', 'developer')->update(['is_active' => false]),
            'delete'     => (clone $targetQuery)->where('role', '!=', 'developer')->delete(),
        };

        if ($affected === 0) {
            return redirect()->back()->with('warning', 'Tidak ada akun yang memenuhi syarat untuk aksi massal tersebut.');
        }

        AppCache::forgetUserCaches();

        $actionLabel = match ($validated['action']) {
            'activate'   => 'diaktifkan',
            'deactivate' => 'dinonaktifkan',
            'delete'     => 'dihapus',
        };

        return redirect()->back()->with('success', "{$affected} akun pengguna berhasil {$actionLabel}.");
    }

    private function buildFilteredQuery(Request $request)
    {
        $query = User::query();

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $likeOp = DB::getDriverName() === 'pgsql' ? 'ilike' : 'like';
            $query->where(function ($q) use ($search, $likeOp) {
                $q->where('name', $likeOp, "%{$search}%")
                  ->orWhere('email', $likeOp, "%{$search}%")
                  ->orWhere('nim', $likeOp, "%{$search}%");
            });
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
