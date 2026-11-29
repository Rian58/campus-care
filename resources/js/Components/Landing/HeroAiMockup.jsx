import React, { useState } from 'react';
import { 
    Sparkles, 
    Clock, 
    MapPin, 
    CheckCircle2, 
    Wrench, 
    ArrowRight,
    AirVent,
    Wifi,
    Projector,
    AlertCircle
} from 'lucide-react';

export default function HeroAiMockup() {
    const [selectedTab, setSelectedTab] = useState(0);

    const sampleTickets = [
        {
            icon: AirVent,
            iconBg: 'bg-blue-50 text-blue-600 border-blue-200',
            ticketCode: '#UPS-2401',
            title: 'AC Ruang Lab Komputer 2 Bocor & Panas',
            location: 'Gedung B • Lab TIK R.204',
            time: '10 menit lalu',
            reporter: 'Ahmad R. (Mahasiswa TI)',
            aiCategory: 'Pendingin & Kelistrikan',
            aiCode: 'FAC-AC',
            aiConfidence: '98%',
            aiPriority: 'Tinggi (Darurat)',
            priorityColor: 'bg-rose-50 text-rose-700 border-rose-200',
            technician: 'Pak Wahyu - Teknisi MEP',
            statusText: 'Teknisi Sedang Menuju Lokasi',
            statusStep: 3,
        },
        {
            icon: Projector,
            iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
            ticketCode: '#UPS-2398',
            title: 'Proyektor Ruang Kuliah F-203 Mati Total',
            location: 'Gedung A • Ruang F-203',
            time: '35 menit lalu',
            reporter: 'Siti M. (Mahasiswa FEB)',
            aiCategory: 'Perangkat Pembelajaran',
            aiCode: 'PRK',
            aiConfidence: '95%',
            aiPriority: 'Sedang',
            priorityColor: 'bg-amber-50 text-amber-700 border-amber-200',
            technician: 'Unit Sarpras Gedung A',
            statusText: 'Perbaikan Suku Cadang',
            statusStep: 3,
        },
        {
            icon: Wifi,
            iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
            ticketCode: '#UPS-2395',
            title: 'Koneksi WiFi Perpustakaan Pusat Terputus',
            location: 'Gedung Perpus • Ruang Baca Lt.2',
            time: '1 jam lalu',
            reporter: 'Budi S. (Mahasiswa FKIP)',
            aiCategory: 'Jaringan & Internet',
            aiCode: 'JAR',
            aiConfidence: '99%',
            aiPriority: 'Tinggi',
            priorityColor: 'bg-rose-50 text-rose-700 border-rose-200',
            technician: 'Helpdesk UPT TIK',
            statusText: 'Selesai & Normal Kembali',
            statusStep: 4,
        },
    ];

    const current = sampleTickets[selectedTab];
    const IconComponent = current.icon;

    return (
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            {/* Background Decorative Glow (Soft Amber/Indigo blend like reference) */}
            <div className="absolute -top-6 -right-6 w-64 h-64 bg-amber-200/40 rounded-full blur-3xl -z-10 pointer-events-none" />
            <div className="absolute -bottom-6 -left-6 w-64 h-64 bg-brand-200/40 rounded-full blur-3xl -z-10 pointer-events-none" />

            {/* Quick switcher buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Simulasi Alur Tiket AI
                </span>
                <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-100/80 p-1 rounded-lg border border-slate-200/60 max-w-full overflow-x-auto">
                    {sampleTickets.map((item, idx) => (
                        <button
                            key={item.ticketCode}
                            onClick={() => setSelectedTab(idx)}
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all ${
                                selectedTab === idx
                                    ? 'bg-white text-brand-700 shadow-xs'
                                    : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            {item.ticketCode}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Interactive Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-5 sm:p-6 transition-all duration-300">
                {/* Header Ticket */}
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${current.iconBg}`}>
                            <IconComponent size={20} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-slate-800">{current.ticketCode}</span>
                                <span className="text-[10px] text-slate-400">• {current.time}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">{current.reporter}</p>
                        </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Aktif
                    </span>
                </div>

                {/* Complaint Title & Location */}
                <div className="py-4">
                    <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {current.title}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                        <MapPin size={13} className="text-rose-500 shrink-0" />
                        <span>{current.location}</span>
                    </div>
                </div>

                {/* AI Triage Highlight Card */}
                <div className="rounded-xl bg-gradient-to-br from-indigo-50/70 to-brand-50/40 border border-indigo-100/90 p-3.5 mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5 text-brand-700 text-xs font-bold">
                            <Sparkles size={14} className="text-brand-600 animate-spin-slow" />
                            <span>Hasil Klasifikasi Otomatis AI</span>
                        </div>
                        <span className="text-[11px] font-semibold text-brand-800 bg-white/90 px-2 py-0.5 rounded-md border border-brand-200/60">
                            Akurasi {current.aiConfidence}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                        <div className="bg-white/80 rounded-lg p-2 border border-indigo-100/60">
                            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">Kategori</span>
                            <span className="font-bold text-slate-800 truncate block mt-0.5">{current.aiCategory}</span>
                        </div>
                        <div className="bg-white/80 rounded-lg p-2 border border-indigo-100/60">
                            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">Urgensi</span>
                            <span className="font-bold text-rose-600 truncate block mt-0.5">{current.aiPriority}</span>
                        </div>
                    </div>
                </div>

                {/* Status Stepper Mini */}
                <div className="pt-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-2">
                        <span>Status Penanganan</span>
                        <span className="text-brand-700 font-bold">{current.statusText}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                        <div className="h-1.5 rounded-full bg-emerald-500" />
                        <div className="h-1.5 rounded-full bg-emerald-500" />
                        <div className={`h-1.5 rounded-full ${current.statusStep >= 3 ? 'bg-brand-600' : 'bg-slate-200'}`} />
                        <div className={`h-1.5 rounded-full ${current.statusStep >= 4 ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2">
                        <span className="flex items-center gap-1">
                            <Wrench size={11} className="text-slate-400" />
                            {current.technician}
                        </span>
                        <span className="flex items-center gap-1 text-slate-500 font-medium">
                            <Clock size={11} /> SLA &lt; 2 Jam
                        </span>
                    </div>
                </div>
            </div>

            {/* Floating Mini Badge Bottom-Left */}
            <div className="absolute -bottom-4 -left-3 hidden sm:flex items-center gap-2 bg-white/95 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-slate-200 shadow-md text-xs font-semibold text-slate-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Teknisi Ditugaskan Realtime</span>
            </div>
        </div>
    );
}

