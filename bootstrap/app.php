<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');

        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || ($request->expectsJson() && ! $request->inertia()),
        );

        $exceptions->respond(function (Response $response, \Throwable $exception, Request $request) {
            if ($request->is('api/*') || ($request->expectsJson() && ! $request->inertia())) {
                return $response;
            }

            $status = $response->getStatusCode();

            if ($status === 419) {
                return redirect()->back()->with('warning', 'Sesi halaman kedaluwarsa. Halaman dimuat ulang, silakan coba lagi.');
            }

            $shouldRenderCustomError = in_array($status, [403, 404], true)
                || (! app()->environment(['local', 'testing']) && in_array($status, [500, 503], true));

            if ($shouldRenderCustomError) {
                return Inertia::render('Error', ['status' => $status])
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            return $response;
        });
    })->create();
