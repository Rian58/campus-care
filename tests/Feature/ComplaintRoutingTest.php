<?php

namespace Tests\Feature;

use App\Models\Complaint;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ComplaintRoutingTest extends TestCase
{
    use RefreshDatabase;

    public function test_complaint_route_uses_ticket_code_and_supports_numeric_fallback(): void
    {
        $admin   = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create(['role' => 'mahasiswa']);

        $complaint = Complaint::create([
            'ticket_code'       => 'CL-2026-00007',
            'user_id'           => $student->id,
            'title'             => 'Proyektor Lab Rusak',
            'description'       => 'Proyektor tidak menampilkan gambar saat perkuliahan.',
            'location_building' => 'Gedung Lab',
            'location_room'     => 'Lab 2',
            'status'            => 'baru',
        ]);

        // Named route helper menghasilkan URL kanonik berbasis ticket_code
        $this->assertSame(
            url('/admin/complaints/CL-2026-00007'),
            route('admin.complaints.show', $complaint)
        );
        $this->assertSame(
            url('/student/complaints/CL-2026-00007'),
            route('student.complaints.show', $complaint)
        );

        // Mengakses URL ticket_code maupun ID numerik historis tetap berhasil 200 OK
        $this->actingAs($admin)->get('/admin/complaints/CL-2026-00007')->assertStatus(200);
        $this->actingAs($admin)->get("/admin/complaints/{$complaint->id}")->assertStatus(200);
        $this->actingAs($student)->get('/student/complaints/CL-2026-00007')->assertStatus(200);
        $this->actingAs($student)->get("/student/complaints/{$complaint->id}")->assertStatus(200);
    }
}

