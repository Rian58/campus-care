<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\LandingController;
use App\Http\Controllers\PageController;

Route::get('/', [LandingController::class, 'index'])->name('landing');
Route::get('/pusat-bantuan', fn () => app(PageController::class)->helpCenter('pusat-bantuan'))->name('help.index');
Route::get('/panduan-pengguna', fn () => app(PageController::class)->helpCenter('panduan-pengguna'))->name('help.guide');
Route::get('/faq', fn () => app(PageController::class)->helpCenter('faq'))->name('help.faq');
Route::get('/kontak', fn () => app(PageController::class)->helpCenter('kontak'))->name('help.contact');
Route::get('/kebijakan-privasi', fn () => app(PageController::class)->helpCenter('kebijakan-privasi'))->name('legal.privacy');
Route::get('/syarat-ketentuan', fn () => app(PageController::class)->helpCenter('syarat-ketentuan'))->name('legal.terms');
Route::get('/coming-soon/{page}', [PageController::class, 'comingSoon']);

use App\Http\Controllers\Student\DashboardController as StudentDashboardController;

Route::middleware(['auth', 'verified'])->group(function () {
    // Redirect /dashboard based on role
    Route::get('/dashboard', function () {
        $user = auth()->user();
        return match ($user->role ?? 'mahasiswa') {
            'developer' => redirect()->route('developer.dashboard'),
            'admin' => redirect()->route('admin.dashboard'),
            default => redirect()->route('student.dashboard'),
        };
    })->name('dashboard');
    
    // Student routes
    Route::prefix('student')->name('student.')->middleware(['role:mahasiswa'])->group(function () {
        Route::get('/dashboard', [StudentDashboardController::class, 'index'])
            ->name('dashboard');
        
        Route::get('/complaints', [\App\Http\Controllers\Student\ComplaintController::class, 'index'])
            ->name('complaints.index');
        Route::get('/complaints/create', [\App\Http\Controllers\Student\ComplaintController::class, 'create'])
            ->name('complaints.create');
        Route::post('/complaints', [\App\Http\Controllers\Student\ComplaintController::class, 'store'])
            ->name('complaints.store');
        Route::get('/complaints/{complaint}', [\App\Http\Controllers\Student\ComplaintController::class, 'show'])
            ->name('complaints.show');
        Route::get('/complaints/{complaint}/analysis', [\App\Http\Controllers\Student\AiAnalysisController::class, 'show'])
            ->name('complaints.analysis');
        Route::get('/complaints/{complaint}/review', [\App\Http\Controllers\Student\ComplaintController::class, 'review'])
            ->name('complaints.review');
        Route::post('/complaints/{complaint}/submit', [\App\Http\Controllers\Student\ComplaintController::class, 'submit'])
            ->name('complaints.submit');
        Route::post('/complaints/{complaint}/respond', [\App\Http\Controllers\Student\ComplaintController::class, 'respond'])
            ->name('complaints.respond');
        Route::post('/complaints/{complaint}/attachments', [\App\Http\Controllers\Student\ComplaintController::class, 'storeAttachment'])
            ->name('complaints.attachments.store');
        Route::post('/complaints/{complaint}/cancel', [\App\Http\Controllers\Student\ComplaintController::class, 'cancel'])
            ->name('complaints.cancel');
        Route::get('/complaints/{complaint}/success', [\App\Http\Controllers\Student\ComplaintController::class, 'success'])
            ->name('complaints.success');
            
        Route::get('/profile', [\App\Http\Controllers\Student\ProfileController::class, 'edit'])
            ->name('profile.edit');
        Route::patch('/profile', [\App\Http\Controllers\Student\ProfileController::class, 'update'])
            ->name('profile.update');
        Route::patch('/profile/password', [\App\Http\Controllers\Student\ProfileController::class, 'updatePassword'])
            ->name('profile.password');
        Route::patch('/profile/preferences', [\App\Http\Controllers\Student\ProfileController::class, 'updatePreferences'])
            ->name('profile.preferences');
    });

    // Admin routes
    Route::prefix('admin')->name('admin.')->middleware(['role:admin,developer'])->group(function () {
        Route::get('/dashboard', [\App\Http\Controllers\Admin\DashboardController::class, 'index'])
            ->name('dashboard');
            
        Route::get('/complaints', [\App\Http\Controllers\Admin\ComplaintController::class, 'index'])
            ->name('complaints.index');
        Route::get('/complaints/{complaint}', [\App\Http\Controllers\Admin\ComplaintController::class, 'show'])
            ->name('complaints.show');
        Route::patch('/complaints/{complaint}/status', [\App\Http\Controllers\Admin\ComplaintController::class, 'updateStatus'])
            ->name('complaints.update-status');
        Route::post('/complaints/{complaint}/respond', [\App\Http\Controllers\Admin\ComplaintController::class, 'respond'])
            ->name('complaints.respond');
            
        Route::get('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'index'])
            ->name('categories.index');
        Route::post('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'store'])
            ->name('categories.store');
        Route::patch('/categories/{category}', [\App\Http\Controllers\Admin\CategoryController::class, 'update'])
            ->name('categories.update');
        Route::delete('/categories/{category}', [\App\Http\Controllers\Admin\CategoryController::class, 'destroy'])
            ->name('categories.destroy');
            
        Route::get('/users', [\App\Http\Controllers\Admin\UserController::class, 'index'])
            ->name('users.index');
        Route::get('/users/export', [\App\Http\Controllers\Admin\UserController::class, 'export'])
            ->name('users.export');
        Route::patch('/users/{user}/toggle-active', [\App\Http\Controllers\Admin\UserController::class, 'toggleActive'])
            ->name('users.toggle-active');
        Route::post('/users/{user}/reset-password', [\App\Http\Controllers\Admin\UserController::class, 'resetPassword'])
            ->name('users.reset-password');
            
        Route::get('/statistics', [\App\Http\Controllers\Admin\StatisticsController::class, 'index'])
            ->name('statistics.index');
            
        Route::get('/technicians', [\App\Http\Controllers\Admin\TechnicianController::class, 'index'])
            ->name('technicians.index');
        Route::post('/technicians', [\App\Http\Controllers\Admin\TechnicianController::class, 'store'])
            ->name('technicians.store');
        Route::patch('/technicians/{technician}', [\App\Http\Controllers\Admin\TechnicianController::class, 'update'])
            ->name('technicians.update');
        Route::delete('/technicians/{technician}', [\App\Http\Controllers\Admin\TechnicianController::class, 'destroy'])
            ->name('technicians.destroy');
        Route::patch('/technicians/{technician}/toggle-active', [\App\Http\Controllers\Admin\TechnicianController::class, 'toggleActive'])
            ->name('technicians.toggle-active');

        Route::get('/profile', [\App\Http\Controllers\Student\ProfileController::class, 'edit'])
            ->name('profile');
        Route::patch('/profile', [\App\Http\Controllers\Student\ProfileController::class, 'update'])
            ->name('profile.update');
        Route::patch('/profile/password', [\App\Http\Controllers\Student\ProfileController::class, 'updatePassword'])
            ->name('profile.password');
        Route::patch('/profile/preferences', [\App\Http\Controllers\Student\ProfileController::class, 'updatePreferences'])
            ->name('profile.preferences');
    });

    // Developer routes
    Route::prefix('developer')->name('developer.')->middleware(['role:developer'])->group(function () {
        Route::get('/dashboard', [\App\Http\Controllers\Developer\DashboardController::class, 'index'])
            ->name('dashboard');
            
        Route::get('/complaints', [\App\Http\Controllers\Admin\ComplaintController::class, 'index'])->name('complaints');
        Route::get('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'index'])->name('categories');
        Route::get('/statistics', [\App\Http\Controllers\Admin\StatisticsController::class, 'index'])->name('statistics');
        Route::get('/technicians', [\App\Http\Controllers\Admin\TechnicianController::class, 'index'])->name('technicians.index');
        Route::post('/technicians', [\App\Http\Controllers\Admin\TechnicianController::class, 'store'])->name('technicians.store');
        Route::patch('/technicians/{technician}', [\App\Http\Controllers\Admin\TechnicianController::class, 'update'])->name('technicians.update');
        Route::delete('/technicians/{technician}', [\App\Http\Controllers\Admin\TechnicianController::class, 'destroy'])->name('technicians.destroy');
        Route::patch('/technicians/{technician}/toggle-active', [\App\Http\Controllers\Admin\TechnicianController::class, 'toggleActive'])->name('technicians.toggle-active');
        Route::get('/system', [\App\Http\Controllers\Developer\SystemController::class, 'index'])->name('system');
        Route::post('/system/clear-cache', [\App\Http\Controllers\Developer\SystemController::class, 'clearCache'])->name('system.clear-cache');
        Route::get('/profile', [\App\Http\Controllers\Student\ProfileController::class, 'edit'])->name('profile');
        Route::patch('/profile', [\App\Http\Controllers\Student\ProfileController::class, 'update'])->name('profile.update');
        Route::patch('/profile/password', [\App\Http\Controllers\Student\ProfileController::class, 'updatePassword'])->name('profile.password');
        Route::patch('/profile/preferences', [\App\Http\Controllers\Student\ProfileController::class, 'updatePreferences'])->name('profile.preferences');
        Route::get('/users', [\App\Http\Controllers\Developer\UserController::class, 'index'])
            ->name('users.index');
        Route::get('/users/export', [\App\Http\Controllers\Developer\UserController::class, 'export'])
            ->name('users.export');
        Route::post('/users/bulk', [\App\Http\Controllers\Developer\UserController::class, 'bulkAction'])
            ->name('users.bulk');
        Route::post('/admins', [\App\Http\Controllers\Developer\UserController::class, 'storeAdmin'])
            ->name('admins.store');
        Route::delete('/users/{user}', [\App\Http\Controllers\Developer\UserController::class, 'destroy'])
            ->name('users.destroy');
        Route::patch('/users/{user}/toggle-active', [\App\Http\Controllers\Developer\UserController::class, 'toggleActive'])
            ->name('users.toggle-active');
        Route::post('/users/{user}/reset-password', [\App\Http\Controllers\Developer\UserController::class, 'resetPassword'])
            ->name('users.reset-password');
    });

    // Notifications (All authenticated roles)
    Route::prefix('notifications')->name('notifications.')->group(function () {
        Route::get('/', [\App\Http\Controllers\NotificationController::class, 'index'])->name('index');
        Route::patch('/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('read');
        Route::post('/mark-all-read', [\App\Http\Controllers\NotificationController::class, 'markAllAsRead'])->name('mark-all-read');
        Route::delete('/{id}', [\App\Http\Controllers\NotificationController::class, 'destroy'])->name('destroy');
    });
});

require __DIR__.'/auth.php';
