<?php

namespace Tests\Feature;

use App\Models\Complaint;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FilteringTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_complaints_filtering_by_status_priority_and_search(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create(['role' => 'mahasiswa', 'name' => 'Budi Santoso', 'nim' => '23001122']);

        Complaint::create([
            'ticket_code'       => 'CL-2026-00010',
            'user_id'           => $student->id,
            'title'             => 'AC Lab Mati',
            'description'       => 'AC mati total di ruang lab komputer.',
            'location_building' => 'Gedung Lab',
            'location_room'     => 'Lab 1',
            'status'            => 'baru',
            'ai_priority'       => 'tinggi',
        ]);

        Complaint::create([
            'ticket_code'       => 'CL-2026-00011',
            'user_id'           => $student->id,
            'title'             => 'Kursi Patah',
            'description'       => 'Satu kursi kuliah patah pada bagian engsel.',
            'location_building' => 'Gedung A',
            'location_room'     => 'A.201',
            'status'            => 'selesai',
            'priority'          => 'rendah',
        ]);

        // Filter status + priority (including AI priority fallback when manual priority is null)
        $res = $this->actingAs($admin)->get('/admin/complaints?status=baru&priority=tinggi');
        $res->assertStatus(200);
        $props = $res->original->getData()['page']['props'];
        $this->assertCount(1, $props['complaints']['data']);
        $this->assertSame('CL-2026-00010', $props['complaints']['data'][0]['ticket_code']);

        // Search by ticket code
        $searchRes = $this->actingAs($admin)->get('/admin/complaints?search=00011');
        $searchRes->assertStatus(200);
        $searchProps = $searchRes->original->getData()['page']['props'];
        $this->assertCount(1, $searchProps['complaints']['data']);
        $this->assertSame('CL-2026-00011', $searchProps['complaints']['data'][0]['ticket_code']);
    }

    public function test_admin_and_developer_users_and_technicians_filtering(): void
    {
        $developer = User::factory()->create(['role' => 'developer']);
        $admin     = User::factory()->create(['role' => 'admin']);

        User::factory()->create([
            'role'      => 'mahasiswa',
            'name'      => 'Siti Aminah',
            'prodi'     => 'Teknik Informatika',
            'angkatan'  => 2024,
            'is_active' => true,
        ]);
        User::factory()->create([
            'role'      => 'mahasiswa',
            'name'      => 'Joko Susilo',
            'prodi'     => 'Sistem Informasi',
            'angkatan'  => 2023,
            'is_active' => false,
        ]);
        User::factory()->create([
            'role'      => 'technician',
            'name'      => 'Teknisi HVAC',
            'prodi'     => 'HVAC & Kelistrikan',
            'is_active' => true,
        ]);

        // Admin Users filter by prodi + angkatan + is_active
        $adminUsers = $this->actingAs($admin)->get('/admin/users?prodi=Teknik+Informatika&angkatan=2024&is_active=1');
        $adminUsers->assertStatus(200);
        $userData = $adminUsers->original->getData()['page']['props']['users']['data'];
        $this->assertCount(1, $userData);
        $this->assertSame('Siti Aminah', $userData[0]['name']);

        // Developer Users filter by role + status nonaktif
        $devUsers = $this->actingAs($developer)->get('/developer/users?role=mahasiswa&is_active=nonaktif');
        $devUsers->assertStatus(200);
        $devData = $devUsers->original->getData()['page']['props']['users']['data'];
        $this->assertCount(1, $devData);
        $this->assertSame('Joko Susilo', $devData[0]['name']);

        // Technicians filter by spec + active
        $techRes = $this->actingAs($admin)->get('/admin/technicians?spec=HVAC+%26+Kelistrikan&is_active=active');
        $techRes->assertStatus(200);
        $techData = $techRes->original->getData()['page']['props']['technicians']['data'];
        $this->assertCount(1, $techData);
        $this->assertSame('Teknisi HVAC', $techData[0]['name']);
    }
}

