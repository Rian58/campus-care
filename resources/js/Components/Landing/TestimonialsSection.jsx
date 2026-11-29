import React from 'react';
import { Star, Quote } from 'lucide-react';

export default function TestimonialsSection() {
    const reviews = [
        {
            name: 'Ahmad Rizky',
            role: 'Mahasiswa Teknik Informatika',
            initials: 'AR',
            initialsColor: 'bg-indigo-100 text-indigo-700',
            quote: 'Lapor AC di lab komputer bocor jam 8 pagi, jam 9 teknisi MEP sudah datang dan dingin lagi sebelum jam kuliah praktikum dimulai.',
        },
        {
            name: 'Diah Susanti, M.Kom.',
            role: 'Dosen Fakultas Ekonomi & Bisnis',
            initials: 'DS',
            initialsColor: 'bg-emerald-100 text-emerald-700',
            quote: 'Dulu repot harus cari nomor kontak bagian sarpras kalau proyektor kelas mendadak mati. Sekarang tinggal foto, statusnya terpantau jelas.',
        },
        {
            name: 'Pak Wahyu',
            role: 'Teknisi Sarana Prasarana (Sarpras)',
            initials: 'PW',
            initialsColor: 'bg-amber-100 text-amber-700',
            quote: 'Sistem ini mempermudah teknisi. Kami langsung tahu nomor ruangannya dan jenis kerusakannya berkat klasifikasi AI yang akurat.',
        },
    ];

    return (
        <section id="testimoni" className="py-16 lg:py-24 bg-slate-50/70 border-t border-slate-200/60 scroll-mt-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
                    <p className="text-[11px] font-bold tracking-widest uppercase text-brand-700 mb-2">
                        SUARA CIVITAS AKADEMIKA
                    </p>
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                        Pengalaman Menggunakan CampusCare AI
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-3 leading-relaxed">
                        Mendukung perkuliahan yang nyaman melalui pelayanan fasilitas kampus yang cepat dan terukur.
                    </p>
                </div>

                {/* 3 Testimonial Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {reviews.map((r) => (
                        <div
                            key={r.name}
                            className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between"
                        >
                            <div>
                                {/* Rating Stars */}
                                <div className="flex items-center gap-1 text-amber-400 mb-4">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={14} fill="currentColor" />
                                    ))}
                                </div>

                                {/* Quote */}
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic">
                                    "{r.quote}"
                                </p>
                            </div>

                            {/* Author Info */}
                            <div className="flex items-center gap-3 pt-6 mt-4 border-t border-slate-100">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${r.initialsColor}`}>
                                    {r.initials}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-xs font-bold text-slate-900 truncate">{r.name}</h4>
                                    <p className="text-[11px] text-slate-500 truncate">{r.role}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}

