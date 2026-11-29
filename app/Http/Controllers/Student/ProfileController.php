<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class ProfileController extends Controller
{
    public function edit()
    {
        return Inertia::render('Student/Profile', [
            'user' => auth()->user(),
            'stats' => [
                'total_complaints' => auth()->user()->complaints()->count(),
                'joined_at' => auth()->user()->created_at,
            ],
        ]);
    }

    public function update(Request $request)
    {
        // Sanitize string inputs
        $request->merge([
            'name' => trim(strip_tags($request->name ?? '')),
            'phone' => trim(strip_tags($request->phone ?? '')),
            'prodi' => trim(strip_tags($request->prodi ?? '')),
            'angkatan' => is_numeric($request->angkatan) ? (int) $request->angkatan : null,
        ]);

        $validated = $request->validate([
            'name' => [
                'nullable',
                'string',
                'min:3',
                'max:100',
                'regex:/^[\pL\s\'\.,\-]+$/u',
            ],
            'phone' => [
                'nullable',
                'string',
                'regex:/^(\+62|62|0)8[0-9]{7,12}$/',
            ],
            'prodi' => ['nullable', 'string', 'max:100'],
            'angkatan' => ['nullable', 'integer', 'min:2015', 'max:' . (date('Y') + 1)],
        ], [
            'name.min' => 'Nama lengkap minimal 3 karakter.',
            'name.max' => 'Nama lengkap maksimal 100 karakter.',
            'name.regex' => 'Nama lengkap hanya boleh berisi huruf dan tanda baca nama (angka & simbol tidak diizinkan).',
            'phone.regex' => 'Nomor telepon harus diawali 08 atau +628 dengan 10-14 digit angka.',
            'angkatan.integer' => 'Tahun angkatan harus berupa angka tahun 4 digit.',
            'angkatan.min' => 'Tahun angkatan minimal 2015.',
        ]);

        $updateData = array_filter($validated, fn($val) => !is_null($val) && $val !== '');
        if (!empty($updateData)) {
            auth()->user()->update($updateData);
        }

        return redirect()->back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ], [
            'current_password.required' => 'Kata sandi saat ini wajib diisi.',
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
        ]);

        if (!Hash::check($validated['current_password'], auth()->user()->password)) {
            return back()->withErrors(['current_password' => 'Kata sandi saat ini tidak cocok.']);
        }

        auth()->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return redirect()->back()->with('success', 'Kata sandi berhasil diubah.');
    }

    public function updatePreferences(Request $request)
    {
        $validated = $request->validate([
            'email_notifications' => 'required|boolean',
            'push_notifications'  => 'required|boolean',
            'weekly_reports'      => 'required|boolean',
        ]);

        auth()->user()->update($validated);

        return redirect()->back()->with('success', 'Preferensi notifikasi berhasil diperbarui.');
    }
}
