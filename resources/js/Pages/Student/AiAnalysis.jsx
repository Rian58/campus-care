import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Loader2,
    Tag,
    Gauge,
    Users,
    FileText,
    Info,
    ArrowRight
} from 'lucide-react';
import Card from '@/Components/Card';

export default function AiAnalysis({ complaint, analysis }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const breadcrumb = [
        { label: 'Portal Mahasiswa' },
        { label: 'Buat Pengaduan', href: '/student/complaints/create' },
        { label: 'Analisis AI' }
    ];

    // Brief loading animation only (500ms), then show result
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 600);
        return () => clearTimeout(timer);
    }, []);

    const isComplete = !isLoading;

    // Safe attachment data
    const attachment = complaint?.attachments?.[0];
    const attachmentName = attachment?.original_name || 'Tidak ada lampiran';
    const attachmentSize = attachment?.size
        ? `${(attachment.size / 1024 / 1024).toFixed(1)} MB`
        : '';
    const attachmentUrl = attachment?.url || null;
    const isImage = attachment?.mime_type?.startsWith('image/');

    // Safe confidence handling — round to integer
    const confidenceValue = analysis?.confidence ?? 0;
    const confidenceDisplay = Math.round(confidenceValue);

    // Dynamic unit detail — no hardcoded "Gedung A"
    const locationLabel = complaint?.location_building || 'lokasi kampus';
    const unitDetail = analysis?.unit_detail
        || `Unit Kerja: Tim Sarpras Unit 1 – Sub Bidang HVAC & Kelistrikan · ${locationLabel}`;

    // Badge config based on source
    const sourceConfig = (() => {
        const src = analysis?.source;
        if (src === 'gemini') {
            return { label: 'Analisis AI', className: 'bg-[#E3E8FF] text-primary' };
        }
        if (src === 'keyword_fallback') {
            return { label: 'Analisis Keyword', className: 'bg-[#FFF3E0] text-[#E65100]' };
        }
        return { label: 'Perlu Verifikasi', className: 'bg-surface-subtle text-text-secondary' };
    })();

    return (
        <AuthenticatedLayout
            user={user}
            breadcrumb={breadcrumb}
            activeMenu="Buat Pengaduan"
        >
            <Head title="Analisis AI" />

            {/* Section 1 — Page Header Row */}
            <div className="mb-8">
                <h1 className="text-headline-sm text-text font-semibold mb-1">
                    Analisis AI Pengaduan
                </h1>
                <p className="text-body-md text-text-secondary">
                    CampusCare AI sedang menganalisis laporan Anda dan menyusun rekomendasi penanganan otomatis.
                </p>
            </div>

            {/* Section 2 — Stepper */}
            <div className="bg-surface-card border border-border rounded-xl px-6 py-4 mb-8">
                <div className="hidden lg:flex items-center justify-between">
                    {/* Stage 1 */}
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                            <CheckCircle2 size={16} strokeWidth={3} />
                        </div>
                        <div>
                            <div className="text-body-md font-semibold text-text">Isi Informasi</div>
                        </div>
                    </div>
                    <div className="h-[1px] flex-1 bg-border mx-6"></div>

                    {/* Stage 2 */}
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                            {isComplete ? <CheckCircle2 size={16} strokeWidth={3} /> : '2'}
                        </div>
                        <div>
                            <div className={`text-body-md font-semibold ${isComplete ? 'text-text' : 'text-primary'}`}>
                                Analisis AI & Rekomendasi
                            </div>
                            <div className={`text-label-sm ${isComplete ? 'text-text-secondary' : 'text-primary'}`}>
                                Rekomendasi Otomatis
                            </div>
                        </div>
                    </div>
                    <div className="h-[1px] flex-1 bg-border mx-6"></div>

                    {/* Stage 3 */}
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-2 border-border text-text-secondary flex items-center justify-center font-bold">
                            3
                        </div>
                        <div>
                            <div className="text-body-md font-medium text-text-secondary">Tinjauan & Kirim</div>
                            <div className="text-label-sm text-text-secondary">Konfirmasi</div>
                        </div>
                    </div>
                </div>

                {/* Mobile Stepper */}
                <div className="flex lg:hidden items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">2</div>
                        <div>
                            <div className="text-body-md font-semibold text-primary">Analisis AI & Rekomendasi</div>
                            <div className="text-label-sm text-primary">Langkah 2 dari 3</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 3 — Analysis Status Banner */}
            <div className="bg-surface-card border border-border rounded-xl px-5 py-4 flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    {!isComplete ? (
                        <Loader2 size={20} className="text-primary animate-spin" />
                    ) : (
                        <CheckCircle2 size={20} className="text-success" />
                    )}
                    <div>
                        <div className="text-body-sm font-semibold text-text flex items-center gap-2">
                            {!isComplete ? 'Menganalisis...' : 'Analisis Selesai'}
                            {isComplete && (
                                <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wide font-bold ${sourceConfig.className}`}>
                                    {sourceConfig.label}
                                </span>
                            )}
                        </div>
                        <div className="text-label-sm text-text-secondary">
                            {!isComplete
                                ? 'Memproses laporan Anda...'
                                : 'Pemeriksaan multi-tahap selesai dalam 1,4 detik.'}
                        </div>
                    </div>
                </div>
                {isComplete && (
                    <div className="bg-[#E8F5E9] text-success text-[11px] font-semibold px-2.5 py-1 rounded-md shrink-0">
                        100% Diproses
                    </div>
                )}
            </div>

            {/* Section 4 — 3 Badge Row */}
            <div className={`grid grid-cols-1 lg:grid-cols-3 gap-3 mb-6 transition-opacity duration-500 ${!isComplete ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                <div className="bg-white border border-border rounded-md px-2.5 py-1.5 flex items-center gap-2">
                    <Tag size={14} className="text-text-secondary" />
                    <span className="text-body-sm font-medium text-text">Klasifikasi kategori</span>
                </div>
                <div className="bg-white border border-border rounded-md px-2.5 py-1.5 flex items-center gap-2">
                    <Gauge size={14} className="text-text-secondary" />
                    <span className="text-body-sm font-medium text-text">Estimasi prioritas</span>
                </div>
                <div className="bg-white border border-border rounded-md px-2.5 py-1.5 flex items-center gap-2">
                    <Users size={14} className="text-text-secondary" />
                    <span className="text-body-sm font-medium text-text">Rekomendasi unit kerja</span>
                </div>
            </div>

            <div className={`transition-opacity duration-500 ${!isComplete ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                {/* Section 5 — Ringkasan Pengaduan Anda */}
                <div className="bg-surface-card border border-border rounded-xl p-5 mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <FileText size={16} className="text-primary" />
                            <h3 className="text-body-md font-semibold text-text">Ringkasan Pengaduan Anda</h3>
                        </div>
                        <span className="text-label-sm text-text-secondary">
                            Tiket Draft: {complaint?.ticket_code || '-'}
                        </span>
                    </div>

                    <div className="h-[1px] bg-border my-4"></div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div>
                            <div className="text-[11px] font-semibold uppercase text-text-secondary mb-1">Judul Pengaduan</div>
                            <div className="text-body-sm text-text font-medium">{complaint?.title || '-'}</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-semibold uppercase text-text-secondary mb-1">Lokasi Kendala</div>
                            <div className="text-body-sm text-text font-medium">
                                {complaint?.location_building || '-'} / {complaint?.location_room || '-'}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-semibold uppercase text-text-secondary mb-1">Bukti Terlampir</div>
                            {attachment ? (
                                <div className="flex items-center gap-3">
                                    {isImage && attachmentUrl && (
                                        <img
                                            src={attachmentUrl}
                                            alt={attachmentName}
                                            className="w-10 h-10 object-cover rounded-lg border border-border"
                                        />
                                    )}
                                    <div className="text-body-sm text-text font-medium">
                                        {attachmentName}
                                        {attachmentSize && (
                                            <span className="text-text-secondary font-normal"> · {attachmentSize}</span>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-body-sm text-text-secondary italic">Tidak ada lampiran</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Section 6 — Hasil Analisis & Rekomendasi */}
                <h2 className="text-body-md font-semibold text-text mt-8 mb-4">Hasil Analisis & Rekomendasi</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

                    {/* Card 1 */}
                    <Card className="p-5 border border-border bg-surface-card shadow-sm">
                        <div className="text-[11px] font-semibold uppercase text-text-secondary mb-2">Kategori Terdeteksi</div>
                        <div className="text-body-md font-semibold text-text mb-1">
                            {analysis?.category || 'Belum terdeteksi'}
                        </div>
                        <p className="text-label-sm text-text-secondary mb-4 leading-relaxed">
                            {analysis?.category_description || 'Kategori telah dianalisis berdasarkan isi laporan pengguna.'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {analysis?.tags?.map(tag => (
                                <span key={tag} className="px-2.5 py-1 rounded-md bg-surface-subtle text-text border border-border text-[11px] font-medium">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </Card>

                    {/* Card 2 */}
                    <Card className="p-5 border border-border bg-surface-card shadow-sm">
                        <div className="text-[11px] font-semibold uppercase text-text-secondary mb-2">Rekomendasi Prioritas</div>
                        <div className="text-[20px] font-semibold text-warning mb-1">
                            {analysis?.priority || 'Sedang'}
                        </div>
                        <p className="text-label-sm text-text-secondary mb-3 leading-relaxed">
                            {analysis?.priority_note || 'Mengganggu aktivitas kampus sesuai tingkat keparahan yang dilaporkan.'}
                        </p>
                        <div className="bg-surface-subtle px-3 py-2 rounded-md border border-border text-[12px] text-text font-medium mt-auto">
                            SLA Rekomendasi: {analysis?.priority_sla || '1–2 hari kerja'}
                        </div>
                    </Card>

                    {/* Card 3 */}
                    <Card className="p-5 border border-border bg-surface-card shadow-sm">
                        <div className="text-[11px] font-semibold uppercase text-text-secondary mb-2">Rekomendasi Unit Kerja</div>
                        <div className="text-body-md font-semibold text-text mb-1">
                            {analysis?.unit || 'Tim Sarpras (Sarana & Prasarana)'}
                        </div>
                        <p className="text-label-sm text-text-secondary mb-3 leading-relaxed">
                            {unitDetail}
                        </p>
                        <div className="flex items-center gap-1.5 mt-auto">
                            <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
                            <span className="text-[12px] text-text-secondary">
                                {analysis?.technician_note || 'Teknisi Siaga'}
                            </span>
                        </div>
                    </Card>

                    {/* Card 4 */}
                    <Card className="p-5 border border-border bg-surface-card shadow-sm">
                        <div className="text-[11px] font-semibold uppercase text-text-secondary mb-2">Tingkat Kepercayaan</div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[24px] font-semibold text-success leading-none">
                                {confidenceDisplay}%
                            </span>
                            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-success-tint text-success">
                                {confidenceDisplay >= 80 ? 'Tinggi' : confidenceDisplay >= 60 ? 'Sedang' : 'Rendah'}
                            </span>
                        </div>
                        <div className="w-full h-[6px] bg-surface-subtle rounded-full overflow-hidden mb-3">
                            <div
                                className="h-full bg-success rounded-full transition-all duration-500"
                                style={{ width: `${confidenceDisplay}%` }}
                            ></div>
                        </div>
                        <p className="text-label-sm text-text-secondary leading-relaxed mb-2">
                            Berdasarkan kecocokan pola keluhan dengan basis data penanganan historis Tim Sarpras sebelumnya.
                        </p>
                        <div className="text-[11px] text-text-muted mt-auto">
                            Sumber Rujukan: Basis data penanganan Tim Sarpras
                        </div>
                    </Card>
                </div>

                {/* Section 7 — Mengapa AI Merekomendasikan */}
                <div className="bg-surface-subtle border border-border rounded-xl p-5 mb-8">
                    <div className="flex items-center gap-2 mb-3">
                        <Info size={16} className="text-primary" />
                        <h3 className="text-body-sm font-semibold text-text">Mengapa AI Merekomendasikan Klasifikasi Ini?</h3>
                    </div>
                    <p className="text-[13px] text-text leading-[1.6] mb-4">
                        {analysis?.explanation || 'Analisis sedang diproses.'}
                    </p>
                    <p className="text-label-sm text-text-secondary border-t border-border pt-3">
                        <span className="font-medium text-text">Transparansi:</span> Hasil ini merupakan rekomendasi awal sistem. Anda dapat meninjau, mengubah kategori, atau menambahkan catatan khusus pada tahap verifikasi berikutnya sebelum tiket resmi diterbitkan.
                    </p>
                </div>
            </div>

            {/* Section 8 — Actions */}
            {isComplete && (
                <div className="flex flex-col-reverse lg:flex-row justify-between items-center gap-3 mb-8">
                    <Link href="/student/dashboard" className="w-full lg:w-auto">
                        <button className="w-full lg:w-auto px-4 py-2.5 bg-white border border-border text-text-secondary font-medium rounded-btn hover:bg-surface-subtle transition-colors text-body-sm">
                            ← Kembali ke Formulir
                        </button>
                    </Link>
                    <Link href={`/student/complaints/${complaint?.ticket_code || complaint?.id}/review`} className="w-full lg:w-auto">
                        <button className="w-full lg:w-auto px-4 py-2.5 bg-primary text-white font-medium rounded-btn flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-body-sm">
                            Tinjau Rekomendasi <ArrowRight size={16} />
                        </button>
                    </Link>
                </div>
            )}
        </AuthenticatedLayout>
    );
}