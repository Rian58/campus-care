<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = Auth::user();
        $intended = $request->session()->get('url.intended');

        $isSafeIntended = false;
        if ($intended) {
            $path = parse_url($intended, PHP_URL_PATH) ?: '';
            if ($user->role === 'mahasiswa' && !str_starts_with($path, '/admin') && !str_starts_with($path, '/developer')) {
                $isSafeIntended = true;
            } elseif ($user->role === 'admin' && !str_starts_with($path, '/student') && !str_starts_with($path, '/developer')) {
                $isSafeIntended = true;
            } elseif ($user->role === 'developer' && !str_starts_with($path, '/student')) {
                $isSafeIntended = true;
            }
        }

        if ($isSafeIntended) {
            return redirect()->intended(route('dashboard', absolute: false));
        }

        $request->session()->forget('url.intended');

        return redirect()->to(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
