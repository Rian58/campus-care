import React, { useState, useCallback, useEffect, useRef } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { usePortalLabel } from '@/utils/portalLabel';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import Input from '@/Components/Input';
import Dropdown from '@/Components/Dropdown';
import Pagination from '@/Components/Pagination';
import { 
    Search, 
    FileText, 
    AlertCircle, 
    Clock, 
    CheckCircle2, 
    AlertTriangle,
    Eye
} from 'lucide-react';

export default function ComplaintManagement({ auth, complaints, stats, filters }) {
    const portalLabel = usePortalLabel();
    const { url } = usePage();
    const basePath = (url || '/admin/complaints').split('?')[0];

    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [priority, setPriority] = useState(filters?.priority || '');
    const searchTimerRef = useRef(null);

    // Sinkronkan state lokal saat URL / filters props berubah dari luar (navigasi/back/forward)
    useEffect(() => {
        setSearch(filters?.search || '');
        setStatus(filters?.status || '');
        setPriority(filters?.priority || '');
    }, [filters?.search, filters?.status, filters?.priority]);

    useEffect(() => () => {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    }, []);
    
    /**
     * Navigasi ke halaman yang sama dengan filter aktif.
     * Menggunakan parameter eksplisit (overrides) agar tidak bergantung pada stale closure state.
     */
    const applyFilter = useCallback((overrides = {}) => {
        const params = {
            search:   overrides.search   !== undefined ? overrides.search   : search,
            status:   overrides.status   !== undefined ? overrides.status   : status,
            priority: overrides.priority !== undefined ? overrides.priority : priority,
        };
        // Hapus key yang kosong agar URL tetap bersih
        Object.keys(params).forEach(k => { if (!params[k]) delete params[k]; });
        router.get(basePath, params, { preserveState: true, preserveScroll: true, replace: true });
    }, [basePath, search, status, priority]);

    const handleSearchChange = (val) => {
        setSearch(val);
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => {
            applyFilter({ search: val });
        }, 350);
    };

    const handleSearchKeyDown = (e) => {
        if (e.key === 'Enter') {
            if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
            applyFilter({ search });
        }
    };

    const handleStatusChange = (val) => {
        setStatus(val);
        applyFilter({ status: val });
    };

    const handlePriorityChange = (val) => {
        setPriority(val);
        applyFilter({ priority: val });
    };

    const handleResetFilter = () => {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        setSearch('');
        setStatus('');
        setPriority('');
        router.get(basePath, {}, { preserveState: true, replace: true });
    };



    const getPriorityVariant = (priority) => {
        switch(priority?.toLowerCase()) {
            case 'tinggi': return 'error';
            case 'sedang': return 'warning';
            case 'rendah': return 'success';
            default: return 'neutral';
        }
    };

    const getStatusVariant = (status) => {
        switch(status?.toLowerCase()) {
            case 'baru': return 'error';
            case 'diverifikasi': return 'info';
            case 'dalam-proses': return 'warning';
            case 'selesai': return 'success';
            case 'ditolak': return 'neutral';
            default: return 'neutral';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(dateString));
    };

    return (
        <AuthenticatedLayout
            user={auth?.user}
            breadcrumb={[
                { label: portalLabel },
                { label: 'Pengaduan' }
            ]}
            activeMenu="Pengaduan"
        >
            <Head title="Kelola Pengaduan" />
            
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-text">Kelola Pengaduan</h1>
                <p className="text-sm text-text-secondary mt-1">
                    Pantau, tinjau, dan perbarui status seluruh pengaduan mahasiswa.
                </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
                <StatCard label="Total" value={stats.semua} 
                          caption="Semua pengaduan" variant="default" />
                <StatCard label="Baru" value={stats.baru} 
                          caption="Belum diverifikasi" variant="warning" />
                <StatCard label="Prioritas Tinggi" value={stats.prioritas_tinggi} 
                          caption="Perlu segera" variant="error" />
                <StatCard label="Dalam Proses" value={stats.dalam_proses} 
                          caption="Sedang ditangani" variant="info" />
                <StatCard label="Selesai" value={stats.selesai} 
                          caption="Tuntas" variant="success" />
            </div>

            <Card padding="none">
                <div className="p-5 border-b border-border flex flex-col md:flex-row gap-3 justify-between items-center bg-surface-muted/30">
                    <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3 flex-1">
                        <Input 
                            icon={<Search size={16} />}
                            placeholder="Cari tiket, judul, atau NIM..."
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            className="w-full sm:w-64"
                        />
                        <div className="w-full sm:w-44">
                            <Dropdown
                                value={status}
                                onChange={handleStatusChange}
                                options={[
                                    { value: '', label: 'Semua Status' },
                                    { value: 'baru', label: 'Baru' },
                                    { value: 'diverifikasi', label: 'Diverifikasi' },
                                    { value: 'dalam-proses', label: 'Dalam Proses' },
                                    { value: 'selesai', label: 'Selesai' },
                                    { value: 'ditolak', label: 'Ditolak' }
                                ]}
                                placeholder="Semua Status"
                            />
                        </div>
                        <div className="w-full sm:w-44">
                            <Dropdown
                                value={priority}
                                onChange={handlePriorityChange}
                                options={[
                                    { value: '', label: 'Semua Prioritas' },
                                    { value: 'tinggi', label: 'Tinggi' },
                                    { value: 'sedang', label: 'Sedang' },
                                    { value: 'rendah', label: 'Rendah' }
                                ]}
                                placeholder="Semua Prioritas"
                            />
                        </div>
                    </div>
                    {(search || status || priority) && (
                        <Button onClick={handleResetFilter} variant="ghost" className="w-full md:w-auto shrink-0">
                            Reset Filter
                        </Button>
                    )}
                </div>

                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-surface-muted border-b border-border text-text-secondary uppercase text-[11px] font-bold tracking-wider">
                            <tr>
                                <th className="p-4 pl-6">ID Tiket / Tanggal</th>
                                <th className="p-4">Pengadu</th>
                                <th className="p-4">Kategori Kendala</th>
                                <th className="p-4">Status & Prioritas</th>
                                <th className="p-4 pr-6 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border bg-white">
                            {complaints.data.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-text-secondary">
                                        <div className="flex flex-col items-center justify-center">
                                            <FileText size={32} className="text-border mb-3" />
                                            <p className="text-base font-medium text-text">Tidak ada pengaduan ditemukan</p>
                                            <p className="text-sm mt-1">Coba ubah kata kunci pencarian atau filter status.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                complaints.data.map(complaint => (
                                    <tr key={complaint.id} className="hover:bg-surface-subtle transition-colors">
                                        <td className="p-4 pl-6">
                                            <div className="font-bold text-text">{complaint.ticket_code}</div>
                                            <div className="text-xs text-text-secondary mt-0.5">{formatDate(complaint.created_at)}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-medium text-text">{complaint.user?.name}</div>
                                            <div className="text-xs text-text-secondary mt-0.5">{complaint.user?.nim}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="text-text max-w-[200px] truncate" title={complaint.title}>{complaint.title}</div>
                                            <div className="text-xs text-text-secondary mt-0.5 truncate max-w-[200px]">{complaint.category?.name || complaint.category_display || 'Kategori Umum'}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col gap-1.5 items-start">
                                                <Badge variant={getStatusVariant(complaint.status)} className="capitalize">
                                                    {complaint.status}
                                                </Badge>
                                                {(complaint.priority || complaint.priority_display) && (
                                                    <Badge variant={getPriorityVariant(complaint.priority || complaint.priority_display)} className="capitalize">
                                                        {complaint.priority || complaint.priority_display}
                                                    </Badge>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 pr-6 text-right">
                                            <Link href={`/admin/complaints/${complaint.ticket_code || complaint.id}`}>
                                                <Button variant="secondary" size="sm" className="gap-1.5">
                                                    <Eye size={14} /> Detail
                                                </Button>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-border bg-white">
                    {complaints.data.length === 0 ? (
                        <div className="p-8 text-center text-text-secondary">
                            <FileText size={32} className="text-border mb-3 mx-auto" />
                            <p className="text-sm font-medium text-text">Tidak ada pengaduan ditemukan</p>
                            <p className="text-xs mt-1">Coba ubah kata kunci pencarian atau filter status.</p>
                        </div>
                    ) : (
                        complaints.data.map(complaint => (
                            <div key={complaint.id} className="p-4 flex flex-col gap-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <span className="text-xs font-bold text-primary block">{complaint.ticket_code}</span>
                                        <span className="text-[11px] text-text-secondary">{formatDate(complaint.created_at)}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                        <Badge variant={getStatusVariant(complaint.status)} className="capitalize">
                                            {complaint.status}
                                        </Badge>
                                        {(complaint.priority || complaint.priority_display) && (
                                            <Badge variant={getPriorityVariant(complaint.priority || complaint.priority_display)} className="capitalize">
                                                {complaint.priority || complaint.priority_display}
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                <div className="min-w-0">
                                    <h3 className="text-sm font-bold text-text line-clamp-2">{complaint.title}</h3>
                                    <p className="text-xs text-text-secondary mt-1 truncate">
                                        {complaint.category?.name || complaint.category_display || 'Kategori Umum'}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                                    <div className="text-xs text-text-secondary min-w-0 truncate">
                                        <span className="font-medium text-text">{complaint.user?.name}</span>
                                        {complaint.user?.nim ? ` • ${complaint.user.nim}` : ''}
                                    </div>
                                    <Link href={`/admin/complaints/${complaint.ticket_code || complaint.id}`} className="shrink-0">
                                        <Button variant="secondary" size="sm" className="gap-1.5">
                                            <Eye size={14} /> Detail
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                
                {complaints.links && complaints.links.length > 3 && (
                    <div className="p-5 border-t border-border bg-surface-muted/20">
                        <Pagination links={complaints.links} />
                    </div>
                )}
            </Card>
        </AuthenticatedLayout>
    );
}
