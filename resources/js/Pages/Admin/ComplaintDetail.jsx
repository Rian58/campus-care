import React, { useEffect, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { usePortalLabel } from '@/utils/portalLabel';
import Card from '@/Components/Card';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import Textarea from '@/Components/Textarea';
import Dropdown from '@/Components/Dropdown';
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
    MapPin,
    Calendar,
    Save,
    ExternalLink
} from 'lucide-react';

export default function ComplaintDetail({ auth, complaint, technicians = [] }) {
    const portalLabel = usePortalLabel();
    const { data, setData, patch, processing } = useForm({
        status: complaint.status || 'baru',
        priority: complaint.priority || '',
        assigned_to: complaint.assigned_to ? String(complaint.assigned_to) : '',
        note: '',
    });

    useEffect(() => {
        setData({
            status: complaint.status || 'baru',
            priority: complaint.priority || '',
            assigned_to: complaint.assigned_to ? String(complaint.assigned_to) : '',
            note: '',
        });
    }, [complaint.id, complaint.status, complaint.priority, complaint.assigned_to]);

    const [responseMessage, setResponseMessage] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    
    const complaintKey = complaint.ticket_code || complaint.id;
    const statusLogs = complaint.status_logs || complaint.statusLogs || [];

    const technicianOptions = [
        { value: '', label: '-- Belum Ditugaskan --' },
        ...technicians.map((tech) => ({
            value: String(tech.id),
            label: tech.prodi ? `${tech.name} (${tech.prodi})` : tech.name,
        })),
    ];

    const handleUpdateStatus = (e) => {
        e.preventDefault();
        patch(`/admin/complaints/${complaintKey}/status`, {
            preserveScroll: true,
            onSuccess: () => setData('note', ''),
        });
    };

    const handleAddResponse = (e) => {
        e.preventDefault();
        if (!responseMessage.trim()) return;
        
        router.post(`/admin/complaints/${complaintKey}/respond`, {
            message: responseMessage,
            is_internal: isInternal
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setResponseMessage('');
                setIsInternal(false);
            }
        });
    };

    const getPriorityVariant = (priority) => {
        switch(priority?.toLowerCase()) {
            case 'tinggi': return 'error';
            case 'sedang': return 'warning';
            case 'rendah': return 'success';
            default: return 'neutral';
        }
    };

    const getStatusVariant = (status) => {
        switch(status?.toLowerCase()) {
            case 'baru': return 'error';
            case 'diverifikasi': return 'info';
            case 'dalam-proses': return 'warning';
            case 'selesai': return 'success';
            case 'ditolak': return 'neutral';
            default: return 'neutral';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(dateString)) + ' WIB';
    };

    return (
        <AuthenticatedLayout
            user={auth?.user}
            breadcrumb={[
                { label: portalLabel },
                { label: 'Kelola Pengaduan' },
                { label: complaint.ticket_code }
            ]}
            activeMenu="Pengaduan"
        >
            <Head title={`Detail Pengaduan - ${complaint.ticket_code}`} />
            
            <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <Link href="/admin/complaints" className="inline-flex items-center text-sm font-medium text-text-secondary hover:text-primary mb-3">
                        <ArrowLeft size={16} className="mr-1.5" /> Kembali ke Daftar Pengaduan
                    </Link>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <h1 className="text-2xl font-bold text-text">{complaint.title}</h1>
                        <div className="flex items-center gap-2">
                            <Badge variant={getStatusVariant(complaint.status)} className="capitalize">{complaint.status}</Badge>
                            <span className="text-sm font-medium text-text-secondary px-2 border-l border-border">{complaint.ticket_code}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* User Info & Meta */}
                    <Card padding="none">
                        <div className="p-5 md:p-6 border-b border-border bg-surface-muted/30">
                            <div className="flex items-center gap-4 min-w-0">
                                <div className="w-12 h-12 rounded-full bg-primary-tint text-primary flex items-center justify-center font-bold text-lg border border-primary/20 shrink-0">
                                    {complaint.user?.name?.charAt(0) || '?'}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-base font-bold text-text truncate">{complaint.user?.name}</p>
                                    <p className="text-sm text-text-secondary break-all">{complaint.user?.nim} • {complaint.user?.email}</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-5 md:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="flex items-start gap-3">
                                <MapPin size={16} className="text-text-secondary mt-0.5 shrink-0" />
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-0.5">Lokasi Kendala</p>
                                    <p className="text-sm font-medium text-text break-words">{complaint.location_building} {complaint.location_room ? `- ${complaint.location_room}` : ''}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Calendar size={16} className="text-text-secondary mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-0.5">Dilaporkan Pada</p>
                                    <p className="text-sm font-medium text-text">{formatDate(complaint.created_at)}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Wrench size={16} className="text-text-secondary mt-0.5 shrink-0" />
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-0.5">Teknisi Penanggung Jawab</p>
                                    <p className="text-sm font-medium text-text break-words">{complaint.assignee?.name || 'Belum ditugaskan'}</p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Deskripsi */}
                    <Card className="p-5 md:p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <FileText size={18} className="text-text-secondary" />
                            <h2 className="text-lg font-semibold text-text">Deskripsi Pengaduan</h2>
                        </div>
                        <p className="text-sm text-text leading-relaxed whitespace-pre-wrap mb-6">
                            {complaint.description}
                        </p>
                        
                        {complaint.attachments && complaint.attachments.length > 0 && (
                            <div>
                                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-3">Lampiran Foto</h3>
                                <div className="flex gap-3 overflow-x-auto pb-2">
                                    {complaint.attachments.map((file, i) => (
                                        <a
                                            key={file.id || i}
                                            href={file.url || '#'}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="relative w-36 h-36 md:w-44 md:h-44 rounded-lg overflow-hidden border border-border bg-surface-muted shrink-0 group block"
                                        >
                                            {file.url ? (
                                                <>
                                                    <img src={file.url} alt={file.original_name || `Lampiran ${i+1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                                                        <ExternalLink size={14} /> Buka
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center text-text-secondary p-4 text-center">
                                                    <Camera size={24} className="mb-2 opacity-50" />
                                                    <span className="text-xs truncate w-full">{file.original_name || file.file_name || `Lampiran ${i+1}`}</span>
                                                </div>
                                            )}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* AI Analysis */}
                    <Card className="p-5 md:p-6">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-primary-tint flex items-center justify-center">
                                    <AlertCircle size={16} className="text-primary" />
                                </div>
                                <h2 className="text-lg font-semibold text-text">Hasil Analisis AI</h2>
                            </div>
                            {complaint.ai_confidence ? (
                                <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-tint text-primary border border-primary/20">
                                    Akurasi: {Math.round(complaint.ai_confidence)}%
                                </span>
                            ) : null}
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                            <div className="flex items-center gap-4 p-4 bg-surface-muted border border-border rounded-xl">
                                <div className="w-10 h-10 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                    <FileText size={18} className="text-text-secondary" />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1">KATEGORI (AI)</p>
                                    <p className="text-sm font-semibold text-text">
                                        {complaint.category_display || complaint.category?.name || complaint.ai_category_code || 'Umum'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 bg-surface-muted border border-border rounded-xl">
                                <div className="w-10 h-10 bg-surface-card border border-border rounded-lg flex items-center justify-center shrink-0">
                                    <AlertCircle size={18} className="text-text-secondary" />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1">PRIORITAS (AI)</p>
                                    <div className="mt-0.5">
                                        <Badge variant={getPriorityVariant(complaint.ai_priority)} className="capitalize">
                                            {complaint.ai_priority || 'sedang'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="p-4 bg-surface-muted border border-border rounded-xl">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1">PENJELASAN KLASIFIKASI</p>
                            <p className="text-sm text-text leading-relaxed whitespace-pre-wrap">
                                {complaint.ai_explanation || 'Tidak ada penjelasan AI tersedia.'}
                            </p>
                        </div>
                    </Card>

                    {/* Responses */}
                    <Card className="p-5 md:p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <MessageSquare size={18} className="text-text-secondary" />
                            <h2 className="text-lg font-semibold text-text">Diskusi & Tanggapan</h2>
                        </div>
                        
                        <div className="space-y-6 mb-6">
                            {complaint.responses && complaint.responses.length > 0 ? (
                                complaint.responses.map(response => (
                                    <div key={response.id} className={`flex gap-4 ${response.is_internal ? 'opacity-80' : ''}`}>
                                        <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-text-secondary shrink-0 border border-border">
                                            <UserCircle size={16} />
                                        </div>
                                        <div className={`flex-1 rounded-2xl p-4 ${response.is_internal ? 'bg-[#FEF3C7] border border-[#FDE68A]' : 'bg-surface-muted border border-border'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <span className="text-sm font-bold text-text">{response.user?.name}</span>
                                                    {response.is_internal && <Badge variant="warning" className="ml-2">Internal Note</Badge>}
                                                </div>
                                                <span className="text-xs text-text-secondary">{formatDate(response.created_at)}</span>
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
                            <h3 className="text-sm font-semibold text-text mb-3">Beri Tanggapan</h3>
                            <Textarea 
                                value={responseMessage}
                                onChange={e => setResponseMessage(e.target.value)}
                                placeholder="Ketik tanggapan Anda di sini..."
                                className="mb-3"
                                minHeight="80px"
                            />
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={isInternal}
                                        onChange={e => setIsInternal(e.target.checked)}
                                        className="rounded border-border text-primary focus:ring-primary"
                                    />
                                    Tandai sebagai Catatan Internal (Hanya Admin)
                                </label>
                                <Button type="submit" disabled={!responseMessage.trim()} className="w-full sm:w-auto">
                                    Kirim Tanggapan
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>

                {/* Right Column - Actions & Timeline */}
                <div className="space-y-6">
                    <Card className="p-5 md:p-6 border-primary/20 shadow-[0_4px_12px_rgba(79,70,229,0.06)]">
                        <h2 className="text-lg font-bold text-text mb-5 flex items-center gap-2">
                            <Wrench size={18} className="text-primary" />
                            Update Status
                        </h2>
                        
                        <form onSubmit={handleUpdateStatus} className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Status Penanganan</label>
                                <Dropdown
                                    value={data.status}
                                    onChange={(val) => setData('status', val)}
                                    options={[
                                        { value: 'baru', label: 'Baru' },
                                        { value: 'diverifikasi', label: 'Diverifikasi' },
                                        { value: 'dalam-proses', label: 'Dalam Proses' },
                                        { value: 'selesai', label: 'Selesai' },
                                        { value: 'ditolak', label: 'Ditolak' }
                                    ]}
                                    placeholder="Semua Status"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Prioritas Akhir</label>
                                <Dropdown
                                    value={data.priority}
                                    onChange={(val) => setData('priority', val)}
                                    options={[
                                        { value: '', label: '-- Pilih Prioritas --' },
                                        { value: 'rendah', label: 'Rendah' },
                                        { value: 'sedang', label: 'Sedang' },
                                        { value: 'tinggi', label: 'Tinggi' }
                                    ]}
                                    placeholder="-- Pilih Prioritas --"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Teknisi Penanggung Jawab</label>
                                <Dropdown
                                    value={data.assigned_to}
                                    onChange={(val) => setData('assigned_to', val)}
                                    options={technicianOptions}
                                    placeholder="-- Pilih Teknisi --"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Catatan Perubahan (Opsional)</label>
                                <Textarea 
                                    value={data.note}
                                    onChange={e => setData('note', e.target.value)}
                                    placeholder="Alasan perubahan status..."
                                    className="min-h-[80px]"
                                />
                            </div>

                            <Button type="submit" disabled={processing} className="w-full flex items-center justify-center gap-2">
                                <Save size={16} /> Simpan Perubahan
                            </Button>
                        </form>
                    </Card>

                    <Card padding="none">
                        <div className="p-5 border-b border-border">
                            <h2 className="text-lg font-bold text-text flex items-center gap-2">
                                <Clock size={18} className="text-text-secondary" />
                                Riwayat Penanganan
                            </h2>
                        </div>
                        <div className="p-5 md:p-6">
                            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                                {statusLogs.length > 0 ? (
                                    statusLogs.map((log) => (
                                        <div key={log.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-surface-muted text-text-secondary shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                                                <Clock size={14} />
                                            </div>
                                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-surface-card shadow-sm min-w-0">
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">{formatDate(log.created_at)}</span>
                                                </div>
                                                <p className="text-sm font-bold text-text mb-1 capitalize">
                                                    Status: {(log.to_status || log.status || 'baru').replace('-', ' ')}
                                                </p>
                                                {(log.user?.name || log.changer?.name) && (
                                                    <p className="text-xs text-text-secondary mb-1">Oleh: {log.user?.name || log.changer?.name}</p>
                                                )}
                                                {log.note && <p className="text-sm text-text-secondary break-words">{log.note}</p>}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-center text-text-secondary relative z-10 bg-surface-card inline-block mx-auto px-4 w-full">Belum ada riwayat.</p>
                                )}
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
