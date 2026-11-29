import React, { useState, useEffect, useRef, useCallback } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import { usePortalLabel } from '@/utils/portalLabel';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import Input from '@/Components/Input';
import Pagination from '@/Components/Pagination';
import Dropdown from '@/Components/Dropdown';
import Modal from '@/Components/Modal';
import { useConfirm } from '@/Components/ConfirmDialog';
import { 
    Search, 
    Wrench, 
    CheckCircle2, 
    AlertCircle, 
    UserCheck, 
    UserX, 
    Pencil, 
    Trash2,
    Plus
} from 'lucide-react';

export default function TechnicianManagement({ auth, technicians, stats, filters = {} }) {
    const portalLabel = usePortalLabel();
    const confirmDialog = useConfirm();
    const { url } = usePage();
    const basePath = (url || '/admin/technicians').split('?')[0];

    const [search, setSearch] = useState(filters?.search || '');
    const [specFilter, setSpecFilter] = useState(filters?.spec || 'all');
    const [statusFilter, setStatusFilter] = useState(filters?.is_active || 'all');
    const searchTimerRef = useRef(null);

    useEffect(() => {
        setSearch(filters?.search || '');
        setSpecFilter(filters?.spec || 'all');
        setStatusFilter(filters?.is_active ?? 'all');
    }, [filters?.search, filters?.spec, filters?.is_active]);

    useEffect(() => () => {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    }, []);

    const applyFilter = useCallback((overrides = {}) => {
        const nextSearch = overrides.search    !== undefined ? overrides.search    : search;
        const nextSpec   = overrides.spec      !== undefined ? overrides.spec      : specFilter;
        const nextStatus = overrides.is_active !== undefined ? overrides.is_active : statusFilter;

        const params = {};
        if (nextSearch) params.search = nextSearch;
        if (nextSpec && nextSpec !== 'all') params.spec = nextSpec;
        if (nextStatus !== undefined && nextStatus !== 'all' && nextStatus !== '') params.is_active = nextStatus;

        router.get(basePath, params, { preserveState: true, preserveScroll: true, replace: true });
    }, [basePath, search, specFilter, statusFilter]);

    const handleSearchChange = (val) => {
        setSearch(val);
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => {
            applyFilter({ search: val });
        }, 350);
    };

    const handleResetFilter = () => {
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        setSearch('');
        setSpecFilter('all');
        setStatusFilter('all');
        router.get(basePath, {}, { preserveState: true, replace: true });
    };

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editTechnician, setEditTechnician] = useState(null);

    const { data: addData, setData: setAddData, post: postAdd, processing: addProcessing, errors: addErrors, reset: resetAdd, clearErrors: clearAddErrors } = useForm({
        name: '',
        email: '',
        phone: '',
        prodi: 'HVAC & Kelistrikan',
        password: '',
        is_active: true
    });

    const { data: editData, setData: setEditData, patch: patchEdit, processing: editProcessing, errors: editErrors, reset: resetEdit, clearErrors: clearEditErrors } = useForm({
        name: '',
        email: '',
        phone: '',
        prodi: '',
        is_active: true
    });

    const breadcrumb = [
        { label: portalLabel },
        { label: 'Kelola Teknisi', href: '/admin/technicians' }
    ];

    const getAvatarInitials = (name) => {
        if (!name) return 'T';
        const parts = name.split(' ');
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.substring(0, 2).toUpperCase();
    };

    const filteredTechnicians = technicians?.data || [];

    const handleToggleStatus = async (tech) => {
        const confirmed = await confirmDialog({
            title: 'Konfirmasi Status',
            message: `Apakah Anda yakin ingin ${tech.is_active ? 'menonaktifkan' : 'mengaktifkan'} teknisi ${tech.name}?`,
            confirmText: 'Ya, Lanjutkan',
            variant: tech.is_active ? 'danger' : 'primary'
        });
        if (confirmed) {
            router.patch(`/admin/technicians/${tech.id}/toggle-active`);
        }
    };

    const handleDelete = async (tech) => {
        const confirmed = await confirmDialog({
            title: 'Konfirmasi Hapus',
            message: `Apakah Anda yakin ingin menghapus teknisi ${tech.name}? Tindakan ini tidak dapat dibatalkan.`,
            confirmText: 'Ya, Hapus',
            variant: 'danger'
        });
        if (confirmed) {
            router.delete(`/admin/technicians/${tech.id}`);
        }
    };

    const handleOpenAddModal = () => {
        clearAddErrors();
        resetAdd();
        setIsAddModalOpen(true);
    };

    const handleAddSubmit = (e) => {
        e.preventDefault();
        postAdd('/admin/technicians', {
            onSuccess: () => {
                setIsAddModalOpen(false);
            }
        });
    };

    const handleOpenEditModal = (tech) => {
        setEditTechnician(tech);
        clearEditErrors();
        setEditData({
            name: tech.name,
            email: tech.email,
            phone: tech.phone || '',
            prodi: tech.prodi || 'HVAC & Kelistrikan',
            is_active: tech.is_active
        });
    };

    const handleEditSubmit = (e) => {
        e.preventDefault();
        patchEdit(`/admin/technicians/${editTechnician.id}`, {
            onSuccess: () => {
                setEditTechnician(null);
            }
        });
    };

    const specOptions = [
        { value: 'HVAC & Kelistrikan', label: 'HVAC & Kelistrikan' },
        { value: 'Sanitasi & Plumbing', label: 'Sanitasi & Plumbing' },
        { value: 'Kelistrikan', label: 'Kelistrikan' },
        { value: 'Furnitur & Umum', label: 'Furnitur & Umum' },
        { value: 'Lainnya', label: 'Lainnya' }
    ];

    return (
        <AuthenticatedLayout user={auth.user} breadcrumb={breadcrumb} currentNav="/admin/technicians">
            <Head title="Kelola Teknisi - Admin Portal" />

            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text">Kelola Teknisi</h1>
                    <p className="text-text-secondary mt-1">Manajemen akun dan penugasan teknisi kampus.</p>
                </div>
                <Button onClick={handleOpenAddModal} className="w-full md:w-auto flex items-center justify-center gap-2">
                    <Plus size={16} /> Tambah Teknisi
                </Button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <StatCard 
                    label="Total Teknisi" 
                    value={stats.total} 
                    caption="Teknisi terdaftar"
                    icon={<Wrench size={18} />}
                    variant="primary" 
                />
                <StatCard 
                    label="Teknisi Aktif" 
                    value={stats.active} 
                    caption="Siap bertugas"
                    icon={<CheckCircle2 size={18} />}
                    variant="success" 
                />
                <StatCard 
                    label="Sedang Bertugas" 
                    value={stats.assigned_active ?? technicians.data.filter(t => t.assigned_count > 0).length} 
                    caption="Menangani pengaduan"
                    icon={<AlertCircle size={18} />}
                    variant="warning" 
                />
            </div>

            {/* Filter Bar */}
            <Card padding="none" className="mb-6">
                <div className="p-5 flex flex-col md:flex-row gap-4 justify-between items-center bg-surface-muted/30 border-b border-border">
                    <div className="w-full flex flex-col sm:flex-row gap-3">
                        <Input 
                            icon={<Search size={16} />}
                            placeholder="Cari teknisi..."
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && applyFilter({ search })}
                            className="w-full sm:w-64"
                        />
                        <div className="w-full sm:w-48">
                            <Dropdown
                                value={specFilter}
                                onChange={(val) => {
                                    setSpecFilter(val);
                                    applyFilter({ spec: val });
                                }}
                                options={[{ value: 'all', label: 'Spesialisasi: Semua' }, ...specOptions]}
                            />
                        </div>
                        <div className="w-full sm:w-40">
                            <Dropdown
                                value={statusFilter}
                                onChange={(val) => {
                                    setStatusFilter(val);
                                    applyFilter({ is_active: val });
                                }}
                                options={[
                                    { value: 'all', label: 'Status: Semua' },
                                    { value: 'active', label: 'Status: Aktif' },
                                    { value: 'inactive', label: 'Status: Nonaktif' }
                                ]}
                            />
                        </div>
                        {(search || specFilter !== 'all' || statusFilter !== 'all') && (
                            <Button variant="ghost" onClick={handleResetFilter} className="shrink-0">
                                Reset Filter
                            </Button>
                        )}
                    </div>
                </div>

                {/* Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-surface-muted border-b border-border text-text-secondary uppercase text-[11px] font-bold tracking-wider">
                            <tr>
                                <th className="p-4 w-[50px] text-center">NO</th>
                                <th className="p-4">Teknisi</th>
                                <th className="p-4">Spesialisasi</th>
                                <th className="p-4 w-[120px] text-center">Tugas Aktif</th>
                                <th className="p-4 w-[100px] text-center">Status</th>
                                <th className="p-4 w-[120px] text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border bg-white">
                            {filteredTechnicians.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-text-secondary">Tidak ada teknisi ditemukan.</td>
                                </tr>
                            ) : (
                                filteredTechnicians.map((tech, idx) => (
                                    <tr key={tech.id} className="hover:bg-surface-subtle transition-colors">
                                        <td className="p-4 text-center text-text-secondary">{idx + 1}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary-tint text-primary flex items-center justify-center font-bold text-sm shrink-0">
                                                    {getAvatarInitials(tech.name)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-text">{tech.name}</div>
                                                    <div className="text-xs text-text-secondary">{tech.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-[13px] font-medium text-text bg-surface-muted px-2 py-1 rounded-md border border-border">
                                                {tech.prodi || 'Umum'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <Badge variant={tech.assigned_count > 0 ? 'warning' : 'neutral'}>
                                                {tech.assigned_count} Tugas
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-center">
                                            <Badge variant={tech.is_active ? 'success' : 'neutral'}>
                                                {tech.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button 
                                                    className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary-tint"
                                                    onClick={() => handleToggleStatus(tech)}
                                                    title={tech.is_active ? "Nonaktifkan" : "Aktifkan"}
                                                >
                                                    {tech.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                                                </button>
                                                <button 
                                                    className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary-tint"
                                                    onClick={() => handleOpenEditModal(tech)}
                                                    title="Edit"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button 
                                                    className="p-1.5 text-text-secondary hover:text-error transition-colors rounded-md hover:bg-error-tint"
                                                    onClick={() => handleDelete(tech)}
                                                    title="Hapus"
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

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-border bg-white">
                    {filteredTechnicians.length === 0 ? (
                        <div className="p-8 text-center text-text-secondary">Tidak ada teknisi ditemukan.</div>
                    ) : (
                        filteredTechnicians.map((tech) => (
                            <div key={tech.id} className="p-4 flex flex-col gap-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-full bg-primary-tint text-primary flex items-center justify-center font-bold text-sm shrink-0">
                                            {getAvatarInitials(tech.name)}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="font-bold text-text truncate">{tech.name}</div>
                                            <div className="text-xs text-text-secondary break-all">{tech.email}</div>
                                        </div>
                                    </div>
                                    <Badge variant={tech.is_active ? 'success' : 'neutral'} className="shrink-0">
                                        {tech.is_active ? 'Aktif' : 'Nonaktif'}
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-medium text-text bg-surface-muted px-2 py-1 rounded-md border border-border truncate">
                                        {tech.prodi || 'Umum'}
                                    </span>
                                    <Badge variant={tech.assigned_count > 0 ? 'warning' : 'neutral'} className="shrink-0">
                                        {tech.assigned_count} Tugas
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                                    <button 
                                        className="p-2 text-text-secondary hover:text-primary transition-colors rounded-md bg-surface-subtle"
                                        onClick={() => handleToggleStatus(tech)}
                                        title={tech.is_active ? "Nonaktifkan" : "Aktifkan"}
                                    >
                                        {tech.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                                    </button>
                                    <button 
                                        className="p-2 text-text-secondary hover:text-primary transition-colors rounded-md bg-surface-subtle"
                                        onClick={() => handleOpenEditModal(tech)}
                                        title="Edit"
                                    >
                                        <Pencil size={16} />
                                    </button>
                                    <button 
                                        className="p-2 text-text-secondary hover:text-error transition-colors rounded-md bg-surface-subtle"
                                        onClick={() => handleDelete(tech)}
                                        title="Hapus"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Card>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-sm text-text-secondary">Menampilkan {filteredTechnicians.length} teknisi</p>
                <Pagination links={technicians.links} />
            </div>

            {/* Add Modal */}
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Tambah Teknisi"
                subtitle="Daftarkan teknisi baru ke dalam sistem."
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Batal</Button>
                        <Button onClick={handleAddSubmit} disabled={addProcessing}>Simpan Teknisi</Button>
                    </>
                }
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Nama Lengkap <span className="text-error">*</span></label>
                        <Input value={addData.name} onChange={e => setAddData('name', e.target.value)} />
                        {addErrors.name && <p className="text-error text-xs mt-1">{addErrors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Email <span className="text-error">*</span></label>
                        <Input type="email" value={addData.email} onChange={e => setAddData('email', e.target.value)} />
                        {addErrors.email && <p className="text-error text-xs mt-1">{addErrors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Nomor Telepon</label>
                        <Input value={addData.phone} onChange={e => setAddData('phone', e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Spesialisasi <span className="text-error">*</span></label>
                        <Dropdown 
                            value={addData.prodi}
                            onChange={val => setAddData('prodi', val)}
                            options={specOptions}
                        />
                        {addErrors.prodi && <p className="text-error text-xs mt-1">{addErrors.prodi}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Password <span className="text-error">*</span></label>
                        <Input type="password" value={addData.password} onChange={e => setAddData('password', e.target.value)} />
                        {addErrors.password && <p className="text-error text-xs mt-1">{addErrors.password}</p>}
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={!!editTechnician}
                onClose={() => setEditTechnician(null)}
                title="Edit Teknisi"
                subtitle="Perbarui data teknisi."
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setEditTechnician(null)}>Batal</Button>
                        <Button onClick={handleEditSubmit} disabled={editProcessing}>Simpan Perubahan</Button>
                    </>
                }
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Nama Lengkap <span className="text-error">*</span></label>
                        <Input value={editData.name} onChange={e => setEditData('name', e.target.value)} />
                        {editErrors.name && <p className="text-error text-xs mt-1">{editErrors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Email <span className="text-error">*</span></label>
                        <Input type="email" value={editData.email} onChange={e => setEditData('email', e.target.value)} />
                        {editErrors.email && <p className="text-error text-xs mt-1">{editErrors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Nomor Telepon</label>
                        <Input value={editData.phone} onChange={e => setEditData('phone', e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Spesialisasi <span className="text-error">*</span></label>
                        <Dropdown 
                            value={editData.prodi}
                            onChange={val => setEditData('prodi', val)}
                            options={specOptions}
                        />
                        {editErrors.prodi && <p className="text-error text-xs mt-1">{editErrors.prodi}</p>}
                    </div>
                    <div className="flex items-center justify-between pt-2">
                        <div>
                            <p className="text-[13px] font-bold text-text">Status Aktif</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={editData.is_active} 
                                onChange={e => setEditData('is_active', e.target.checked)}
                            />
                            <div className="w-11 h-6 bg-border rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
