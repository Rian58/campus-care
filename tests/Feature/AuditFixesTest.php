<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Complaint;
use App\Models\StatusLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuditFixesTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_and_all_help_center_routes_render_cleanly_without_404(): void
    {
        $this->get('/')->assertStatus(200);

        $sections = [
            '/pusat-bantuan'             => 'pusat-bantuan',
            '/panduan-pengguna'          => 'panduan-pengguna',
            '/faq'                       => 'faq',
            '/kontak'                    => 'kontak',
            '/kebijakan-privasi'         => 'kebijakan-privasi',
            '/syarat-ketentuan'          => 'syarat-ketentuan',
            '/coming-soon/pusat-bantuan' => 'pusat-bantuan',
            '/coming-soon/faq'           => 'faq',
        ];

        foreach ($sections as $uri => $expectedSection) {
            $res = $this->get($uri);
            $res->assertStatus(200);
            $page = $res->original->getData()['page'];
            $this->assertSame('HelpCenter', $page['component']);
            $this->assertSame($expectedSection, $page['props']['activeSection']);
        }
    }

    public function test_nonexistent_route_renders_branded_404_inertia_error_page(): void
    {
        $res = $this->get('/halaman-yang-memang-tidak-ada');
        $res->assertStatus(404);
        $page = $res->original->getData()['page'];
        $this->assertSame('Error', $page['component']);
        $this->assertSame(404, $page['props']['status']);

        $this->get('/coming-soon/unknown-slug-404')->assertStatus(404);
    }

    public function test_admin_can_assign_technician_and_create_valid_status_log_and_share_flash(): void
    {
        $admin      = User::factory()->create(['role' => 'admin']);
        $student    = User::factory()->create(['role' => 'mahasiswa']);
        $technician = User::factory()->create(['role' => 'technician', 'prodi' => 'HVAC & Kelistrikan', 'is_active' => true]);

        $complaint = Complaint::create([
            'ticket_code'       => 'CL-2026-00050',
            'user_id'           => $student->id,
            'title'             => 'AC Bocor di R.102',
            'description'       => 'Air menetes dari unit indoor AC.',
            'location_building' => 'Gedung A',
            'location_room'     => 'R.102',
            'status'            => 'baru',
        ]);

        // Admin show includes active technicians
        $showRes = $this->actingAs($admin)->get('/admin/complaints/CL-2026-00050');
        $showRes->assertStatus(200);
        $props = $showRes->original->getData()['page']['props'];
        $this->assertCount(1, $props['technicians']);
        $this->assertSame($technician->id, $props['technicians'][0]['id']);

        // Update status + assign technician
        $patchRes = $this->actingAs($admin)->patch('/admin/complaints/CL-2026-00050/status', [
            'status'      => 'dalam-proses',
            'priority'    => 'tinggi',
            'assigned_to' => $technician->id,
            'note'        => 'Teknisi segera ke lokasi.',
        ]);

        $patchRes->assertRedirect();
        $patchRes->assertSessionHas('success');

        $complaint->refresh();
        $this->assertSame('dalam-proses', $complaint->status);
        $this->assertSame('tinggi', $complaint->priority);
        $this->assertSame($technician->id, $complaint->assigned_to);

        $log = StatusLog::where('complaint_id', $complaint->id)->latest('id')->first();
        $this->assertNotNull($log);
        $this->assertSame('baru', $log->from_status);
        $this->assertSame('dalam-proses', $log->to_status);
        $this->assertSame($admin->id, $log->changed_by);

        // Next Inertia request receives shared flash prop when flashed via session
        $withFlash = $this->actingAs($admin)
            ->withSession(['success' => 'Flash OK'])
            ->get('/admin/complaints/CL-2026-00050');
        $withFlash->assertStatus(200);
        $this->assertSame('Flash OK', $withFlash->original->getData()['page']['props']['flash']['success']);
    }

    public function test_student_cancel_writes_status_log_and_blocks_in_progress_cancellation(): void
    {
        $student = User::factory()->create(['role' => 'mahasiswa']);

        $newComplaint = Complaint::create([
            'ticket_code'       => 'CL-2026-00051',
            'user_id'           => $student->id,
            'title'             => 'Lampu Redup',
            'description'       => 'Lampu kelas redup.',
            'location_building' => 'Gedung B',
            'location_room'     => 'B.201',
            'status'            => 'baru',
        ]);

        $cancelRes = $this->actingAs($student)->post('/student/complaints/CL-2026-00051/cancel', [
            'reason' => 'Sudah menyala kembali',
        ]);
        $cancelRes->assertSessionHas('success');
        $this->assertSame('ditolak', $newComplaint->fresh()->status);

        $log = StatusLog::where('complaint_id', $newComplaint->id)->first();
        $this->assertNotNull($log);
        $this->assertSame('baru', $log->from_status);
        $this->assertSame('ditolak', $log->to_status);

        $activeComplaint = Complaint::create([
            'ticket_code'       => 'CL-2026-00052',
            'user_id'           => $student->id,
            'title'             => 'Proyektor Rusak',
            'description'       => 'Proyektor tidak tampil.',
            'location_building' => 'Gedung B',
            'location_room'     => 'B.202',
            'status'            => 'dalam-proses',
        ]);

        $blockedRes = $this->actingAs($student)->post('/student/complaints/CL-2026-00052/cancel');
        $blockedRes->assertSessionHas('error');
        $this->assertSame('dalam-proses', $activeComplaint->fresh()->status);
    }

    public function test_statistics_passes_technician_specialization_and_completion_rate(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $tech  = User::factory()->create(['role' => 'technician', 'prodi' => 'Kelistrikan', 'is_active' => true]);
        $user  = User::factory()->create(['role' => 'mahasiswa']);

        Complaint::create([
            'ticket_code'       => 'CL-2026-00053',
            'user_id'           => $user->id,
            'assigned_to'       => $tech->id,
            'title'             => 'Stop Kontak Rusak',
            'description'       => 'Stop kontak lepas.',
            'location_building' => 'Gedung C',
            'location_room'     => 'C.101',
            'status'            => 'selesai',
            'resolved_at'       => now(),
        ]);

        $res = $this->actingAs($admin)->get('/admin/statistics');
        $res->assertStatus(200);
        $techs = $res->original->getData()['page']['props']['technicians'];
        $this->assertCount(1, $techs);
        $this->assertSame('Kelistrikan', $techs[0]['specialization']);
        $this->assertSame(100, $techs[0]['completion_rate']);
        $this->assertSame('100%', $techs[0]['rating']);
    }

    public function test_developer_password_reset_export_bulk_actions_and_cache_clear(): void
    {
        $developer = User::factory()->create(['role' => 'developer']);
        $admin     = User::factory()->create(['role' => 'admin', 'name' => '=FormulaTest']);
        $student   = User::factory()->create(['role' => 'mahasiswa', 'is_active' => true]);
        Category::create(['name' => 'Umum', 'code' => 'UMM', 'icon' => 'TAG', 'is_active' => true]);

        // Previously hit 403 because route pointed to Admin\UserController
        $resetRes = $this->actingAs($developer)->post("/developer/users/{$admin->id}/reset-password");
        $resetRes->assertRedirect();
        $resetRes->assertSessionHas('success');

        // CSV Export works and neutralizes formula injection
        $exportRes = $this->actingAs($developer)->get('/developer/users/export');
        $exportRes->assertStatus(200);
        $csvContent = $exportRes->streamedContent();
        $this->assertStringContainsString("'=FormulaTest", $csvContent);

        // Bulk deactivate protects developer even if included in ids
        $bulkRes = $this->actingAs($developer)->post('/developer/users/bulk', [
            'action' => 'deactivate',
            'ids'    => [$developer->id, $student->id],
        ]);
        $bulkRes->assertSessionHas('success');
        $this->assertTrue($developer->fresh()->is_active);
        $this->assertFalse($student->fresh()->is_active);

        // Admin student export
        $this->actingAs($admin)->get('/admin/users/export')->assertStatus(200);

        // System cache clear
        $this->actingAs($developer)->post('/developer/system/clear-cache')->assertSessionHas('success');
    }
}

