<?php

namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Carbon\Carbon;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }

        Vite::prefetch(concurrency: 3);
        Carbon::setLocale('id');

        // Global strict password requirements: min 8 chars, letters and numbers
        Password::defaults(function () {
            return Password::min(8)
                ->letters()
                ->numbers();
        });

        \Illuminate\Support\Facades\DB::listen(function ($query) {
            if ($query->time > 500) {
                \Illuminate\Support\Facades\Log::warning("SLOW: {$query->time}ms — {$query->sql}");
            }
        });
    }
}
