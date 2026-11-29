import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import { User, Lock, Eye, EyeOff, CheckCircle2, Bell, History, UserPlus, Mail, Phone, AlertCircle, FileText, ShieldCheck } from 'lucide-react';
import Button from '@/Components/Button';
import Input from '@/Components/Input';
import Dropdown from '@/Components/Dropdown';
import Checkbox from '@/Components/Checkbox';
import Modal from '@/Components/Modal';
import React, { useState } from 'react';

export default function Register() {
    const { data, setData, post, processing, errors, setError, clearErrors, reset } = useForm({
        name: '',
        nim: '',
        angkatan: '',
        email: '',
        program_studi: '',
        phone: '',
        password: '',
        password_confirmation: '',
        terms: false,
    });
    
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [clientErrors, setClientErrors] = useState({});
    const [legalModalOpen, setLegalModalOpen] = useState(false);
    const [legalTab, setLegalTab] = useState('terms'); // 'terms' | 'privacy'

    // Filter Nama: Tolak angka dan simbol berbahaya seketika saat mengetik
    const handleNameChange = (e) => {
        const raw = e.target.value;
        // Hanya izinkan huruf alfabet, spasi, tanda petik satu, titik, koma, dan strip
        const sanitized = raw.replace(/[^a-zA-Z\s'.,-]/g, '');
        
        if (raw !== sanitized) {
            setClientErrors(prev => ({
                ...prev,
                name: 'Nama lengkap hanya boleh berisi huruf dan tanda baca nama (angka tidak diizinkan).'
            }));
        } else {
            setClientErrors(prev => {
                const next = { ...prev };
                delete next.name;
                return next;
            });
        }
        setData('name', sanitized);
    };

    // Filter NIM: Hanya angka murni
    const handleNimChange = (e) => {
        const raw = e.target.value;
        const sanitized = raw.replace(/[^0-9]/g, '').slice(0, 15);
        if (raw !== sanitized && raw.replace(/[^0-9]/g, '').length !== raw.length) {
            setClientErrors(prev => ({ ...prev, nim: 'NIM hanya boleh berisi angka.' }));
        } else {
            setClientErrors(prev => {
                const next = { ...prev };
                delete next.nim;
                return next;
            });
        }
        setData('nim', sanitized);
    };

    // Filter Angkatan: 4 Digit Angka
    const handleAngkatanChange = (e) => {
        const sanitized = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
        setData('angkatan', sanitized);
    };

    // Filter Telepon: Hanya angka dan tanda plus (+) di awal
    const handlePhoneChange = (e) => {
        let val = e.target.value.replace(/[^0-9+]/g, '');
        // Pastikan + hanya di karakter pertama
        if (val.indexOf('+') > 0) {
            val = val[0] + val.slice(1).replace(/\+/g, '');
        }
        setData('phone', val.slice(0, 15));
    };

    const submit = (e) => {
        e.preventDefault();

        // Validasi sisi klien awal sebelum kirim ke server
        const newErrors = {};

        if (!data.name || data.name.trim().length < 3) {
            newErrors.name = 'Nama lengkap minimal 3 karakter.';
        }
        if (!data.nim || data.nim.length < 6) {
            newErrors.nim = 'NIM minimal 6 digit angka.';
        }
        if (!data.angkatan || data.angkatan.length !== 4) {
            newErrors.angkatan = 'Tahun angkatan harus 4 digit (contoh: 2023).';
        }
        if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            newErrors.email = 'Format alamat email tidak valid.';
        }
        if (!data.program_studi) {
            newErrors.program_studi = 'Silakan pilih program studi Anda.';
        }
        if (data.password.length < 8) {
            newErrors.password = 'Kata sandi minimal 8 karakter.';
        } else if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(data.password)) {
            newErrors.password = 'Kata sandi harus mengandung kombinasi huruf dan angka.';
        }
        if (data.password !== data.password_confirmation) {
            newErrors.password_confirmation = 'Konfirmasi kata sandi tidak cocok.';
        }
        if (!data.terms) {
            newErrors.terms = 'Anda harus menyetujui Syarat & Ketentuan.';
        }

        if (Object.keys(newErrors).length > 0) {
            setClientErrors(newErrors);
            return;
        }

        setClientErrors({});
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const rightPanelContent = (
        <div className="flex-1 flex flex-col justify-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 px-[14px] py-[6px] bg-[#EEF2FF] rounded-full w-max mb-6">
                <UserPlus size={14} className="text-[#4F46E5]" />
                <span className="text-[12px] font-semibold text-[#4F46E5]">
                    Registrasi Mahasiswa
                </span>
            </div>
            
            {/* Heading */}
            <h2 className="text-[28px] font-semibold text-[#0F172A] leading-tight mb-4">
                Bergabung dengan CampusCare AI
            </h2>
            
            {/* Subtitle */}
            <p className="text-[15px] text-[#64748B] leading-[1.6] mb-10">
                Buat akun untuk mulai melaporkan kendala fasilitas kampus dan memantau penanganannya secara real-time.
            </p>
            
            {/* Feature list */}
            <div className="flex flex-col gap-5">
                <div className="flex items-start gap-[14px]">
                    <div className="flex-shrink-0 w-10 h-10 bg-[#EEF2FF] rounded-[10px] flex items-center justify-center">
                        <CheckCircle2 size={20} className="text-[#4F46E5]" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-[14px] text-[#0F172A] mb-1">Gratis untuk Sivitas Akademika</h3>
                        <p className="text-[13px] text-[#64748B] leading-relaxed">Tidak ada biaya. Gunakan data identitas kampus Anda.</p>
                    </div>
                </div>
                
                <div className="flex items-start gap-[14px]">
                    <div className="flex-shrink-0 w-10 h-10 bg-[#EEF2FF] rounded-[10px] flex items-center justify-center">
                        <Bell size={20} className="text-[#4F46E5]" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-[14px] text-[#0F172A] mb-1">Notifikasi Real-time</h3>
                        <p className="text-[13px] text-[#64748B] leading-relaxed">Dapatkan pembaruan setiap status pengaduan diperbarui.</p>
                    </div>
                </div>
                
                <div className="flex items-start gap-[14px]">
                    <div className="flex-shrink-0 w-10 h-10 bg-[#EEF2FF] rounded-[10px] flex items-center justify-center">
                        <History size={20} className="text-[#4F46E5]" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-[14px] text-[#0F172A] mb-1">Riwayat Tersimpan</h3>
                        <p className="text-[13px] text-[#64748B] leading-relaxed">Semua laporan dan penanganan tercatat rapi dan transparan.</p>
                    </div>
                </div>
            </div>
            
            <div className="mt-12 pt-8 border-t border-[#E2E8F0] text-center text-[12px] text-[#64748B]">
                Digunakan oleh Universitas Pancasakti Tegal
            </div>
        </div>
    );

    return (
        <GuestLayout rightPanel={rightPanelContent}>
            <Head title="Daftar Akun Mahasiswa" />

            <div className="mb-6">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2.5 mb-6 group cursor-pointer outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 select-none transition-opacity hover:opacity-90"
                    aria-label="Kembali ke Beranda CampusCare AI"
                >
                    <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                        C
                    </div>
                    <div className="flex flex-col text-left">
                        <span className="font-semibold text-[18px] text-[#0F172A] leading-tight group-hover:text-primary transition-colors">
                            CampusCare <span className="text-primary font-bold">AI</span>
                        </span>
                        <span className="text-[12px] text-[#64748B] mt-0.5">
                            Sistem Pengaduan Fasilitas Kampus
                        </span>
                    </div>
                </Link>
                
                <h2 className="text-[24px] font-semibold text-[#0F172A] mb-2">Buat Akun Mahasiswa</h2>
                <p className="text-[13px] text-[#64748B]">
                    Lengkapi formulir berikut dengan data resmi mahasiswa Anda.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-4">
                {/* Field 1: Nama Lengkap */}
                <div>
                    <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="name">
                        Nama Lengkap <span className="text-error">*</span>
                    </label>
                    <Input
                        id="name"
                        type="text"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={handleNameChange}
                        placeholder="Contoh: Muhammad Pratama"
                        icon={<User size={18} />}
                        error={clientErrors.name || errors.name}
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                        Hanya huruf dan tanda baca nama (angka & simbol tidak diizinkan).
                    </p>
                </div>

                {/* Field 2 & 3: NIM dan Angkatan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="nim">
                            NIM <span className="text-error">*</span>
                        </label>
                        <Input
                            id="nim"
                            type="text"
                            inputMode="numeric"
                            name="nim"
                            value={data.nim}
                            className="mt-1 block w-full"
                            onChange={handleNimChange}
                            placeholder="Contoh: 2311001"
                            maxLength={15}
                            error={clientErrors.nim || errors.nim}
                        />
                    </div>
                    <div>
                        <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="angkatan">
                            Tahun Angkatan <span className="text-error">*</span>
                        </label>
                        <Input
                            id="angkatan"
                            type="text"
                            inputMode="numeric"
                            name="angkatan"
                            value={data.angkatan}
                            className="mt-1 block w-full"
                            onChange={handleAngkatanChange}
                            placeholder="Contoh: 2023"
                            maxLength={4}
                            error={clientErrors.angkatan || errors.angkatan}
                        />
                    </div>
                </div>

                {/* Field 4: Email Kampus */}
                <div>
                    <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="email">
                        Alamat Email <span className="text-error">*</span>
                    </label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => {
                            setData('email', e.target.value.trim());
                            if (clientErrors.email) {
                                setClientErrors(prev => {
                                    const next = { ...prev };
                                    delete next.email;
                                    return next;
                                });
                            }
                        }}
                        placeholder="nama@student.ac.id"
                        icon={<Mail size={18} />}
                        error={clientErrors.email || errors.email}
                    />
                </div>

                {/* Field 5: Program Studi */}
                <div>
                    <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="program_studi">
                        Program Studi <span className="text-error">*</span>
                    </label>
                    <Dropdown 
                        options={[
                            { label: 'Teknik Informatika', value: 'ti' },
                            { label: 'Sistem Informasi', value: 'si' },
                            { label: 'Teknik Elektro', value: 'te' },
                            { label: 'Manajemen', value: 'mn' },
                            { label: 'Akuntansi', value: 'ak' },
                            { label: 'Lainnya', value: 'other' },
                        ]}
                        value={data.program_studi}
                        onChange={(val) => {
                            setData('program_studi', val);
                            if (clientErrors.program_studi) {
                                setClientErrors(prev => {
                                    const next = { ...prev };
                                    delete next.program_studi;
                                    return next;
                                });
                            }
                        }}
                        placeholder="Pilih Program Studi"
                    />
                    {(clientErrors.program_studi || errors.program_studi) && (
                        <p className="mt-1 text-[13px] text-error">{clientErrors.program_studi || errors.program_studi}</p>
                    )}
                </div>

                {/* Field 6: Nomor Telepon */}
                <div>
                    <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="phone">
                        Nomor WhatsApp / HP (Opsional)
                    </label>
                    <Input
                        id="phone"
                        type="tel"
                        name="phone"
                        value={data.phone}
                        className="mt-1 block w-full"
                        onChange={handlePhoneChange}
                        placeholder="08123456789 atau +628123456789"
                        icon={<Phone size={18} />}
                        error={errors.phone}
                    />
                </div>

                {/* Field 7 & 8: Kata Sandi dan Konfirmasi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="password">
                            Kata Sandi <span className="text-error">*</span>
                        </label>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={data.password}
                                className="mt-1 block w-full pr-9"
                                autoComplete="new-password"
                                onChange={(e) => {
                                    setData('password', e.target.value);
                                    if (clientErrors.password) {
                                        setClientErrors(prev => {
                                            const next = { ...prev };
                                            delete next.password;
                                            return next;
                                        });
                                    }
                                }}
                                placeholder="Min. 8 karakter"
                                icon={<Lock size={18} />}
                                error={clientErrors.password || errors.password}
                            />
                            <button 
                                type="button"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex={-1}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="password_confirmation">
                            Konfirmasi Sandi <span className="text-error">*</span>
                        </label>
                        <div className="relative">
                            <Input
                                id="password_confirmation"
                                type={showConfirmPassword ? 'text' : 'password'}
                                name="password_confirmation"
                                value={data.password_confirmation}
                                className="mt-1 block w-full pr-9"
                                autoComplete="new-password"
                                onChange={(e) => {
                                    setData('password_confirmation', e.target.value);
                                    if (clientErrors.password_confirmation) {
                                        setClientErrors(prev => {
                                            const next = { ...prev };
                                            delete next.password_confirmation;
                                            return next;
                                        });
                                    }
                                }}
                                placeholder="Ulangi kata sandi"
                                icon={<Lock size={18} />}
                                error={clientErrors.password_confirmation || errors.password_confirmation}
                            />
                            <button 
                                type="button"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                tabIndex={-1}
                            >
                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1">
                    <span className={data.password.length >= 8 ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
                        ✓ Min. 8 Karakter
                    </span>
                    <span className={/[a-zA-Z]/.test(data.password) && /[0-9]/.test(data.password) ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
                        ✓ Kombinasi Huruf & Angka
                    </span>
                    {data.password && data.password === data.password_confirmation && (
                        <span className="text-emerald-600 font-semibold">
                            ✓ Sandi Cocok
                        </span>
                    )}
                </div>

                {/* Checkbox Syarat & Ketentuan */}
                <div className="block mt-5 mb-4">
                    <label className="flex items-start cursor-pointer">
                        <div className="mt-0.5">
                            <Checkbox
                                name="terms"
                                checked={data.terms}
                                onChange={(e) => {
                                    setData('terms', e.target.checked);
                                    if (clientErrors.terms) {
                                        setClientErrors(prev => {
                                            const next = { ...prev };
                                            delete next.terms;
                                            return next;
                                        });
                                    }
                                }}
                            />
                        </div>
                        <span className="ms-2 text-[13px] text-[#64748B] leading-relaxed">
                            Saya menyetujui{' '}
                            <button
                                type="button"
                                onClick={() => {
                                    setLegalTab('terms');
                                    setLegalModalOpen(true);
                                }}
                                className="text-primary font-semibold hover:underline inline focus:outline-none cursor-pointer"
                            >
                                Syarat & Ketentuan
                            </button>
                            {' '}serta{' '}
                            <button
                                type="button"
                                onClick={() => {
                                    setLegalTab('privacy');
                                    setLegalModalOpen(true);
                                }}
                                className="text-primary font-semibold hover:underline inline focus:outline-none cursor-pointer"
                            >
                                Kebijakan Privasi
                            </button>
                            {' '}CampusCare AI.
                        </span>
                    </label>
                    {(clientErrors.terms || errors.terms) && (
                        <p className="mt-1 text-[13px] text-error">{clientErrors.terms || errors.terms}</p>
                    )}
                </div>

                {/* Submit Button */}
                <Button className="w-full text-[14px] py-[13px]" disabled={processing}>
                    {processing ? 'Memproses Pendaftaran...' : 'Buat Akun Mahasiswa →'}
                </Button>
                
                {/* Login Link */}
                <div className="mt-6 text-center">
                    <Link href={route('login')} className="text-[14px] text-[#64748B]">
                        Sudah punya akun? <span className="text-primary font-medium hover:underline">Masuk di Sini</span>
                    </Link>
                </div>
            </form>

            {/* Modal Popup Syarat & Ketentuan / Kebijakan Privasi */}
            <Modal
                isOpen={legalModalOpen}
                onClose={() => setLegalModalOpen(false)}
                title={legalTab === 'terms' ? 'Syarat & Ketentuan Layanan' : 'Kebijakan Privasi Data'}
                subtitle="Dokumen Resmi Layanan Pengaduan Fasilitas Kampus UPS Tegal"
                size="lg"
                footer={
                    <div className="flex items-center justify-between w-full">
                        <span className="text-[11px] text-slate-400 hidden sm:inline">
                            Efektif berlaku untuk seluruh civitas akademika
                        </span>
                        <div className="flex items-center gap-2 ml-auto">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setLegalModalOpen(false)}
                                className="text-xs px-4 py-2"
                            >
                                Tutup
                            </Button>
                            <Button
                                type="button"
                                onClick={() => {
                                    setData('terms', true);
                                    setClientErrors(prev => {
                                        const next = { ...prev };
                                        delete next.terms;
                                        return next;
                                    });
                                    setLegalModalOpen(false);
                                }}
                                className="text-xs px-4 py-2"
                            >
                                Saya Mengerti & Setujui
                            </Button>
                        </div>
                    </div>
                }
            >
                {/* Tab switcher di dalam popup */}
                <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-100">
                    <button
                        type="button"
                        onClick={() => setLegalTab('terms')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            legalTab === 'terms'
                                ? 'bg-indigo-50 text-brand-700 border border-brand-200/80 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                        }`}
                    >
                        <FileText size={14} />
                        <span>Syarat & Ketentuan</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setLegalTab('privacy')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            legalTab === 'privacy'
                                ? 'bg-indigo-50 text-brand-700 border border-brand-200/80 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                        }`}
                    >
                        <ShieldCheck size={14} />
                        <span>Kebijakan Privasi</span>
                    </button>
                </div>

                {legalTab === 'terms' ? (
                    <div className="space-y-3.5 text-xs text-slate-600 leading-relaxed">
                        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                            <h4 className="font-bold text-slate-800 text-sm mb-1">1. Ketentuan Akun & Identitas Mahasiswa</h4>
                            <p>
                                Pendaftaran akun CampusCare AI dikhususkan untuk mahasiswa aktif Universitas Pancasakti Tegal. Pengguna wajib mendaftar dengan nama asli dan Nomor Induk Mahasiswa (NIM) yang sah sesuai dengan data administrasi kampus.
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                            <h4 className="font-bold text-slate-800 text-sm mb-1">2. Etika Pelaporan Kerusakan Fasilitas</h4>
                            <p>
                                Laporan yang diajukan harus berkaitan dengan sarana dan prasarana kampus yang nyata (seperti AC bocor, proyektor mati, gangguan kelistrikan, sanitasi, dan koneksi internet lab). Pengguna dilarang keras mengirimkan laporan palsu, lelucon (*prank*), spam, atau materi yang tidak relevan.
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                            <h4 className="font-bold text-slate-800 text-sm mb-1">3. Pemrosesan & Disposisi Otomatis AI</h4>
                            <p>
                                Setiap aduan yang dibuat akan diproses secara otomatis oleh sistem kecerdasan buatan untuk menentukan kategori fasilitas dan tingkat kedaruratannya. Laporan kemudian diteruskan langsung ke tim teknisi sarpras yang berwenang sesuai target waktu penanganan resmi (SLA).
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                            <h4 className="font-bold text-slate-800 text-sm mb-1">4. Akuntabilitas & Penonaktifan Akun</h4>
                            <p>
                                Administrator berhak membatalkan tiket aduan atau menonaktifkan akun yang terindikasi melakukan penyalahgunaan sistem berulang kali demi menjaga kelancaran operasional perkuliahan.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3.5 text-xs text-slate-600 leading-relaxed">
                        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                            <h4 className="font-bold text-slate-800 text-sm mb-1">1. Data Pribadi yang Dikumpulkan</h4>
                            <p>
                                CampusCare AI mengumpulkan data berupa Nama Lengkap, NIM, Tahun Angkatan, Program Studi, Alamat Email, Nomor Telepon/WhatsApp (opsional), serta foto dokumentasi kendala fasilitas kampus.
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                            <h4 className="font-bold text-slate-800 text-sm mb-1">2. Tujuan Penggunaan Informasi</h4>
                            <p>
                                Data identitas digunakan murni untuk memverifikasi kepemilikan aduan, mempermudah koordinasi teknisi ke lokasi ruangan, serta mencatat rekam jejak transparansi perbaikan sarana perkuliahan.
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                            <h4 className="font-bold text-slate-800 text-sm mb-1">3. Keamanan & Kerahasiaan Data</h4>
                            <p>
                                Kami berkomitmen menjaga keamanan akun Anda dengan standar perlindungan data yang ketat. Informasi sensitif akun terlindungi dengan aman, dan akses terhadap riwayat pengaduan dibatasi hanya untuk pelapor dan pihak kampus yang berwenang.
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                            <h4 className="font-bold text-slate-800 text-sm mb-1">4. Jaminan Privasi</h4>
                            <p>
                                Informasi civitas akademika tidak akan pernah dibagikan atau diperjualbelikan kepada pihak ketiga di luar lingkungan operasional Universitas Pancasakti Tegal.
                            </p>
                        </div>
                    </div>
                )}
            </Modal>
        </GuestLayout>
    );
}
