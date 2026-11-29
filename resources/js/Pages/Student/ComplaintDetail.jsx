import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { 
    ArrowLeft, 
    CheckCircle2, 
    Clock, 
    UserCircle, 
    Wrench,
    FileText,
    AlertCircle,
    MessageSquare,
    Camera,
    XCircle,
    HelpCircle,
    ExternalLink,
    Upload,
    Lock,
    AlertTriangle,
    Loader2
} from 'lucide-react';
import Card from '@/Components/Card';
import Button from '@/Components/Button';
import Badge from '@/Components/Badge';
import Modal from '@/Components/Modal';

export default function ComplaintDetail({ auth, complaint, timeline }) {
    const user = auth?.user || { role: 'mahasiswa' };

    const [responseMessage, setResponseMessage] = useState('');

    // State Unggah Foto Tambahan
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');

    // State Batal / Tutup Pengaduan
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [canceling, setCanceling] = useState(false);

    // Business Logic Rules:
    // Pengaduan hanya dapat dibatalkan jika statusnya masih 'baru'
    const canCancel = complaint?.status === 'baru';
    const isUnderReviewOrProgress = ['diverifikasi', 'dalam-proses'].includes(complaint?.status);
    const isCompletedOrRejected = ['selesai', 'ditolak'].includes(complaint?.status);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
            setUploadError('Ukuran file maksimal 10 MB.');
            return;
        }

        setSelectedFile(file);
        setUploadError('');
        if (file.type.startsWith('image/')) {
            setFilePreview(URL.createObjectURL(file));
        } else {
            setFilePreview(null);
        }
    };

    const handleUploadSubmit = (e) => {
        e.preventDefault();
        if (!selectedFile) {
            setUploadError('Pilih file foto lampiran terlebih dahulu.');
            return;
        }

        setUploading(true);
        const formData = new FormData();
        formData.append('attachment', selectedFile);

        const complaintKey = complaint.ticket_code || complaint.id;
        router.post(route('student.complaints.attachments.store', complaintKey), formData, {
            preserveScroll: true,
            onSuccess: () => {
                setIsUploadModalOpen(false);
                setSelectedFile(null);
                setFilePreview(null);
                setUploading(false);
            },
            onError: (errors) => {
                setUploading(false);
                setUploadError(errors.attachment || 'Gagal mengunggah foto. Silakan coba kembali.');
            }
        });
    };

    const handleCancelSubmit = (e) => {
        e.preventDefault();
        setCanceling(true);

        router.post(route('student.complaints.cancel', complaint.ticket_code || complaint.id), {
            reason: cancelReason,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsCancelModalOpen(false);
                setCanceling(false);
            },
            onError: () => {
                setCanceling(false);
            }
        });
    };

    const handleAddResponse = (e) => {
        e.preventDefault();
        if (!responseMessage.trim()) return;
        
        router.post(`/student/complaints/${complaint.ticket_code || complaint.id}/respond`, {
            message: responseMessage,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setResponseMessage('');
            }
        });
    };

    const getStatusInfo = (status) => {
        switch (status) {
            case 'baru': return { label: 'Dalam Tinjauan', variant: 'neutral', progress: 15, step: 1 };
            case 'diverifikasi': return { label: 'Sedang Diproses', variant: 'warning', progress: 35, step: 2 };
            case 'dalam-proses': return { label: 'Sedang Diproses', variant: 'warning', progress: 65, step: 3 };
            case 'selesai': return { label: 'Selesai', variant: 'success', progress: 100, step: 4 };
            case 'ditolak': return { label: 'Ditolak', variant: 'error', progress: 0, step: 0 };
            default: return { label: status, variant: 'neutral', progress: 0, step: 0 };
        }
    };

    const statusInfo = getStatusInfo(complaint?.status);

    const getPriorityVariant = (priority) => {
        switch (priority?.toLowerCase()) {
            case 'tinggi': return 'error';
            case 'sedang': return 'warning';
            case 'rendah': return 'neutral';
            default: return 'neutral';
        }
    };

    const getSlaText = (priority) => {
        switch (priority?.toLowerCase()) {
            case 'tinggi': return 'Kurang dari 1 hari kerja';
            case 'rendah': return '3–5 hari kerja';
            default: return '1–2 hari kerja';
        }
    };

    const formatDate = (dateString, full = false) => {
        if (!dateString) return '-';
        const d = new Date(dateString);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const day = String(d.getDate()).padStart(2, '0');
        const month = months[d.getMonth()];
        const year = d.getFullYear();
        if (!full) return `${day} ${month} ${year}`;
        const hours = String(d.getHours()).padStart(2, '0');
        const mins = String(d.getMinutes()).padStart(2, '0');
        return `${day} ${month} ${year} · ${hours}:${mins} WIB`;
    };

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={[
                { label: 'Portal Mahasiswa' }, 
                { label: 'Pengaduan Saya', url: '/student/complaints' },
                { label: complaint?.ticket_code || 'Detail' }
            ]} 
            activeMenu="Pengaduan Saya"
        >
            <Head title={`Detail ${complaint?.ticket_code || 'Pengaduan'}`} />

            <div className="max-w-[1080px] mx-auto px-4 lg:px-0 pb-10">
                
                {/* Back Link */}
                <Link href="/student/complaints" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary transition-colors mb-4">
                    <ArrowLeft size={14} />
                    Kembali ke Pengaduan Saya
                </Link>

                {/* Page Header */}
                <div className="mb-6">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div>
                            <h1 className="text-2xl font-semibold text-text leading-tight mb-1">
                                {complaint?.title}
                            </h1>
                            <p className="text-sm text-text-secondary">
                                {complaint?.ticket_code} · {complaint?.category_display || '-'} · {complaint?.location_building} · {complaint?.location_room}
                            </p>
                        </div>
                        <Badge variant={statusInfo.variant}>
                            {statusInfo.label}
                        </Badge>
                    </div>
                </div>

                {/* Main layout — RESPONSIVE 2-column */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    
                    {/* LEFT — 2 columns span */}
                    <div className="lg:col-span-2 space-y-5">
                        
                        {/* Progress Penanganan */}
                        <Card className="p-6">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-lg font-semibold text-text">Progress Penanganan</h2>
                                <span className="text-sm font-bold text-primary">{statusInfo.progress}%</span>
                            </div>
                            
                            <div className="relative mb-2">
                                {/* Background Line */}
                                <div className="absolute top-3.5 sm:top-4 left-0 right-0 h-1 sm:h-1.5 bg-surface-muted -translate-y-1/2 rounded-full"></div>
                                {/* Active Line */}
                                <div className="absolute top-3.5 sm:top-4 left-0 h-1 sm:h-1.5 bg-primary -translate-y-1/2 rounded-full transition-all duration-500" style={{ width: `${statusInfo.progress}%` }}></div>
                                
                                <div className="relative grid grid-cols-4 gap-1 sm:gap-2">
                                    {[
                                        { label: 'Diadukan', desc: 'Selesai', step: 1 },
                                        { label: 'Diverifikasi', desc: statusInfo.step >= 2 ? 'Selesai' : 'Menunggu', step: 2 },
                                        { label: 'Diproses', desc: statusInfo.step >= 3 ? 'Selesai' : 'Menunggu', step: 3 },
                                        { label: 'Selesai', desc: statusInfo.step >= 4 ? 'Tuntas' : 'Menunggu', step: 4 }
                                    ].map((s, i) => {
                                        const isActive = statusInfo.step >= s.step;
                                        return (
                                            <div key={i} className="flex flex-col items-center min-w-0">
                                                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center mb-2 sm:mb-3 ring-4 ring-surface-card transition-colors ${isActive ? 'bg-primary text-white border-none' : 'bg-surface-card text-text-secondary border-2 border-border'}`}>
                                                    {isActive ? <CheckCircle2 size={15} /> : <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-text-secondary opacity-30"></div>}
                                                </div>
                                                <span className={`text-[11px] sm:text-sm ${isActive ? 'font-semibold text-text' : 'font-medium text-text-secondary'} text-center leading-tight`}>
                                                    {s.label}
                                                </span>
                                                <span className="text-[10px] sm:text-xs text-text-secondary mt-0.5 text-center leading-tight">{s.desc}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </Card>

                        {/* Deskripsi Pengaduan */}
                        <Card className="p-5">
                            <h2 className="text-base font-semibold text-text flex items-center gap-2 mb-4">
                                <FileText size={18} className="text-primary" /> Deskripsi Pengaduan
                            </h2>
                            <div className="text-sm text-text leading-relaxed mb-6 whitespace-pre-wrap">
                                {complaint?.description}
                            </div>
                            
                            <div className="flex flex-col gap-4">
                                <div>
                                    <h3 className="text-xs uppercase font-semibold text-text-secondary mb-2">Lokasi Kendala</h3>
                                    <p className="text-sm font-medium text-text">
                                        {complaint?.location_building} — {complaint?.location_room}
                                    </p>
                                </div>
                                
                                {complaint?.attachments && complaint.attachments.length > 0 && (
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="text-xs uppercase font-semibold text-text-secondary">
                                                Lampiran Foto / Bukti ({complaint.attachments.length})
                                            </h3>
                                            {!isCompletedOrRejected && (
                                                <button
                                                    type="button"
                                                    onClick={() => setIsUploadModalOpen(true)}
                                                    className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                                                >
                                                    <Camera size={13} /> Tambah Foto
                                                </button>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {complaint.attachments.map((att, idx) => (
                                                <div key={att.id || idx} className="rounded-lg border border-border overflow-hidden bg-surface-card shadow-xs group">
                                                    {att.url ? (
                                                        <a 
                                                            href={att.url} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="block relative aspect-video bg-surface-muted overflow-hidden cursor-pointer"
                                                        >
                                                            <img 
                                                                src={att.url} 
                                                                alt={att.original_name || `Lampiran ${idx + 1}`} 
                                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" 
                                                            />
                                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5 backdrop-blur-[1px]">
                                                                <ExternalLink size={14} /> Buka Foto Penuh
                                                            </div>
                                                        </a>
                                                    ) : (
                                                        <div className="flex items-center gap-3 p-3 bg-surface-muted">
                                                            <div className="w-10 h-10 bg-surface-card rounded flex items-center justify-center shrink-0 border border-border">
                                                                <Camera size={16} className="text-text-secondary" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-xs font-medium text-text truncate">
                                                                    {att.original_name || `Lampiran_${idx + 1}.jpg`}
                                                                </p>
                                                                <p className="text-[11px] text-text-secondary">Foto Lampiran</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                    <div className="p-2 px-3 border-t border-border bg-surface-subtle flex items-center justify-between text-[11px] text-text-secondary">
                                                        <span className="truncate max-w-[200px]" title={att.original_name}>
                                                            {att.original_name || `Foto ${idx + 1}`}
                                                        </span>
                                                        <span className="text-[10px] text-text-muted shrink-0">
                                                            {att.size ? `${Math.round(att.size / 1024)} KB` : ''}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Hasil Analisis AI */}
                        <Card className="p-6">
                            <div className="flex items-center gap-2 mb-6">
                                <div className="w-8 h-8 rounded-lg bg-primary-tint flex items-center justify-center">
                                    <AlertCircle size={16} className="text-primary" />
                                </div>
                                <h2 className="text-lg font-semibold text-text">Hasil Analisis AI</h2>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                <div className="flex items-center gap-4 p-4 bg-surface-muted border border-border rounded-xl">
                                    <div className="w-10 h-10 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                        <FileText size={18} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1">KATEGORI</p>
                                        <p className="text-sm font-semibold text-text">{complaint?.category_display || '-'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-surface-muted border border-border rounded-xl">
                                    <div className="w-10 h-10 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                        <AlertCircle size={18} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1">PRIORITAS</p>
                                        <div className="mt-0.5">
                                            <Badge variant={getPriorityVariant(complaint?.priority_display)} className="capitalize">
                                                {complaint?.priority_display || '-'}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-surface-muted border border-border rounded-xl">
                                    <div className="w-10 h-10 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                        <Wrench size={18} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1">UNIT KERJA</p>
                                        <p className="text-sm font-semibold text-text">Tim Sarpras</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-surface-muted border border-border rounded-xl">
                                    <div className="w-10 h-10 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                        <CheckCircle2 size={18} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1">KEPERCAYAAN</p>
                                        <p className="text-sm font-semibold text-text">{complaint?.ai_confidence ? `${complaint.ai_confidence}%` : '-'}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="p-4 bg-surface-muted border border-border rounded-xl">
                                <p className="text-sm text-text leading-relaxed whitespace-pre-wrap">
                                    {complaint?.ai_explanation || 'Tidak ada penjelasan tersedia.'}
                                </p>
                            </div>
                        </Card>

                        {/* Riwayat Penanganan */}
                        <Card className="p-5">
                            <h2 className="text-base font-semibold text-text flex items-center gap-2 mb-5">
                                <Clock size={18} className="text-primary" /> Riwayat Penanganan
                            </h2>
                            
                            <div className="relative border-l-2 border-border ml-3 flex flex-col gap-6 pb-2">
                                {timeline && timeline.length > 0 ? timeline.map((log, index) => (
                                    <div key={log.id || index} className="relative pl-6">
                                        <div className="absolute w-3 h-3 bg-border rounded-full left-[-7px] top-1.5 border-2 border-surface-card"></div>
                                        <div className="text-xs font-medium text-text-secondary mb-0.5">{formatDate(log.created_at, true)}</div>
                                        <div className="text-sm font-semibold text-text capitalize">{(log.to_status || log.status || 'baru').replace('-', ' ')}</div>
                                        {(log.note || log.notes) && <div className="text-sm text-text-secondary mt-1 break-words">{log.note || log.notes}</div>}
                                    </div>
                                )) : (
                                    <div className="relative pl-6">
                                        <div className="absolute w-3 h-3 bg-primary rounded-full left-[-7px] top-1.5 border-2 border-surface-card"></div>
                                        <div className="text-xs font-medium text-text-secondary mb-0.5">{formatDate(complaint?.created_at, true)}</div>
                                        <div className="text-sm font-semibold text-text">Pengaduan Dibuat</div>
                                        <div className="text-sm text-text-secondary mt-1">Pengaduan berhasil masuk ke sistem dan menunggu verifikasi.</div>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Responses */}
                        <Card className="p-5 md:p-6">
                            <div className="flex items-center gap-2 mb-6">
                                <MessageSquare size={18} className="text-text-secondary" />
                                <h2 className="text-lg font-semibold text-text">Diskusi & Tanggapan</h2>
                            </div>
                            
                            <div className="space-y-6 mb-6">
                                {complaint?.responses && complaint.responses.length > 0 ? (
                                    complaint.responses.map(response => (
                                        <div key={response.id} className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-text-secondary shrink-0 border border-border">
                                                <UserCircle size={16} />
                                            </div>
                                            <div className="flex-1 rounded-2xl p-4 bg-surface-muted border border-border">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <span className="text-sm font-bold text-text">{response.user?.name || 'Sistem'}</span>
                                                    </div>
                                                    <span className="text-xs text-text-secondary">{formatDate(response.created_at, true)}</span>
                                                </div>
                                                <p className="text-sm text-text whitespace-pre-wrap">{response.message}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-center text-text-secondary p-4 bg-surface-muted rounded-xl border border-dashed border-border">Belum ada diskusi.</p>
                                )}
                            </div>

                            <form onSubmit={handleAddResponse} className="mt-6 border-t border-border pt-6">
                                <h3 className="text-sm font-semibold text-text mb-3">Tulis Balasan</h3>
                                <div className="space-y-3">
                                    <textarea
                                        value={responseMessage}
                                        onChange={(e) => setResponseMessage(e.target.value)}
                                        placeholder="Ketik pesan Anda di sini..."
                                        className="w-full text-sm border-border rounded-lg focus:ring-primary focus:border-primary min-h-[100px] resize-y"
                                    ></textarea>
                                    <div className="flex justify-end">
                                        <Button type="submit" disabled={!responseMessage.trim()}>
                                            Kirim Balasan
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </Card>
                    </div>

                    {/* RIGHT — 1 column span */}
                    <div className="space-y-5">
                        
                        {/* Status Ringkas */}
                        <Card className="p-5">
                            <h3 className="text-sm font-semibold text-text mb-4">Informasi Tambahan</h3>
                            
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center shrink-0">
                                        <AlertCircle size={16} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-text-secondary font-medium">Status</p>
                                        <Badge variant={statusInfo.variant} className="mt-0.5">{statusInfo.label}</Badge>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center shrink-0">
                                        <CheckCircle2 size={16} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-text-secondary font-medium">Prioritas</p>
                                        <p className="text-sm font-semibold text-text capitalize mt-0.5">{complaint?.priority_display || '-'}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center shrink-0">
                                        <Wrench size={16} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-text-secondary font-medium">Unit Kerja</p>
                                        <p className="text-sm font-semibold text-text mt-0.5">Tim Sarpras</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center shrink-0">
                                        <UserCircle size={16} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-text-secondary font-medium">Teknisi Bertugas</p>
                                        <p className="text-sm font-semibold text-text mt-0.5">{complaint?.assignee?.name || 'Belum ditugaskan'}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center shrink-0">
                                        <Clock size={16} className="text-text-secondary" />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-text-secondary font-medium">Estimasi Penanganan</p>
                                        <p className="text-sm font-semibold text-text mt-0.5">{getSlaText(complaint?.priority_display)}</p>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Aksi Cepat */}
                        <Card className="p-5">
                            <h3 className="text-sm font-semibold text-text mb-4">Tindakan</h3>
                            
                            <div className="flex flex-col gap-3">
                                {!isCompletedOrRejected && (
                                    <Button 
                                        variant="outline" 
                                        className="w-full flex items-center justify-center gap-2"
                                        onClick={() => setIsUploadModalOpen(true)}
                                    >
                                        <Camera size={16} /> Unggah Foto Tambahan
                                    </Button>
                                )}

                                {canCancel && (
                                    <Button 
                                        variant="danger" 
                                        className="w-full flex items-center justify-center gap-2"
                                        onClick={() => setIsCancelModalOpen(true)}
                                    >
                                        <XCircle size={16} /> Batalkan Pengaduan
                                    </Button>
                                )}

                                {isUnderReviewOrProgress && (
                                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 leading-relaxed">
                                        <div className="flex items-center gap-1.5 font-semibold mb-1 text-amber-900">
                                            <Lock size={13} className="shrink-0" />
                                            Tidak Dapat Dibatalkan
                                        </div>
                                        Laporan ini telah <strong>{complaint.status === 'diverifikasi' ? 'diverifikasi' : 'dalam penanganan teknisi'}</strong>. Sampaikan pesan melalui kolom diskusi di bawah jika ada perubahan data.
                                    </div>
                                )}

                                {complaint?.status === 'selesai' && (
                                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 leading-relaxed text-center font-medium">
                                        <CheckCircle2 size={16} className="mx-auto text-emerald-600 mb-1" />
                                        Pengaduan telah selesai ditangani oleh teknisi.
                                    </div>
                                )}

                                {complaint?.status === 'ditolak' && (
                                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 leading-relaxed">
                                        <div className="font-semibold mb-1 text-rose-900">Pengaduan Ditutup / Dibatalkan</div>
                                        {complaint.rejection_reason || 'Tiket pengaduan telah ditutup.'}
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Butuh Bantuan */}
                        <Card className="p-5 bg-surface-muted border-none text-center flex flex-col items-center">
                            <div className="w-10 h-10 bg-surface-card rounded-full flex items-center justify-center text-primary mb-3 shadow-sm border border-border">
                                <HelpCircle size={20} />
                            </div>
                            <h4 className="text-sm font-semibold text-text mb-1">Butuh bantuan?</h4>
                            <p className="text-sm text-text-secondary mb-3">Hubungi tim sarpras atau admin jika Anda memiliki pertanyaan.</p>
                            <Link href="/pusat-bantuan" className="text-primary text-sm font-semibold hover:underline flex items-center justify-center gap-1">
                                Buka Pusat Bantuan <ExternalLink size={14} />
                            </Link>
                        </Card>

                    </div>
                </div>

            </div>

            {/* MODAL UNGGAH FOTO TAMBAHAN */}
            <Modal
                isOpen={isUploadModalOpen}
                onClose={() => {
                    if (!uploading) {
                        setIsUploadModalOpen(false);
                        setSelectedFile(null);
                        setFilePreview(null);
                        setUploadError('');
                    }
                }}
                title="Unggah Foto Tambahan"
                subtitle="Tambahkan bukti dokumentasi atau kondisi fasilitas kampus terkini"
                size="md"
            >
                <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-text">Pilih File Foto (JPG, PNG, WEBP)</label>
                        
                        <div className="border-2 border-dashed border-border rounded-xl p-5 text-center bg-surface-subtle hover:bg-surface-muted transition-colors relative cursor-pointer">
                            <input 
                                type="file" 
                                accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf"
                                onChange={handleFileChange}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                            />
                            
                            {filePreview ? (
                                <div className="space-y-2">
                                    <div className="w-full max-h-48 rounded-lg overflow-hidden border border-border mx-auto inline-block">
                                        <img src={filePreview} alt="Preview" className="w-full h-full object-cover max-h-48" />
                                    </div>
                                    <p className="text-xs text-text-secondary font-medium">{selectedFile?.name}</p>
                                    <span className="text-xs text-primary font-semibold hover:underline">Klik untuk ganti foto</span>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center py-2">
                                    <div className="w-10 h-10 rounded-full bg-primary-tint text-primary flex items-center justify-center mb-2">
                                        <Upload size={18} />
                                    </div>
                                    <p className="text-sm font-semibold text-text">Klik untuk memilih foto dari perangkat</p>
                                    <p className="text-xs text-text-secondary mt-1">Maksimal 10 MB per berkas</p>
                                </div>
                            )}
                        </div>

                        {uploadError && (
                            <p className="text-xs text-error font-medium">{uploadError}</p>
                        )}
                    </div>

                    <div className="pt-4 border-t border-border flex justify-end gap-3">
                        <Button 
                            type="button" 
                            variant="outline" 
                            disabled={uploading}
                            onClick={() => setIsUploadModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button 
                            type="submit" 
                            variant="primary" 
                            disabled={!selectedFile || uploading}
                        >
                            {uploading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 size={16} className="animate-spin" /> Mengunggah...
                                </span>
                            ) : (
                                'Unggah Foto'
                            )}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* MODAL BATALKAN PENGADUAN */}
            <Modal
                isOpen={isCancelModalOpen}
                onClose={() => {
                    if (!canceling) setIsCancelModalOpen(false);
                }}
                title="Batalkan Pengaduan"
                subtitle="Apakah Anda yakin ingin membatalkan laporan pengaduan ini?"
                size="md"
            >
                <form onSubmit={handleCancelSubmit} className="p-6 space-y-4">
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-3">
                        <AlertTriangle size={18} className="text-error shrink-0 mt-0.5" />
                        <div className="text-xs text-rose-900 leading-relaxed">
                            <strong>Perhatian:</strong> Tindakan ini akan menghentikan proses pengaduan tiket ini secara permanen. Pengaduan yang dibatalkan tidak dapat diaktifkan kembali.
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text mb-1">
                            Alasan Pembatalan (Opsional)
                        </label>
                        <textarea
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Contoh: Fasilitas sudah diperbaiki oleh rekan / salah input ruangan..."
                            className="w-full text-sm border-border rounded-lg focus:ring-primary focus:border-primary min-h-[80px] resize-y"
                            maxLength={500}
                        ></textarea>
                        <span className="text-[11px] text-text-secondary mt-1 block">Maksimal 500 karakter.</span>
                    </div>

                    <div className="pt-4 border-t border-border flex justify-end gap-3">
                        <Button 
                            type="button" 
                            variant="outline" 
                            disabled={canceling}
                            onClick={() => setIsCancelModalOpen(false)}
                        >
                            Kembali
                        </Button>
                        <Button 
                            type="submit" 
                            variant="danger" 
                            disabled={canceling}
                        >
                            {canceling ? 'Membatalkan...' : 'Ya, Batalkan Laporan'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
