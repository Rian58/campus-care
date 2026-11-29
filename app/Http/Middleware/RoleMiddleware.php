<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        if (!auth()->check()) {
            return redirect('login');
        }

        $user = auth()->user();

        if (!in_array($user->role, $roles)) {
            return match ($user->role) {
                'admin' => redirect()->route('admin.dashboard')->with('error', 'Akses dialihkan ke dashboard Admin.'),
                'developer' => redirect()->route('developer.dashboard')->with('error', 'Akses dialihkan ke dashboard Developer.'),
                default => redirect()->route('student.dashboard')->with('error', 'Akses dialihkan ke dashboard Mahasiswa.'),
            };
        }

        return $next($request);
    }
}
