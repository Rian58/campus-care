import React, { useRef, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { Building, DoorOpen, Info, CloudUpload, Image, X, ArrowRight, Loader2, FileText } from 'lucide-react';
import Card from '@/Components/Card';
import Dropdown from '@/Components/Dropdown';

export default function CreateComplaint({ auth, categories = [] }) {
    const user = auth?.user || { role: 'mahasiswa', name: 'Hames Pratama', nim: '2311001' };
    
    const breadcrumb = [
        { label: 'Portal Mahasiswa' },
        { label: 'Buat Pengaduan', href: '/student/complaints/create' }
    ];

    const { data, setData, post, processing, errors, transform } = useForm({
        title: '',
        category_id: null,
        location_building: '',
        location_room: '',
        description: '',
        attachment: null,
    });

    const [isDragOver, setIsDragOver] = useState(false);
    const [fileError, setFileError] = useState('');
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    
    const fileInputRef = useRef(null);

    const handleFile = (file) => {
        setFileError('');
        
        if (!file) return;

        // Validation
        const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
            setFileError('Format file harus JPG, PNG, atau PDF');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setFileError('Ukuran file melebihi 10 MB');
            return;
        }

        setData('attachment', file);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] || null;
        setData('attachment', file);
        if (file) {
            handleFile(file);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const removeFile = () => {
        setData('attachment', null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        transform((data) => ({
            ...data,
            category_id: (!data.category_id || data.category_id === 'auto') ? null : data.category_id,
        }));
        
        post('/student/complaints', {
            forceFormData: true,
        });
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const handleCancel = (e) => {
        e.preventDefault();
        if (data.title || data.location_building || data.location_room || data.description || data.attachment) {
            setShowCancelDialog(true);
        } else {
            router.get('/student/dashboard');
        }
    };

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={breadcrumb} 
            activeMenu="Buat Pengaduan"
        >
            <Head title="Buat Pengaduan" />

            {/* Section 1 — Page Header Row */}
            <div className="mb-8">
                <h1 className="text-headline-sm text-text font-semibold mb-1">
                    Buat Pengaduan Baru
                </h1>
                <p className="text-body-md text-text-secondary">
                    Sampaikan kendala fasilitas yang Anda temui. CampusCare AI akan membantu klasifikasi dan analisis otomatis pada tahap berikutnya.
                </p>
            </div>

            {/* Section 2 — Stepper */}
            <div className="bg-surface-card border border-border rounded-xl px-6 py-4 mb-8">
                {/* Desktop Stepper */}
                <div className="hidden lg:flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">1</div>
                        <div>
                            <div className="text-body-md font-semibold text-text">Isi Informasi</div>
                            <div className="text-label-sm text-text-secondary">Data Masalah</div>
                        </div>
                    </div>
                    <div className="h-[1px] flex-1 bg-border mx-6"></div>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-2 border-border text-text-secondary flex items-center justify-center font-bold">2</div>
                        <div>
                            <div className="text-body-md font-medium text-text-secondary">Analisis AI</div>
                            <div className="text-label-sm text-text-secondary">Rekomendasi</div>
                        </div>
                    </div>
                    <div className="h-[1px] flex-1 bg-border mx-6"></div>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-2 border-border text-text-secondary flex items-center justify-center font-bold">3</div>
                        <div>
                            <div className="text-body-md font-medium text-text-secondary">Tinjauan & Kirim</div>
                            <div className="text-label-sm text-text-secondary">Konfirmasi</div>
                        </div>
                    </div>
                </div>

                {/* Mobile Stepper */}
                <div className="flex lg:hidden items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">1</div>
                        <div>
                            <div className="text-body-md font-semibold text-text">Isi Informasi</div>
                            <div className="text-label-sm text-text-secondary">Langkah 1 dari 3</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 3 — Form Card */}
            <Card className="p-4 lg:p-6 mb-6">
                <form id="complaint-form" className="flex flex-col gap-6" onSubmit={handleSubmit}>
                    
                    {/* FIELD 1 — Judul Pengaduan */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-label-lg font-semibold text-text">Judul Pengaduan <span className="text-error">*</span></label>
                        <input 
                            type="text" 
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            className="w-full px-4 py-2 border border-border rounded-btn focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-text-muted text-text" 
                            placeholder="Contoh: AC Ruang Kelas 2.03 tidak dingin & berisik" 
                        />
                        {errors.title ? (
                            <span className="text-label-sm text-error">{errors.title}</span>
                        ) : (
                            <span className="text-label-sm text-text-secondary mt-0.5">Tulis ringkasan singkat kendala yang mencakup objek dan kondisinya.</span>
                        )}
                    </div>

                    {/* FIELD 2 — Kategori */}
                    <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                            <label className="text-label-lg font-semibold text-text">Kategori</label>
                            <span className="text-label-sm text-primary font-medium">Deteksi Otomatis Tersedia</span>
                        </div>
                        <Dropdown
                            value={data.category_id || ''}
                            onChange={(val) => setData('category_id', val)}
                            options={[
                                { value: '', label: 'Biarkan AI mendeteksi (Otomatis)' },
                                ...categories.map(c => ({
                                    value: c.id.toString(),
                                    label: c.name
                                }))
                            ]}
                            placeholder="Biarkan AI mendeteksi (Otomatis)"
                        />
                        {errors.category_id && <span className="text-label-sm text-error">{errors.category_id}</span>}
                    </div>

                    {/* FIELD 3 — Lokasi Kendala */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-label-lg font-semibold text-text">Gedung / Fakultas <span className="text-error">*</span></label>
                            <div className="relative">
                                <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" strokeWidth={1.5} />
                                <input 
                                    type="text" 
                                    value={data.location_building}
                                    onChange={(e) => setData('location_building', e.target.value)}
                                    className="w-full pl-[40px] pr-4 py-2 border border-border rounded-btn focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-text-muted text-text" 
                                    placeholder="Contoh: Gedung A (Fakultas Teknik)" 
                                />
                            </div>
                            {errors.location_building && <span className="text-label-sm text-error">{errors.location_building}</span>}
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-label-lg font-semibold text-text">Ruangan / Lantai <span className="text-error">*</span></label>
                            <div className="relative">
                                <DoorOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" strokeWidth={1.5} />
                                <input 
                                    type="text" 
                                    value={data.location_room}
                                    onChange={(e) => setData('location_room', e.target.value)}
                                    className="w-full pl-[40px] pr-4 py-2 border border-border rounded-btn focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-text-muted text-text" 
                                    placeholder="Contoh: Ruang Kelas 2.03 / Lantai 2" 
                                />
                            </div>
                            {errors.location_room && <span className="text-label-sm text-error">{errors.location_room}</span>}
                        </div>
                    </div>

                    {/* FIELD 4 — Deskripsi Masalah */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-label-lg font-semibold text-text">Deskripsi Masalah <span className="text-error">*</span></label>
                        <textarea 
                            rows="4" 
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            className="w-full px-4 py-2 border border-border rounded-btn focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-text-muted resize-none text-text" 
                            placeholder="Jelaskan kendala secara mendalam..."
                        ></textarea>
                        {errors.description ? (
                            <span className="text-label-sm text-error">{errors.description}</span>
                        ) : (
                            <div className="flex items-start gap-1.5 mt-1 text-label-sm text-text-secondary">
                                <Info size={14} className="mt-0.5 shrink-0 text-text-muted" />
                                <span>Penjelasan yang rinci membantu AI dan petugas Sarpras mengidentifikasi penanganan.</span>
                            </div>
                        )}
                    </div>

                    {/* FIELD 5 — Bukti Pendukung */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-label-lg font-semibold text-text">Bukti Pendukung (Foto/Dokumen)</label>
                        
                        <div 
                            className={`border-[1.5px] border-dashed ${fileError ? 'border-error bg-error-tint' : (isDragOver ? 'border-primary bg-primary-tint' : 'border-border bg-surface-subtle')} rounded-xl py-8 px-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors`}
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                onChange={handleFileChange} 
                                accept=".jpg,.jpeg,.png,.pdf"
                            />
                            <CloudUpload size={32} className={`${fileError ? 'text-error' : 'text-primary'} mb-3`} />
                            <span className="text-body-sm font-semibold text-text mb-1">Unggah foto atau dokumen</span>
                            <span className="text-label-sm text-text-secondary">Opsional · JPG, PNG, atau PDF hingga 10MB</span>
                        </div>

                        {fileError && <span className="text-label-sm text-error">{fileError}</span>}
                        {errors.attachment && <span className="text-label-sm text-error">{errors.attachment}</span>}
                        
                        {/* Attached file row */}
                        {data.attachment && (
                            <div className="bg-surface-card border border-border rounded-btn px-4 py-3 flex items-center justify-between mt-1">
                                <div className="flex items-center gap-3">
                                    {data.attachment.type === 'application/pdf' ? (
                                        <FileText size={20} className="text-text-muted" />
                                    ) : (
                                        <Image size={20} className="text-text-muted" />
                                    )}
                                    <div>
                                        <div className="text-label-md font-semibold text-text truncate max-w-[200px] sm:max-w-xs">{data.attachment.name}</div>
                                        <div className="text-label-sm text-text-secondary">{formatFileSize(data.attachment.size)} · Siap diunggah</div>
                                    </div>
                                </div>
                                <button type="button" onClick={removeFile} className="text-text-muted hover:text-error transition-colors p-1" aria-label="Hapus file">
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        {/* Info Box */}
                        <div className="bg-primary-tint border border-primary rounded-btn p-3 lg:px-4 flex items-start gap-3 mt-3">
                            <Info size={16} className="text-primary shrink-0 mt-0.5" />
                            <p className="text-[13px] text-text leading-relaxed">
                                Catatan: Prioritas dan unit kerja penanganan akan direkomendasikan secara otomatis oleh CampusCare AI setelah Anda menekan tombol Lanjutkan.
                            </p>
                        </div>
                    </div>
                </form>
            </Card>

            {/* Section 4 — Actions */}
            <div className="flex flex-col-reverse lg:flex-row justify-end items-center gap-3 mb-8">
                <button 
                    onClick={handleCancel}
                    type="button" 
                    className="w-full lg:w-auto px-4 py-2.5 bg-white border border-border text-text-secondary font-medium rounded-btn hover:bg-surface-subtle transition-colors text-body-sm"
                >
                    Batal
                </button>
                <button 
                    type="submit" 
                    form="complaint-form"
                    disabled={processing}
                    className="w-full lg:w-auto px-4 py-2.5 bg-primary text-white font-medium rounded-btn flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-body-sm disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {processing ? (
                        <>
                            <Loader2 size={16} className="animate-spin" />
                            Mengirim...
                        </>
                    ) : (
                        <>
                            Lanjutkan ke Analisis AI <ArrowRight size={16} />
                        </>
                    )}
                </button>
            </div>

            {/* Cancel Confirm Dialog */}
            {showCancelDialog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-surface-card rounded-xl p-6 max-w-sm w-full shadow-lg">
                        <h3 className="text-headline-sm text-text font-semibold mb-2">Batalkan Pengaduan?</h3>
                        <p className="text-body-sm text-text-secondary mb-6">
                            Yakin ingin membatalkan? Data yang diisi akan hilang.
                        </p>
                        <div className="flex items-center gap-3 justify-end">
                            <button 
                                onClick={() => setShowCancelDialog(false)}
                                className="px-4 py-2 rounded-btn text-body-sm font-medium border border-border text-text-secondary hover:bg-surface-subtle"
                            >
                                Lanjut Isi
                            </button>
                            <Link href="/student/dashboard">
                                <button className="px-4 py-2 rounded-btn text-body-sm font-medium bg-error text-white hover:opacity-90">
                                    Ya, Batalkan
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
