import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ShieldAlert, FileQuestion, RefreshCw, ServerCrash, ArrowLeft, Home, HelpCircle, LayoutDashboard } from 'lucide-react';

export default function Error({ status = 500, auth }) {
    const config = {
        403: {
            title: 'Akses Ditolak',
            heading: 'Anda Tidak Memiliki Izin Akses',
            description: 'Halaman atau tindakan ini hanya tersedia untuk peran tertentu. Pastikan Anda masuk dengan akun yang sesuai.',
            icon: ShieldAlert,
            badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
            iconClass: 'bg-amber-50 text-amber-600 border-amber-200',
        },
        404: {
            title: 'Halaman Tidak Ditemukan',
            heading: 'Halaman yang Anda Cari Tidak Tersedia',
            description: 'Tautan mungkin sudah dipindahkan, salah ketik, atau tiket pengaduan tidak tersedia.',
            icon: FileQuestion,
            badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            iconClass: 'bg-indigo-50 text-indigo-600 border-indigo-200',
        },
        419: {
            title: 'Sesi Halaman Kedaluwarsa',
            heading: 'Sesi Keamanan Telah Berakhir',
            description: 'Halaman dibiarkan terbuka terlalu lama. Silakan muat ulang halaman untuk melanjutkan aktivitas Anda dengan aman.',
            icon: RefreshCw,
            badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
            iconClass: 'bg-amber-50 text-amber-600 border-amber-200',
        },
        503: {
            title: 'Layanan Sedang Pemeliharaan',
            heading: 'CampusCare AI Sedang Dalam Pemeliharaan',
            description: 'Kami sedang melakukan pembaruan sistem singkat agar layanan kampus tetap cepat dan stabil. Silakan coba beberapa saat lagi.',
            icon: ServerCrash,
            badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
            iconClass: 'bg-rose-50 text-rose-600 border-rose-200',
        },
        500: {
            title: 'Terjadi Gangguan Server',
            heading: 'Maaf, Terjadi Kendala Teknis Sementara',
            description: 'Tim teknis kami mencatat gangguan ini. Silakan muat ulang halaman atau kembali beberapa saat lagi.',
            icon: ServerCrash,
            badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
            iconClass: 'bg-rose-50 text-rose-600 border-rose-200',
        },
    }[status] || {
        title: `Kesalahan ${status}`,
        heading: 'Terjadi Kesalahan Permintaan',
        description: 'Permintaan Anda tidak dapat diproses saat ini. Silakan kembali ke halaman utama atau muat ulang.',
        icon: ServerCrash,
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
        iconClass: 'bg-slate-100 text-slate-600 border-slate-200',
    };

    const Icon = config.icon;

    const getDashboardHref = () => {
        const role = auth?.user?.role;
        if (role === 'developer') return '/developer/dashboard';
        if (role === 'admin') return '/admin/dashboard';
        if (role === 'mahasiswa') return '/student/dashboard';
        return '/';
    };

    const handleGoBack = () => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
            window.history.back();
        } else {
            router.visit(auth?.user ? getDashboardHref() : '/');
        }
    };

    return (
        <div className="min-h-screen bg-surface flex flex-col justify-between px-4 py-10 sm:px-6">
            <Head title={`${status} - ${config.title}`} />

            <div className="max-w-lg w-full mx-auto my-auto">
                <div className="bg-white border border-border rounded-2xl shadow-sm p-6 sm:p-10 text-center">
                    <div className={`w-14 h-14 mx-auto rounded-2xl border flex items-center justify-center mb-5 ${config.iconClass}`}>
                        <Icon size={26} />
                    </div>

                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border mb-4 ${config.badgeClass}`}>
                        Kode Status {status} · {config.title}
                    </div>

                    <h1 className="text-xl sm:text-2xl font-bold text-text leading-snug mb-3">
                        {config.heading}
                    </h1>

                    <p className="text-sm text-text-secondary leading-relaxed mb-8">
                        {config.description}
                    </p>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                        {status === 419 || status >= 500 ? (
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-btn bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
                            >
                                <RefreshCw size={16} />
                                Muat Ulang Halaman
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleGoBack}
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-btn bg-white border border-border hover:bg-surface-muted text-text text-sm font-semibold transition-colors"
                            >
                                <ArrowLeft size={16} />
                                Kembali
                            </button>
                        )}

                        {auth?.user ? (
                            <Link
                                href={getDashboardHref()}
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-btn bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
                            >
                                <LayoutDashboard size={16} />
                                Ke Dashboard
                            </Link>
                        ) : (
                            <Link
                                href="/"
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-btn bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
                            >
                                <Home size={16} />
                                Ke Beranda
                            </Link>
                        )}
                    </div>

                    <div className="mt-8 pt-5 border-t border-border flex items-center justify-center">
                        <Link
                            href="/pusat-bantuan"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                        >
                            <HelpCircle size={14} />
                            Butuh bantuan? Buka Pusat Bantuan
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

