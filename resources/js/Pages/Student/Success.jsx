import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, FileText, Info, ArrowRight, Check, Copy } from 'lucide-react';

export default function Success({ auth, complaint, sla = '1–2 hari kerja' }) {
    const user = auth?.user || { role: 'mahasiswa' };
    const [copied, setCopied] = useState(false);
    
    const getPriorityColor = (priority) => {
        switch (priority?.toLowerCase()) {
            case 'tinggi': return 'text-[#DC2626]';
            case 'sedang': return 'text-[#D97706]';
            case 'rendah': return 'text-[#64748B]';
            default: return 'text-[#0F172A]';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
        const d = String(date.getDate()).padStart(2, '0');
        const m = months[date.getMonth()];
        const y = date.getFullYear();
        const h = String(date.getHours()).padStart(2, '0');
        const min = String(date.getMinutes()).padStart(2, '0');
        return `${d} ${m} ${y} · ${h}:${min} WIB`;
    };

    const formattedDate = formatDate(complaint?.created_at);

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={[{ label: 'Portal Mahasiswa' }, { label: 'Pengaduan Saya' }, { label: 'Konfirmasi' }]} 
            activeMenu="Buat Pengaduan"
        >
            <Head title="Pengaduan Berhasil" />

            <div className="max-w-[720px] mx-auto px-4 lg:px-0">
                
                {/* SECTION 1 — SUCCESS HERO CARD */}
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 lg:p-10 text-center">
                    <div className="w-[64px] h-[64px] rounded-full bg-[#ECFDF5] flex items-center justify-center mx-auto mb-5">
                        <CheckCircle2 size={32} className="text-[#059669]" strokeWidth={2} />
                    </div>
                    <h1 className="text-[24px] font-semibold text-[#0F172A] mb-2 leading-tight">
                        Pengaduan Berhasil Dikirim
                    </h1>
                    <p className="text-[14px] text-[#64748B] max-w-[480px] mx-auto leading-relaxed mt-2">
                        Pengaduan Anda telah masuk ke antrean penanganan Tim Sarpras. Anda akan menerima notifikasi ketika status berubah.
                    </p>
                    
                    <div className="mt-6">
                        <p className="text-[11px] uppercase text-[#64748B] tracking-[0.5px] font-medium">NOMOR TIKET</p>
                        <div className="flex items-center justify-center gap-2 mt-[6px]">
                            <p className="text-[20px] font-bold text-[#0F172A] font-mono">
                                {complaint?.ticket_code || '-'}
                            </p>
                            {complaint?.ticket_code && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        navigator.clipboard.writeText(complaint.ticket_code);
                                        setCopied(true);
                                        setTimeout(() => setCopied(false), 2000);
                                    }}
                                    className="p-1.5 rounded-md text-[#64748B] hover:bg-[#F1F5F9] transition-colors"
                                    title="Salin nomor tiket"
                                    aria-label="Salin nomor tiket"
                                >
                                    {copied ? (
                                        <Check size={18} className="text-[#059669]" />
                                    ) : (
                                        <Copy size={18} />
                                    )}
                                </button>
                            )}
                        </div>
                        <p className="text-[12px] text-[#64748B] mt-1">
                            Simpan nomor ini untuk memantau status pengaduan.
                        </p>
                    </div>
                </div>

                {/* SECTION 2 — RINGKASAN PENGADUAN */}
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 mt-5">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <FileText size={16} className="text-[#4F46E5]" />
                            <h2 className="text-[16px] font-semibold text-[#0F172A]">Ringkasan Pengaduan</h2>
                        </div>
                        <span className="bg-[#ECFDF5] text-[#059669] text-[11px] font-semibold px-[10px] py-1 rounded-[6px]">
                            Terkirim
                        </span>
                    </div>
                    
                    <div className="h-[1px] bg-[#E2E8F0] my-4"></div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                        <div className="flex flex-col">
                            <span className="text-[11px] uppercase font-medium text-[#64748B] mb-1">JUDUL PENGADUAN</span>
                            <span className="text-[14px] font-semibold text-[#0F172A]">{complaint?.title || '-'}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] uppercase font-medium text-[#64748B] mb-1">KATEGORI</span>
                            <span className="text-[14px] font-semibold text-[#0F172A]">{complaint?.category_display || '-'}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] uppercase font-medium text-[#64748B] mb-1">PRIORITAS</span>
                            <span className={`text-[14px] font-semibold ${getPriorityColor(complaint?.priority_display)} capitalize`}>
                                {complaint?.priority_display || '-'}
                            </span>
                        </div>
                        <div className="flex flex-col mt-4 lg:mt-0">
                            <span className="text-[11px] uppercase font-medium text-[#64748B] mb-1">UNIT KERJA</span>
                            <span className="text-[14px] font-semibold text-[#0F172A]">Tim Sarpras (Sarana & Prasarana)</span>
                        </div>
                        <div className="flex flex-col mt-4 lg:mt-0">
                            <span className="text-[11px] uppercase font-medium text-[#64748B] mb-1">ESTIMASI RESPONS</span>
                            <span className="text-[14px] font-semibold text-[#0F172A]">{sla || '-'}</span>
                        </div>
                        <div className="flex flex-col mt-4 lg:mt-0">
                            <span className="text-[11px] uppercase font-medium text-[#64748B] mb-1">WAKTU DILAPORKAN</span>
                            <span className="text-[14px] font-semibold text-[#0F172A]">{formattedDate}</span>
                        </div>
                    </div>
                </div>

                {/* SECTION 3 — TIMELINE PENANGANAN */}
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 mt-5">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">Progres Penanganan</h2>
                    
                    {/* Desktop Timeline */}
                    <div className="hidden lg:flex items-center justify-between mt-5 relative px-2">
                        <div className="absolute top-[12px] left-[12%] right-[12%] h-[1px] bg-[#E2E8F0] z-0"></div>
                        
                        <div className="flex flex-col items-center relative z-10 w-1/4">
                            <div className="w-6 h-6 rounded-full bg-[#4F46E5] flex items-center justify-center mb-2">
                                <CheckCircle2 size={14} className="text-white" strokeWidth={3} />
                            </div>
                            <span className="text-[14px] font-semibold text-[#0F172A]">Diadukan</span>
                            <span className="text-[12px] text-[#64748B] mt-0.5 whitespace-nowrap">{formattedDate}</span>
                        </div>
                        
                        <div className="flex flex-col items-center relative z-10 w-1/4">
                            <div className="w-6 h-6 rounded-full bg-white border-[2px] border-[#E2E8F0] mb-2"></div>
                            <span className="text-[14px] font-medium text-[#64748B]">Diverifikasi</span>
                            <span className="text-[12px] text-[#64748B] mt-0.5">Menunggu</span>
                        </div>
                        
                        <div className="flex flex-col items-center relative z-10 w-1/4">
                            <div className="w-6 h-6 rounded-full bg-white border-[2px] border-[#E2E8F0] mb-2"></div>
                            <span className="text-[14px] font-medium text-[#64748B]">Diproses</span>
                            <span className="text-[12px] text-[#64748B] mt-0.5">Menunggu</span>
                        </div>
                        
                        <div className="flex flex-col items-center relative z-10 w-1/4">
                            <div className="w-6 h-6 rounded-full bg-white border-[2px] border-[#E2E8F0] mb-2"></div>
                            <span className="text-[14px] font-medium text-[#64748B]">Selesai</span>
                            <span className="text-[12px] text-[#64748B] mt-0.5">Menunggu</span>
                        </div>
                    </div>

                    {/* Mobile Timeline (simplified) */}
                    <div className="flex lg:hidden flex-col mt-4">
                        <div className="flex items-center justify-between">
                            <span className="text-[14px] font-semibold text-[#4F46E5]">Tahap 1 dari 4: Diadukan</span>
                            <span className="text-[12px] font-medium bg-[#F1F5F9] text-[#475569] px-2 py-0.5 rounded">25%</span>
                        </div>
                        <div className="w-full bg-[#E2E8F0] h-2 rounded-full mt-3 overflow-hidden">
                            <div className="bg-[#4F46E5] h-full w-1/4 rounded-full"></div>
                        </div>
                    </div>

                    <div className="flex items-start gap-2 mt-5 lg:mt-4">
                        <Info size={14} className="text-[#64748B] mt-0.5 shrink-0" />
                        <p className="text-[12px] text-[#64748B]">
                            Anda akan menerima notifikasi email dan push ketika status pengaduan berubah.
                        </p>
                    </div>
                </div>

                {/* SECTION 4 — NEXT ACTIONS */}
                <div className="mt-6 flex flex-col lg:flex-row items-center justify-center gap-3">
                    <Link href={`/student/complaints/${complaint?.ticket_code || complaint?.id}`} className="w-full lg:w-auto">
                        <button className="w-full flex items-center justify-center gap-2 bg-[#4F46E5] text-white rounded-[8px] px-5 py-3 font-medium text-[14px] hover:bg-opacity-90 transition-colors">
                            Lihat Status Pengaduan <ArrowRight size={16} />
                        </button>
                    </Link>
                    <Link href="/student/dashboard" className="w-full lg:w-auto">
                        <button className="w-full flex items-center justify-center bg-white border border-[#E2E8F0] text-[#0F172A] rounded-[8px] px-5 py-3 font-medium text-[14px] hover:bg-[#F8FAFC] transition-colors">
                            Kembali ke Dashboard
                        </button>
                    </Link>
                </div>
                
                <p className="text-[12px] text-[#64748B] text-center mt-3 mb-10">
                    Butuh bantuan? Hubungi Pusat Bantuan melalui menu di sidebar.
                </p>

            </div>
        </AuthenticatedLayout>
    );
}
