import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { usePortalLabel } from '@/utils/portalLabel';
import { useConfirm } from '@/Components/ConfirmDialog';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import Input from '@/Components/Input';
import Dropdown from '@/Components/Dropdown';
import Textarea from '@/Components/Textarea';
import Modal from '@/Components/Modal';
import { 
    Search, Plus, Pencil, Trash2, Eye, Tag, FileText, Wind, Wifi, Droplet, Brush, Zap, Monitor, Armchair, BarChart2
} from 'lucide-react';

export default function CategoryManagement({ auth, categories }) {
    const portalLabel = usePortalLabel();
    const confirmDialog = useConfirm();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewCategory, setViewCategory] = useState(null);
    const [editCategory, setEditCategory] = useState(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        name: '',
        code: '',
        description: '',
        icon: 'FAC',
        keywords: '',
        is_active: true,
    });

    const { data: editData, setData: setEditData, patch, processing: editProcessing, errors: editErrors, clearErrors: clearEditErrors } = useForm({
        name: '', code: '', description: '', icon: 'FAC', keywords: '', is_active: true
    });

    const getIconForCategory = (code) => {
        switch (code) {
            case 'FAC': return <Wind size={18} className="text-text-secondary" />;
            case 'JAR': return <Wifi size={18} className="text-text-secondary" />;
            case 'SAN': return <Droplet size={18} className="text-text-secondary" />;
            case 'KEB': return <Brush size={18} className="text-text-secondary" />;
            case 'KEL': return <Zap size={18} className="text-text-secondary" />;
            case 'PRK': return <Monitor size={18} className="text-text-secondary" />;
            case 'FUR': return <Armchair size={18} className="text-text-secondary" />;
            default: return <Tag size={18} className="text-text-secondary" />;
        }
    };

    const handleOpenModal = () => {
        clearErrors();
        reset();
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/categories', {
            onSuccess: () => {
                handleCloseModal();
            }
        });
    };

    const handleUpdateCategory = (e) => {
        e.preventDefault();
        patch(`/admin/categories/${editCategory.id}`, {
            onSuccess: () => {
                setEditCategory(null);
            }
        });
    };

    const openEditModal = (cat) => {
        setEditCategory(cat);
        clearEditErrors();
        setEditData({
            name: cat.name,
            code: cat.code,
            description: cat.description || '',
            icon: cat.icon || 'FAC',
            keywords: Array.isArray(cat.keywords) ? cat.keywords.join(', ') : (cat.keywords || ''),
            is_active: cat.is_active,
        });
    };

    const handleDelete = async (id, count) => {
        if (count > 0) return;
        const confirmed = await confirmDialog({
            title: 'Hapus Kategori',
            message: 'Apakah Anda yakin ingin menghapus kategori ini?',
            confirmText: 'Ya, Hapus',
            variant: 'danger'
        });
        if (confirmed) {
            router.delete(`/admin/categories/${id}`);
        }
    };

    const filteredCategories = useMemo(() => {
        return categories.filter(cat => {
            const matchesSearch = cat.name.toLowerCase().includes(search.toLowerCase()) || 
                                  cat.code.toLowerCase().includes(search.toLowerCase());
            const matchesStatus = statusFilter === 'all' ? true : 
                                  (statusFilter === 'active' ? cat.is_active : !cat.is_active);
            return matchesSearch && matchesStatus;
        });
    }, [categories, search, statusFilter]);

    // Calculate Stats
    const totalCategories = categories.length;
    const maxCategory = categories.length > 0 ? categories.reduce((max, cat) => cat.complaints_count > max.complaints_count ? cat : max, categories[0]) : null;
    const avgComplaints = categories.length > 0 ? (categories.reduce((sum, cat) => sum + cat.complaints_count, 0) / categories.length).toFixed(1) : 0;

    return (
        <AuthenticatedLayout
            user={auth?.user}
            breadcrumb={[
                { label: portalLabel },
                { label: 'Kategori' }
            ]}
            activeMenu="Kategori"
        >
            <Head title="Kelola Kategori" />
            
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-text">Kelola Kategori</h1>
                    <p className="text-sm text-text-secondary mt-1">
                        Atur daftar kategori pengaduan yang digunakan untuk klasifikasi, filter, dan pelatihan AI.
                    </p>
                </div>
                <Button onClick={handleOpenModal} className="w-full lg:w-auto gap-2 shrink-0">
                    <Plus size={16} /> Tambah Kategori
                </Button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <StatCard 
                    label="Total Kategori" 
                    value={totalCategories} 
                    caption="Kategori pengaduan aktif"
                    variant="primary"
                    icon={<Tag size={18} />}
                />
                <StatCard 
                    label="Kategori Terbanyak" 
                    value={maxCategory ? maxCategory.name : '-'} 
                    caption={maxCategory ? `${maxCategory.complaints_count} pengaduan` : 'Belum ada pengaduan'}
                    variant="warning"
                    icon={<BarChart2 size={18} />}
                />
                <StatCard 
                    label="Rata-rata per Kategori" 
                    value={avgComplaints} 
                    caption="Pengaduan per kategori"
                    variant="success"
                    icon={<FileText size={18} />}
                />
            </div>

            {/* Filters */}
            <Card padding="sm" overflow="visible" className="mb-5 flex flex-col md:flex-row gap-3 items-center">
                <div className="w-full md:w-64 shrink-0">
                    <Input 
                        icon={<Search size={16} />}
                        placeholder="Cari kategori atau kode..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="w-full md:w-48 shrink-0 relative z-20">
                    <Dropdown 
                        options={[
                            { value: 'all', label: 'Status: Semua' },
                            { value: 'active', label: 'Status: Aktif' },
                            { value: 'inactive', label: 'Status: Nonaktif' },
                        ]}
                        value={statusFilter}
                        onChange={(val) => setStatusFilter(val)}
                    />
                </div>
                <div className="w-full md:w-auto">
                    <Button 
                        variant="ghost" 
                        onClick={() => {setSearch(''); setStatusFilter('all');}}
                    >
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
                                <th className="p-4 w-[40px] text-center">NO</th>
                                <th className="p-4">Kategori</th>
                                <th className="p-4">Deskripsi</th>
                                <th className="p-4 w-[140px]">Jumlah Pengaduan</th>
                                <th className="p-4 w-[100px]">Status</th>
                                <th className="p-4 w-[130px] text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border bg-white">
                            {filteredCategories.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-text-secondary">Tidak ada kategori ditemukan.</td>
                                </tr>
                            ) : (
                                filteredCategories.map((cat, idx) => (
                                    <tr key={cat.id} className="hover:bg-surface-subtle transition-colors">
                                        <td className="p-4 text-center text-text-secondary">{idx + 1}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                                    {getIconForCategory(cat.code)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-text">{cat.name}</div>
                                                    <div className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">{cat.code}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 whitespace-normal max-w-[200px]">
                                            <div className="line-clamp-2 text-xs text-text-secondary">{cat.description || '-'}</div>
                                        </td>
                                        <td className="p-4 text-xs font-medium text-text">
                                            {cat.complaints_count} pengaduan
                                        </td>
                                        <td className="p-4">
                                            <Badge variant={cat.is_active ? 'success' : 'neutral'}>
                                                {cat.is_active ? 'AKTIF' : 'NONAKTIF'}
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button 
                                                    className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary-tint"
                                                    onClick={() => setViewCategory(cat)}
                                                >
                                                    <Eye size={16} />
                                                </button>
                                                <button 
                                                    className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md hover:bg-primary-tint"
                                                    onClick={() => openEditModal(cat)}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(cat.id, cat.complaints_count)}
                                                    disabled={cat.complaints_count > 0}
                                                    className={`p-1.5 rounded-md transition-colors ${cat.complaints_count > 0 ? 'text-border cursor-not-allowed opacity-40' : 'text-text-secondary hover:text-error hover:bg-error-tint'}`}
                                                    title={cat.complaints_count > 0 ? 'Tidak dapat menghapus kategori yang memiliki pengaduan' : 'Hapus Kategori'}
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
                <div className="md:hidden divide-y divide-border">
                    {filteredCategories.length === 0 ? (
                        <div className="p-8 text-center text-text-secondary">Tidak ada kategori ditemukan.</div>
                    ) : (
                        filteredCategories.map((cat, idx) => (
                            <div key={cat.id} className="p-4 flex flex-col gap-3">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                            {getIconForCategory(cat.code)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-text">{cat.name}</div>
                                            <div className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">{cat.code}</div>
                                        </div>
                                    </div>
                                    <Badge variant={cat.is_active ? 'success' : 'neutral'}>
                                        {cat.is_active ? 'AKTIF' : 'NONAKTIF'}
                                    </Badge>
                                </div>
                                <div className="text-xs text-text-secondary line-clamp-2">{cat.description || '-'}</div>
                                <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                                    <span className="text-xs font-medium text-text">{cat.complaints_count} pengaduan</span>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md bg-surface-subtle"
                                            onClick={() => setViewCategory(cat)}
                                            title="Lihat Detail"
                                        >
                                            <Eye size={14} />
                                        </button>
                                        <button 
                                            className="p-1.5 text-text-secondary hover:text-primary transition-colors rounded-md bg-surface-subtle"
                                            onClick={() => openEditModal(cat)}
                                            title="Edit"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(cat.id, cat.complaints_count)}
                                            disabled={cat.complaints_count > 0}
                                            className={`p-1.5 rounded-md transition-colors ${cat.complaints_count > 0 ? 'bg-surface text-border cursor-not-allowed opacity-40' : 'bg-surface-subtle text-text-secondary hover:text-error'}`}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Card>

            <Modal 
                isOpen={isModalOpen} 
                onClose={handleCloseModal}
                title="Tambah Kategori"
                subtitle="Tambahkan kategori baru untuk klasifikasi pengaduan."
                footer={
                    <>
                        <Button variant="secondary" onClick={handleCloseModal}>Batal</Button>
                        <Button onClick={handleSubmit} disabled={processing}>Simpan Kategori</Button>
                    </>
                }
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Nama Kategori <span className="text-error">*</span></label>
                        <Input 
                            value={data.name} 
                            onChange={e => setData('name', e.target.value)}
                            placeholder="Contoh: Fasilitas Gedung"
                        />
                        {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Kode Kategori <span className="text-error">*</span></label>
                        <Input 
                            value={data.code} 
                            onChange={e => setData('code', e.target.value.toUpperCase().slice(0, 5))}
                            placeholder="Maks. 5 huruf, contoh: FAC"
                        />
                        {errors.code && <p className="text-error text-xs mt-1">{errors.code}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Deskripsi</label>
                        <Textarea 
                            value={data.description} 
                            onChange={e => setData('description', e.target.value)}
                            placeholder="Penjelasan singkat mengenai kategori ini..."
                        />
                        {errors.description && <p className="text-error text-xs mt-1">{errors.description}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Kata Kunci untuk AI</label>
                        <Input 
                            value={data.keywords} 
                            onChange={e => setData('keywords', e.target.value)}
                            placeholder="Pisahkan dengan koma (contoh: AC bocor, kursi rusak)"
                        />
                    </div>
                    <div className="flex items-center justify-between pt-2">
                        <div>
                            <p className="text-[13px] font-bold text-text">Aktifkan Kategori</p>
                            <p className="text-xs text-text-secondary">Kategori aktif dapat dipilih oleh mahasiswa.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={data.is_active} 
                                onChange={e => setData('is_active', e.target.checked)}
                            />
                            <div className="w-11 h-6 bg-border rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>
                </form>
            </Modal>

            {/* View Detail Modal */}
            <Modal
                isOpen={!!viewCategory}
                onClose={() => setViewCategory(null)}
                title="Detail Kategori"
                subtitle={viewCategory?.name}
            >
                {viewCategory && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                {getIconForCategory(viewCategory.code)}
                            </div>
                            <div>
                                <h3 className="font-bold text-text">{viewCategory.name}</h3>
                                <p className="text-xs text-text-secondary font-medium tracking-wider uppercase">{viewCategory.code}</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-surface-subtle p-3 rounded-lg border border-border">
                                <p className="text-[11px] text-text-secondary uppercase tracking-wider font-bold mb-1">Status</p>
                                <Badge variant={viewCategory.is_active ? 'success' : 'neutral'}>
                                    {viewCategory.is_active ? 'AKTIF' : 'NONAKTIF'}
                                </Badge>
                            </div>
                            <div className="bg-surface-subtle p-3 rounded-lg border border-border">
                                <p className="text-[11px] text-text-secondary uppercase tracking-wider font-bold mb-1">Jumlah Pengaduan</p>
                                <p className="text-sm font-bold text-text">{viewCategory.complaints_count}</p>
                            </div>
                        </div>
                        <div>
                            <p className="text-[13px] font-bold text-text mb-1">Deskripsi</p>
                            <p className="text-[13px] text-text-secondary">{viewCategory.description || '-'}</p>
                        </div>
                        <div>
                            <p className="text-[13px] font-bold text-text mb-1">Kata Kunci AI</p>
                            <p className="text-[13px] text-text-secondary">
                                {Array.isArray(viewCategory.keywords) ? viewCategory.keywords.join(', ') : (viewCategory.keywords || '-')}
                            </p>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={!!editCategory}
                onClose={() => setEditCategory(null)}
                title="Edit Kategori"
                subtitle="Perbarui informasi kategori."
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setEditCategory(null)}>Batal</Button>
                        <Button onClick={handleUpdateCategory} disabled={editProcessing}>Simpan Perubahan</Button>
                    </>
                }
            >
                <form onSubmit={handleUpdateCategory} className="space-y-4">
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Nama Kategori <span className="text-error">*</span></label>
                        <Input 
                            value={editData.name} 
                            onChange={e => setEditData('name', e.target.value)}
                        />
                        {editErrors.name && <p className="text-error text-xs mt-1">{editErrors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Kode Kategori <span className="text-error">*</span></label>
                        <Input 
                            value={editData.code} 
                            onChange={e => setEditData('code', e.target.value.toUpperCase().slice(0, 5))}
                        />
                        {editErrors.code && <p className="text-error text-xs mt-1">{editErrors.code}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Deskripsi</label>
                        <Textarea 
                            value={editData.description} 
                            onChange={e => setEditData('description', e.target.value)}
                        />
                        {editErrors.description && <p className="text-error text-xs mt-1">{editErrors.description}</p>}
                    </div>
                    <div>
                        <label className="block text-[13px] font-bold text-text mb-1">Kata Kunci untuk AI</label>
                        <Input 
                            value={editData.keywords} 
                            onChange={e => setEditData('keywords', e.target.value)}
                            placeholder="Pisahkan dengan koma"
                        />
                    </div>
                    <div className="flex items-center justify-between pt-2">
                        <div>
                            <p className="text-[13px] font-bold text-text">Aktifkan Kategori</p>
                            <p className="text-xs text-text-secondary">Kategori aktif dapat dipilih oleh mahasiswa.</p>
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
