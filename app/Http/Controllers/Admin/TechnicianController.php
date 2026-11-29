<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\AppCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class TechnicianController extends Controller
{
    public function index(Request $request)
    {
        $query = User::where('role', 'technician')
            ->withCount(['assignedComplaints as assigned_count']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $likeOp = DB::getDriverName() === 'pgsql' ? 'ilike' : 'like';
            $query->where(function ($q) use ($search, $likeOp) {
                $q->where('name', $likeOp, "%{$search}%")
                  ->orWhere('email', $likeOp, "%{$search}%");
            });
        }

        if ($request->filled('spec') && $request->input('spec') !== 'all') {
            $query->where('prodi', $request->input('spec'));
        }

        if ($request->filled('is_active') && $request->input('is_active') !== 'all') {
            $isActive = match (strtolower((string) $request->input('is_active'))) {
                '1', 'true', 'active', 'aktif' => true,
                '0', 'false', 'inactive', 'nonaktif' => false,
                default => null,
            };
            if ($isActive !== null) {
                $query->where('is_active', $isActive);
            }
        }

        $technicians = $query->orderBy('name')->paginate(15)->withQueryString();

        $stats = Cache::remember('admin.technicians.stats', 60, function () {
            $row = DB::table('users')
                ->where('role', 'technician')
                ->selectRaw("
                    COUNT(*) AS total,
                    SUM(CASE WHEN is_active THEN 1 ELSE 0 END) AS active
                ")
                ->first();

            $assignedActive = DB::table('complaints')
                ->whereNull('deleted_at')
                ->whereNotNull('assigned_to')
                ->whereIn('status', ['diverifikasi', 'dalam-proses'])
                ->distinct()
                ->count('assigned_to');

            return [
                'total'           => (int) ($row->total ?? 0),
                'active'          => (int) ($row->active ?? 0),
                'assigned_active' => (int) $assignedActive,
            ];
        });
        
        return Inertia::render('Admin/TechnicianManagement', [
            'technicians' => $technicians,
            'stats'       => $stats,
            'filters'     => $request->only(['search', 'spec', 'is_active']),
        ]);
    }

    public function store(Request $request)
    {
        $request->merge([
            'name' => trim(strip_tags($request->name ?? '')),
            'email' => trim(strip_tags($request->email ?? '')),
            'phone' => trim(strip_tags($request->phone ?? '')),
            'prodi' => trim(strip_tags($request->prodi ?? '')),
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
            'phone' => 'nullable|string|regex:/^(\+62|62|0)8[0-9]{7,12}$/',
            'prodi' => 'required|string|max:100', // spesialisasi
            'password' => ['required', \Illuminate\Validation\Rules\Password::defaults()],
            'is_active' => 'boolean',
        ], [
            'name.required' => 'Nama teknisi wajib diisi.',
            'name.regex' => 'Nama teknisi hanya boleh berisi huruf dan tanda baca nama (tidak boleh mengandung angka atau simbol).',
            'email.required' => 'Email wajib diisi.',
            'email.unique' => 'Email ini sudah terdaftar.',
            'phone.regex' => 'Nomor telepon harus diawali 08 atau +628 dengan panjang 10-14 digit angka.',
            'prodi.required' => 'Spesialisasi teknisi wajib diisi.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);
        
        User::create([
            ...$validated,
            'role' => 'technician',
            'password' => bcrypt($validated['password']),
            'email_verified_at' => now(),
        ]);
        AppCache::forgetUserCaches();
        
        return redirect()->back()->with('success', 'Teknisi berhasil ditambahkan.');
    }

    public function update(Request $request, User $technician)
    {
        if ($technician->role !== 'technician') abort(404);
        
        $request->merge([
            'name' => trim(strip_tags($request->name ?? '')),
            'email' => trim(strip_tags($request->email ?? '')),
            'phone' => trim(strip_tags($request->phone ?? '')),
            'prodi' => trim(strip_tags($request->prodi ?? '')),
        ]);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'min:3',
                'max:100',
                'regex:/^[\pL\s\'\.,\-]+$/u',
            ],
            'email' => 'required|email|unique:users,email,' . $technician->id,
            'phone' => 'nullable|string|regex:/^(\+62|62|0)8[0-9]{7,12}$/',
            'prodi' => 'required|string|max:100',
            'is_active' => 'boolean',
        ], [
            'name.required' => 'Nama teknisi wajib diisi.',
            'name.regex' => 'Nama teknisi hanya boleh berisi huruf dan tanda baca nama (tidak boleh mengandung angka atau simbol).',
            'email.required' => 'Email wajib diisi.',
            'email.unique' => 'Email ini sudah digunakan.',
            'phone.regex' => 'Nomor telepon harus diawali 08 atau +628 dengan panjang 10-14 digit angka.',
            'prodi.required' => 'Spesialisasi teknisi wajib diisi.',
        ]);
        
        $technician->update($validated);
        AppCache::forgetUserCaches();
        
        return redirect()->back()->with('success', 'Data teknisi berhasil diperbarui.');
    }

    public function destroy(User $technician)
    {
        if ($technician->role !== 'technician') abort(404);
        
        $activeCount = $technician->assignedComplaints()
            ->whereIn('status', ['diverifikasi', 'dalam-proses'])
            ->count();
        
        if ($activeCount > 0) {
            return redirect()->back()->with('error', 'Teknisi masih memiliki tugas aktif.');
        }
        
        $technician->delete();
        AppCache::forgetUserCaches();
        
        return redirect()->back()->with('success', 'Teknisi berhasil dihapus.');
    }

    public function toggleActive(User $technician)
    {
        if ($technician->role !== 'technician') abort(404);
        $technician->update(['is_active' => !$technician->is_active]);
        AppCache::forgetUserCaches();
        return redirect()->back()->with('success', 'Status teknisi berhasil diubah.');
    }
}
