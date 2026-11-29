<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Jobs\ClassifyComplaintJob;
use App\Models\Attachment;
use App\Models\Complaint;
use App\Support\AppCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ComplaintController extends Controller
{
    public function index(): \Inertia\Response
    {
        $user = auth()->user();

        $complaints = $user->complaints()
            ->with(
                'category:id,name',
                'attachments:id,complaint_id,original_name,path,mime_type',
                'assignee:id,name',
            )
            ->orderByDesc('created_at')
            ->paginate(10);

        // Hitung semua statistik dalam 1 query agregasi (kompatibel pgsql & sqlite)
        $statsRow = $user->complaints()
            ->selectRaw("
                COUNT(*) AS total,
                SUM(CASE WHEN status IN ('diverifikasi', 'dalam-proses') THEN 1 ELSE 0 END) AS in_progress,
                SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS resolved
            ")
            ->first();

        return Inertia::render('Student/MyComplaints', [
            'complaints' => $complaints,
            'stats'      => [
                'total'       => (int) $statsRow->total,
                'in_progress' => (int) $statsRow->in_progress,
                'resolved'    => (int) $statsRow->resolved,
            ],
        ]);
    }


    public function show(Complaint $complaint)
    {
        if ($complaint->user_id !== auth()->id() && !in_array(auth()->user()->role, ['admin', 'developer'])) {
            abort(403);
        }

        $complaint->load([
            'category', 
            'attachments', 
            'statusLogs', 
            'assignee',
            'responses' => function ($query) {
                $query->where('is_internal', false)->with('user');
            }
        ]);

        return Inertia::render('Student/ComplaintDetail', [
            'complaint' => $complaint,
            'timeline' => $complaint->statusLogs()->orderBy('created_at')->get(),
        ]);
    }

    public function respond(Request $request, Complaint $complaint)
    {
        if ($complaint->user_id !== auth()->id()) {
            abort(403);
        }

        $validated = $request->validate([
            'message' => 'required|string|max:2000',
        ]);

        $complaint->responses()->create([
            'user_id' => auth()->id(),
            'message' => $validated['message'],
            'is_internal' => false,
        ]);

        // Notifikasi ke petugas admin
        \App\Services\NotificationService::notifyNewResponse($complaint, auth()->user(), $validated['message']);

        return redirect()->back()->with('success', 'Tanggapan berhasil dikirim.');
    }
    public function create()
    {
        return Inertia::render('Student/CreateComplaint', [
            'categories' => \App\Models\Category::where('is_active', true)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $categoryId = $request->input('category_id');
        if ($categoryId === 'auto' || $categoryId === '' || $categoryId === null) {
            $request->merge(['category_id' => null]);
        }

        $request->merge([
            'title' => trim(strip_tags($request->title ?? '')),
            'location_building' => trim(strip_tags($request->location_building ?? '')),
            'location_room' => trim(strip_tags($request->location_room ?? '')),
            'description' => trim(strip_tags($request->description ?? '')),
        ]);

        $validated = $request->validate([
            'title' => 'required|string|min:5|max:200',
            'category_id' => 'nullable|integer|exists:categories,id',
            'location_building' => 'required|string|max:100',
            'location_room' => 'required|string|max:100',
            'description' => 'required|string|min:20|max:2000',
            'attachment' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:10240',
        ], [
            'required' => 'Kolom ini wajib diisi',
            'min' => 'Minimal :min karakter',
            'max' => 'Maksimal :max karakter',
            'mimes' => 'Format file harus JPG, PNG, atau PDF',
            'attachment.max' => 'Ukuran file melebihi 10 MB'
        ]);

        $lastId = \App\Models\Complaint::max('id') ?? 0;
        $ticketCode = 'CL-' . date('Y') . '-' . str_pad(
            $lastId + 1, 5, '0', STR_PAD_LEFT
        );

        $complaint = auth()->user()->complaints()->create([
            'ticket_code' => $ticketCode,
            'title' => $validated['title'],
            'category_id' => $validated['category_id'] ?? null,
            'location_building' => $validated['location_building'],
            'location_room' => $validated['location_room'],
            'description' => $validated['description'],
            'status' => 'baru',
        ]);

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            
            $filename = time() . '_' . Str::slug(
                pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)
            ) . '.' . $file->getClientOriginalExtension();
            
            $path = $file->storeAs(
                'complaints/' . $complaint->id,
                $filename,
                'r2'
            );
            
            $complaint->attachments()->create([
                'original_name' => $file->getClientOriginalName(),
                'path' => $path,
                'mime_type' => $file->getMimeType(),
                'size' => $file->getSize(),
            ]);
        }

        // Dispatch AI classification ke background queue agar tidak memblokir response
        ClassifyComplaintJob::dispatch($complaint);
        AppCache::forgetComplaintCaches();

        return redirect()->route('student.complaints.analysis', $complaint);
    }

    public function review(Complaint $complaint)
    {
        if ($complaint->user_id !== auth()->id()) {
            abort(403);
        }

        $complaint->load('attachments', 'category');

        $aiCategory = null;
        if ($complaint->ai_category_code) {
            $aiCategory = \App\Models\Category::where('code', $complaint->ai_category_code)->first();
        }

        $categories = \App\Models\Category::where('is_active', true)->get();

        return Inertia::render('Student/AiReview', [
            'complaint' => $complaint,
            'categories' => $categories,
            'analysis' => [
                'category' => $aiCategory ? $aiCategory->name : 'Umum',
                'category_id' => $aiCategory ? $aiCategory->id : null,
                'priority' => ucfirst($complaint->ai_priority ?: 'sedang'),
                'priority_sla' => $this->getSlaText($complaint->ai_priority ?: 'sedang'),
                'unit' => 'Tim Sarpras',
                'unit_detail' => 'Sistem menugaskan ke Tim Sarpras · ' . ($complaint->location_building ?? ''),
                'confidence' => $complaint->ai_confidence ? round($complaint->ai_confidence) : 0,
            ]
        ]);
    }

    public function submit(Request $request, Complaint $complaint)
    {
        if ($complaint->user_id !== auth()->id()) {
            abort(403);
        }

        $validated = $request->validate([
            'is_override' => 'required|boolean',
            'category_id' => 'nullable|integer|exists:categories,id',
            'priority' => 'nullable|in:tinggi,sedang,rendah',
            'notes' => 'nullable|string|max:1000',
        ]);

        $updates = [];
        if ($request->boolean('is_override')) {
            if ($request->filled('category_id')) {
                $updates['category_id'] = $request->input('category_id');
            }
            if ($request->filled('priority')) {
                $updates['priority'] = $request->input('priority');
            }
        } else {
            // If they accept AI, category_id should be null so that success view maps from ai_category_code
            $updates['category_id'] = null;
        }

        if ($request->filled('notes')) {
            // we could store notes in a related table or a dedicated column
        }

        $updates['status'] = 'diverifikasi';
        $complaint->update($updates);
        AppCache::forgetComplaintCaches();

        // Notifikasi pengaduan baru ke Admin & Developer
        \App\Services\NotificationService::notifyNewComplaint($complaint);

        return redirect()->route('student.complaints.success', $complaint);
    }

    public function success(Complaint $complaint)
    {
        if ($complaint->user_id !== auth()->id()) {
            abort(403);
        }
        
        $complaint->load('category', 'attachments');
        
        return Inertia::render('Student/Success', [
            'complaint' => $complaint,
            'sla' => $this->getSlaText($complaint->priority_display),
        ]);
    }

    protected function getSlaText($priority)
    {
        return match (strtolower((string) $priority)) {
            'tinggi' => 'Kurang dari 1 hari kerja',
            'rendah' => '3–5 hari kerja',
            default => '1–2 hari kerja',
        };
    }

    public function storeAttachment(Request $request, Complaint $complaint): \Illuminate\Http\RedirectResponse
    {
        if ($complaint->user_id !== auth()->id()) {
            abort(403);
        }

        if (in_array($complaint->status, ['selesai', 'ditolak'])) {
            return redirect()->back()->with('error', 'Tidak dapat menambah lampiran pada pengaduan yang sudah selesai atau ditutup.');
        }

        $validated = $request->validate([
            'attachment' => 'required|file|mimes:jpg,jpeg,png,webp,pdf|max:10240',
        ], [
            'attachment.required' => 'Pilih file foto/dokumen lampiran.',
            'attachment.mimes'    => 'Format file harus berupa JPG, JPEG, PNG, WEBP, atau PDF.',
            'attachment.max'      => 'Ukuran file maksimal 10 MB.',
        ]);

        $file = $request->file('attachment');
        $filename = time() . '_' . Str::slug(
            pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)
        ) . '.' . $file->getClientOriginalExtension();

        $disk = 'r2';
        try {
            $path = $file->storeAs('complaints/' . $complaint->id, $filename, $disk);
        } catch (\Throwable $e) {
            $disk = 'public';
            $path = $file->storeAs('complaints/' . $complaint->id, $filename, $disk);
        }

        $complaint->attachments()->create([
            'original_name' => $file->getClientOriginalName(),
            'path'          => $path,
            'mime_type'     => $file->getMimeType(),
            'size'          => $file->getSize(),
        ]);

        $complaint->statusLogs()->create([
            'from_status' => $complaint->status,
            'to_status'   => $complaint->status,
            'changed_by'  => auth()->id(),
            'note'        => 'Mahasiswa mengunggah lampiran tambahan: ' . $file->getClientOriginalName(),
        ]);

        return redirect()->back()->with('success', 'Foto/dokumen tambahan berhasil diunggah.');
    }

    public function cancel(Request $request, Complaint $complaint): \Illuminate\Http\RedirectResponse
    {
        if ($complaint->user_id !== auth()->id()) {
            abort(403);
        }

        if ($complaint->status !== 'baru') {
            return redirect()->back()->with('error', 'Pengaduan tidak dapat dibatalkan karena sudah masuk ke tahap ' . $complaint->status . ' oleh petugas kampus.');
        }

        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $reason = trim($validated['reason'] ?? '') ?: 'Dibatalkan oleh pelapor.';
        $previousStatus = $complaint->status;

        $complaint->update([
            'status'           => 'ditolak',
            'rejection_reason' => 'Dibatalkan oleh Mahasiswa: ' . $reason,
        ]);

        $complaint->statusLogs()->create([
            'from_status' => $previousStatus,
            'to_status'   => 'ditolak',
            'changed_by'  => auth()->id(),
            'note'        => 'Pengaduan dibatalkan oleh pelapor. Alasan: ' . $reason,
        ]);

        AppCache::forgetComplaintCaches();

        return redirect()->back()->with('success', 'Pengaduan berhasil dibatalkan.');
    }
}
