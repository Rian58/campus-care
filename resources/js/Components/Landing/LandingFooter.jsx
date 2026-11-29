import React from 'react';
import { Link } from '@inertiajs/react';

export default function LandingFooter({ systemInfo = {} }) {
    const currentYear = systemInfo.copyright_year || new Date().getFullYear();

    return (
        <footer className="bg-white border-t border-slate-200/80 pt-12 pb-10 text-xs text-slate-500">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-slate-100">
                    
                    {/* Kolom 1: Brand */}
                    <div className="lg:col-span-4 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-brand-700 flex items-center justify-center text-white font-extrabold text-xs shadow-xs">
                                C
                            </div>
                            <span className="font-extrabold text-sm text-slate-900 tracking-tight">
                                CampusCare <span className="text-brand-600">AI</span>
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
                            Platform pengelolaan fasilitas terpadu berbasis kecerdasan buatan untuk {systemInfo.institution || 'Universitas Pancasakti Tegal'}.
                        </p>
                    </div>

                    {/* Kolom 2: Navigasi */}
                    <div className="lg:col-span-3 space-y-2.5">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
                            Navigasi
                        </h4>
                        <ul className="space-y-2">
                            <li><Link href="/#beranda" className="hover:text-brand-700 transition">Beranda</Link></li>
                            <li><Link href="/#layanan" className="hover:text-brand-700 transition">Cakupan Layanan</Link></li>
                            <li><Link href="/#cara-kerja" className="hover:text-brand-700 transition">Alur Pengaduan</Link></li>
                            <li><Link href="/#transparansi" className="hover:text-brand-700 transition">Standar Layanan (SLA)</Link></li>
                            <li><Link href="/#testimoni" className="hover:text-brand-700 transition">Testimoni</Link></li>
                        </ul>
                    </div>

                    {/* Kolom 3: Bantuan */}
                    <div className="lg:col-span-2 space-y-2.5">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
                            Bantuan
                        </h4>
                        <ul className="space-y-2">
                            <li><Link href="/pusat-bantuan" className="hover:text-brand-700 transition">Pusat Bantuan</Link></li>
                            <li><Link href="/panduan-pengguna" className="hover:text-brand-700 transition">Panduan Pengguna</Link></li>
                            <li><Link href="/faq" className="hover:text-brand-700 transition">FAQ</Link></li>
                            <li><Link href="/kontak" className="hover:text-brand-700 transition">Kontak Layanan</Link></li>
                        </ul>
                    </div>

                    {/* Kolom 4: Kontak Resmi */}
                    <div className="lg:col-span-3 space-y-2.5">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
                            Pusat Layanan Kampus
                        </h4>
                        <ul className="space-y-2 text-slate-600">
                            <li>Universitas Pancasakti Tegal</li>
                            <li>Unit Sarana Prasarana & UPT TIK</li>
                            <li>Jam Operasional: Senin - Jumat (08:00 - 16:00 WIB)</li>
                            <li className="text-brand-700 font-semibold">Model AI Aktif 24/7</li>
                        </ul>
                    </div>

                </div>

                {/* Bottom Bar */}
                <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400 text-center sm:text-left">
                    <p>© {currentYear} {systemInfo.institution || 'Universitas Pancasakti Tegal'}. Hak Cipta Dilindungi.</p>
                    <div className="flex items-center gap-3">
                        <Link href="/kebijakan-privasi" className="hover:text-slate-600 transition">Kebijakan Privasi</Link>
                        <span>·</span>
                        <Link href="/syarat-ketentuan" className="hover:text-slate-600 transition">Syarat & Ketentuan</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
