<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
            // DEVELOPER
            [
                'name' => 'Reza Dev',
                'email' => 'developer@campuscare.ac.id',
                'password' => Hash::make('password'),
                'role' => 'developer',
                'nim' => null,
                'prodi' => null,
                'angkatan' => null,
                'phone' => '+62 812-0000-0001',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            // ADMIN
            [
                'name' => 'Dimas Aditya',
                'email' => 'dimas.a@campuscare.ac.id',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'nim' => null,
                'prodi' => null,
                'angkatan' => null,
                'phone' => '+62 812-0000-0002',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            [
                'name' => 'Sri Rahayu',
                'email' => 'sri.r@campuscare.ac.id',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'nim' => null,
                'prodi' => null,
                'angkatan' => null,
                'phone' => '+62 812-0000-0003',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            // MAHASISWA
            [
                'name' => 'Hames Pratama',
                'email' => 'hames.pratama@student.ac.id',
                'password' => Hash::make('password'),
                'role' => 'mahasiswa',
                'nim' => '2311001',
                'prodi' => 'Teknik Informatika',
                'angkatan' => 2023,
                'phone' => '+62 812-3456-7890',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            [
                'name' => 'Anisa Salsabila',
                'email' => 'anisa.s@student.ac.id',
                'password' => Hash::make('password'),
                'role' => 'mahasiswa',
                'nim' => '2311002',
                'prodi' => 'Sistem Informasi',
                'angkatan' => 2023,
                'phone' => '+62 812-3456-7891',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            [
                'name' => 'Budi Raharjo',
                'email' => 'budi.r@student.ac.id',
                'password' => Hash::make('password'),
                'role' => 'mahasiswa',
                'nim' => '2211015',
                'prodi' => 'Teknik Elektro',
                'angkatan' => 2022,
                'phone' => '+62 812-3456-7892',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            [
                'name' => 'Citra Kirana',
                'email' => 'citra.k@student.ac.id',
                'password' => Hash::make('password'),
                'role' => 'mahasiswa',
                'nim' => '2311008',
                'prodi' => 'Manajemen',
                'angkatan' => 2023,
                'phone' => '+62 812-3456-7893',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            [
                'name' => 'Dewi Wulandari',
                'email' => 'dewi.w@student.ac.id',
                'password' => Hash::make('password'),
                'role' => 'mahasiswa',
                'nim' => '2211020',
                'prodi' => 'Akuntansi',
                'angkatan' => 2022,
                'phone' => '+62 812-3456-7894',
                'is_active' => false,
                'email_verified_at' => Carbon::now(),
            ],
            // TECHNICIANS
            [
                'name' => 'Andi Prasetyo',
                'email' => 'andi.p@campuscare.ac.id',
                'password' => Hash::make('password'),
                'role' => 'technician',
                'nim' => null,
                'prodi' => 'HVAC & Kelistrikan',
                'angkatan' => null,
                'phone' => '+62 812-0000-0010',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            [
                'name' => 'Rudi Hartono',
                'email' => 'rudi.h@campuscare.ac.id',
                'password' => Hash::make('password'),
                'role' => 'technician',
                'nim' => null,
                'prodi' => 'Sanitasi & Plumbing',
                'angkatan' => null,
                'phone' => '+62 812-0000-0011',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            [
                'name' => 'Siti Nurhaliza',
                'email' => 'siti.n@campuscare.ac.id',
                'password' => Hash::make('password'),
                'role' => 'technician',
                'nim' => null,
                'prodi' => 'Kelistrikan',
                'angkatan' => null,
                'phone' => '+62 812-0000-0012',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
            [
                'name' => 'Bambang Wijaya',
                'email' => 'bambang.w@campuscare.ac.id',
                'password' => Hash::make('password'),
                'role' => 'technician',
                'nim' => null,
                'prodi' => 'Furnitur & Umum',
                'angkatan' => null,
                'phone' => '+62 812-0000-0013',
                'is_active' => true,
                'email_verified_at' => Carbon::now(),
            ],
        ];

        foreach ($users as $userData) {
            $user = User::updateOrCreate(
                ['email' => $userData['email']],
                $userData
            );
            $this->command->info("Created user: {$user->name} ({$user->role})");
        }
    }
}
