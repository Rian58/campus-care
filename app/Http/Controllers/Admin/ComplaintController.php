<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\User;
use App\Support\AppCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ComplaintController extends Controller
{
    /**
     * Durasi cache statistik dalam detik.
     */
    private const STATS_TTL = 60;

    public function index(Request $request): \Inertia\Response
    {
        $complaints = $this->buildFilteredQuery($request)
            ->with('category:id,name', 'user:id,name,nim')
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/ComplaintManagement', [
            'complaints' => $complaints,
            'stats'      => $this->getStats(),
            'filters'    => $request->only(['status', 'category', 'priority', 'search']),
        ]);
    }

    public function show(Complaint $complaint): \Inertia\Response
    {
        $complaint->load(
            'category:id,name,code',
            'attachments',
            'statusLogs.user:id,name',
            'responses.user:id,name',
            'assignee:id,name',
            'user:id,name,nim,email',
        );

        $technicians = User::where('role', 'technician')
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'prodi'])
            ->toArray();

        return Inertia::render('Admin/ComplaintDetail', [
            'complaint'   => $complaint,
            'technicians' => $technicians,
        ]);
    }

    public function updateStatus(Request $request, Complaint $complaint): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'status'      => 'required|in:baru,diverifikasi,dalam-proses,selesai,ditolak',
            'priority'    => 'nullable|in:tinggi,sedang,rendah',
            'assigned_to' => ['nullable', 'integer', Rule::exists('users', 'id')->where('role', 'technician')],
            'note'        => 'nullable|string|max:1000',
        ]);

        $previousStatus = $complaint->status;
        $updates = ['status' => $validated['status']];

        if (isset($validated['priority'])) {
            $updates['priority'] = $validated['priority'];
        }

        if (array_key_exists('assigned_to', $validated)) {
            $updates['assigned_to'] = $validated['assigned_to'];
        }

        if ($validated['status'] === 'selesai') {
            $updates['resolved_at'] = now();
        }

        $complaint->update($updates);

        $complaint->statusLogs()->create([
            'from_status' => $previousStatus,
            'to_status'   => $validated['status'],
            'changed_by'  => auth()->id(),
            'note'        => $validated['note'] ?? null,
        ]);

        // Kirim notifikasi ke mahasiswa pemilik laporan
        \App\Services\NotificationService::notifyStatusChanged(
            $complaint,
            $previousStatus,
            $validated['status'],
            $validated['note'] ?? null
        );

        // Invalidasi seluruh cache statistik, dashboard, dan landing agar angka langsung terupdate
        AppCache::forgetComplaintCaches();

        return redirect()->back()->with('success', 'Status pengaduan berhasil diperbarui.');
    }

    public function respond(Request $request, Complaint $complaint): \Illuminate\Http\RedirectResponse
    {
        $validated = $request->validate([
            'message'     => 'required|string|max:5000',
            'is_internal' => 'nullable|boolean',
        ]);

        $complaint->responses()->create([
            'user_id'     => auth()->id(),
            'message'     => $validated['message'],
            'is_internal' => $validated['is_internal'] ?? false,
        ]);

        // Kirim notifikasi ke mahasiswa
        if (!($validated['is_internal'] ?? false)) {
            \App\Services\NotificationService::notifyNewResponse(
                $complaint,
                auth()->user(),
                $validated['message']
            );
        }

        return redirect()->back()->with('success', 'Tanggapan berhasil ditambahkan.');
    }

    /**
     * Bangun query dengan filter dari request.
     */
    private function buildFilteredQuery(Request $request): \Illuminate\Database\Eloquent\Builder
    {
        $query = Complaint::query();

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('category')) {
            $query->where('category_id', $request->input('category'));
        }

        if ($request->filled('priority')) {
            $prio = $request->input('priority');
            $query->where(function ($q) use ($prio) {
                $q->where('priority', $prio)
                  ->orWhere(function ($q2) use ($prio) {
                      $q2->whereNull('priority')->where('ai_priority', $prio);
                  });
            });
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $likeOp = DB::getDriverName() === 'pgsql' ? 'ilike' : 'like';
            $query->where(function ($q) use ($search, $likeOp) {
                $q->where('ticket_code', $likeOp, "%{$search}%")
                  ->orWhere('title', $likeOp, "%{$search}%")
                  ->orWhereHas('user', fn ($uq) => $uq
                      ->where('name', $likeOp, "%{$search}%")
                      ->orWhere('nim', $likeOp, "%{$search}%")
                  );
            });
        }

        return $query;
    }

    /**
     * Statistik badge navigasi — dihitung dalam 1 query, di-cache.
     */
    private function getStats(): array
    {
        return Cache::remember('admin.complaint_stats', self::STATS_TTL, function () {
            $result = DB::table('complaints')
                ->whereNull('deleted_at')
                ->selectRaw("
                    COUNT(*) AS semua,
                    SUM(CASE WHEN status = 'baru' THEN 1 ELSE 0 END) AS baru,
                    SUM(CASE WHEN priority = 'tinggi' THEN 1 ELSE 0 END) AS prioritas_tinggi,
                    SUM(CASE WHEN status IN ('diverifikasi', 'dalam-proses') THEN 1 ELSE 0 END) AS dalam_proses,
                    SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS selesai
                ")
                ->first();

            return [
                'semua'            => (int) ($result->semua ?? 0),
                'baru'             => (int) ($result->baru ?? 0),
                'prioritas_tinggi' => (int) ($result->prioritas_tinggi ?? 0),
                'dalam_proses'     => (int) ($result->dalam_proses ?? 0),
                'selesai'          => (int) ($result->selesai ?? 0),
            ];
        });
    }
}
