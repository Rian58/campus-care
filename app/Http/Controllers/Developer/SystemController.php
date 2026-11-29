<?php

namespace App\Http\Controllers\Developer;

use App\Http\Controllers\Controller;
use App\Support\AppCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SystemController extends Controller
{
    public function index(): Response
    {
        $dbConnection = config('database.default');
        $storageDisk  = config('filesystems.default');

        return Inertia::render('Developer/System', [
            'systemInfo' => [
                'app_version'     => '1.0.0',
                'app_env'         => app()->environment(),
                'laravel_version' => app()->version(),
                'php_version'     => PHP_VERSION,
                'database'        => strtoupper((string) $dbConnection) . ' (' . DB::getDriverName() . ')',
                'storage'         => strtoupper((string) $storageDisk),
                'cache_driver'    => strtoupper((string) config('cache.default')),
                'queue_driver'    => strtoupper((string) config('queue.default')),
            ],
            'counts' => [
                'users'      => DB::table('users')->count(),
                'complaints' => DB::table('complaints')->whereNull('deleted_at')->count(),
                'categories' => DB::table('categories')->count(),
                'attachments'=> DB::table('attachments')->count(),
            ],
        ]);
    }

    public function clearCache(): RedirectResponse
    {
        AppCache::forgetAll();

        return redirect()->back()->with('success', 'Cache statistik, dashboard, dan daftar referensi berhasil dibersihkan.');
    }
}
