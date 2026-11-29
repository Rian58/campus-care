import React from 'react';
import { Clock, ShieldCheck, Zap, Building2, CheckCircle2 } from 'lucide-react';

export default function TechBackboneSection({ slaMatrix = [] }) {
    const stats = [
        { label: 'Respons Darurat', val: '< 2 Jam', sub: 'Prioritas tinggi langsung ditindak' },
        { label: 'Akurasi Klasifikasi AI', val: '98%', sub: 'Model NLP terlatih fasilitas kampus' },
        { label: 'Transparansi Tiket', val: '100%', sub: 'Terdokumentasi tanpa surat fisik' },
        { label: 'Cakupan Kampus', val: '6 Gedung', sub: 'Terhubung di seluruh fakultas UPS' },
    ];

    const units = [
        { name: 'Unit Sarpras Gedung', scope: 'Proyektor, audio kelas, & PC lab', sla: '< 4 Jam', badge: 'Normal' },
        { name: 'UPT TIK Kampus', scope: 'WiFi, jaringan LAN, & server SSO', sla: '< 2 Jam', badge: 'Cepat' },
        { name: 'Teknisi MEP & AC', scope: 'Pendingin ruangan & korsleting listrik', sla: '< 2 Jam', badge: 'Darurat' },
        { name: 'Pemeliharaan Gedung', scope: 'Sanitasi, air, & kebersihan lorong', sla: '< 6 Jam', badge: 'Rutin' },
    ];

    return (
        <section id="transparansi" className="py-16 lg:py-24 bg-white scroll-mt-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
                    <p className="text-[11px] font-bold tracking-widest uppercase text-brand-700 mb-2">
                        STANDAR LAYANAN (SLA)
                    </p>
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                        Komitmen Kecepatan & Transparansi
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-3 leading-relaxed">
                        Setiap laporan memiliki target waktu penyelesaian resmi agar perkuliahan tetap kondusif.
                    </p>
                </div>

                {/* 4 Clean Stat Counters (Tabular numbers) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
                    {stats.map((item) => (
                        <div 
                            key={item.label}
                            className="p-5 sm:p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80 text-center"
                        >
                            <div className="text-2xl sm:text-3xl font-extrabold text-brand-700 tracking-tight tabular-nums">
                                {item.val}
                            </div>
                            <div className="text-xs sm:text-sm font-bold text-slate-800 mt-1">
                                {item.label}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                                {item.sub}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Clean Responsive SLA Unit Table/Cards */}
                <div className="rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
                    <div className="bg-slate-50/90 px-5 py-3 border-b border-slate-200/80 flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>Unit Penanggung Jawab Kampus</span>
                        <span>Standar Waktu Penanganan (SLA)</span>
                    </div>

                    <div className="divide-y divide-slate-100 bg-white">
                        {units.map((u) => (
                            <div key={u.name} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/50 transition">
                                <div>
                                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">{u.name}</h4>
                                    <p className="text-xs text-slate-500 mt-0.5">{u.scope}</p>
                                </div>
                                <div className="flex items-center gap-2.5 self-start sm:self-center">
                                    <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md">
                                        {u.sla}
                                    </span>
                                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                        u.badge === 'Darurat' 
                                            ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    }`}>
                                        {u.badge}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </section>
    );
}
