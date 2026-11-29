<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_profile_page_is_displayed(): void
    {
        $user = User::factory()->create(['role' => 'mahasiswa']);

        $response = $this
            ->actingAs($user)
            ->get('/student/profile');

        $response->assertOk();
    }

    public function test_student_profile_information_can_be_updated(): void
    {
        $user = User::factory()->create(['role' => 'mahasiswa']);

        $response = $this
            ->actingAs($user)
            ->patch('/student/profile', [
                'name' => 'Ahmad Pratama',
                'phone' => '081234567890',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $user->refresh();

        $this->assertSame('Ahmad Pratama', $user->name);
        $this->assertSame('081234567890', $user->phone);
    }

    public function test_student_profile_fails_if_name_has_numbers(): void
    {
        $user = User::factory()->create(['role' => 'mahasiswa']);

        $response = $this
            ->actingAs($user)
            ->patch('/student/profile', [
                'name' => 'Ahmad123',
                'phone' => '081234567890',
            ]);

        $response->assertSessionHasErrors('name');
    }
}
