<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Complaint;
use App\Models\User;
use Carbon\Carbon;

class ComplaintSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $hames = User::where('email', 'hames.pratama@student.ac.id')->firstOrFail();
        $anisa = User::where('email', 'anisa.s@student.ac.id')->firstOrFail();
        $budi = User::where('email', 'budi.r@student.ac.id')->firstOrFail();
        $citra = User::where('email', 'citra.k@student.ac.id')->firstOrFail();
        $admin = User::where('email', 'dimas.a@campuscare.ac.id')->firstOrFail(); // Dimas Aditya

        $complaints = [
            // Complaint 1
            [
                'user_id' => $hames->id,
                'ticket_code' => 'CL-2026-00001',
                'title' => 'AC Ruang Kelas 2.03 Tidak Dingin & Berisik',
                'description' => 'AC di ruang kelas 2.03 tidak menyala sejak perkuliahan pagi jam 08:00 WIB. Selain tidak dingin, unit blower mengeluarkan suara getaran berisik yang mengganggu konsentrasi dosen dan mahasiswa di kelas.',
                'location_building' => 'Gedung A (Fakultas Teknik)',
                'location_room' => 'Ruang Kelas 2.03 / Lantai 2',
                'category_id' => 1,
                'priority' => 'tinggi',
                'status' => 'dalam-proses',
                'ai_category_code' => 'FAC',
                'ai_priority' => 'tinggi',
                'ai_confidence' => 94.00,
                'ai_explanation' => 'Laporan menyebutkan AC tidak dingin dan berisik. Kategori Fasilitas — AC / Pendingin paling relevan.',
                'assigned_to' => $admin->id,
                'assigned_at' => Carbon::now(),
                'analyzed_at' => Carbon::now(),
            ],
            // Complaint 2
            [
                'user_id' => $anisa->id,
                'ticket_code' => 'CL-2026-00002',
                'title' => 'WiFi Gedung B Lantai 2 Tidak Terkoneksi',
                'description' => 'Koneksi WiFi di gedung B lantai 2 sangat lambat sejak pagi dan sering terputus. Mengganggu proses upload tugas.',
                'location_building' => 'Gedung B',
                'location_room' => 'Lantai 2',
                'category_id' => 2,
                'priority' => 'sedang',
                'status' => 'baru',
                'ai_category_code' => 'JAR',
                'ai_priority' => 'sedang',
                'ai_confidence' => 88.00,
                'ai_explanation' => 'Keluhan koneksi internet. Kategori Jaringan & Internet.',
                'assigned_to' => null,
                'assigned_at' => null,
                'analyzed_at' => Carbon::now(),
            ],
            // Complaint 3
            [
                'user_id' => $budi->id,
                'ticket_code' => 'CL-2026-00003',
                'title' => 'Pintu Toilet Lantai 1 Rusak',
                'description' => 'Pintu toilet lantai 1 tidak dapat dikunci dan gagang pintu lepas.',
                'location_building' => 'Gedung B',
                'location_room' => 'Lantai 1',
                'category_id' => 3,
                'priority' => 'rendah',
                'status' => 'selesai',
                'ai_category_code' => 'SAN',
                'ai_priority' => 'rendah',
                'ai_confidence' => 92.00,
                'ai_explanation' => 'Kerusakan fasilitas sanitasi.',
                'assigned_to' => $admin->id,
                'assigned_at' => Carbon::now()->subDays(3),
                'resolved_at' => Carbon::now()->subDays(1),
                'analyzed_at' => Carbon::now()->subDays(5),
            ],
            // Complaint 4
            [
                'user_id' => $citra->id,
                'ticket_code' => 'CL-2026-00004',
                'title' => 'Lampu Koridor Lantai 3 Mati',
                'description' => 'Lampu koridor lantai 3 gedung A padam sejak 2 hari lalu. Koridor gelap pada malam hari.',
                'location_building' => 'Gedung A',
                'location_room' => 'Lantai 3',
                'category_id' => 5,
                'priority' => 'sedang',
                'status' => 'dalam-proses',
                'ai_category_code' => 'KEL',
                'ai_priority' => 'sedang',
                'ai_confidence' => 90.00,
                'ai_explanation' => 'Lampu koridor padam. Kategori Kelistrikan.',
                'assigned_to' => $admin->id,
                'assigned_at' => Carbon::now()->subDays(1),
                'analyzed_at' => Carbon::now()->subDays(2),
            ],
            // Complaint 5
            [
                'user_id' => $hames->id,
                'ticket_code' => 'CL-2026-00005',
                'title' => 'Kursi Kuliah Ruang 1.05 Rusak',
                'description' => '3 kursi di ruang 1.05 patah dan tidak bisa digunakan.',
                'location_building' => 'Gedung A',
                'location_room' => 'Ruang 1.05',
                'category_id' => 7,
                'priority' => 'rendah',
                'status' => 'selesai',
                'ai_category_code' => 'FUR',
                'ai_priority' => 'rendah',
                'ai_confidence' => 85.00,
                'ai_explanation' => 'Kerusakan furnitur ruangan.',
                'assigned_to' => $admin->id,
                'assigned_at' => Carbon::now()->subDays(7),
                'resolved_at' => Carbon::now()->subDays(5),
                'analyzed_at' => Carbon::now()->subDays(8),
            ],
        ];

        foreach ($complaints as $complaintData) {
            $complaint = Complaint::updateOrCreate(
                ['ticket_code' => $complaintData['ticket_code']],
                $complaintData
            );
            $this->command->info("Created complaint: {$complaint->ticket_code}");
        }
    }
}
