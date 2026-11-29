import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import { User, Lock, Eye, EyeOff, ShieldCheck, FileText, ClipboardList, Activity } from 'lucide-react';
import Button from '@/Components/Button';
import Input from '@/Components/Input';
import Checkbox from '@/Components/Checkbox';
import React, { useState } from 'react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });
    
    const [showPassword, setShowPassword] = useState(false);
    const [clientError, setClientError] = useState('');

    const submit = (e) => {
        e.preventDefault();

        const cleanEmail = data.email.trim();
        if (!cleanEmail) {
            setClientError('Email atau NIM wajib diisi.');
            return;
        }
        if (!data.password) {
            setClientError('Kata sandi wajib diisi.');
            return;
        }

        setClientError('');
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const rightPanelContent = (
        <div className="flex-1 flex flex-col justify-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 px-[14px] py-[6px] bg-[#EEF2FF] rounded-full w-max mb-6">
                <ShieldCheck size={14} className="text-[#4F46E5]" />
                <span className="text-[12px] font-semibold text-[#4F46E5]">
                    Sistem Resmi Kampus
                </span>
            </div>
            
            {/* Heading */}
            <h2 className="text-[28px] font-semibold text-[#0F172A] leading-tight mb-4">
                Kelola Fasilitas Kampus dengan Lebih Terstruktur
            </h2>
            
            {/* Subtitle */}
            <p className="text-[15px] text-[#64748B] leading-[1.6] mb-10">
                Sampaikan kendala fasilitas, pantau status penanganan, dan lihat hasil klasifikasi AI untuk setiap laporan Anda.
            </p>
            
            {/* Feature list */}
            <div className="flex flex-col gap-5">
                <div className="flex items-start gap-[14px]">
                    <div className="flex-shrink-0 w-10 h-10 bg-[#EEF2FF] rounded-[10px] flex items-center justify-center">
                        <FileText size={20} className="text-[#4F46E5]" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-[14px] text-[#0F172A] mb-1">Pelaporan Terpusat</h3>
                        <p className="text-[13px] text-[#64748B] leading-relaxed">Semua pengaduan fasilitas dalam satu sistem terintegrasi.</p>
                    </div>
                </div>
                
                <div className="flex items-start gap-[14px]">
                    <div className="flex-shrink-0 w-10 h-10 bg-[#EEF2FF] rounded-[10px] flex items-center justify-center">
                        <ClipboardList size={20} className="text-[#4F46E5]" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-[14px] text-[#0F172A] mb-1">Analisis AI Otomatis</h3>
                        <p className="text-[13px] text-[#64748B] leading-relaxed">Kategori dan prioritas dibantu AI secara instan dan tepat sasaran.</p>
                    </div>
                </div>
                
                <div className="flex items-start gap-[14px]">
                    <div className="flex-shrink-0 w-10 h-10 bg-[#EEF2FF] rounded-[10px] flex items-center justify-center">
                        <Activity size={20} className="text-[#4F46E5]" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-[14px] text-[#0F172A] mb-1">Monitoring Real-time</h3>
                        <p className="text-[13px] text-[#64748B] leading-relaxed">Pantau progres penanganan dari awal hingga selesai oleh teknisi kampus.</p>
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
            <Head title="Masuk ke Akun" />

            <div className="mb-8">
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
                
                <h2 className="text-[24px] font-semibold text-[#0F172A] mb-2">Masuk ke Akun Anda</h2>
                <p className="text-[13px] text-[#64748B]">
                    Gunakan email kampus atau NIM Anda yang telah terdaftar.
                </p>
            </div>

            {status && (
                <div className="mb-4 text-sm font-medium text-success bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                    {status}
                </div>
            )}

            {clientError && (
                <div className="mb-4 text-xs font-medium text-error bg-rose-50 border border-rose-200 p-2.5 rounded-lg">
                    {clientError}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <label className="block text-[14px] font-medium text-[#0F172A] mb-1.5" htmlFor="email">
                        Email Kampus atau NIM <span className="text-error">*</span>
                    </label>
                    <Input
                        id="email"
                        type="text"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => {
                            setData('email', e.target.value);
                            setClientError('');
                        }}
                        placeholder="nama@student.ac.id atau 2311001"
                        icon={<User size={18} />}
                        error={errors.email}
                    />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[14px] font-medium text-[#0F172A]" htmlFor="password">
                            Kata Sandi <span className="text-error">*</span>
                        </label>
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-[13px] text-primary hover:text-primary-hover hover:underline"
                            >
                                Lupa Kata Sandi?
                            </Link>
                        )}
                    </div>
                    
                    <div className="relative">
                        <Input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            className="mt-1 block w-full pr-10"
                            autoComplete="current-password"
                            onChange={(e) => {
                                setData('password', e.target.value);
                                setClientError('');
                            }}
                            placeholder="Masukkan kata sandi Anda"
                            icon={<Lock size={18} />}
                            error={errors.password}
                        />
                        <button 
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
                            onClick={() => setShowPassword(!showPassword)}
                            tabIndex={-1}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                <div className="block mt-4 mb-6">
                    <label className="flex items-center cursor-pointer">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                        />
                        <span className="ms-2 text-[14px] text-[#64748B]">Ingat saya di perangkat ini</span>
                    </label>
                </div>

                <Button className="w-full text-[15px] py-[12px]" disabled={processing}>
                    {processing ? 'Memverifikasi Akun...' : 'Masuk ke Dashboard →'}
                </Button>
                
                <div className="mt-8 text-center">
                    <Link href={route('register')} className="text-[14px] text-[#64748B] hover:text-[#0F172A]">
                        Belum memiliki akun? <span className="text-primary font-medium hover:underline">Daftar Akun Mahasiswa</span>
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
