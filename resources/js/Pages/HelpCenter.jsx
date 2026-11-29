import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import {
    HelpCircle,
    BookOpen,
    MessageSquare,
    Phone,
    Mail,
    MapPin,
    Clock,
    ShieldCheck,
    FileText,
    Search,
    ChevronDown,
    ChevronUp,
    ArrowRight,
    CheckCircle2,
    Sparkles,
    Camera,
    LayoutDashboard,
    Wrench,
    AlertCircle,
} from 'lucide-react';

const TABS = [
    { id: 'pusat-bantuan', label: 'Pusat Bantuan', href: '/pusat-bantuan', icon: HelpCircle },
    { id: 'panduan-pengguna', label: 'Panduan Pengguna', href: '/panduan-pengguna', icon: BookOpen },
    { id: 'faq', label: 'FAQ', href: '/faq', icon: MessageSquare },
    { id: 'kontak', label: 'Kontak', href: '/kontak', icon: Phone },
    { id: 'kebijakan-privasi', label: 'Kebijakan Privasi', href: '/kebijakan-privasi', icon: ShieldCheck },
    { id: 'syarat-ketentuan', label: 'Syarat & Ketentuan', href: '/syarat-ketentuan', icon: FileText },
];

const FAQ_ITEMS = [
    {
        topic: 'Pelaporan',
        q: 'Bagaimana cara melaporkan fasilitas kampus yang rusak?',
        a: 'Masuk menggunakan akun mahasiswa Anda, klik menu "Buat Pengaduan", isi judul singkat, pilih kategori (atau biarkan sistem AI mendeteksi otomatis), tentukan gedung serta ruangan, lalu unggah foto bukti bila tersedia. Setelah tahap tinjauan AI selesai, klik kirim.',
    },
    {
        topic: 'Pelaporan',
        q: 'Format dan ukuran file apa saja yang didukung untuk lampiran?',
        a: 'Anda dapat mengunggah foto atau dokumen berformat JPG, JPEG, PNG, atau PDF dengan ukuran maksimal 10 MB per file.',
    },
    {
        topic: 'Pembatalan',
        q: 'Kapan pengaduan dapat dibatalkan oleh pelapor?',
        a: 'Pengaduan dapat dibatalkan oleh mahasiswa selama status tiket masih "Baru" (belum masuk tahap verifikasi atau penanganan teknisi). Jika sudah diverifikasi atau sedang diproses, pengaduan tidak lagi dapat dibatalkan secara sepihak demi ketertiban alur kerja teknisi.',
    },
    {
        topic: 'Lampiran',
        q: 'Bisakah saya menambahkan foto tambahan setelah laporan terkirim?',
        a: 'Ya. Buka detail tiket pada menu "Pengaduan Saya", lalu klik tombol "Unggah Foto Tambahan". Fitur ini aktif selama tiket belum berstatus "Selesai" atau "Ditolak".',
    },
    {
        topic: 'Analisis AI',
        q: 'Apakah hasil kategori & prioritas dari AI bisa diubah?',
        a: 'Bisa. Pada langkah Tinjauan Akhir sebelum pengaduan dikirim, Anda dapat memilih untuk menerima rekomendasi AI atau menyesuaikannya secara manual jika dirasa kategori/tingkat urgensi berbeda.',
    },
    {
        topic: 'Akun',
        q: 'Bagaimana jika saya lupa kata sandi akun mahasiswa atau teknisi?',
        a: 'Gunakan fitur "Lupa kata sandi?" di halaman Login, atau hubungi Admin Kampus / UPT TIK dengan menyertakan NIM serta email institusi untuk memperoleh kata sandi sementara.',
    },
    {
        topic: 'Layanan',
        q: 'Berapa lama target waktu respons pengaduan (SLA)?',
        a: 'Pengaduan prioritas tinggi/darurat seperti korsleting listrik, kebocoran AC lab, atau gangguan jaringan utama memiliki target respons kurang dari 2 jam pada jam operasional kampus (Senin–Jumat, 08:00–16:00 WIB).',
    },
];

export default function HelpCenter({ activeSection = 'pusat-bantuan', categories = [], systemInfo = {} }) {
    const { auth } = usePage().props;
    const [currentTab, setCurrentTab] = useState(activeSection);
    const [searchQuery, setSearchQuery] = useState('');
    const [openFaqIdx, setOpenFaqIdx] = useState(0);

    useEffect(() => {
        setCurrentTab(activeSection);
    }, [activeSection]);

    const selectTab = (tabId, href) => {
        setCurrentTab(tabId);
        if (typeof window !== 'undefined') {
            window.history.replaceState(null, '', href);
        }
    };

    const getDashboardRoute = () => {
        const role = auth?.user?.role;
        if (role === 'developer') return '/developer/dashboard';
        if (role === 'admin') return '/admin/dashboard';
        return '/student/dashboard';
    };

    const filteredFaqs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return FAQ_ITEMS;
        return FAQ_ITEMS.filter(
            (item) =>
                item.q.toLowerCase().includes(q) ||
                item.a.toLowerCase().includes(q) ||
                item.topic.toLowerCase().includes(q),
        );
    }, [searchQuery]);

    const activeTabMeta = TABS.find((t) => t.id === currentTab) || TABS[0];

    return (
        <PublicLayout systemInfo={systemInfo}>
            <Head title={`${activeTabMeta.label} - CampusCare AI`} />

            {/* Portal Shortcut Banner for Signed-In Users */}
            {auth?.user && (
                <div className="bg-primary-tint border-b border-primary/15 px-4 sm:px-6 lg:px-10 py-2.5">
                    <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-text-secondary">
                            Masuk sebagai <strong className="text-text">{auth.user.name}</strong> ({auth.user.role})
                        </span>
                        <Link
                            href={getDashboardRoute()}
                            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                        >
                            <LayoutDashboard size={14} />
                            Kembali ke Dashboard
                        </Link>
                    </div>
                </div>
            )}

            {/* Header Hero */}
            <section className="bg-gradient-to-b from-slate-50 to-white border-b border-border py-10 lg:py-14 px-4 sm:px-6 lg:px-10">
                <div className="max-w-[1200px] mx-auto text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-tint text-primary text-xs font-semibold mb-4">
                        <HelpCircle size={14} />
                        Layanan Informasi CampusCare AI
                    </div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-text tracking-tight mb-3">
                        {activeTabMeta.label}
                    </h1>
                    <p className="text-sm sm:text-base text-text-secondary max-w-2xl mx-auto mb-6">
                        Temukan panduan penggunaan sistem pengaduan fasilitas kampus, jawaban pertanyaan umum, kontak resmi unit sarana prasarana, serta informasi kebijakan layanan.
                    </p>

                    {/* Live Search Bar */}
                    <div className="max-w-xl mx-auto relative">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari topik bantuan (misal: batal, foto, kata sandi, AI, SLA)..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-white text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary shadow-xs"
                        />
                    </div>

                    {/* Horizontal Tabs (Scrollable on Mobile) */}
                    <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 justify-start lg:justify-center">
                        {TABS.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = currentTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => selectTab(tab.id, tab.href)}
                                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 border ${
                                        isActive
                                            ? 'bg-primary text-white border-primary shadow-xs'
                                            : 'bg-white text-text-secondary border-border hover:text-text hover:bg-surface-muted'
                                    }`}
                                >
                                    <Icon size={15} />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Body Content */}
            <section className="py-10 lg:py-14 px-4 sm:px-6 lg:px-10 bg-surface/50">
                <div className="max-w-[1200px] mx-auto space-y-8">
                    {/* Search Results Quick Strip if searching outside FAQ */}
                    {searchQuery.trim() && currentTab !== 'faq' && (
                        <div className="bg-white border border-border rounded-2xl p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-2 mb-4">
                                <h2 className="text-base font-bold text-text">
                                    Hasil Pencarian "{searchQuery}" ({filteredFaqs.length})
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="text-xs font-semibold text-primary hover:underline"
                                >
                                    Bersihkan
                                </button>
                            </div>
                            {filteredFaqs.length === 0 ? (
                                <p className="text-sm text-text-secondary">
                                    Tidak ditemukan topik yang cocok. Silakan hubungi tim layanan kampus pada tab Kontak.
                                </p>
                            ) : (
                                <div className="divide-y divide-border">
                                    {filteredFaqs.map((item, idx) => (
                                        <div key={idx} className="py-3 first:pt-0 last:pb-0">
                                            <span className="text-[11px] font-bold uppercase text-primary">{item.topic}</span>
                                            <h3 className="text-sm font-semibold text-text mt-0.5">{item.q}</h3>
                                            <p className="text-xs sm:text-sm text-text-secondary mt-1 leading-relaxed">{item.a}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 1: PUSAT BANTUAN */}
                    {currentTab === 'pusat-bantuan' && (
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                                <button
                                    type="button"
                                    onClick={() => selectTab('panduan-pengguna', '/panduan-pengguna')}
                                    className="text-left p-5 bg-white border border-border rounded-2xl hover:border-primary/40 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
                                >
                                    <div>
                                        <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center mb-3">
                                            <BookOpen size={20} />
                                        </div>
                                        <h3 className="text-base font-bold text-text mb-1">Panduan Pelaporan</h3>
                                        <p className="text-xs text-text-secondary leading-relaxed">
                                            Langkah lengkap membuat aduan fasilitas, analisis AI, hingga memantau progres perbaikan.
                                        </p>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                                        Baca Panduan <ArrowRight size={13} />
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => selectTab('faq', '/faq')}
                                    className="text-left p-5 bg-white border border-border rounded-2xl hover:border-primary/40 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
                                >
                                    <div>
                                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                                            <MessageSquare size={20} />
                                        </div>
                                        <h3 className="text-base font-bold text-text mb-1">Tanya Jawab (FAQ)</h3>
                                        <p className="text-xs text-text-secondary leading-relaxed">
                                            Jawaban cepat seputar pembatalan tiket, tambah foto lampiran, reset akun, dan SLA teknisi.
                                        </p>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                                        Lihat FAQ <ArrowRight size={13} />
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => selectTab('kontak', '/kontak')}
                                    className="text-left p-5 bg-white border border-border rounded-2xl hover:border-primary/40 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
                                >
                                    <div>
                                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                                            <Phone size={20} />
                                        </div>
                                        <h3 className="text-base font-bold text-text mb-1">Kontak Helpdesk</h3>
                                        <p className="text-xs text-text-secondary leading-relaxed">
                                            Hubungi langsung Unit Sarana Prasarana & UPT TIK untuk kendala mendesak atau akses akun.
                                        </p>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                                        Lihat Kontak <ArrowRight size={13} />
                                    </span>
                                </button>

                                <Link
                                    href={auth?.user ? '/student/complaints/create' : '/login'}
                                    className="text-left p-5 bg-primary text-white rounded-2xl hover:bg-primary-hover transition-all flex flex-col justify-between gap-4 shadow-sm"
                                >
                                    <div>
                                        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center mb-3">
                                            <Wrench size={20} />
                                        </div>
                                        <h3 className="text-base font-bold mb-1">Siap Melapor?</h3>
                                        <p className="text-xs text-indigo-100 leading-relaxed">
                                            Laporkan kerusakan kelas, lab, AC, atau jaringan langsung melalui portal pengaduan resmi.
                                        </p>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold">
                                        {auth?.user ? 'Buat Pengaduan Baru' : 'Masuk ke Portal'} <ArrowRight size={13} />
                                    </span>
                                </Link>
                            </div>

                            {/* Live Categories & Top FAQs */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 bg-white border border-border rounded-2xl p-5 sm:p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-base sm:text-lg font-bold text-text">Pertanyaan Populer</h2>
                                        <button
                                            type="button"
                                            onClick={() => selectTab('faq', '/faq')}
                                            className="text-xs font-semibold text-primary hover:underline"
                                        >
                                            Semua FAQ
                                        </button>
                                    </div>
                                    <div className="divide-y divide-border">
                                        {FAQ_ITEMS.slice(0, 4).map((item, idx) => (
                                            <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                                                <h3 className="text-sm font-semibold text-text mb-1">{item.q}</h3>
                                                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">{item.a}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-white border border-border rounded-2xl p-5 sm:p-6">
                                    <h2 className="text-base sm:text-lg font-bold text-text mb-2">Kategori Layanan Aktif</h2>
                                    <p className="text-xs text-text-secondary mb-4">
                                        Bidang fasilitas kampus yang dapat Anda laporkan saat ini:
                                    </p>
                                    <div className="space-y-2.5">
                                        {categories.length > 0 ? (
                                            categories.map((cat) => (
                                                <div key={cat.id} className="p-3 rounded-xl bg-surface-subtle border border-border">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs sm:text-sm font-semibold text-text">{cat.name}</span>
                                                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-border text-text-secondary shrink-0">
                                                            {cat.code}
                                                        </span>
                                                    </div>
                                                    {cat.description && (
                                                        <p className="text-[11px] text-text-secondary mt-1">{cat.description}</p>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-xs text-text-secondary">Kategori akan dimuat otomatis oleh admin kampus.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: PANDUAN PENGGUNA */}
                    {currentTab === 'panduan-pengguna' && (
                        <div className="bg-white border border-border rounded-2xl p-5 sm:p-8 space-y-8">
                            <div>
                                <h2 className="text-lg sm:text-xl font-bold text-text mb-2">Alur Penggunaan Portal Mahasiswa</h2>
                                <p className="text-sm text-text-secondary">
                                    Ikuti 4 langkah mudah berikut agar laporan kendala fasilitas kampus dapat ditangani dengan cepat dan tepat.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {[
                                    {
                                        step: '1',
                                        icon: Camera,
                                        title: 'Buat Laporan & Unggah Foto',
                                        desc: 'Buka menu Buat Pengaduan, isi judul yang jelas, sebutkan nama gedung dan nomor ruang, jelaskan kondisi kendala, lalu lampirkan foto kerusakan (JPG/PNG/PDF maks. 10 MB).',
                                    },
                                    {
                                        step: '2',
                                        icon: Sparkles,
                                        title: 'Klasifikasi & Rekomendasi AI',
                                        desc: 'CampusCare AI menganalisis laporan untuk merekomendasikan kategori unit kerja dan tingkat prioritas. Anda tetap bisa melakukan penyesuaian sebelum menekan tombol Kirim.',
                                    },
                                    {
                                        step: '3',
                                        icon: Wrench,
                                        title: 'Verifikasi & Penugasan Teknisi',
                                        desc: 'Admin Sarpras memverifikasi laporan dan menugaskan teknisi sesuai spesialisasi (HVAC, Listrik, Jaringan TIK, atau Gedung). Selama status masih "Baru", Anda dapat membatalkan tiket bila diperlukan.',
                                    },
                                    {
                                        step: '4',
                                        icon: CheckCircle2,
                                        title: 'Pantau Progress & Beri Tanggapan',
                                        desc: 'Lacak perubahan status real-time di halaman detail tiket, kirim pesan diskusi ke petugas, atau unggah foto tambahan bila situasi di lokasi berubah.',
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div key={item.step} className="p-5 rounded-2xl border border-border bg-surface-subtle/50 flex gap-4 items-start">
                                            <div className="w-10 h-10 rounded-xl bg-primary text-white font-bold flex items-center justify-center shrink-0">
                                                {item.step}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <Icon size={15} className="text-primary shrink-0" />
                                                    <h3 className="text-sm sm:text-base font-bold text-text">{item.title}</h3>
                                                </div>
                                                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">{item.desc}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                                <AlertCircle size={18} className="text-amber-700 shrink-0 mt-0.5" />
                                <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                                    <strong>Tips Agar Cepat Ditangani:</strong> Sertakan detail spesifik seperti kode ruangan (mis. <em>Lab TIK R.204</em>) dan foto kondisi terkini agar teknisi dapat membawa peralatan yang tepat saat pertama kali menuju lokasi.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* TAB 3: FAQ */}
                    {currentTab === 'faq' && (
                        <div className="bg-white border border-border rounded-2xl p-5 sm:p-8">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                                <div>
                                    <h2 className="text-lg sm:text-xl font-bold text-text">Pertanyaan yang Sering Diajukan</h2>
                                    <p className="text-xs sm:text-sm text-text-secondary mt-1">
                                        Menampilkan {filteredFaqs.length} dari {FAQ_ITEMS.length} pertanyaan umum
                                    </p>
                                </div>
                            </div>

                            {filteredFaqs.length === 0 ? (
                                <div className="py-10 text-center text-sm text-text-secondary">
                                    Tidak ada pertanyaan yang cocok dengan kata kunci <strong>"{searchQuery}"</strong>.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {filteredFaqs.map((item, idx) => {
                                        const isOpen = openFaqIdx === idx;
                                        return (
                                            <div key={idx} className="border border-border rounded-xl overflow-hidden">
                                                <button
                                                    type="button"
                                                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                                                    className="w-full px-4 sm:px-5 py-4 text-left flex items-center justify-between gap-3 bg-white hover:bg-surface-subtle transition-colors"
                                                >
                                                    <div className="min-w-0">
                                                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary block mb-0.5">
                                                            {item.topic}
                                                        </span>
                                                        <span className="text-sm font-semibold text-text block">{item.q}</span>
                                                    </div>
                                                    {isOpen ? (
                                                        <ChevronUp size={18} className="text-text-secondary shrink-0" />
                                                    ) : (
                                                        <ChevronDown size={18} className="text-text-secondary shrink-0" />
                                                    )}
                                                </button>
                                                {isOpen && (
                                                    <div className="px-4 sm:px-5 pb-4 pt-1 text-xs sm:text-sm text-text-secondary leading-relaxed border-t border-border bg-surface-subtle/50">
                                                        {item.a}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 4: KONTAK */}
                    {currentTab === 'kontak' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-white border border-border rounded-2xl p-6 sm:p-8 space-y-5">
                                <div>
                                    <h2 className="text-lg sm:text-xl font-bold text-text">Kontak Resmi Layanan Kampus</h2>
                                    <p className="text-xs sm:text-sm text-text-secondary mt-1">
                                        {systemInfo.unit || 'Unit Sarana Prasarana & UPT TIK'} — {systemInfo.institution || 'Universitas Pancasakti Tegal'}
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-subtle border border-border">
                                        <Mail size={18} className="text-primary shrink-0 mt-0.5" />
                                        <div className="min-w-0">
                                            <div className="text-xs font-bold uppercase text-text-secondary">Email Dukungan</div>
                                            <div className="text-sm font-semibold text-text break-all">{systemInfo.email || 'support@campuscare.ac.id'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-subtle border border-border">
                                        <Phone size={18} className="text-primary shrink-0 mt-0.5" />
                                        <div>
                                            <div className="text-xs font-bold uppercase text-text-secondary">Telepon / Helpdesk</div>
                                            <div className="text-sm font-semibold text-text">{systemInfo.phone || '(0283) 123-4567'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-subtle border border-border">
                                        <Clock size={18} className="text-primary shrink-0 mt-0.5" />
                                        <div>
                                            <div className="text-xs font-bold uppercase text-text-secondary">Jam Operasional Teknisi</div>
                                            <div className="text-sm font-semibold text-text">{systemInfo.office_hours || 'Senin – Jumat, 08:00 – 16:00 WIB'}</div>
                                            <div className="text-xs text-text-secondary mt-0.5">Pencatatan tiket & klasifikasi AI aktif 24/7</div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-subtle border border-border">
                                        <MapPin size={18} className="text-primary shrink-0 mt-0.5" />
                                        <div>
                                            <div className="text-xs font-bold uppercase text-text-secondary">Lokasi Kampus</div>
                                            <div className="text-sm font-semibold text-text">{systemInfo.address || 'Universitas Pancasakti Tegal'}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white border border-border rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-text">Kapan Menghubungi Helpdesk Langsung?</h3>
                                    <ul className="space-y-3 text-xs sm:text-sm text-text-secondary leading-relaxed">
                                        <li className="flex items-start gap-2.5">
                                            <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                                            <span>Keadaan darurat keselamatan gedung (kebocoran listrik berat, korsleting, pipa pecah).</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                                            <span>Kendala login NIM/email atau akun dinonaktifkan sehingga tidak dapat masuk ke portal.</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                                            <span>Tiket prioritas tinggi yang melewati batas target waktu penyelesaian (SLA).</span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="mt-8 pt-6 border-t border-border">
                                    <Link
                                        href={auth?.user ? getDashboardRoute() : '/login'}
                                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-btn bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
                                    >
                                        {auth?.user ? 'Buka Portal Saya' : 'Masuk untuk Melapor'}
                                        <ArrowRight size={15} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 5: KEBIJAKAN PRIVASI */}
                    {currentTab === 'kebijakan-privasi' && (
                        <div className="bg-white border border-border rounded-2xl p-6 sm:p-8 space-y-5 max-w-4xl mx-auto">
                            <h2 className="text-lg sm:text-xl font-bold text-text">Kebijakan Privasi CampusCare AI</h2>
                            <div className="space-y-4 text-xs sm:text-sm text-text-secondary leading-relaxed">
                                <div>
                                    <h3 className="font-bold text-text mb-1">1. Data yang Dikumpulkan</h3>
                                    <p>
                                        CampusCare AI menyimpan informasi identitas akademik yang Anda daftarkan (nama lengkap, NIM, program studi, email institusi, nomor kontak opsional) serta rincian dan lampiran foto laporan kerusakan fasilitas kampus.
                                    </p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-text mb-1">2. Tujuan Penggunaan Data</h3>
                                    <p>
                                        Seluruh data digunakan secara eksklusif untuk keperluan klasifikasi masalah oleh modul kecerdasan buatan, penugasan teknisi terkait, penyampaian pembaruan status pengaduan, dan penyusunan statistik pemeliharaan sarana prasarana kampus.
                                    </p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-text mb-1">3. Keamanan & Pembatasan Akses</h3>
                                    <p>
                                        Kredensial akun dan data pengguna dilindungi dengan standar pengamanan sistem informasi kampus yang berlaku serta mekanisme kontrol akses berbasis peran (Mahasiswa, Admin, Developer). Catatan internal admin tidak ditampilkan kepada publik.
                                    </p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-text mb-1">4. Pembaruan Informasi Akun</h3>
                                    <p>
                                        Anda dapat memperbarui data profil dan preferensi notifikasi kapan saja melalui menu Profil Saya. Untuk permintaan penghapusan atau koreksi NIM/email institusi, hubungi Admin melalui saluran Kontak resmi.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 6: SYARAT & KETENTUAN */}
                    {currentTab === 'syarat-ketentuan' && (
                        <div className="bg-white border border-border rounded-2xl p-6 sm:p-8 space-y-5 max-w-4xl mx-auto">
                            <h2 className="text-lg sm:text-xl font-bold text-text">Syarat & Ketentuan Penggunaan</h2>
                            <div className="space-y-4 text-xs sm:text-sm text-text-secondary leading-relaxed">
                                <div>
                                    <h3 className="font-bold text-text mb-1">1. Kepemilikan Akun</h3>
                                    <p>
                                        Layanan ini diperuntukkan bagi civitas akademika Universitas Pancasakti Tegal. Pengguna wajib menggunakan identitas NIM dan email yang sah serta menjaga kerahasiaan kata sandi masing-masing.
                                    </p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-text mb-1">2. Ketentuan Pelaporan</h3>
                                    <p>
                                        Laporan harus berkaitan dengan kondisi sarana, prasarana, kebersihan, atau infrastruktur jaringan di lingkungan kampus, dilengkapi lokasi yang akurat dan bukti visual yang relevan serta tidak mengandung konten palsu atau spam.
                                    </p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-text mb-1">3. Pembatalan & Penanganan</h3>
                                    <p>
                                        Tiket hanya dapat dibatalkan pelapor saat masih berstatus Baru. Administrator berhak menutup, menolak, atau menyesuaikan prioritas laporan apabila ditemukan duplikasi tiket atau penyalahgunaan sistem.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
