import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Button from '@/Components/Button';
import { FileText, UserPlus, Users, ChevronRight } from 'lucide-react';

export default function Dashboard({ auth, stats = {}, activity_log = [], admins = [] }) {
    const user = auth?.user || { role: 'developer', name: 'System Developer' };
    
    const breadcrumb = [
        { label: 'Developer Portal', href: '/developer/dashboard' },
        { label: 'Dashboard', href: '/developer/dashboard' }
    ];

    const logs = activity_log || [];

    const totalUsers = stats?.total_users ?? 0;
    const countMahasiswa = stats?.total_mahasiswa ?? 0;
    const countAdmin = stats?.total_admin ?? 0;
    const countDev = stats?.total_developer ?? 0;

    // Donut logic
    const totalDonut = totalUsers || 1;
    const mahasiswaPercent = (countMahasiswa / totalDonut) * 100;
    const adminPercent = (countAdmin / totalDonut) * 100;
    const devPercent = (countDev / totalDonut) * 100;

    const scrollToLogs = () => {
        document.getElementById('activity-log')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={breadcrumb} 
            activeMenu="Dashboard"
        >
            <Head title="Developer Dashboard" />

            {/* Page header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-text mb-1">
                        Dashboard Developer
                    </h1>
                    <p className="text-sm text-text-secondary">
                        Pantau kesehatan sistem, aktivitas pengguna, dan status platform CampusCare AI.
                    </p>
                </div>
                <Button variant="secondary" onClick={scrollToLogs} className="flex items-center w-full lg:w-auto justify-center" style={{ padding: '10px 18px' }}>
                    <FileText size={16} className="mr-2" />
                    Lihat Log Sistem
                </Button>
            </div>

            {/* Stat cards (3 columns) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <StatCard 
                    label="STATUS SISTEM" 
                    value="Normal" 
                    caption="Uptime 99,8% bulan ini" 
                    variant="success"
                />
                <StatCard 
                    label="TOTAL PENGGUNA" 
                    value={totalUsers} 
                    caption={`${countMahasiswa} mahasiswa · ${countAdmin} admin · ${countDev} dev`} 
                    variant="default"
                />
                <StatCard 
                    label="PENYIMPANAN" 
                    value="24%" 
                    caption={
                        <div className="mt-1">
                            <div className="flex justify-between items-center text-xs text-text-secondary mb-1">
                                <span>2,4 GB dari 10 GB</span>
                            </div>
                            <div className="w-full h-1 bg-surface-muted rounded-full overflow-hidden">
                                <div className="h-full bg-[#4F46E5] w-[24%]"></div>
                            </div>
                        </div>
                    } 
                    variant="info"
                />
            </div>

            {/* Kesehatan Sistem Card */}
            <Card className="p-5 mb-6">
                <h2 className="text-base font-semibold text-text mb-1">Kesehatan Sistem</h2>
                <p className="text-sm text-text-secondary mb-4">Status komponen utama CampusCare AI.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {['Database PostgreSQL', 'Modul AI (Gemini)', 'Penyimpanan R2', 'Server Aplikasi'].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2.5 p-3 rounded-lg bg-surface-subtle border border-border">
                            <span className="w-2 h-2 rounded-full bg-[#059669] shrink-0"></span>
                            <div className="min-w-0">
                                <div className="text-sm font-semibold text-text truncate">{item}</div>
                                <div className="text-xs text-[#059669]">Normal</div>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Row: Log Aktivitas + Distribusi Pengguna */}
            <div id="activity-log" className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6 scroll-mt-20">
                <Card className="p-5 lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-semibold text-text">Log Aktivitas Terbaru</h2>
                    </div>
                    <div className="divide-y divide-border">
                        {logs.length === 0 ? (
                            <p className="py-8 text-center text-sm text-text-secondary">
                                Belum ada log aktivitas sistem terbaru.
                            </p>
                        ) : (
                            logs.map((log) => (
                                <div key={log.id} className="py-3 flex gap-3 items-start">
                                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${log.dot || 'bg-primary'}`}></span>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm text-text break-words">{log.text}</div>
                                        <div className="text-xs text-text-secondary mt-1">{log.time}</div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card className="p-5 lg:col-span-1">
                    <h2 className="text-base font-semibold text-text mb-4">Distribusi Pengguna</h2>
                    <div className="flex justify-center mb-4">
                        <div className="relative w-[140px] h-[140px]">
                            <svg viewBox="0 0 42 42" className="w-full h-full -rotate-90">
                                {/* Developer segment (Error) */}
                                <circle cx="21" cy="21" fill="none" r="15.91549430918954" 
                                        stroke="#DC2626" strokeWidth="4.5"
                                        strokeDasharray={`${devPercent} ${100 - devPercent}`}
                                        strokeDashoffset={`-${mahasiswaPercent + adminPercent}`} />
                                {/* Admin segment (Warning) */}
                                <circle cx="21" cy="21" fill="none" r="15.91549430918954" 
                                        stroke="#D97706" strokeWidth="4.5"
                                        strokeDasharray={`${adminPercent} ${100 - adminPercent}`}
                                        strokeDashoffset={`-${mahasiswaPercent}`} />
                                {/* Mahasiswa segment (Indigo) */}
                                <circle cx="21" cy="21" fill="none" r="15.91549430918954" 
                                        stroke="#4F46E5" strokeWidth="4.5"
                                        strokeDasharray={`${mahasiswaPercent} ${100 - mahasiswaPercent}`}
                                        strokeDashoffset="0" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <div className="text-lg font-bold text-text">{totalUsers}</div>
                                <div className="text-[10px] uppercase text-text-secondary">Total</div>
                            </div>
                        </div>
                    </div>
                        <div className="w-full space-y-3">
                            <div className="flex items-center justify-between text-[13px]">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#4F46E5]"></div>
                                    <span className="text-text-secondary">Mahasiswa</span>
                                </div>
                                <span className="font-semibold text-text">{countMahasiswa}</span>
                            </div>
                            <div className="flex items-center justify-between text-[13px]">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#D97706]"></div>
                                    <span className="text-text-secondary">Admin</span>
                                </div>
                                <span className="font-semibold text-text">{countAdmin}</span>
                            </div>
                            <div className="flex items-center justify-between text-[13px]">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#DC2626]"></div>
                                    <span className="text-text-secondary">Developer</span>
                                </div>
                                <span className="font-semibold text-text">{countDev}</span>
                            </div>
                        </div>
                    </Card>
                </div>

            {/* Aksi Cepat */}
            <Card className="p-5">
                <h2 className="text-base font-semibold text-text mb-1">Aksi Cepat</h2>
                <p className="text-sm text-text-secondary mb-4">Akses langsung ke fungsi manajemen pengguna.</p>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <Link href="/developer/users?create=true" className="flex items-center gap-4 p-4 bg-white border border-border rounded-lg hover:border-primary transition-colors group">
                        <div className="w-11 h-11 rounded-lg bg-[#EEF2FF] flex items-center justify-center shrink-0">
                            <UserPlus size={20} className="text-[#4F46E5]" />
                        </div>
                        <div className="flex-1">
                            <div className="text-sm font-semibold text-text">Tambah Admin Baru</div>
                            <div className="text-xs text-text-secondary">Buat akun admin untuk mengelola pengaduan</div>
                        </div>
                        <ChevronRight size={16} className="text-text-secondary group-hover:text-primary" />
                    </Link>
                    <Link href="/developer/users" className="flex items-center gap-4 p-4 bg-white border border-border rounded-lg hover:border-primary transition-colors group">
                        <div className="w-11 h-11 rounded-lg bg-[#EEF2FF] flex items-center justify-center shrink-0">
                            <Users size={20} className="text-[#4F46E5]" />
                        </div>
                        <div className="flex-1">
                            <div className="text-sm font-semibold text-text">Kelola Semua Pengguna</div>
                            <div className="text-xs text-text-secondary">Lihat, filter, dan kelola seluruh akun</div>
                        </div>
                        <ChevronRight size={16} className="text-text-secondary group-hover:text-primary" />
                    </Link>
                </div>
            </Card>

        </AuthenticatedLayout>
    );
}
