<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_users_can_register(): void
    {
        $response = $this->post('/register', [
            'name' => 'Ahmad Pratama',
            'nim' => '231100123',
            'angkatan' => 2023,
            'email' => 'ahmad@example.com',
            'program_studi' => 'ti',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
            'terms' => true,
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_registration_fails_if_name_contains_numbers(): void
    {
        $response = $this->post('/register', [
            'name' => 'Ahmad123',
            'nim' => '231100124',
            'angkatan' => 2023,
            'email' => 'ahmad123@example.com',
            'program_studi' => 'ti',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
            'terms' => true,
        ]);

        $response->assertSessionHasErrors('name');
        $this->assertGuest();
    }
}
