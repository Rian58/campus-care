import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { 
    User, 
    Mail, 
    Phone, 
    BookOpen, 
    Calendar, 
    Hash,
    Shield,
    Bell,
    Key,
    Smartphone,
    Activity,
    AlertTriangle,
    CheckCircle2,
    Eye,
    EyeOff,
    Check,
    Loader2
} from 'lucide-react';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import Badge from '@/Components/Badge';
import Modal from '@/Components/Modal';
import Input from '@/Components/Input';

export default function Profile({ auth, user: profileUser, stats }) {
    const user = profileUser || auth?.user || { role: 'mahasiswa', name: 'Student' };

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
        return `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()}`;
    };

    // Toggles state backed by server data
    const [toggles, setToggles] = useState({
        email: user?.email_notifications ?? true,
        push: user?.push_notifications ?? true,
        weekly: user?.weekly_reports ?? false,
    });
    const [savingPref, setSavingPref] = useState(false);
    const [prefSuccess, setPrefSuccess] = useState('');

    // Modals
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    // Profile form
    const profileForm = useForm({
        name: user?.name || '',
        phone: user?.phone || '',
        prodi: user?.prodi || '',
        angkatan: user?.angkatan || '',
    });

    // Password form
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const getPrefixRoute = (action) => {
        const role = user.role === 'admin' ? 'admin' : (user.role === 'developer' ? 'developer' : 'student');
        return `${role}.profile.${action}`;
    };

    const toggleSetting = (key) => {
        const updated = { ...toggles, [key]: !toggles[key] };
        setToggles(updated);
        setSavingPref(true);
        setPrefSuccess('');

        router.patch(route(getPrefixRoute('preferences')), {
            email_notifications: updated.email,
            push_notifications: updated.push,
            weekly_reports: updated.weekly,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSavingPref(false);
                setPrefSuccess('Preferensi notifikasi berhasil diperbarui');
                setTimeout(() => setPrefSuccess(''), 3000);
            },
            onError: () => {
                setSavingPref(false);
                // revert
                setToggles(toggles);
            }
        });
    };

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        profileForm.patch(route(getPrefixRoute('update')), {
            preserveScroll: true,
            onSuccess: () => setIsEditProfileOpen(false),
        });
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        passwordForm.patch(route(getPrefixRoute('password')), {
            preserveScroll: true,
            onSuccess: () => {
                passwordForm.reset();
                setIsPasswordModalOpen(false);
            },
        });
    };

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={[{ label: 'Portal Kampus' }, { label: 'Profil Saya' }]} 
            activeMenu="Profil"
        >
            <Head title="Profil Saya" />

            <div className="max-w-[1080px] mx-auto px-4 lg:px-0 pb-10">
                
                {/* PAGE HEADER */}
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold text-text">Profil Saya</h1>
                    <p className="text-sm text-text-secondary mt-1">
                        Kelola informasi identitas, preferensi, dan keamanan akun Anda.
                    </p>
                </div>

                <div className="space-y-5">
                    
                    {/* Kartu Identity */}
                    <Card className="p-0 sm:p-0 overflow-hidden">
                        <div className="p-5 sm:p-8 bg-surface-muted border-b border-border flex flex-col sm:flex-row items-center sm:items-start gap-6">
                            <div className="relative shrink-0">
                                <div className="w-24 h-24 rounded-full bg-primary-tint text-primary flex items-center justify-center text-3xl font-bold border-4 border-surface-card shadow-sm">
                                    {getInitials(user.name)}
                                </div>
                            </div>
                            <div className="flex-1 text-center sm:text-left mt-2 sm:mt-4">
                                <h2 className="text-2xl font-bold text-text">{user.name}</h2>
                                <p className="text-base text-text-secondary capitalize mt-1 flex items-center justify-center sm:justify-start gap-2">
                                    <Badge variant="primary" className="font-medium">{user.role}</Badge>
                                    <span className="text-border">•</span>
                                    <span>Bergabung sejak {formatDate(stats?.joined_at || user?.created_at)}</span>
                                </p>
                            </div>
                            <div className="sm:mt-4">
                                <Button 
                                    variant="outline" 
                                    className="w-full sm:w-auto"
                                    onClick={() => {
                                        profileForm.setData({
                                            name: user?.name || '',
                                            phone: user?.phone || '',
                                            prodi: user?.prodi || '',
                                            angkatan: user?.angkatan || '',
                                        });
                                        setIsEditProfileOpen(true);
                                    }}
                                >
                                    Edit Profil
                                </Button>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x border-b border-border bg-surface-card">
                            <div className="p-5 sm:p-6">
                                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-2">
                                    <Hash size={14} />
                                    NIM / NIP
                                </div>
                                <div className="text-base font-semibold text-text">
                                    {user.nim || '-'}
                                </div>
                            </div>
                            <div className="p-5 sm:p-6 border-t md:border-t-0 border-border">
                                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-2">
                                    <BookOpen size={14} />
                                    Program Studi
                                </div>
                                <div className="text-base font-semibold text-text">
                                    {user.prodi || '-'}
                                </div>
                            </div>
                            <div className="p-5 sm:p-6 border-t md:border-t-0 border-border">
                                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-2">
                                    <Calendar size={14} />
                                    Angkatan
                                </div>
                                <div className="text-base font-semibold text-text">
                                    {user.angkatan || '-'}
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x bg-surface-card">
                            <div className="p-5 sm:p-6">
                                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-2">
                                    <Mail size={14} />
                                    Alamat Email
                                </div>
                                <div className="text-base font-semibold text-text truncate" title={user.email}>
                                    {user.email}
                                </div>
                            </div>
                            <div className="p-5 sm:p-6 border-t md:border-t-0 border-border">
                                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-2">
                                    <Phone size={14} />
                                    Nomor Telepon / WhatsApp
                                </div>
                                <div className="text-base font-semibold text-text">
                                    {user.phone || '-'}
                                </div>
                            </div>
                            <div className="p-5 sm:p-6 border-t md:border-t-0 border-border">
                                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-2">
                                    <User size={14} />
                                    Status Akun
                                </div>
                                <div className="text-base font-semibold text-text mt-1">
                                    <Badge variant="success">
                                        <CheckCircle2 size={12} className="mr-1.5" /> Aktif
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Kartu Preferensi Notifikasi */}
                    <Card className="p-5 sm:p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-base font-semibold text-text flex items-center gap-2">
                                <Bell size={18} className="text-primary" /> Preferensi Notifikasi
                            </h2>
                            {savingPref && (
                                <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                                    <Loader2 size={13} className="animate-spin text-primary" /> Menyimpan...
                                </span>
                            )}
                            {prefSuccess && (
                                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-medium bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                                    <Check size={13} /> {prefSuccess}
                                </span>
                            )}
                        </div>
                        
                        <div className="space-y-4">
                            <div className="flex items-center justify-between pb-5 border-b border-border">
                                <div className="pr-4">
                                    <p className="text-base font-medium text-text">Notifikasi Email</p>
                                    <p className="text-sm text-text-secondary mt-1">Terima email resmi setiap status pengaduan diperbarui oleh teknisi/admin</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => toggleSetting('email')}
                                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                        toggles.email ? 'bg-primary' : 'bg-surface-muted border-border'
                                    }`}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                            toggles.email ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>
                            <div className="flex items-center justify-between pb-5 border-b border-border">
                                <div className="pr-4">
                                    <p className="text-base font-medium text-text">Notifikasi Push / In-App</p>
                                    <p className="text-sm text-text-secondary mt-1">Tampilkan lonceng notifikasi dan pembaruan instan di sistem</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => toggleSetting('push')}
                                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                        toggles.push ? 'bg-primary' : 'bg-surface-muted border-border'
                                    }`}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                            toggles.push ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="pr-4">
                                    <p className="text-base font-medium text-text">Laporan Berkala</p>
                                    <p className="text-sm text-text-secondary mt-1">Terima ringkasan pemeliharaan fasilitas kampus setiap akhir pekan</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => toggleSetting('weekly')}
                                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                        toggles.weekly ? 'bg-primary' : 'bg-surface-muted border-border'
                                    }`}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                            toggles.weekly ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>
                    </Card>

                    {/* Kartu Keamanan Akun */}
                    <Card className="p-5 sm:p-6">
                        <h2 className="text-base font-semibold text-text flex items-center gap-2 mb-5">
                            <Shield size={18} className="text-primary" /> Keamanan Akun
                        </h2>
                        
                        <div className="space-y-5">
                            <div className="flex justify-between items-start gap-4 flex-wrap sm:flex-nowrap">
                                <div className="flex gap-3 items-start">
                                    <div className="p-2 bg-surface-muted rounded-lg shrink-0 border border-border">
                                        <Key size={16} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-text">Kata Sandi</p>
                                        <p className="text-sm text-text-secondary mt-0.5">Disarankan memperbarui kata sandi secara berkala</p>
                                    </div>
                                </div>
                                <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => setIsPasswordModalOpen(true)}
                                >
                                    Ubah Kata Sandi
                                </Button>
                            </div>

                            <div className="flex justify-between items-start gap-4 flex-wrap sm:flex-nowrap">
                                <div className="flex gap-3 items-start">
                                    <div className="p-2 bg-surface-muted rounded-lg shrink-0 border border-border">
                                        <Smartphone size={16} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-text">Autentikasi Dua Faktor (2FA)</p>
                                        <Badge variant="neutral" className="mt-1.5">Akan Datang</Badge>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Kartu Ringkasan Aktivitas */}
                    <Card className="p-5 sm:p-6 bg-surface-muted border-none">
                        <h2 className="text-sm font-semibold text-text flex items-center gap-2 mb-4">
                            <Activity size={16} className="text-primary" /> Ringkasan Aktivitas
                        </h2>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-text-secondary">Total Pengaduan Dibuat</span>
                                <span className="text-sm font-semibold text-text">{stats?.total_complaints || 0}</span>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-border">
                                <span className="text-sm font-medium text-text-secondary">Bergabung Sejak</span>
                                <span className="text-sm font-semibold text-text">{formatDate(stats?.joined_at || user?.created_at)}</span>
                            </div>
                        </div>
                    </Card>

                </div>

            </div>

            {/* MODAL EDIT PROFIL */}
            <Modal
                isOpen={isEditProfileOpen}
                onClose={() => setIsEditProfileOpen(false)}
                title="Edit Informasi Profil"
                subtitle="Perbarui data profil identitas Anda di sistem"
                size="md"
            >
                <form onSubmit={handleProfileSubmit} className="space-y-4 p-6">
                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Nama Lengkap</label>
                        <Input
                            type="text"
                            value={profileForm.data.name}
                            onChange={(e) => profileForm.setData('name', e.target.value)}
                            placeholder="Nama Lengkap Sesuai KTM"
                            required
                        />
                        {profileForm.errors.name && (
                            <p className="text-xs text-error mt-1">{profileForm.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Nomor Telepon / WhatsApp</label>
                        <Input
                            type="text"
                            value={profileForm.data.phone}
                            onChange={(e) => profileForm.setData('phone', e.target.value)}
                            placeholder="Contoh: 081234567890"
                        />
                        {profileForm.errors.phone && (
                            <p className="text-xs text-error mt-1">{profileForm.errors.phone}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text mb-1">Program Studi</label>
                            <Input
                                type="text"
                                value={profileForm.data.prodi}
                                onChange={(e) => profileForm.setData('prodi', e.target.value)}
                                placeholder="Contoh: Teknik Informatika"
                            />
                            {profileForm.errors.prodi && (
                                <p className="text-xs text-error mt-1">{profileForm.errors.prodi}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text mb-1">Tahun Angkatan</label>
                            <Input
                                type="number"
                                value={profileForm.data.angkatan}
                                onChange={(e) => profileForm.setData('angkatan', e.target.value)}
                                placeholder="Contoh: 2023"
                            />
                            {profileForm.errors.angkatan && (
                                <p className="text-xs text-error mt-1">{profileForm.errors.angkatan}</p>
                            )}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-border flex justify-end gap-3">
                        <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => setIsEditProfileOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button 
                            type="submit" 
                            variant="primary" 
                            disabled={profileForm.processing}
                        >
                            {profileForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* MODAL UBAH KATA SANDI */}
            <Modal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                title="Ubah Kata Sandi"
                subtitle="Gunakan kombinasi minimal 8 karakter huruf dan angka"
                size="md"
            >
                <form onSubmit={handlePasswordSubmit} className="space-y-4 p-6">
                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Kata Sandi Saat Ini</label>
                        <div className="relative">
                            <Input
                                type={showCurrentPassword ? 'text' : 'password'}
                                value={passwordForm.data.current_password}
                                onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                placeholder="Masukkan kata sandi lama"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text"
                            >
                                {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {passwordForm.errors.current_password && (
                            <p className="text-xs text-error mt-1">{passwordForm.errors.current_password}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Kata Sandi Baru</label>
                        <div className="relative">
                            <Input
                                type={showNewPassword ? 'text' : 'password'}
                                value={passwordForm.data.password}
                                onChange={(e) => passwordForm.setData('password', e.target.value)}
                                placeholder="Minimal 8 karakter huruf & angka"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text"
                            >
                                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {passwordForm.errors.password && (
                            <p className="text-xs text-error mt-1">{passwordForm.errors.password}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text mb-1">Konfirmasi Kata Sandi Baru</label>
                        <Input
                            type="password"
                            value={passwordForm.data.password_confirmation}
                            onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                            placeholder="Ulangi kata sandi baru"
                            required
                        />
                        {passwordForm.errors.password_confirmation && (
                            <p className="text-xs text-error mt-1">{passwordForm.errors.password_confirmation}</p>
                        )}
                    </div>

                    <div className="pt-4 border-t border-border flex justify-end gap-3">
                        <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => setIsPasswordModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button 
                            type="submit" 
                            variant="primary" 
                            disabled={passwordForm.processing}
                        >
                            {passwordForm.processing ? 'Menyimpan...' : 'Perbarui Kata Sandi'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
