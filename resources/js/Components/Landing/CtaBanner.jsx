import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, Wrench } from 'lucide-react';

export default function CtaBanner({ auth, canRegister }) {
    const getTargetRoute = () => {
        if (!auth?.user) return route('login');
        if (auth.user.role === 'student' || auth.user.role === 'mahasiswa') return route('student.complaints.create');
        if (auth.user.role === 'admin') return route('admin.dashboard');
        return route('dashboard');
    };

    return (
        <section className="py-12 sm:py-16 bg-white px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-brand-700 via-indigo-600 to-indigo-700 py-10 sm:py-14 px-6 sm:px-12 text-center text-white shadow-xl shadow-brand-700/10">
                <div className="max-w-2xl mx-auto space-y-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium backdrop-blur-sm">
                        <Wrench size={12} />
                        Layanan Terbuka untuk Seluruh Civitas Akademika
                    </span>

                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                        Ada Fasilitas Kampus yang Rusak Hari Ini?
                    </h2>

                    <p className="text-xs sm:text-sm text-indigo-100 max-w-lg mx-auto leading-relaxed">
                        Laporkan sekarang dalam 1 menit. AI mengklasifikasikan tiket Anda dan tim teknisi UPS Tegal segera bertindak.
                    </p>

                    <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                        {auth?.user ? (
                            <Link
                                href={getTargetRoute()}
                                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white text-brand-800 hover:bg-slate-50 text-xs sm:text-sm font-bold shadow-md transition active:scale-[0.98]"
                            >
                                <span>+ Buat Pengaduan Sekarang</span>
                                <ArrowRight size={14} />
                            </Link>
                        ) : (
                            <>
                                {canRegister && (
                                    <Link
                                        href={route('register')}
                                        className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white text-brand-800 hover:bg-slate-50 text-xs sm:text-sm font-bold shadow-md transition active:scale-[0.98]"
                                    >
                                        <span>Daftar Akun Mahasiswa</span>
                                        <ArrowRight size={14} />
                                    </Link>
                                )}
                                <Link
                                    href={route('login')}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold border border-white/20 transition active:scale-[0.98]"
                                >
                                    <span>Masuk ke Akun</span>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
