import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import HeroAiMockup from './HeroAiMockup';

export default function HeroSection({
    auth,
    canLogin = true,
    canRegister = true,
    systemInfo = {},
}) {
    return (
        <section id="beranda" className="pt-24 pb-14 sm:pt-28 sm:pb-16 lg:pt-36 lg:pb-24 bg-gradient-to-b from-slate-50/80 via-white to-white border-b border-slate-100">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                    
                    {/* LEFT COLUMN: Punchy, Clear Copy & CTA */}
                    <div className="lg:col-span-6 text-center lg:text-left space-y-6">
                        
                        {/* Kicker Pill */}
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold shadow-xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Portal Pengaduan Fasilitas Kampus UPS Tegal</span>
                        </div>

                        {/* Main Headline */}
                        <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-slate-900 tracking-tight leading-[1.18]">
                            Lapor Fasilitas Rusak, <br />
                            <span className="text-brand-700">AI & Teknisi Tangani Cepat</span>
                        </h1>

                        {/* Concise Subtitle (Only 2 lines, clean & crystal clear) */}
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                            Foto kendala di kelas, lab, atau fasilitas umum kampus. Sistem cerdas kami otomatis menentukan prioritas dan menugaskan teknisi resmi hingga perbaikan tuntas.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                            {auth?.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="px-6 py-3 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-xs sm:text-sm font-semibold shadow-md shadow-brand-700/25 transition-all active:scale-[0.98] flex items-center gap-2"
                                >
                                    <span>Buka Dashboard Saya</span>
                                    <ArrowRight size={15} />
                                </Link>
                            ) : (
                                <>
                                    {canRegister && (
                                        <Link
                                            href={route('register')}
                                            className="px-6 py-3 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-xs sm:text-sm font-semibold shadow-md shadow-brand-700/25 transition-all active:scale-[0.98] flex items-center gap-2"
                                        >
                                            <span>Mulai Buat Pengaduan</span>
                                            <ArrowRight size={15} />
                                        </Link>
                                    )}
                                    <Link
                                        href={route('login')}
                                        className="px-5 py-3 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold border border-slate-200 shadow-xs transition-all active:scale-[0.98]"
                                    >
                                        Masuk Akun
                                    </Link>
                                </>
                            )}
                            <a
                                href="#cara-kerja"
                                className="px-4 py-3 text-slate-500 hover:text-slate-800 text-xs sm:text-sm font-medium transition flex items-center gap-1.5"
                            >
                                <span>Lihat Cara Kerja</span>
                                <ArrowRight size={13} />
                            </a>
                        </div>

                        {/* 3 Quick Confidence Badges */}
                        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs text-slate-500 font-medium">
                            <span className="flex items-center gap-1.5">
                                <Zap size={14} className="text-amber-500" />
                                SLA Darurat &lt; 2 Jam
                            </span>
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 size={14} className="text-emerald-500" />
                                Akurasi AI 98%
                            </span>
                            <span className="flex items-center gap-1.5">
                                <ShieldCheck size={14} className="text-brand-600" />
                                Resmi & Terverifikasi
                            </span>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Clean Interactive AI Simulation Mockup */}
                    <div className="lg:col-span-6">
                        <HeroAiMockup />
                    </div>

                </div>
            </div>
        </section>
    );
}
