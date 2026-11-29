import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import Badge from '@/Components/Badge';
import { Server, Database, Cloud, Activity, RefreshCcw, Layers, Users, FileText, Tag, Paperclip } from 'lucide-react';

export default function System({ auth, systemInfo = {}, counts = {} }) {
    const user = auth?.user || { role: 'developer', name: 'Developer Admin', nim: 'DEV-001' };
    const [clearingCache, setClearingCache] = useState(false);

    const breadcrumb = [
        { label: 'Developer Portal', href: '/developer/dashboard' },
        { label: 'Sistem', href: '/developer/system' }
    ];

    const handleClearCache = () => {
        setClearingCache(true);
        router.post('/developer/system/clear-cache', {}, {
            preserveScroll: true,
            onFinish: () => setClearingCache(false),
        });
    };

    return (
        <AuthenticatedLayout user={user} breadcrumb={breadcrumb} activeMenu="Sistem">
            <Head title="Pengaturan Sistem - Developer Portal" />

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text">Pengaturan Sistem</h1>
                    <p className="text-text-secondary mt-1 text-sm">
                        Konfigurasi runtime, status penyimpanan, dan pemeliharaan cache platform CampusCare AI.
                    </p>
                </div>
                <Button
                    variant="secondary"
                    onClick={handleClearCache}
                    disabled={clearingCache}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 shrink-0"
                >
                    <RefreshCcw size={15} className={clearingCache ? 'animate-spin' : ''} />
                    {clearingCache ? 'Membersihkan...' : 'Bersihkan Cache Aplikasi'}
                </Button>
            </div>

            {/* Live Record Counts */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                <Card className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                        <Users size={18} />
                    </div>
                    <div className="min-w-0">
                        <div className="text-xs text-text-secondary font-medium">Pengguna</div>
                        <div className="text-xl font-bold text-text tabular-nums">{counts.users ?? 0}</div>
                    </div>
                </Card>
                <Card className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <FileText size={18} />
                    </div>
                    <div className="min-w-0">
                        <div className="text-xs text-text-secondary font-medium">Pengaduan</div>
                        <div className="text-xl font-bold text-text tabular-nums">{counts.complaints ?? 0}</div>
                    </div>
                </Card>
                <Card className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <Tag size={18} />
                    </div>
                    <div className="min-w-0">
                        <div className="text-xs text-text-secondary font-medium">Kategori</div>
                        <div className="text-xl font-bold text-text tabular-nums">{counts.categories ?? 0}</div>
                    </div>
                </Card>
                <Card className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Paperclip size={18} />
                    </div>
                    <div className="min-w-0">
                        <div className="text-xs text-text-secondary font-medium">Lampiran</div>
                        <div className="text-xl font-bold text-text tabular-nums">{counts.attachments ?? 0}</div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column (Main Runtime Info) */}
                <div className="lg:col-span-2">
                    <Card padding="none">
                        <div className="p-5 border-b border-border flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-bold text-text">
                                <Activity size={18} className="text-primary" />
                                Informasi Server & Runtime
                            </div>
                            <Badge variant="success" className="uppercase">{systemInfo.app_env || 'production'}</Badge>
                        </div>
                        <div className="divide-y divide-border text-sm">
                            {[
                                { label: 'Versi Aplikasi', value: systemInfo.app_version || '1.0.0', icon: Layers },
                                { label: 'Framework (Laravel)', value: systemInfo.laravel_version || '-', icon: Server },
                                { label: 'PHP Version', value: systemInfo.php_version || '-', icon: Server },
                                { label: 'Database', value: systemInfo.database || '-', icon: Database },
                                { label: 'Storage Disk', value: systemInfo.storage || '-', icon: Cloud },
                                { label: 'Cache Driver', value: systemInfo.cache_driver || '-', icon: RefreshCcw },
                                { label: 'Queue Driver', value: systemInfo.queue_driver || '-', icon: Activity },
                            ].map((row) => {
                                const Icon = row.icon;
                                return (
                                    <div key={row.label} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
                                        <span className="font-medium text-text-secondary flex items-center gap-2">
                                            <Icon size={14} className="shrink-0" />
                                            {row.label}
                                        </span>
                                        <span className="font-bold text-text break-all">{row.value}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                </div>

                {/* Right Column (Cache Maintenance Card) */}
                <div className="space-y-6">
                    <Card className="p-5 sm:p-6">
                        <h2 className="text-base font-bold text-text mb-2 flex items-center gap-2">
                            <RefreshCcw size={17} className="text-primary" />
                            Optimalisasi Cache
                        </h2>
                        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-5">
                            Dashboard, ringkasan statistik, daftar kategori, dan landing page di-cache secara otomatis agar navigasi cepat. Gunakan tombol di bawah bila Anda baru mengubah data langsung melalui database.
                        </p>
                        <Button
                            variant="primary"
                            onClick={handleClearCache}
                            disabled={clearingCache}
                            className="w-full flex items-center justify-center gap-2"
                        >
                            <RefreshCcw size={15} className={clearingCache ? 'animate-spin' : ''} />
                            {clearingCache ? 'Membersihkan Cache...' : 'Bersihkan Cache Sekarang'}
                        </Button>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
