import React, { useState, useEffect, useRef, useCallback } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Modal from '@/Components/Modal';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useConfirm } from '@/Components/ConfirmDialog';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Button from '@/Components/Button';
import Badge from '@/Components/Badge';
import Dropdown from '@/Components/Dropdown';

import { 
    Download, 
    UserPlus, 
    Search, 
    Eye, 
    UserCheck, 
    UserX, 
    Key, 
    Trash2, 
    Info 
} from 'lucide-react';

export default function UserDeveloperView({ auth, users = { data: [] }, stats = {}, filters = {} }) {
    const user = auth?.user || { role: 'developer', name: 'System Developer' };
    const confirmDialog = useConfirm();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: ''
    });
    const [search, setSearch] = useState(filters?.search || '');
    const [roleFilter, setRoleFilter] = useState(filters?.role || 'all');
    const [statusFilter, setStatusFilter] = useState(filters?.is_active || 'all');
    const [selectedIds, setSelectedIds] = useState([]);
    const [bulkProcessing, setBulkProcessing] = useState(false);
    const searchTimerRef = useRef(null);
    const [showModal, setShowModal] = useState(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            return params.get('create') === 'true';
        }
        return false;
    });

    useEffect(() => {
        setSearch(filters?.search || '');
        setRoleFilter(filters?.role || 'all');
        setStatusFilter(filters?.is_active ?? 'all');
    }, [filters?.search, filters?.role, filters?.is_active]);

    useEffect(() => {
        setSelectedIds([]);
    }, [users?.data]);

    useEffect(() => () => {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    }, []);

    const applyFilter = useCallback((overrides = {}) => {
        const nextSearch = overrides.search    !== undefined ? overrides.search    : search;
        const nextRole   = overrides.role      !== undefined ? overrides.role      : roleFilter;
        const nextStatus = overrides.is_active !== undefined ? overrides.is_active : statusFilter;

        const params = {};
        if (nextSearch) params.search = nextSearch;
        if (nextRole && nextRole !== 'all') params.role = nextRole;
        if (nextStatus !== undefined && nextStatus !== 'all' && nextStatus !== '') params.is_active = nextStatus;

        router.get('/developer/users', params, { preserveState: true, preserveScroll: true, replace: true });
    }, [search, roleFilter, statusFilter]);

    const handleSearchChange = (val) => {
        setSearch(val);
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => {
            applyFilter({ search: val });
        }, 350);
    };

    const filteredUsers = users?.data || [];

    const handleReset = () => {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        setSearch('');
        setRoleFilter('all');
        setStatusFilter('all');
        router.get('/developer/users', {}, { preserveState: true, replace: true });
    };

    const handleToggleStatus = async (u) => {
        const confirmed = await confirmDialog({
            title: `Konfirmasi Status`,
            message: `Apakah Anda yakin ingin ${u.is_active ? 'menonaktifkan' : 'mengaktifkan'} pengguna ini?`,
            confirmText: 'Ya, Lanjutkan',
            variant: u.is_active ? 'danger' : 'primary'
        });
        if (confirmed) {
            router.patch(`/developer/users/${u.id}/toggle-active`);
        }
    };

    const handleResetPassword = async (u) => {
        const confirmed = await confirmDialog({
            title: 'Reset Password',
            message: 'Apakah Anda yakin ingin me-reset password pengguna ini?',
            confirmText: 'Ya, Reset',
            variant: 'danger'
        });
        if (confirmed) {
            router.post(`/developer/users/${u.id}/reset-password`);
        }
    };

    const handleDelete = async (u) => {
        if (u.role === 'developer') return;
        const confirmed = await confirmDialog({
            title: 'Hapus Akun',
            message: 'Apakah Anda yakin ingin menghapus pengguna ini? Tindakan ini tidak dapat dibatalkan.',
            confirmText: 'Ya, Hapus',
            variant: 'danger'
        });
        if (confirmed) {
            router.delete(`/developer/users/${u.id}`);
        }
    };

    const handleSubmitAdmin = (e) => {
        e.preventDefault();
        post('/developer/admins', {
            onSuccess: () => {
                setShowModal(false);
                reset();
            }
        });
    };

    const getRoleBadge = (role) => {
        switch (role) {
            case 'developer': return 'error';
            case 'admin': return 'warning';
            case 'mahasiswa': return 'neutral';
            default: return 'neutral';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const getAvatarInitials = (name) => {
        if (!name) return 'U';
        const parts = name.split(' ');
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.substring(0, 2).toUpperCase();
    };

    const getAvatarColor = (role) => {
        switch (role) {
            case 'developer': return 'bg-error-tint text-error';
            case 'admin': return 'bg-warning-tint text-warning';
            case 'mahasiswa': return 'bg-surface-muted text-text-secondary';
            default: return 'bg-primary-tint text-primary';
        }
    };

    const selectableUsers = filteredUsers.filter((u) => u.id !== user.id);
    const allSelected = selectableUsers.length > 0 && selectableUsers.every((u) => selectedIds.includes(u.id));

    const toggleSelect = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );
    };

    const toggleSelectAll = () => {
        if (allSelected) {
            setSelectedIds([]);
        } else {
            setSelectedIds(selectableUsers.map((u) => u.id));
        }
    };

    const handleExport = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (roleFilter && roleFilter !== 'all') params.set('role', roleFilter);
        if (statusFilter !== undefined && statusFilter !== 'all' && statusFilter !== '') {
            params.set('is_active', statusFilter);
        }
        const queryString = params.toString();
        window.location.assign(`/developer/users/export${queryString ? `?${queryString}` : ''}`);
    };

    const handleBulkAction = async (action) => {
        if (selectedIds.length === 0) return;

        const actionTexts = {
            activate: { title: 'Aktifkan Pengguna Terpilih', message: `Aktifkan ${selectedIds.length} akun terpilih?`, confirmText: 'Ya, Aktifkan', variant: 'primary' },
            deactivate: { title: 'Nonaktifkan Pengguna Terpilih', message: `Nonaktifkan ${selectedIds.length} akun terpilih? Akun Developer utama otomatis dilewati.`, confirmText: 'Ya, Nonaktifkan', variant: 'danger' },
            delete: { title: 'Hapus Pengguna Terpilih', message: `Hapus ${selectedIds.length} akun terpilih secara permanen? Akun Developer tidak akan ikut terhapus.`, confirmText: 'Ya, Hapus', variant: 'danger' },
        };

        const cfg = actionTexts[action];
        const confirmed = await confirmDialog(cfg);
        if (!confirmed) return;

        setBulkProcessing(true);
        router.post('/developer/users/bulk', { action, ids: selectedIds }, {
            preserveScroll: true,
            onFinish: () => setBulkProcessing(false),
            onSuccess: () => setSelectedIds([]),
        });
    };

    return (
        <AuthenticatedLayout
            user={user}
            breadcrumb={[
                { label: 'Developer Portal', href: '/developer/dashboard' },
                { label: 'Pengguna', href: '/developer/users' }
            ]}
            activeMenu="Pengguna"
        >
            <Head title="Kelola Semua Pengguna" />
            
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-text">
                        Kelola Semua Pengguna
                    </h1>
                    <p className="text-sm text-text-secondary mt-1">
                        Kelola seluruh akun pengguna sistem termasuk mahasiswa, admin, dan developer.
                    </p>
                </div>
                <div className="flex flex-col xs:flex-row sm:flex-row gap-2 w-full sm:w-auto">
                    <Button variant="secondary" className="flex items-center justify-center w-full sm:w-auto" onClick={handleExport}>
                        <Download size={14} className="mr-2" />
                        Ekspor Data
                    </Button>
                    <Button variant="primary" className="flex items-center justify-center w-full sm:w-auto" onClick={() => setShowModal(true)}>
                        <UserPlus size={14} className="mr-2" />
                        Tambah Admin
                    </Button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard 
                    label="TOTAL PENGGUNA" 
                    value={stats?.total ?? 0} 
                    caption="Semua role" 
                    variant="default"
                />
                <StatCard 
                    label="MAHASISWA" 
                    value={stats?.mahasiswa ?? 0} 
                    caption="Akun mahasiswa" 
                    variant="info"
                />
                <StatCard 
                    label="ADMIN" 
                    value={stats?.admin ?? 0} 
                    caption="Admin kampus" 
                    variant="warning"
                />
                <StatCard 
                    label="DEVELOPER" 
                    value={stats?.developer ?? 0} 
                    caption="Super access" 
                    variant="error"
                />
            </div>

            {/* Filter Bar */}
            <Card padding="md" overflow="visible" className="mb-6">
                <div className="flex flex-col lg:flex-row gap-2">
                    <div className="flex-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={16} className="text-text-secondary" />
                        </div>
                        <input
                            type="text"
                            placeholder="Cari nama, NIM, atau email..."
                            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-md text-sm focus:ring-primary focus:border-primary text-text placeholder-text-secondary"
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && applyFilter({ search })}
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <div className="w-full sm:w-40 z-30">
                            <Dropdown 
                                options={[
                                    { value: 'all', label: 'Role: Semua' },
                                    { value: 'mahasiswa', label: 'Mahasiswa' },
                                    { value: 'admin', label: 'Admin' },
                                    { value: 'developer', label: 'Developer' }
                                ]}
                                value={roleFilter}
                                onChange={(val) => {
                                    setRoleFilter(val);
                                    applyFilter({ role: val });
                                }}
                            />
                        </div>
                        <div className="w-full sm:w-40 z-20">
                            <Dropdown 
                                options={[
                                    { value: 'all', label: 'Status: Semua' },
                                    { value: 'aktif', label: 'Aktif' },
                                    { value: 'nonaktif', label: 'Nonaktif' }
                                ]}
                                value={statusFilter}
                                onChange={(val) => {
                                    setStatusFilter(val);
                                    applyFilter({ is_active: val });
                                }}
                            />
                        </div>
                        <button 
                            onClick={handleReset}
                            className="text-sm font-medium text-text-secondary hover:text-text transition-colors self-center shrink-0 px-2"
                        >
                            Reset Filter
                        </button>
                    </div>
                </div>
            </Card>

            {/* Table */}
            <Card padding="none" className="mb-6 overflow-hidden">
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-surface-muted border-b border-border text-text-secondary uppercase text-[11px] font-bold tracking-wider">
                            <tr>
                                <th className="p-4 pl-5 w-10">
                                    <input
                                        type="checkbox"
                                        checked={allSelected}
                                        onChange={toggleSelectAll}
                                        disabled={selectableUsers.length === 0}
                                        aria-label="Pilih semua pengguna"
                                        className="rounded border-border text-primary focus:ring-primary"
                                    />
                                </th>
                                <th className="p-4">PENGGUNA</th>
                                <th className="p-4 w-[140px]">ROLE</th>
                                <th className="p-4 w-[110px]">STATUS</th>
                                <th className="p-4 w-[110px]">TERDAFTAR</th>
                                <th className="p-4 pr-5 w-[140px] text-center">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border bg-white">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-text-secondary">
                                        Tidak ada data pengguna ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u.id} className="hover:bg-surface-subtle transition-colors group">
                                        <td className="p-4 pl-5">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(u.id)}
                                                disabled={u.id === user.id}
                                                onChange={() => toggleSelect(u.id)}
                                                aria-label={`Pilih ${u.name}`}
                                                className="rounded border-border text-primary focus:ring-primary disabled:opacity-40"
                                            />
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-[36px] h-[36px] rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${getAvatarColor(u.role)}`}>
                                                    {getAvatarInitials(u.name)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-[14px] font-semibold text-text">{u.name}</span>
                                                    <span className="text-[12px] text-text-secondary">{u.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <Badge variant={getRoleBadge(u.role)} className="capitalize">{u.role}</Badge>
                                        </td>
                                        <td className="p-4">
                                            <Badge variant={u.is_active ? 'success' : 'neutral'}>
                                                {u.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-text-secondary whitespace-nowrap">
                                            {formatDate(u.created_at)}
                                        </td>
                                        <td className="p-4 pr-5">
                                            <div className="flex items-center justify-center gap-1">
                                                <button 
                                                    className="p-1.5 text-text-secondary hover:bg-surface-muted rounded transition-colors" 
                                                    title="Ubah Status"
                                                    onClick={() => handleToggleStatus(u)}
                                                >
                                                    {u.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                                                </button>
                                                <button 
                                                    className="p-1.5 text-warning hover:bg-warning-tint rounded transition-colors" 
                                                    title="Reset Password"
                                                    onClick={() => handleResetPassword(u)}
                                                >
                                                    <Key size={16} />
                                                </button>
                                                <button 
                                                    className={`p-1.5 text-error rounded transition-colors ${u.role === 'developer' ? 'opacity-30 cursor-not-allowed' : 'hover:bg-error-tint'}`} 
                                                    title="Hapus"
                                                    disabled={u.role === 'developer'}
                                                    onClick={() => handleDelete(u)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile View */}
                <div className="lg:hidden divide-y divide-border">
                    {filteredUsers.length === 0 ? (
                        <div className="p-8 text-center text-text-secondary">Tidak ada data pengguna ditemukan.</div>
                    ) : (
                        filteredUsers.map((u) => (
                            <div key={u.id} className="p-4">
                                <div className="flex items-start justify-between gap-3 mb-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-[36px] h-[36px] rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${getAvatarColor(u.role)}`}>
                                            {getAvatarInitials(u.name)}
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-[14px] font-semibold text-text truncate">{u.name}</span>
                                            <span className="text-[12px] text-text-secondary break-all">{u.email}</span>
                                        </div>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(u.id)}
                                        disabled={u.id === user.id}
                                        onChange={() => toggleSelect(u.id)}
                                        aria-label={`Pilih ${u.name}`}
                                        className="rounded border-border text-primary focus:ring-primary mt-1 shrink-0 disabled:opacity-40"
                                    />
                                </div>
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex gap-2">
                                        <Badge variant={getRoleBadge(u.role)} className="capitalize">{u.role}</Badge>
                                        <Badge variant={u.is_active ? 'success' : 'neutral'}>
                                            {u.is_active ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </div>
                                    <span className="text-[11px] text-text-secondary">{formatDate(u.created_at)}</span>
                                </div>
                                <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
                                    <button 
                                        className="p-2 text-text-secondary hover:bg-surface-muted rounded transition-colors" 
                                        title="Ubah Status"
                                        onClick={() => handleToggleStatus(u)}
                                    >
                                        {u.is_active ? <UserX size={18} /> : <UserCheck size={18} />}
                                    </button>
                                    <button 
                                        className="p-2 text-warning hover:bg-warning-tint rounded transition-colors" 
                                        title="Reset Password"
                                        onClick={() => handleResetPassword(u)}
                                    >
                                        <Key size={18} />
                                    </button>
                                    <button 
                                        className={`p-2 text-error rounded transition-colors ${u.role === 'developer' ? 'opacity-30 cursor-not-allowed' : 'hover:bg-error-tint'}`} 
                                        title="Hapus"
                                        disabled={u.role === 'developer'}
                                        onClick={() => handleDelete(u)}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Bulk Actions */}
                <div className="p-4 flex flex-col sm:flex-row gap-3 justify-between sm:items-center bg-surface-muted border-t border-border">
                    <span className="text-sm text-text-secondary font-medium">
                        {selectedIds.length} dipilih
                    </span>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={selectedIds.length === 0 || bulkProcessing}
                            onClick={() => handleBulkAction('activate')}
                        >
                            Aktifkan
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={selectedIds.length === 0 || bulkProcessing}
                            onClick={() => handleBulkAction('deactivate')}
                        >
                            Nonaktifkan
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={selectedIds.length === 0 || bulkProcessing}
                            onClick={() => handleBulkAction('delete')}
                            className="text-[#DC2626] border-[#DC2626]/30 hover:bg-error-tint"
                        >
                            Hapus
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Info Box */}
            <div className="bg-[#EEF2FF] border border-[#4F46E5]/20 rounded-lg p-4 flex gap-3 mb-6">
                <Info size={16} className="text-[#4F46E5] shrink-0 mt-0.5" />
                <p className="text-sm text-text leading-relaxed">
                    Akun Developer utama tidak dapat dihapus dari interface ini. Hanya Developer yang dapat membuat akun Admin baru. Admin tidak dapat membuat akun Admin lain.
                </p>
            </div>

            <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
                <div className="text-text-secondary font-medium">
                    {users?.from 
                        ? `Menampilkan ${users.from}-${users.to} dari ${users.total}`
                        : `Menampilkan 0 dari ${users?.total ?? 0}`
                    }
                </div>
                {users?.links && users.links.length > 3 && (
                    <div className="flex gap-1">
                        {users.links.map((link, i) => (
                            <Link 
                                key={i} 
                                href={link.url || '#'} 
                                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                                    link.active 
                                        ? 'bg-primary border-primary text-white shadow-sm' 
                                        : 'bg-surface border-border text-text hover:bg-surface-muted'
                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label.includes('Previous') ? '‹ Sebelumnya' : link.label.includes('Next') ? 'Berikutnya ›' : link.label }}
                                preserveState
                            />
                        ))}
                    </div>
                )}
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Tambah Admin Baru"
                subtitle="Buat akun admin kampus baru untuk mengelola pengaduan mahasiswa."
                footer={
                    <>
                        <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>
                            Batal
                        </Button>
                        <Button variant="primary" type="submit" onClick={handleSubmitAdmin} disabled={processing}>
                            Buat Akun Admin
                        </Button>
                    </>
                }
            >
                <form onSubmit={handleSubmitAdmin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Nama Lengkap</label>
                        <input 
                            type="text" 
                            className="w-full border-border rounded-md focus:ring-primary focus:border-primary text-sm" 
                            required 
                            value={data.name}
                            onChange={e => setData('name', e.target.value)}
                        />
                        {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Email Institusi / Kampus</label>
                        <input 
                            type="email" 
                            className="w-full border-border rounded-md focus:ring-primary focus:border-primary text-sm" 
                            required 
                            value={data.email}
                            onChange={e => setData('email', e.target.value)}
                        />
                        {errors.email && <p className="text-error text-xs mt-1">{errors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Password Sementara</label>
                        <input 
                            type="password" 
                            className="w-full border-border rounded-md focus:ring-primary focus:border-primary text-sm" 
                            required 
                            value={data.password}
                            onChange={e => setData('password', e.target.value)}
                        />
                        {errors.password && <p className="text-error text-xs mt-1">{errors.password}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Konfirmasi Password</label>
                        <input 
                            type="password" 
                            className="w-full border-border rounded-md focus:ring-primary focus:border-primary text-sm" 
                            required 
                            value={data.password_confirmation}
                            onChange={e => setData('password_confirmation', e.target.value)}
                        />
                        {errors.password_confirmation && <p className="text-error text-xs mt-1">{errors.password_confirmation}</p>}
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                        <input type="checkbox" id="sendEmail" className="rounded border-border text-primary focus:ring-primary" defaultChecked />
                        <label htmlFor="sendEmail" className="text-sm text-text-secondary">Kirim email verifikasi & kredensial login</label>
                    </div>
                    <div className="bg-[#EEF2FF] border border-[#4F46E5]/20 rounded-lg p-3 mt-4 flex gap-3 items-start">
                        <Info size={16} className="text-[#4F46E5] shrink-0 mt-0.5" />
                        <p className="text-[13px] text-text leading-relaxed">
                            Akun Admin yang dibuat akan memiliki akses penuh untuk mengelola pengaduan fasilitas dan akun mahasiswa.
                        </p>
                    </div>
                </form>
            </Modal>

        </AuthenticatedLayout>
    );
}
