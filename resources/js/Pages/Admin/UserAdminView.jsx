import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { usePortalLabel } from '@/utils/portalLabel';
import { useConfirm } from '@/Components/ConfirmDialog';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import Input from '@/Components/Input';
import Dropdown from '@/Components/Dropdown';
import Pagination from '@/Components/Pagination';
import { 
    Search, Download, Users, UserCheck, UserX, UserPlus,
    Eye, Key, Trash2
} from 'lucide-react';

export default function UserAdminView({ auth, users, stats, filters, filterOptions = {} }) {
    const portalLabel = usePortalLabel();
    const confirmDialog = useConfirm();
    const [search, setSearch] = useState(filters?.search || '');
    const [prodi, setProdi] = useState(filters?.prodi || 'all');
    const [angkatan, setAngkatan] = useState(filters?.angkatan ? String(filters.angkatan) : 'all');
    const [statusFilter, setStatusFilter] = useState(filters?.is_active ?? 'all');
    const searchTimerRef = useRef(null);

    // Sinkronkan state lokal saat URL / props filters berubah (Back/Forward atau Reset)
    useEffect(() => {
        setSearch(filters?.search || '');
        setProdi(filters?.prodi || 'all');
        setAngkatan(filters?.angkatan ? String(filters.angkatan) : 'all');
        setStatusFilter(filters?.is_active ?? 'all');
    }, [filters?.search, filters?.prodi, filters?.angkatan, filters?.is_active]);

    /**
     * Terapkan filter dengan parameter eksplisit (overrides) agar tidak pernah
     * membaca stale closure React saat dropdown atau search berubah.
     */
    const applyFilter = useCallback((overrides = {}) => {
        const nextSearch    = overrides.search    !== undefined ? overrides.search    : search;
        const nextProdi     = overrides.prodi     !== undefined ? overrides.prodi     : prodi;
        const nextAngkatan  = overrides.angkatan  !== undefined ? overrides.angkatan  : angkatan;
        const nextStatus    = overrides.is_active !== undefined ? overrides.is_active : statusFilter;

        const params = {};
        if (nextSearch) params.search = nextSearch;
        if (nextProdi && nextProdi !== 'all') params.prodi = nextProdi;
        if (nextAngkatan && nextAngkatan !== 'all') params.angkatan = nextAngkatan;
        if (nextStatus !== undefined && nextStatus !== 'all' && nextStatus !== '') params.is_active = nextStatus;

        router.get('/admin/users', params, { preserveState: true, preserveScroll: true, replace: true });
    }, [search, prodi, angkatan, statusFilter]);

    const handleSearchChange = (val) => {
        setSearch(val);
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => {
            applyFilter({ search: val });
        }, 350);
    };

    useEffect(() => () => {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    }, []);

    const handleResetFilter = () => {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        setSearch('');
        setProdi('all');
        setAngkatan('all');
        setStatusFilter('all');
        router.get('/admin/users', {}, { preserveState: true, replace: true });
    };

    const prodiDropdownOptions = useMemo(() => {
        const defaults = ['Teknik Informatika', 'Sistem Informasi', 'Teknik Elektro', 'Manajemen', 'Akuntansi'];
        const merged = Array.from(new Set([...(filterOptions.prodis || []), ...defaults]));
        return [{ value: 'all', label: 'Prodi: Semua' }, ...merged.map(p => ({ value: p, label: p }))];
    }, [filterOptions.prodis]);

    const angkatanDropdownOptions = useMemo(() => {
        const defaults = ['2025', '2024', '2023', '2022', '2021'];
        const merged = Array.from(new Set([...(filterOptions.angkatans || []), ...defaults])).sort((a, b) => b.localeCompare(a));
        return [{ value: 'all', label: 'Angkatan: Semua' }, ...merged.map(y => ({ value: y, label: y }))];
    }, [filterOptions.angkatans]);

    const toggleStatus = async (user) => {
        const confirmed = await confirmDialog({
            title: `Konfirmasi Status`,
            message: `Apakah Anda yakin ingin ${user.is_active ? 'menonaktifkan' : 'mengaktifkan'} pengguna ini?`,
            confirmText: 'Ya, Lanjutkan',
            variant: user.is_active ? 'danger' : 'primary'
        });
        if (confirmed) {
            router.patch(`/admin/users/${user.id}/toggle-active`);
        }
    };

    const resetPassword = async (user) => {
        const confirmed = await confirmDialog({
            title: 'Reset Password',
            message: 'Apakah Anda yakin ingin me-reset password pengguna ini?',
            confirmText: 'Ya, Reset',
            variant: 'danger'
        });
        if (confirmed) {
            router.post(`/admin/users/${user.id}/reset-password`);
        }
    };

    const handleExport = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (prodi && prodi !== 'all') params.set('prodi', prodi);
        if (angkatan && angkatan !== 'all') params.set('angkatan', angkatan);
        if (statusFilter !== undefined && statusFilter !== 'all' && statusFilter !== '') {
            params.set('is_active', statusFilter);
        }
        const queryString = params.toString();
        window.location.assign(`/admin/users/export${queryString ? `?${queryString}` : ''}`);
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
                { label: 'Pengguna' }
            ]}
            activeMenu="Pengguna"
        >
            <Head title="Kelola Pengguna" />
            
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-text">Kelola Pengguna</h1>
                    <p className="text-sm text-text-secondary mt-1">
                        Kelola akun mahasiswa yang terdaftar di CampusCare AI.
                    </p>
                </div>
                <Button variant="secondary" onClick={handleExport} className="w-full lg:w-auto gap-2 shrink-0">
                    <Download size={16} /> Ekspor Data
                </Button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard 
                    label="Total Pengguna" 
                    value={stats.total} 
                    caption="Mahasiswa terdaftar"
                    variant="default"
                    icon={<Users size={18} />}
                />
                <StatCard 
                    label="Akun Aktif" 
                    value={stats.active} 
                    caption="Dapat mengakses sistem"
                    variant="success"
                    icon={<UserCheck size={18} />}
                />
                <StatCard 
                    label="Akun Nonaktif" 
                    value={stats.inactive} 
                    caption="Akses dinonaktifkan"
                    variant="warning"
                    icon={<UserX size={18} />}
                />
                <StatCard 
                    label="Pendaftaran Baru" 
                    value={stats.new_this_week} 
                    caption="7 hari terakhir"
                    variant="info"
                    icon={<UserPlus size={18} />}
                />
            </div>

            {/* Filters */}
            <Card padding="sm" overflow="visible" className="mb-5 flex flex-col md:flex-row gap-3 items-center">
                <div className="w-full flex-1 min-w-[200px]">
                    <Input 
                        icon={<Search size={16} />}
                        placeholder="Cari nama, NIM, email..." 
                        value={search}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applyFilter({ search })}
                    />
                </div>
                <div className="w-full md:w-44 shrink-0 relative z-40">
                    <Dropdown 
                        options={prodiDropdownOptions}
                        value={prodi}
                        onChange={(val) => {
                            setProdi(val);
                            applyFilter({ prodi: val });
                        }}
                    />
                </div>
                <div className="w-full md:w-36 shrink-0 relative z-30">
                    <Dropdown 
                        options={angkatanDropdownOptions}
                        value={angkatan}
                        onChange={(val) => {
                            setAngkatan(val);
                            applyFilter({ angkatan: val });
                        }}
                    />
                </div>
                <div className="w-full md:w-36 shrink-0 relative z-20">
                    <Dropdown 
                        options={[
                            { value: 'all', label: 'Status: Semua' },
                            { value: '1', label: 'Status: Aktif' },
                            { value: '0', label: 'Status: Nonaktif' },
                        ]}
                        value={statusFilter}
                        onChange={(val) => {
                            setStatusFilter(val);
                            applyFilter({ is_active: val });
                        }}
                    />
                </div>
                <div className="w-full md:w-auto shrink-0">
                    <Button variant="ghost" onClick={handleResetFilter}>
                        Reset Filter
                    </Button>
                </div>
            </Card>

            {/* Table */}
            <Card padding="none">
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-surface-muted border-b border-border text-text-secondary uppercase text-[11px] font-bold tracking-wider">
                            <tr>
                                <th className="p-4 pl-6">Pengguna</th>
                                <th className="p-4 w-[180px]">Program Studi</th>
                                <th className="p-4 w-[100px]">Angkatan</th>
                                <th className="p-4 w-[110px]">Status</th>
                                <th className="p-4 w-[110px]">Terdaftar</th>
                                <th className="p-4 pr-6 w-[140px] text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border bg-white">
                            {users.data.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-text-secondary">Tidak ada pengguna ditemukan.</td>
                                </tr>
                            ) : (
                                users.data.map((u) => (
                                    <tr key={u.id} className="hover:bg-surface-subtle transition-colors">
                                        <td className="p-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-primary-tint text-primary flex items-center justify-center font-bold text-xs shrink-0 border border-primary/20">
                                                    {u.name?.charAt(0) || '?'}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-text">{u.name}</div>
                                                    <div className="text-xs text-text-secondary">{u.nim} • {u.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-text">{u.prodi || '-'}</td>
                                        <td className="p-4 text-text">{u.angkatan || '-'}</td>
                                        <td className="p-4">
                                            <Badge variant={u.is_active ? 'success' : 'neutral'}>
                                                {u.is_active ? 'AKTIF' : 'NONAKTIF'}
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-text-secondary text-xs">{formatDate(u.created_at)}</td>
                                        <td className="p-4 pr-6 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                <button 
                                                    onClick={() => toggleStatus(u)}
                                                    className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary-tint" 
                                                    title={u.is_active ? "Nonaktifkan" : "Aktifkan"}
                                                >
                                                    {u.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                                                </button>
                                                <button 
                                                    onClick={() => resetPassword(u)}
                                                    className="p-1.5 text-text-secondary hover:text-warning transition-colors rounded-md hover:bg-warning/10" 
                                                    title="Reset Password"
                                                >
                                                    <Key size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-border">
                    {users.data.length === 0 ? (
                        <div className="p-8 text-center text-text-secondary">Tidak ada pengguna ditemukan.</div>
                    ) : (
                        users.data.map((u) => (
                            <div key={u.id} className="p-4 flex flex-col gap-3">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-primary-tint text-primary flex items-center justify-center font-bold border border-primary/20 shrink-0">
                                            {u.name?.charAt(0) || '?'}
                                        </div>
                                        <div>
                                            <div className="font-bold text-text">{u.name}</div>
                                            <div className="text-xs text-text-secondary">{u.nim}</div>
                                        </div>
                                    </div>
                                    <Badge variant={u.is_active ? 'success' : 'neutral'}>
                                        {u.is_active ? 'AKTIF' : 'NONAKTIF'}
                                    </Badge>
                                </div>
                                <div className="text-xs text-text-secondary space-y-1 bg-surface-muted p-3 rounded-lg border border-border">
                                    <div className="flex justify-between gap-3"><span className="font-medium text-text shrink-0">Email</span> <span className="text-right break-all min-w-0">{u.email}</span></div>
                                    <div className="flex justify-between"><span className="font-medium text-text">Prodi</span> <span>{u.prodi || '-'}</span></div>
                                    <div className="flex justify-between"><span className="font-medium text-text">Angkatan</span> <span>{u.angkatan || '-'}</span></div>
                                </div>
                                <div className="flex items-center justify-end gap-2 mt-2 pt-2 border-t border-border">
                                    <button 
                                        onClick={() => toggleStatus(u)}
                                        className="p-2 text-text-secondary hover:text-primary transition-colors rounded-md bg-surface-subtle" 
                                        title={u.is_active ? "Nonaktifkan" : "Aktifkan"}
                                    >
                                        {u.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                                    </button>
                                    <button 
                                        onClick={() => resetPassword(u)}
                                        className="p-2 text-text-secondary hover:text-warning transition-colors rounded-md bg-surface-subtle" 
                                        title="Reset Password"
                                    >
                                        <Key size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {users.links && users.links.length > 3 && (
                    <div className="p-5 border-t border-border bg-surface-muted/20">
                        <Pagination links={users.links} />
                    </div>
                )}
            </Card>
        </AuthenticatedLayout>
    );
}
