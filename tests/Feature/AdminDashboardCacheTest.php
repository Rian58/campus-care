<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Complaint;
use App\Models\User;
use App\Support\AppCache;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class AdminDashboardCacheTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dashboard_and_statistics_handle_cold_and_warm_serialized_cache(): void
    {
        // Use file cache store with serializable_classes = false to verify
        // no __PHP_Incomplete_Class regression occurs on warm cache hits.
        config([
            'cache.default' => 'file',
            'cache.serializable_classes' => false,
        ]);
        Cache::setDefaultDriver('file');
        AppCache::forgetComplaintCaches();

        $admin = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create(['role' => 'mahasiswa']);
        $category = Category::create([
            'name'      => 'Fasilitas — AC / Pendingin',
            'code'      => 'FAC',
            'icon'      => 'wind',
            'is_active' => true,
        ]);

        Complaint::create([
            'ticket_code'       => 'CL-2026-00999',
            'user_id'           => $student->id,
            'title'             => 'AC Ruang 201 Mati Total',
            'description'       => 'AC di ruang 201 tidak menyala sama sekali sejak pagi.',
            'location_building' => 'Gedung A',
            'location_room'     => 'Ruang 201',
            'category_id'       => $category->id,
            'ai_category_code'  => 'FAC',
            'priority'          => 'tinggi',
            'status'            => 'baru',
        ]);

        // Cold pass (populates file cache)
        $coldDash = $this->actingAs($admin)->get('/admin/dashboard');
        $coldDash->assertStatus(200);

        // Warm pass (reads serialized cache with serializable_classes = false)
        $warmDash = $this->actingAs($admin)->get('/admin/dashboard');
        $warmDash->assertStatus(200);

        $warmProps = $warmDash->original->getData()['page']['props'];
        $this->assertSame(1, $warmProps['stats']['total_complaints']);
        $this->assertIsArray($warmProps['perlu_tindakan']);
        $this->assertCount(1, $warmProps['perlu_tindakan']);
        $this->assertIsArray($warmProps['pengaduan_terbaru']);
        $this->assertCount(1, $warmProps['pengaduan_terbaru']);
        $this->assertIsArray($warmProps['category_breakdown']);
        $this->assertCount(1, $warmProps['category_breakdown']);

        // Statistics cold + warm pass
        $coldStats = $this->actingAs($admin)->get('/admin/statistics?period=30');
        $coldStats->assertStatus(200);

        $warmStats = $this->actingAs($admin)->get('/admin/statistics?period=30');
        $warmStats->assertStatus(200);

        $statProps = $warmStats->original->getData()['page']['props'];
        $this->assertSame(1, $statProps['stats']['total_complaints']);
        $this->assertIsArray($statProps['charts']['monthly_trend']);
        $this->assertNotEmpty($statProps['charts']['monthly_trend']);
        $this->assertIsArray($statProps['charts']['category_distribution']);
        $this->assertIsArray($statProps['charts']['top_locations']);

        AppCache::forgetComplaintCaches();
    }
}

