import React from 'react';
import { 
    Projector, 
    Wifi, 
    AirVent, 
    Sparkles, 
    ArrowRight,
    Wrench
} from 'lucide-react';

export default function FeatureCardsSection({ auth }) {
    const categories = [
        {
            title: 'Ruang Kelas & Lab',
            desc: 'Proyektor mati, sound system kelas mendengung, kursi rusak, atau komputer praktikum bermasalah.',
            icon: Projector,
            iconBg: 'bg-amber-50 text-amber-600 border-amber-200/80',
            unitBadge: 'Unit Sarpras',
            sla: '< 4 Jam',
        },
        {
            title: 'Jaringan & Internet',
            desc: 'Koneksi WiFi kampus lambat/terputus, access point tidak terdeteksi, atau kendala portal SSO.',
            icon: Wifi,
            iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
            unitBadge: 'UPT TIK Kampus',
            sla: '< 2 Jam',
        },
        {
            title: 'Pendingin & Listrik',
            desc: 'AC tidak dingin atau bocor air, lampu ruang kuliah padam, saklar longgar, dan instalasi listrik.',
            icon: AirVent,
            iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
            unitBadge: 'Teknisi MEP',
            sla: '< 2 Jam (Darurat)',
        },
        {
            title: 'Sanitasi & Fasilitas Gedung',
            desc: 'Keran wastafel bocor, toilet tersumbat, pintu/jendela kelas macet, dan kebersihan lorong kampus.',
            icon: Sparkles,
            iconBg: 'bg-rose-50 text-rose-600 border-rose-200/80',
            unitBadge: 'Pemeliharaan Gedung',
            sla: '< 6 Jam',
        },
    ];

    return (
        <section id="layanan" className="py-16 lg:py-24 bg-white scroll-mt-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header Bersih & Ringkas */}
                <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
                    <p className="text-[11px] font-bold tracking-widest uppercase text-brand-700 mb-2">
                        CAKUPAN LAYANAN
                    </p>
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                        Fasilitas yang Dapat Anda Laporkan
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-3 leading-relaxed">
                        Semua laporan otomatis diarahkan ke tim teknisi resmi sesuai bidangnya.
                    </p>
                </div>

                {/* 4 Kartu Kategori Bersih (Grid 1 di HP, 2 di Tablet, 4 di Desktop) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categories.map((cat, idx) => {
                        const Icon = cat.icon;
                        return (
                            <div 
                                key={cat.title}
                                className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between group"
                            >
                                <div>
                                    {/* Icon Badge */}
                                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${cat.iconBg} mb-5 transition-transform group-hover:scale-105`}>
                                        <Icon size={20} />
                                    </div>

                                    {/* Category Title */}
                                    <h3 className="text-base font-bold text-slate-900 mb-2">
                                        {cat.title}
                                    </h3>

                                    {/* Description */}
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        {cat.desc}
                                    </p>
                                </div>

                                {/* Unit & SLA Footer */}
                                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px]">
                                    <span className="font-semibold text-slate-700">{cat.unitBadge}</span>
                                    <span className="text-slate-400 font-medium">{cat.sla}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Micro Footer Pill */}
                <div className="mt-10 text-center">
                    <p className="inline-flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-4 py-2 rounded-full border border-slate-200/70">
                        <Wrench size={13} className="text-brand-600" />
                        <span>Dikelola langsung oleh Unit Sarana Prasarana & UPT TIK Universitas Pancasakti Tegal</span>
                    </p>
                </div>

            </div>
        </section>
    );
}
