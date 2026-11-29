<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        // Sanitize string inputs (XSS prevention & whitespace cleanup)
        $request->merge([
            'name' => trim(strip_tags($request->name ?? '')),
            'nim' => trim(strip_tags($request->nim ?? '')),
            'angkatan' => is_numeric($request->angkatan) ? (int) $request->angkatan : null,
            'email' => trim(strip_tags($request->email ?? '')),
            'phone' => trim(strip_tags($request->phone ?? '')),
            'program_studi' => trim(strip_tags($request->program_studi ?? '')),
        ]);

        $currentYear = (int) date('Y');

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'min:3',
                'max:100',
                // Hanya boleh huruf, spasi, petik tunggal, titik, koma, dan tanda hubung nama.
                // Angka dan simbol aneh lainnya DITOLAK secara ketat.
                'regex:/^[\pL\s\'\.,\-]+$/u',
            ],
            'nim' => [
                'required',
                'string',
                'regex:/^[0-9]{6,15}$/',
                'unique:users,nim',
            ],
            'angkatan' => [
                'required',
                'integer',
                'min:2015',
                'max:' . ($currentYear + 1),
            ],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email:rfc',
                'max:255',
                'unique:users,email',
            ],
            'program_studi' => [
                'required',
                'string',
                'in:ti,si,te,mn,ak,other,Teknik Informatika,Sistem Informasi,Teknik Elektro,Manajemen,Akuntansi,Lainnya',
            ],
            'phone' => [
                'nullable',
                'string',
                'regex:/^(\+62|62|0)8[0-9]{7,12}$/',
            ],
            'password' => [
                'required',
                'confirmed',
                Password::defaults(),
            ],
            'terms' => [
                'accepted',
            ],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'name.min' => 'Nama lengkap minimal 3 karakter.',
            'name.max' => 'Nama lengkap maksimal 100 karakter.',
            'name.regex' => 'Nama lengkap hanya boleh berisi huruf dan tanda baca nama (tidak boleh mengandung angka atau simbol).',
            'nim.required' => 'NIM wajib diisi.',
            'nim.regex' => 'NIM harus berupa angka antara 6 hingga 15 digit (tidak boleh mengandung huruf atau simbol).',
            'nim.unique' => 'NIM ini sudah terdaftar di sistem CampusCare AI.',
            'angkatan.required' => 'Tahun angkatan wajib diisi.',
            'angkatan.integer' => 'Tahun angkatan harus berupa angka tahun 4 digit.',
            'angkatan.min' => 'Tahun angkatan minimal 2015.',
            'angkatan.max' => 'Tahun angkatan tidak boleh melebihi tahun depan.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email ini sudah terdaftar.',
            'program_studi.required' => 'Program studi wajib dipilih.',
            'program_studi.in' => 'Pilihan program studi tidak valid.',
            'phone.regex' => 'Nomor telepon harus diawali 08 atau +628 dengan panjang 10-14 digit angka.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
            'terms.accepted' => 'Anda wajib mencentang persetujuan Syarat & Ketentuan serta Kebijakan Privasi.',
        ]);

        // Map kode program_studi ke nama resmi prodi
        $prodiMap = [
            'ti' => 'Teknik Informatika',
            'si' => 'Sistem Informasi',
            'te' => 'Teknik Elektro',
            'mn' => 'Manajemen',
            'ak' => 'Akuntansi',
            'other' => 'Lainnya',
        ];
        $prodi = $prodiMap[$validated['program_studi']] ?? $validated['program_studi'];

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'nim' => $validated['nim'],
            'angkatan' => $validated['angkatan'],
            'prodi' => $prodi,
            'phone' => !empty($validated['phone']) ? $validated['phone'] : null,
            'password' => Hash::make($validated['password']),
            'role' => 'mahasiswa',
            'is_active' => true,
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('dashboard', absolute: false));
    }
}
