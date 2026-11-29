import React from 'react';
import { Link } from '@inertiajs/react';
import { 
    Camera, 
    Sparkles, 
    Wrench, 
    CheckCircle2, 
    ArrowRight,
    MapPin,
    ShieldCheck
} from 'lucide-react';

export default function WorkflowDiagramSection({ auth }) {
    const steps = [
        {
            num: '1',
            title: 'Foto & Tentukan Ruangan',
            desc: 'Ambil foto kendala fasilitas di kampus dan pilih gedung serta nomor ruang perkuliahan.',
            icon: Camera,
        },
        {
            num: '2',
            title: 'Klasifikasi Otomatis AI',
            desc: 'Model AI NLP membaca keluhan, menentukan kategori, dan menetapkan tingkat urgensi instan.',
            icon: Sparkles,
        },
        {
            num: '3',
            title: 'Disposisi Teknisi Cepat',
            desc: 'Tiket otomatis diteruskan ke tim teknisi sarpras terkait lengkap dengan estimasi waktu (SLA).',
            icon: Wrench,
        },
        {
            num: '4',
            title: 'Selesai & Terverifikasi',
            desc: 'Pantau progres secara realtime hingga teknisi mengunggah foto bukti perbaikan yang tuntas.',
            icon: CheckCircle2,
        },
    ];

    return (
        <section id="cara-kerja" className="py-16 lg:py-24 bg-slate-50/70 border-y border-slate-200/60 scroll-mt-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    
                    {/* LEFT COLUMN: Visual Step Simulation (Like 3D sitting character in reference) */}
                    <div className="lg:col-span-5 order-2 lg:order-1">
                        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4">
                            
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                <span className="text-xs font-bold text-slate-800">Pelacakan Tiket Mandiri</span>
                                <span className="text-[11px] font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md">
                                    Live Status
                                </span>
                            </div>

                            {/* Mini Timeline Card */}
                            <div className="space-y-3.5 text-xs">
                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                                        <CheckCircle2 size={14} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800">Laporan Terkirim</p>
                                        <p className="text-[11px] text-slate-500">Foto kerusakan & lokasi terunggah</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                                        <CheckCircle2 size={14} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800">Diverifikasi Otomatis AI</p>
                                        <p className="text-[11px] text-slate-500">Tergolong Kategori Prioritas Tinggi</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                                        <Wrench size={13} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-brand-800">Teknisi Sedang Menangani</p>
                                        <p className="text-[11px] text-slate-500">Estimasi perbaikan tuntas dalam 30 mnt</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 opacity-60">
                                    <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center shrink-0 mt-0.5">
                                        <span className="text-[11px] font-bold">4</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-600">Perbaikan Selesai</p>
                                        <p className="text-[11px] text-slate-400">Verifikasi bukti foto & penilaian</p>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Note */}
                            <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
                                <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                                <span>Mahasiswa mendapat notifikasi setiap ada perubahan status.</span>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: 4 Clean Steps List (Like "Simple Solutions" in reference) */}
                    <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
                        
                        <div>
                            <p className="text-[11px] font-bold tracking-widest uppercase text-brand-700 mb-2">
                                PROSES MUDAH
                            </p>
                            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                                Alur Praktis Tanpa Birokrasi Rumit
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                                Hanya butuh 1 menit untuk melaporkan kendala sarana perkuliahan di kampus.
                            </p>
                        </div>

                        {/* 4 Numbered Steps */}
                        <div className="space-y-4 pt-2">
                            {steps.map((st) => (
                                <div key={st.num} className="flex items-start gap-4 group">
                                    <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 group-hover:bg-brand-700 group-hover:text-white transition flex items-center justify-center font-bold text-sm shrink-0 mt-0.5 border border-brand-200/60">
                                        {st.num}
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand-800 transition">
                                            {st.title}
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                            {st.desc}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* CTA button */}
                        <div className="pt-2">
                            {auth?.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-xs transition"
                                >
                                    <span>Buka Portal Pengaduan</span>
                                    <ArrowRight size={14} />
                                </Link>
                            ) : (
                                <Link
                                    href={route('register')}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-xs transition"
                                >
                                    <span>Buat Pengaduan Sekarang</span>
                                    <ArrowRight size={14} />
                                </Link>
                            )}
                        </div>

                    </div>

                </div>

            </div>
        </section>
    );
}
