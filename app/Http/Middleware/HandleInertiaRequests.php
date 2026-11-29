<?php

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     */
    protected $rootView = 'app';

    /**
     * Durasi cache Ziggy routes & notifikasi dalam detik.
     */
    private const ZIGGY_CACHE_TTL        = 3600;
    private const NOTIFICATION_CACHE_TTL = 60;

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? $this->resolveUser($user) : null,
            ],
            'flash' => fn () => [
                'success' => $request->session()->get('success'),
                'error'   => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info'    => $request->session()->get('info'),
            ],
            'notifications' => fn () => $user ? $this->getCachedNotifications($user) : null,
            // Client XHR navigations already have window.Ziggy from @routes in app.blade.php;
            // only send full route manifest on initial/SSR loads to shrink JSON payload by ~8 KB per click.
            'ziggy' => fn () => $request->inertia()
                ? ['location' => $request->url()]
                : [
                    ...$this->getCachedZiggyRoutes(),
                    'location' => $request->url(),
                ],
        ];
    }

    /**
     * Cache notifikasi per user sebagai plain array agar aman & tidak mengeksekusi 2 query per klik menu.
     *
     * @return array{unread_count: int, latest: array<int, array<string, mixed>>}
     */
    private function getCachedNotifications(User $user): array
    {
        return Cache::remember("user.{$user->id}.notifications", self::NOTIFICATION_CACHE_TTL, function () use ($user) {
            return [
                'unread_count' => $user->unreadNotifications()->count(),
                'latest'       => $user->notifications()->take(10)->get()->map(function ($n) {
                    return [
                        'id'         => $n->id,
                        'data'       => $n->data,
                        'read_at'    => $n->read_at ? $n->read_at->toIso8601String() : null,
                        'created_at' => $n->created_at->diffForHumans(),
                    ];
                })->values()->all(),
            ];
        });
    }

    /**
     * Serialisasi user yang hanya berisi kolom yang dibutuhkan frontend.
     */
    private function resolveUser(User $user): array
    {
        return [
            'id'                  => $user->id,
            'name'                => $user->name,
            'email'               => $user->email,
            'role'                => $user->role,
            'nim'                 => $user->nim,
            'email_notifications' => (bool) ($user->email_notifications ?? true),
            'push_notifications'  => (bool) ($user->push_notifications ?? true),
            'weekly_reports'      => (bool) ($user->weekly_reports ?? false),
        ];
    }

    /**
     * Ziggy routes di-cache per environment agar tidak diparse ulang setiap request.
     */
    private function getCachedZiggyRoutes(): array
    {
        $cacheKey = 'ziggy.routes.' . config('app.env');

        return Cache::remember($cacheKey, self::ZIGGY_CACHE_TTL, fn () => (new Ziggy)->toArray());
    }
}
