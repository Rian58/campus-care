<?php

namespace App\Services;

use App\Models\Complaint;
use App\Models\User;
use App\Notifications\ComplaintNotification;
use App\Support\AppCache;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    /**
     * Notify Admins & Developers about a new complaint.
     */
    public static function notifyNewComplaint(Complaint $complaint): void
    {
        try {
            $isUrgent = strtolower($complaint->priority ?? '') === 'tinggi';
            $type = $isUrgent ? 'urgent' : 'info';
            $title = $isUrgent 
                ? "🚨 Laporan Darurat: #{$complaint->ticket_code}" 
                : "Pengaduan Baru: #{$complaint->ticket_code}";
            $message = "{$complaint->title} di {$complaint->location}";
            $actionUrl = route('admin.complaints.show', $complaint);

            // Notify all admins and developers
            $staff = User::whereIn('role', ['admin', 'developer'])->where('is_active', true)->get();
            foreach ($staff as $user) {
                $user->notify(new ComplaintNotification(
                    $title,
                    $message,
                    $type,
                    $complaint->id,
                    $complaint->ticket_code,
                    $actionUrl
                ));
                AppCache::forgetNotificationCache($user->id);
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to dispatch new complaint notification: ' . $e->getMessage());
        }
    }

    /**
     * Notify the student when their complaint status updates.
     */
    public static function notifyStatusChanged(Complaint $complaint, string $oldStatus, string $newStatus, ?string $note = null): void
    {
        try {
            $student = $complaint->user;
            if (!$student) return;

            $statusLabels = [
                'baru' => 'Menunggu Verifikasi',
                'diverifikasi' => 'Diverifikasi Admin',
                'dalam-proses' => 'Sedang Ditangani',
                'selesai' => 'Tuntas Diperbaiki',
                'ditolak' => 'Ditolak',
            ];

            $newLabel = $statusLabels[$newStatus] ?? ucfirst($newStatus);
            $type = match ($newStatus) {
                'selesai' => 'success',
                'ditolak' => 'urgent',
                'dalam-proses' => 'warning',
                default => 'info',
            };

            $title = match ($newStatus) {
                'diverifikasi' => "Laporan Terverifikasi: #{$complaint->ticket_code}",
                'dalam-proses' => "Sedang Dikerjakan: #{$complaint->ticket_code}",
                'selesai' => "Perbaikan Selesai: #{$complaint->ticket_code}",
                'ditolak' => "Laporan Ditolak: #{$complaint->ticket_code}",
                default => "Status Berubah: #{$complaint->ticket_code}",
            };

            $message = $note 
                ? "Status kini {$newLabel}. Catatan: {$note}" 
                : "Status laporan kini: {$newLabel}.";

            $actionUrl = route('student.complaints.show', $complaint);

            $student->notify(new ComplaintNotification(
                $title,
                $message,
                $type,
                $complaint->id,
                $complaint->ticket_code,
                $actionUrl
            ));
            AppCache::forgetNotificationCache($student->id);
        } catch (\Throwable $e) {
            Log::warning('Failed to dispatch status notification: ' . $e->getMessage());
        }
    }

    /**
     * Notify relevant parties when a new response is posted.
     */
    public static function notifyNewResponse(Complaint $complaint, User $author, string $responseText): void
    {
        try {
            $snippet = mb_strimwidth($responseText, 0, 80, '...');

            if ($author->role === 'mahasiswa') {
                // Notify admins
                $admins = User::whereIn('role', ['admin', 'developer'])->where('is_active', true)->get();
                $title = "Tanggapan Mahasiswa: #{$complaint->ticket_code}";
                $message = "{$author->name}: \"{$snippet}\"";
                $actionUrl = route('admin.complaints.show', $complaint);

                foreach ($admins as $admin) {
                    $admin->notify(new ComplaintNotification(
                        $title,
                        $message,
                        'info',
                        $complaint->id,
                        $complaint->ticket_code,
                        $actionUrl
                    ));
                    AppCache::forgetNotificationCache($admin->id);
                }
            } else {
                // Notify the student
                $student = $complaint->user;
                if ($student && $student->id !== $author->id) {
                    $title = "Tanggapan Petugas: #{$complaint->ticket_code}";
                    $message = "Petugas menambahkan tanggapan: \"{$snippet}\"";
                    $actionUrl = route('student.complaints.show', $complaint);

                    $student->notify(new ComplaintNotification(
                        $title,
                        $message,
                        'info',
                        $complaint->id,
                        $complaint->ticket_code,
                        $actionUrl
                    ));
                    AppCache::forgetNotificationCache($student->id);
                }
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to dispatch response notification: ' . $e->getMessage());
        }
    }
}
