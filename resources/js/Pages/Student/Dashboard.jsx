import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { 
    Plus, 
    FileText, 
    Clock, 
    CheckCircle, 
    ArrowRight, 
    MapPin, 
    Check
} from 'lucide-react';
import Button from '@/Components/Button';
import Card from '@/Components/Card';
import Badge from '@/Components/Badge';
import Chip from '@/Components/Chip';
import StatCard from '@/Components/StatCard';
import ProgressBar from '@/Components/ProgressBar';

export default function Dashboard({ auth, stats = {}, latestComplaint, recentComplaints = [] }) {
    const user = auth?.user || { role: 'mahasiswa', name: 'Hames Pratama' };
    
    const breadcrumb = [
        { label: 'Portal Mahasiswa' },
        { label: 'Dashboard', href: '/student/dashboard' }
    ];

    const renderTrend = (text, dotClass) => (
        <span className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`}></span>
            <span className="text-label-sm">{text}</span>
        </span>
    );

    const getStatusInfo = (status) => {
        switch (status) {
            case 'baru': return { label: 'Dalam Tinjauan', variant: 'neutral', borderClass: 'border-l-slate-400', textClass: 'text-text-secondary', progress: 15, step: 1 };
            case 'diverifikasi': return { label: 'Sedang Diproses', variant: 'warning', borderClass: 'border-l-warning', textClass: 'text-warning', progress: 35, step: 2 };
            case 'dalam-proses': return { label: 'Sedang Diproses', variant: 'warning', borderClass: 'border-l-warning', textClass: 'text-warning', progress: 65, step: 3 };
            case 'selesai': return { label: 'Selesai', variant: 'success', borderClass: 'border-l-success', textClass: 'text-success', progress: 100, step: 4 };
            case 'ditolak': return { label: 'Ditolak', variant: 'error', borderClass: 'border-l-error', textClass: 'text-error', progress: 0, step: 0 };
            default: return { label: status, variant: 'neutral', borderClass: 'border-l-border', textClass: 'text-text-secondary', progress: 0, step: 0 };
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 11) return 'Selamat Pagi';
        if (hour < 15) return 'Selamat Siang';
        if (hour < 19) return 'Selamat Sore';
        return 'Selamat Malam';
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const d = new Date(dateString);
        return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={breadcrumb} 
            activeMenu="Dashboard"
        >
            <Head title="Dashboard" />

            {/* SECTION A — Greeting Row */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-headline-lg-mobile lg:text-headline-lg text-text">
                        {getGreeting()}, {user.name ? user.name.split(' ')[0] : 'Mahasiswa'}
                    </h1>
                    <p className="text-body-md text-text-secondary mt-1">
                        Pantau laporan sarana prasarana kampus Anda secara real-time.
                    </p>
                </div>
                <Link href="/student/complaints/create" className="w-full lg:w-auto block">
                    <Button variant="primary" className="w-full lg:w-auto flex items-center justify-center">
                        <Plus size={18} className="mr-2" />
                        Buat Pengaduan
                    </Button>
                </Link>
            </div>

            {/* SECTION B — 3 Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard 
                    label="Total Pengaduan" 
                    value={stats.total ?? 0} 
                    caption="Seluruh laporan tercatat" 
                    variant="default"
                />
                <StatCard 
                    label="Sedang Diproses" 
                    value={stats.in_progress ?? 0} 
                    caption="Dalam penanganan teknisi"
                    variant="warning"
                />
                <StatCard 
                    label="Selesai" 
                    value={stats.resolved ?? 0} 
                    caption="Telah ditangani tuntas"
                    variant="success"
                />
            </div>

            {/* SECTION C — Aduan Terkini */}
            {latestComplaint ? (
                <Card className={`p-4 lg:p-5 mb-8 border-l-[4px] shadow-sm relative overflow-hidden ${getStatusInfo(latestComplaint.status).borderClass}`}>
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4">
                        <div className="flex items-center gap-3">
                            <Badge variant={getStatusInfo(latestComplaint.status).variant}>
                                Aduan Terkini
                            </Badge>
                            <span className="text-label-md text-text-secondary font-medium">{latestComplaint.ticket_code}</span>
                        </div>
                        <Link href={`/student/complaints/${latestComplaint.ticket_code || latestComplaint.id}`} className="text-label-lg font-semibold text-primary hover:text-primary-hover transition-colors flex items-center gap-1">
                            Lihat Detail <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="mb-6">
                        <h2 className="text-headline-sm text-text mb-1.5">
                            {latestComplaint.title}
                        </h2>
                        <div className="flex items-center gap-1.5 text-body-md text-text-secondary">
                            <MapPin size={14} className="shrink-0" />
                            <span>{latestComplaint.location_building} · {latestComplaint.location_room} · {latestComplaint.assignee ? `Penanganan oleh ${latestComplaint.assignee.name}` : 'Menunggu ditugaskan'}</span>
                        </div>
                    </div>

                    <div className="bg-surface-subtle rounded-card p-4 mb-4 border border-border">
                        <div className="flex justify-between items-center mb-3">
                            <span className={`text-label-lg font-semibold ${getStatusInfo(latestComplaint.status).textClass}`}>
                                Status: {getStatusInfo(latestComplaint.status).label}
                            </span>
                            <span className="text-label-lg font-semibold text-text">
                                {getStatusInfo(latestComplaint.status).progress}% Selesai
                            </span>
                        </div>
                        
                        <ProgressBar progress={getStatusInfo(latestComplaint.status).progress} variant="primary" className="mb-3" />
                    </div>

                    <p className="text-body-sm text-text-secondary">
                        {latestComplaint.status === 'baru' ? 'Pengaduan Anda sedang menunggu verifikasi oleh admin.' : 'Dokumentasi analisis AI untuk penentuan unit kerja lebih cepat.'}
                    </p>
                </Card>
            ) : (
                <Card className="p-8 mb-8 text-center flex flex-col items-center justify-center border-dashed">
                    <FileText size={32} className="text-text-secondary mb-3" />
                    <h3 className="text-headline-sm text-text mb-1">Belum Ada Pengaduan</h3>
                    <p className="text-body-md text-text-secondary mb-4">Anda belum membuat laporan kerusakan atau masalah fasilitas.</p>
                    <Link href="/student/complaints/create">
                        <Button variant="outline">Mulai Buat Pengaduan</Button>
                    </Link>
                </Card>
            )}

            {/* SECTION D — Aduan Terakhir list */}
            <div>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-headline-sm text-text">Aduan Terakhir</h2>
                    <Link href="/student/complaints" className="text-label-lg font-semibold text-primary hover:text-primary-hover transition-colors">
                        Lihat Semua
                    </Link>
                </div>

                <div className="bg-surface-card border border-border rounded-card overflow-hidden">
                    {recentComplaints.length > 0 ? (
                        recentComplaints.map((item, index) => (
                            <div key={item.id} className={`flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4 hover:bg-surface-subtle transition-colors ${index !== recentComplaints.length - 1 ? 'border-b border-border' : ''}`}>
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="text-body-lg font-medium text-text">{item.title}</h3>
                                        <Chip>{item.category?.name || 'Umum'}</Chip>
                                    </div>
                                    <span className="text-body-md text-text-secondary">{item.location_building} · {item.location_room}</span>
                                </div>
                                <div className="flex flex-row lg:flex-row items-center justify-between lg:justify-end gap-4 lg:gap-8 w-full lg:w-auto">
                                    <div className="flex items-center gap-4">
                                        <Badge variant={getStatusInfo(item.status).variant} className="shrink-0">{getStatusInfo(item.status).label}</Badge>
                                        <span className="text-body-md text-text-secondary hidden lg:block">{formatDate(item.created_at)}</span>
                                    </div>
                                    <Link href={`/student/complaints/${item.ticket_code || item.id}`} className="text-label-lg font-semibold text-primary hover:text-primary-hover whitespace-nowrap">
                                        Detail &rarr;
                                    </Link>
                                </div>
                                <span className="text-body-md text-text-secondary block lg:hidden">{formatDate(item.created_at)}</span>
                            </div>
                        ))
                    ) : (
                        <div className="p-8 text-center text-text-secondary">
                            Belum ada aduan.
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
