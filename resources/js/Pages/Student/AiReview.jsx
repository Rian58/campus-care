import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { 
    CheckCircle2, 
    Pencil, 
    Info, 
    FileText,
    ArrowRight,
    ChevronDown,
    Loader2
} from 'lucide-react';
import Card from '@/Components/Card';
import Dropdown from '@/Components/Dropdown';

export default function AiReview({ auth, complaint, analysis, categories = [] }) {
    const user = auth?.user || { role: 'mahasiswa', name: 'Hames Pratama', nim: '2311001' };
    
    const breadcrumb = [
        { label: 'Portal Mahasiswa' },
        { label: 'Buat Pengaduan', href: '/student/complaints/create' },
        { label: 'Tinjauan Akhir' }
    ];

    const [isAdjusting, setIsAdjusting] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(false);

    const { data, setData, post, processing } = useForm({
        is_override: false,
        category_id: analysis?.category_id || '', 
        priority: analysis?.priority?.toLowerCase() || 'sedang',
        notes: ''
    });

    const handleModeChange = (mode) => {
        const adjusting = mode === 'adjust';
        setIsAdjusting(adjusting);
        setData('is_override', adjusting);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isConfirmed) return;
        post(`/student/complaints/${complaint.ticket_code || complaint.id}/submit`);
    };

    const attachmentName = complaint?.attachments?.[0]?.original_name || 'Tidak ada lampiran';
    const attachmentSize = complaint?.attachments?.[0]?.size 
        ? `${(complaint.attachments[0].size / 1024 / 1024).toFixed(1)} MB` 
        : '';

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={breadcrumb} 
            activeMenu="Buat Pengaduan"
        >
            <Head title="Tinjauan Akhir" />

            <form onSubmit={handleSubmit}>
                {/* Section 1 — Page Header */}
                <div className="mb-8">
                    <h1 className="text-headline-sm text-text font-semibold mb-1">
                        Tinjau Rekomendasi
                    </h1>
                    <p className="text-body-md text-text-secondary">
                        Periksa kembali hasil analisis CampusCare AI. Anda dapat menyesuaikan sebelum mengirim ke administrator.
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
                            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                                <CheckCircle2 size={16} strokeWidth={3} />
                            </div>
                            <div>
                                <div className="text-body-md font-semibold text-text">Analisis AI & Rekomendasi</div>
                            </div>
                        </div>
                        <div className="h-[1px] flex-1 bg-border mx-6"></div>
                        
                        {/* Stage 3 */}
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                                3
                            </div>
                            <div>
                                <div className="text-body-md font-semibold text-primary">Tinjauan & Kirim</div>
                                <div className="text-label-sm text-primary">Konfirmasi</div>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Stepper */}
                    <div className="flex lg:hidden items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">3</div>
                            <div>
                                <div className="text-body-md font-semibold text-primary">Tinjauan & Kirim</div>
                                <div className="text-label-sm text-primary">Langkah 3 dari 3</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 3 — Ringkasan Pengaduan */}
                <div className="bg-surface-card border border-border rounded-xl p-5 mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <FileText size={16} className="text-primary" />
                            <h3 className="text-body-md font-semibold text-text">Ringkasan Pengaduan</h3>
                        </div>
                        <span className="text-label-sm text-text-secondary">
                            Tiket Draft: {complaint?.ticket_code || 'CL-2025-00124'}
                        </span>
                    </div>
                    
                    <div className="h-[1px] bg-border my-4"></div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div>
                            <div className="text-[11px] font-semibold uppercase text-text-secondary mb-1">Judul Pengaduan</div>
                            <div className="text-body-sm text-text font-medium">{complaint?.title || 'AC Ruang Kelas 2.03 tidak dingin & berisik'}</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-semibold uppercase text-text-secondary mb-1">Lokasi Kendala</div>
                            <div className="text-body-sm text-text font-medium">
                                {complaint?.location_building || 'Gedung A (Fakultas Teknik)'} / {complaint?.location_room || 'Ruang 2.03'}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-semibold uppercase text-text-secondary mb-1">Bukti Terlampir</div>
                            <div className="text-body-sm text-text font-medium">
                                {attachmentName} {attachmentSize && <span className="text-text-secondary font-normal">· {attachmentSize}</span>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 4 — Hasil Rekomendasi AI */}
                <div className="bg-surface-card border border-border rounded-xl p-5 mb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                        <h3 className="text-body-md font-semibold text-text">Rekomendasi CampusCare AI</h3>
                        <div className="bg-success-tint text-success text-[11px] font-semibold px-2.5 py-1 rounded-md shrink-0 flex items-center gap-1.5">
                            <CheckCircle2 size={12} />
                            Analisis Selesai
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                        <div className="bg-surface-subtle border border-border rounded-lg p-3">
                            <div className="text-[10px] font-semibold uppercase text-text-secondary mb-1">Kategori Terdeteksi</div>
                            <div className="text-body-sm font-semibold text-text">{analysis?.category || 'Fasilitas — AC / Pendingin'}</div>
                        </div>
                        <div className="bg-surface-subtle border border-border rounded-lg p-3">
                            <div className="text-[10px] font-semibold uppercase text-text-secondary mb-1">Rekomendasi Prioritas</div>
                            <div className="text-body-sm font-semibold text-warning">{analysis?.priority || 'Sedang'}</div>
                        </div>
                        <div className="bg-surface-subtle border border-border rounded-lg p-3">
                            <div className="text-[10px] font-semibold uppercase text-text-secondary mb-1">Rekomendasi Unit Kerja</div>
                            <div className="text-body-sm font-semibold text-text">{analysis?.unit || 'Tim Sarpras (Sarana & Prasarana)'}</div>
                        </div>
                        <div className="bg-surface-subtle border border-border rounded-lg p-3">
                            <div className="text-[10px] font-semibold uppercase text-text-secondary mb-1">Tingkat Kepercayaan</div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-body-sm font-semibold text-success">Tinggi ({analysis?.confidence || 94}%)</span>
                            </div>
                            <div className="w-full h-[4px] bg-[#E2E8F0] rounded-full overflow-hidden">
                                <div className="h-full bg-success rounded-full" style={{ width: `${analysis?.confidence || 94}%` }}></div>
                            </div>
                        </div>
                    </div>
                    <div className="text-label-sm text-text-secondary">
                        Rekomendasi ini bersifat saran dari CampusCare AI. Anda berhak mengubahnya pada langkah berikutnya.
                    </div>
                </div>

                {/* Section 5 — Konfirmasi Segmented Control */}
                <h2 className="text-body-md font-semibold text-text mb-1">Apakah rekomendasi ini sudah sesuai?</h2>
                <p className="text-body-sm text-text-secondary mb-4">
                    Pilih salah satu opsi. Anda dapat menyesuaikan data pada bagian berikutnya.
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-6">
                    {/* Option 1: Sesuai */}
                    <button 
                        type="button"
                        onClick={() => handleModeChange('accept')}
                        className={`text-left p-4 rounded-xl border ${!isAdjusting ? 'border-primary bg-white ring-1 ring-primary' : 'border-border bg-transparent'} transition-all`}
                    >
                        <div className="flex items-center gap-3 mb-1">
                            <CheckCircle2 size={18} className={!isAdjusting ? 'text-primary' : 'text-text-muted'} />
                            <div className={`text-body-md font-semibold ${!isAdjusting ? 'text-primary' : 'text-text'}`}>
                                Sesuai Rekomendasi AI
                            </div>
                        </div>
                        <div className="text-label-sm text-text-secondary ml-7">
                            Lanjutkan dengan hasil analisis
                        </div>
                    </button>

                    {/* Option 2: Perlu Disesuaikan */}
                    <button 
                        type="button"
                        onClick={() => handleModeChange('adjust')}
                        className={`text-left p-4 rounded-xl border ${isAdjusting ? 'border-primary bg-white ring-1 ring-primary' : 'border-border bg-transparent'} transition-all`}
                    >
                        <div className="flex items-center gap-3 mb-1">
                            <Pencil size={18} className={isAdjusting ? 'text-primary' : 'text-text-secondary'} />
                            <div className={`text-body-md font-semibold ${isAdjusting ? 'text-primary' : 'text-text'}`}>
                                Perlu Disesuaikan
                            </div>
                        </div>
                        <div className="text-label-sm text-text-secondary ml-7">
                            Ubah kategori, prioritas, atau unit kerja
                        </div>
                    </button>
                </div>

                {/* Section 6 — Penyesuaian (Collapsible) */}
                {isAdjusting && (
                    <div className="bg-surface-card border border-border rounded-xl p-5 mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-body-md font-semibold text-text">Penyesuaian (Opsional)</h3>
                            <ChevronDown size={16} className="text-text-secondary" />
                        </div>
                        <p className="text-label-sm text-text-secondary mb-5">
                            Ubah hanya jika rekomendasi AI tidak sesuai. Perubahan Anda akan dicatat untuk perbaikan sistem.
                        </p>

                        <div className="grid grid-cols-1 gap-5">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-label-sm font-semibold text-text">Kategori</label>
                                <Dropdown
                                    value={data.category_id}
                                    onChange={(val) => setData('category_id', val)}
                                    options={categories.map(c => ({
                                        value: c.id.toString(),
                                        label: c.name
                                    }))}
                                    placeholder="Pilih Kategori"
                                />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-label-sm font-semibold text-text">Prioritas</label>
                                    <Dropdown
                                        value={data.priority}
                                        onChange={(val) => setData('priority', val)}
                                        options={[
                                            { value: 'tinggi', label: 'Tinggi' },
                                            { value: 'sedang', label: 'Sedang' },
                                            { value: 'rendah', label: 'Rendah' }
                                        ]}
                                        placeholder="Pilih Prioritas"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-label-sm font-semibold text-text">Unit Kerja</label>
                                    <Dropdown
                                        value="sarpras"
                                        onChange={() => {}}
                                        options={[
                                            { value: 'sarpras', label: 'Tim Sarpras (Sarana & Prasarana)' },
                                            { value: 'it', label: 'Tim IT' }
                                        ]}
                                        className="opacity-50 pointer-events-none"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-label-sm font-semibold text-text">Catatan Tambahan untuk Petugas</label>
                                <textarea 
                                    value={data.notes}
                                    onChange={e => setData('notes', e.target.value)}
                                    rows="3"
                                    className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-body-sm"
                                    placeholder="Tuliskan catatan khusus..."
                                ></textarea>
                                <span className="text-[11px] text-text-secondary">Opsional · Catatan ini akan diteruskan ke Tim Sarpras.</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Section 7 — Konfirmasi Akhir */}
                <div className="bg-surface-card border border-border rounded-xl p-5 mb-8">
                    <label className="flex items-start gap-3 cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={isConfirmed}
                            onChange={(e) => setIsConfirmed(e.target.checked)}
                            className="mt-1 w-4 h-4 text-primary border-border rounded focus:ring-primary" 
                        />
                        <div>
                            <div className="text-body-sm font-medium text-text mb-1">
                                Saya telah memeriksa dan menyetujui data yang akan dikirim ke administrator kampus.
                            </div>
                            <div className="flex items-start gap-1.5 text-text-secondary">
                                <Info size={14} className="mt-0.5 shrink-0" />
                                <span className="text-[12px] leading-relaxed">
                                    Setelah dikirim, pengaduan akan masuk ke antrean penanganan Tim Sarpras dan status dapat dipantau melalui halaman Pengaduan Saya.
                                </span>
                            </div>
                        </div>
                    </label>
                </div>

                {/* Section 8 — Actions */}
                <div className="flex flex-col-reverse lg:flex-row justify-between items-center gap-3 mb-8">
                    <Link href={`/student/complaints/${complaint?.ticket_code || complaint?.id}/analysis`} className="w-full lg:w-auto">
                        <button type="button" className="w-full lg:w-auto px-4 py-2.5 bg-white border border-border text-text-secondary font-medium rounded-btn hover:bg-surface-subtle transition-colors text-body-sm">
                            ← Kembali ke Analisis
                        </button>
                    </Link>
                    <button 
                        type="submit"
                        disabled={!isConfirmed || processing}
                        className="w-full lg:w-auto px-6 py-2.5 bg-primary text-white font-medium rounded-btn flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-body-sm"
                    >
                        {processing ? (
                            <>Mengirim... <Loader2 size={16} className="animate-spin" /></>
                        ) : (
                            <>Kirim Pengaduan <ArrowRight size={16} /></>
                        )}
                    </button>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
