import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { 
    Search, 
    Plus, 
    Wind, 
    Wifi, 
    Droplet, 
    Brush, 
    Zap, 
    Monitor, 
    Armchair, 
    FileText, 
    Calendar, 
    Inbox 
} from 'lucide-react';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Button from '@/Components/Button';
import Badge from '@/Components/Badge';
import Input from '@/Components/Input';
import Dropdown from '@/Components/Dropdown';

export default function MyComplaints({ auth, complaints, stats }) {
    const user = auth?.user || { role: 'mahasiswa' };
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState('all'); // all, sedang-diproses, dalam-tinjauan, selesai
    const [sort, setSort] = useState('terbaru');

    const getIconForCategory = (code) => {
        switch (code) {
            case 'FAC': return <Wind size={20} className="text-[#64748B]" />;
            case 'JAR': return <Wifi size={20} className="text-[#64748B]" />;
            case 'SAN': return <Droplet size={20} className="text-[#64748B]" />;
            case 'KEB': return <Brush size={20} className="text-[#64748B]" />;
            case 'KEL': return <Zap size={20} className="text-[#64748B]" />;
            case 'PRK': return <Monitor size={20} className="text-[#64748B]" />;
            case 'FUR': return <Armchair size={20} className="text-[#64748B]" />;
            default: return <FileText size={20} className="text-[#64748B]" />;
        }
    };

    const getStatusInfo = (status) => {
        switch (status) {
            case 'baru':
                return { label: 'Dalam Tinjauan', badgeClass: 'bg-[#F1F5F9] text-[#64748B]', progress: 15 };
            case 'diverifikasi':
                return { label: 'Sedang Diproses', badgeClass: 'bg-[#FEF3C7] text-[#D97706]', progress: 35 };
            case 'dalam-proses':
                return { label: 'Sedang Diproses', badgeClass: 'bg-[#FEF3C7] text-[#D97706]', progress: 65 };
            case 'selesai':
                return { label: 'Selesai', badgeClass: 'bg-[#ECFDF5] text-[#059669]', progress: 100 };
            case 'ditolak':
                return { label: 'Ditolak', badgeClass: 'bg-[#FEE2E2] text-[#DC2626]', progress: 0 };
            default:
                return { label: status, badgeClass: 'bg-[#F1F5F9] text-[#64748B]', progress: 0 };
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
        return `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()}`;
    };

    // Filter & sort complaints data
    const filteredComplaints = useMemo(() => {
        const filtered = (complaints?.data || []).filter(complaint => {
            if (search) {
                const searchLower = search.toLowerCase();
                const matchTitle = complaint.title?.toLowerCase().includes(searchLower);
                const matchCode = complaint.ticket_code?.toLowerCase().includes(searchLower);
                if (!matchTitle && !matchCode) return false;
            }

            if (activeFilter === 'sedang-diproses') {
                return ['diverifikasi', 'dalam-proses'].includes(complaint.status);
            }
            if (activeFilter === 'dalam-tinjauan') {
                return complaint.status === 'baru';
            }
            if (activeFilter === 'selesai') {
                return complaint.status === 'selesai';
            }
            
            return true;
        });

        const priorityWeight = { tinggi: 3, sedang: 2, rendah: 1 };

        return [...filtered].sort((a, b) => {
            if (sort === 'terlama') {
                return new Date(a.created_at) - new Date(b.created_at);
            }
            if (sort === 'prioritas') {
                const wA = priorityWeight[(a.priority || a.ai_priority || '').toLowerCase()] || 0;
                const wB = priorityWeight[(b.priority || b.ai_priority || '').toLowerCase()] || 0;
                if (wB !== wA) return wB - wA;
            }
            return new Date(b.created_at) - new Date(a.created_at);
        });
    }, [complaints, search, activeFilter, sort]);

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={[{ label: 'Portal Mahasiswa' }, { label: 'Pengaduan Saya' }]} 
            activeMenu="Pengaduan Saya"
        >
            <Head title="Pengaduan Saya" />

            <div className="max-w-[1080px] mx-auto px-4 lg:px-0">
                
                {/* SECTION 1 — PAGE HEADER */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-text">Pengaduan Saya</h1>
                        <p className="text-sm text-text-secondary mt-1">
                            Pantau semua pengaduan yang Anda kirim dan status penanganannya.
                        </p>
                    </div>
                    <Link href="/student/complaints/create" className="w-full lg:w-auto shrink-0">
                        <Button className="w-full lg:w-auto gap-2">
                            <Plus size={16} />
                            Buat Pengaduan Baru
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                    <StatCard 
                        label="TOTAL PENGADUAN" 
                        value={stats?.total || 0} 
                        caption="Sejak bergabung" 
                        variant="default" 
                    />
                    <StatCard 
                        label="SEDANG DIPROSES" 
                        value={stats?.in_progress || 0} 
                        caption="Dalam penanganan teknisi" 
                        variant="warning" 
                    />
                    <StatCard 
                        label="SELESAI" 
                        value={stats?.resolved || 0} 
                        caption="Telah ditangani tuntas" 
                        variant="success" 
                    />
                </div>

                {/* SECTION 3 — FILTER & SEARCH BAR */}
                <Card padding="sm" overflow="visible" className="mb-5 flex flex-col lg:flex-row gap-3 items-center">
                    {/* Search */}
                    <div className="w-full flex-1 min-w-[200px]">
                        <Input 
                            icon={<Search size={16} />}
                            placeholder="Cari berdasarkan judul atau tiket..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    
                    {/* Filter Chips */}
                    <div className="w-full lg:w-auto flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide shrink-0">
                        <Button 
                            variant={activeFilter === 'all' ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={() => setActiveFilter('all')}
                        >
                            Semua
                        </Button>
                        <Button 
                            variant={activeFilter === 'sedang-diproses' ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={() => setActiveFilter('sedang-diproses')}
                        >
                            Sedang Diproses
                        </Button>
                        <Button 
                            variant={activeFilter === 'dalam-tinjauan' ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={() => setActiveFilter('dalam-tinjauan')}
                        >
                            Dalam Tinjauan
                        </Button>
                        <Button 
                            variant={activeFilter === 'selesai' ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={() => setActiveFilter('selesai')}
                        >
                            Selesai
                        </Button>
                    </div>

                    {/* Sort */}
                    <div className="w-full lg:w-48 shrink-0 relative z-10">
                        <Dropdown 
                            options={[
                                { value: 'terbaru', label: 'Urutkan: Terbaru' },
                                { value: 'terlama', label: 'Urutkan: Terlama' },
                                { value: 'prioritas', label: 'Urutkan: Prioritas' },
                            ]}
                            value={sort}
                            onChange={(val) => setSort(val)}
                        />
                    </div>
                </Card>

                {/* SECTION 4 & 5 — COMPLAINT LIST & EMPTY STATE */}
                <div className="flex flex-col gap-3">
                    {filteredComplaints.length > 0 ? (
                        filteredComplaints.map(complaint => {
                            const statusInfo = getStatusInfo(complaint.status);
                            return (
                                <Link href={`/student/complaints/${complaint.ticket_code || complaint.id}`} key={complaint.id}>
                                    <Card className="hover:border-primary cursor-pointer group">
                                        <div className="flex flex-col lg:flex-row gap-4">
                                            {/* Icon */}
                                            <div className="w-11 h-11 shrink-0 bg-surface-muted border border-border rounded-lg flex items-center justify-center">
                                                {getIconForCategory(complaint.ai_category_code || complaint.category?.code)}
                                            </div>
                                            
                                            {/* Content */}
                                            <div className="flex-1">
                                                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3 lg:gap-4">
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-start gap-3 lg:hidden mb-2">
                                                            <div className="font-semibold text-[15px] text-text line-clamp-2">
                                                                {complaint.title}
                                                            </div>
                                                            <div className={`shrink-0 px-2.5 py-1 rounded-md text-[11px] font-semibold ${statusInfo.badgeClass}`}>
                                                                {statusInfo.label}
                                                            </div>
                                                        </div>
                                                        <div className="hidden lg:block font-bold text-base text-text line-clamp-1">
                                                            {complaint.title}
                                                        </div>
                                                        
                                                        <div className="text-[13px] text-text-secondary mt-1.5">
                                                            <span className="font-medium text-text">{complaint.ticket_code}</span> · {complaint.category_display || '-'} · {complaint.location_building}
                                                        </div>
                                                        
                                                        <div className="flex items-center gap-1.5 text-xs text-text-secondary mt-1.5">
                                                            <Calendar size={12} />
                                                            Dibuat {formatDate(complaint.created_at)}
                                                        </div>
                                                    </div>
                                                    <div className={`hidden lg:block shrink-0 px-2.5 py-1 rounded-md text-[11px] font-semibold ${statusInfo.badgeClass}`}>
                                                        {statusInfo.label}
                                                    </div>
                                                </div>

                                                <div className="mt-4 pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                    <div className="text-xs text-text-secondary">
                                                        Teknisi: <span className="font-medium text-text">{complaint.assignee?.name || 'Belum ditugaskan'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-4 justify-between sm:justify-end">
                                                        <div className="hidden lg:flex items-center gap-2">
                                                            <div className="w-24 h-1.5 bg-surface-muted rounded-full overflow-hidden">
                                                                <div 
                                                                    className="h-full bg-primary rounded-full transition-all duration-500" 
                                                                    style={{ width: `${statusInfo.progress}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="text-xs text-text-secondary font-medium w-[3ch]">{statusInfo.progress}%</span>
                                                        </div>
                                                        <div className="text-sm font-semibold text-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                                            Detail →
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })
                    ) : (
                        <Card className="px-5 py-[60px] text-center flex flex-col items-center">
                            <div className="text-border mb-4">
                                <Inbox size={48} strokeWidth={1.5} />
                            </div>
                            <h3 className="text-base font-bold text-text mb-1">Belum Ada Pengaduan</h3>
                            <p className="text-[13px] text-text-secondary max-w-[320px] mb-5">
                                {search || activeFilter !== 'all' 
                                    ? 'Tidak ada pengaduan yang sesuai dengan filter atau pencarian Anda.' 
                                    : 'Mulai buat pengaduan pertama Anda untuk melaporkan kendala fasilitas kampus.'}
                            </p>
                            {search || activeFilter !== 'all' ? (
                                <Button 
                                    variant="secondary"
                                    onClick={() => { setSearch(''); setActiveFilter('all'); }}
                                >
                                    Hapus Filter
                                </Button>
                            ) : (
                                <Link href="/student/complaints/create">
                                    <Button>
                                        + Buat Pengaduan
                                    </Button>
                                </Link>
                            )}
                        </Card>
                    )}
                </div>

                {/* SECTION 6 — PAGINATION */}
                {complaints?.links && complaints.data.length > 0 && (
                    <div className="mt-6 flex flex-col lg:flex-row items-center justify-between gap-4 mb-8">
                        <div className="text-[13px] text-[#64748B]">
                            Menampilkan {complaints.from}–{complaints.to} dari {complaints.total} pengaduan
                        </div>
                        <div className="flex items-center gap-1 bg-white border border-[#E2E8F0] rounded-[8px] p-1 max-w-full overflow-x-auto">
                            {complaints.links.map((link, index) => {
                                const isPrevious = index === 0;
                                const isNext = index === complaints.links.length - 1;
                                
                                let label = link.label;
                                if (isPrevious) label = '‹ Sebelumnya';
                                if (isNext) label = 'Berikutnya ›';

                                if (!link.url) {
                                    return (
                                        <div 
                                            key={index}
                                            className="px-3 py-1.5 text-[13px] font-medium text-[#94A3B8] cursor-not-allowed"
                                            dangerouslySetInnerHTML={{ __html: label }}
                                        />
                                    );
                                }

                                return (
                                    <Link 
                                        key={index}
                                        href={link.url}
                                        preserveScroll
                                        className={`px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors ${
                                            link.active 
                                            ? 'bg-[#4F46E5] text-white' 
                                            : 'text-[#475569] hover:bg-[#F8FAFC]'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: label }}
                                    />
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
