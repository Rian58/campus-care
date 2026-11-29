import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { usePortalLabel } from '@/utils/portalLabel';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import { 
    AlertCircle, 
    CheckCircle2, 
    Clock, 
    FileText, 
    ChevronRight,
    PieChart,
    Calendar,
    ChevronDown
} from 'lucide-react';

export default function Dashboard({ auth, stats, trend = [], perlu_tindakan = [], pengaduan_terbaru = [], category_breakdown = [] }) {
    const user = auth?.user || { role: 'admin', name: 'Admin' };
    const portalLabel = usePortalLabel();
    
    const breadcrumb = [
        { label: portalLabel },
        { label: 'Dashboard' }
    ];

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

    // Compute Line Chart coordinates
    const maxVal = Math.max(...trend.map(t => t.count), 1);
    const getX = (i) => 80 + i * 90;
    const getY = (val) => 200 - (val / maxVal) * 160;

    const points = trend.map((t, i) => `${getX(i)},${getY(t.count)}`).join(' ');
    const areaPath = `M${getX(0)},200 ` + 
        trend.map((t, i) => `L${getX(i)},${getY(t.count)}`).join(' ') + 
        ` L${getX(trend.length-1)},200 Z`;

    return (
        <AuthenticatedLayout 
            user={user} 
            breadcrumb={breadcrumb} 
            activeMenu="Dashboard"
        >
            <Head title="Admin Dashboard" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-text">Dashboard</h1>
                <p className="text-sm text-text-secondary mt-1">
                    Ringkasan seluruh pengaduan dan aktivitas sistem.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard 
                    label="Total Pengaduan" 
                    value={stats.total_complaints} 
                    caption="Sejak sistem aktif"
                    variant="default"
                />
                <StatCard 
                    label="Pengaduan Baru" 
                    value={stats.new_complaints} 
                    caption="Menunggu verifikasi"
                    variant="warning"
                />
                <StatCard 
                    label="Dalam Proses" 
                    value={stats.in_progress} 
                    caption="Sedang ditangani"
                    variant="info"
                />
                <StatCard 
                    label="Selesai Bulan Ini" 
                    value={stats.resolved_this_month} 
                    caption="Tuntas bulan ini"
                    variant="success"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Trend Chart */}
                    <Card className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-semibold text-text">
                            Tren Pengaduan 7 Hari Terakhir
                            </h2>
                        </div>
                        
                        <div className="w-full overflow-x-auto pb-1">
                            {trend.length === 0 ? (
                                <div className="h-56 flex items-center justify-center text-text-secondary text-sm">Belum ada data tren.</div>
                            ) : (
                                <svg viewBox="0 0 700 240" className="min-w-[460px] w-full h-56 sm:h-64 overflow-visible">
                                {/* Y-axis gridlines */}
                                {[0, 1, 2, 3, 4].map(i => (
                                    <line 
                                    key={i}
                                    x1="40" 
                                    x2="680" 
                                    y1={40 + i * 40} 
                                    y2={40 + i * 40}
                                    stroke="#E2E8F0" 
                                    strokeWidth="1"
                                    />
                                ))}
                                
                                {/* Y-axis labels */}
                                {[maxVal, maxVal*0.75, maxVal*0.5, maxVal*0.25, 0].map((val, i) => (
                                    <text 
                                    key={i}
                                    x="30" 
                                    y={44 + i * 40} 
                                    textAnchor="end"
                                    className="text-[10px] fill-text-secondary font-medium"
                                    >
                                    {Math.round(val)}
                                    </text>
                                ))}
                                
                                {/* X-axis labels */}
                                {trend.map((item, i) => (
                                    <text 
                                    key={i}
                                    x={80 + i * 90} 
                                    y="225" 
                                    textAnchor="middle"
                                    className="text-[11px] fill-text-secondary font-medium"
                                    >
                                    {item.day}
                                    </text>
                                ))}
                                
                                {/* Gradient fill */}
                                <defs>
                                    <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.15" />
                                    <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                                    </linearGradient>
                                </defs>
                                
                                {/* Area fill under line */}
                                <path 
                                    d={areaPath}
                                    fill="url(#lineGradient)"
                                />
                                
                                {/* Line */}
                                <polyline 
                                    points={points}
                                    fill="none"
                                    stroke="#4F46E5"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                
                                {/* Data points */}
                                {trend.map((item, i) => (
                                    <circle 
                                    key={i}
                                    cx={80 + i * 90}
                                    cy={getY(item.count)}
                                    r="4"
                                    fill="#FFFFFF"
                                    stroke="#4F46E5"
                                    strokeWidth="2"
                                    />
                                ))}
                                </svg>
                            )}
                        </div>
                        
                        {/* Legend */}
                        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border">
                            <div className="flex items-center gap-2">
                            <span className="w-3 h-0.5 bg-primary" />
                            <span className="text-xs font-semibold text-text-secondary">Total</span>
                            </div>
                        </div>
                    </Card>

                    {/* Perlu Tindakan */}
                    <Card padding="none">
                        <div className="p-5 border-b border-border flex justify-between items-center">
                            <h2 className="text-lg font-bold text-text flex items-center gap-2">
                                <AlertCircle size={20} className="text-error" />
                                Perlu Tindakan Segera
                            </h2>
                            <Link href="/admin/complaints?status=baru">
                                <Button variant="ghost" size="sm" className="text-primary">
                                    Lihat Semua
                                </Button>
                            </Link>
                        </div>
                        <div className="divide-y divide-border">
                            {perlu_tindakan.length === 0 ? (
                                <div className="p-6 text-center text-text-secondary text-sm">
                                    Tidak ada pengaduan baru yang butuh tindakan.
                                </div>
                            ) : (
                                perlu_tindakan.map(complaint => (
                                    <div key={complaint.id} className="p-4 sm:p-5 hover:bg-surface-muted transition-colors flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-center justify-between">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <Badge variant="error">Baru</Badge>
                                                <span className="text-xs font-semibold text-text-secondary">{complaint.ticket_code}</span>
                                            </div>
                                            <h3 className="text-sm sm:text-base font-bold text-text line-clamp-2 sm:truncate">
                                                {complaint.title}
                                            </h3>
                                            <p className="text-xs sm:text-sm text-text-secondary mt-1 truncate">
                                                Oleh: {complaint.user?.name} • {complaint.category?.name || complaint.category_display || 'Kategori Umum'}
                                            </p>
                                        </div>
                                        <Link href={`/admin/complaints/${complaint.ticket_code || complaint.id}`} className="shrink-0">
                                            <Button variant="secondary" size="sm" className="w-full sm:w-auto justify-center">
                                                Tinjau <ChevronRight size={14} className="ml-1" />
                                            </Button>
                                        </Link>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>

                    {/* Pengaduan Terbaru */}
                    <Card padding="none">
                        <div className="p-5 border-b border-border">
                            <h2 className="text-lg font-bold text-text">Pengaduan Terbaru</h2>
                        </div>
                        
                        {/* Desktop table (hidden on mobile) */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-surface-muted border-b border-border text-text-secondary uppercase text-[11px] font-bold tracking-wider">
                                    <tr>
                                        <th className="p-4 pl-5">Tiket</th>
                                        <th className="p-4">Pengadu</th>
                                        <th className="p-4">Kategori</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4">Prioritas</th>
                                        <th className="p-4 pr-5"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border bg-white">
                                    {pengaduan_terbaru.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="p-6 text-center text-text-secondary">
                                                Belum ada data pengaduan.
                                            </td>
                                        </tr>
                                    ) : (
                                        pengaduan_terbaru.map(complaint => (
                                            <tr key={complaint.id} className="hover:bg-surface-subtle transition-colors">
                                                <td className="p-4 pl-5 font-medium text-text">{complaint.ticket_code}</td>
                                                <td className="p-4 text-text-secondary">{complaint.user?.name}</td>
                                                <td className="p-4 text-text-secondary">{complaint.category?.name || complaint.category_display || '-'}</td>
                                                <td className="p-4">
                                                    <Badge variant={getStatusVariant(complaint.status)} className="capitalize">
                                                        {complaint.status}
                                                    </Badge>
                                                </td>
                                                <td className="p-4">
                                                    <Badge variant={getPriorityVariant(complaint.priority || complaint.priority_display)} className="capitalize">
                                                        {complaint.priority || complaint.priority_display || '-'}
                                                    </Badge>
                                                </td>
                                                <td className="p-4 pr-5 text-right">
                                                    <Link href={`/admin/complaints/${complaint.ticket_code || complaint.id}`}>
                                                        <Button variant="ghost" size="sm" className="text-primary hover:bg-primary-tint">
                                                            Detail
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile card view */}
                        <div className="lg:hidden space-y-3 p-4">
                            {pengaduan_terbaru.length === 0 ? (
                                <div className="text-center text-text-secondary text-sm py-4">Belum ada data pengaduan.</div>
                            ) : (
                                pengaduan_terbaru.map(item => (
                                    <div key={item.id} 
                                        className="bg-surface-subtle border border-border 
                                                    rounded-lg p-4">
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                        <Link href={`/admin/complaints/${item.ticket_code || item.id}`} 
                                            className="text-sm font-semibold text-text 
                                                        truncate hover:text-primary transition-colors">
                                        {item.title}
                                        </Link>
                                        <Badge variant={getStatusVariant(item.status)} className="capitalize">{item.status}</Badge>
                                    </div>
                                    <div className="text-xs text-text-secondary">
                                        {item.ticket_code} · {item.category?.name || item.category_display || '-'}
                                    </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>

                <div className="space-y-6">
                    {/* Statistik Kategori */}
                    <Card padding="none">
                        <div className="p-5 border-b border-border">
                            <h2 className="text-lg font-bold text-text flex items-center gap-2">
                                <PieChart size={20} className="text-primary" />
                                Kategori Terbanyak
                            </h2>
                        </div>
                        <div className="p-5">
                            {category_breakdown.length === 0 ? (
                                <p className="text-sm text-text-secondary text-center">Belum ada data.</p>
                            ) : (
                                <div className="space-y-4">
                                    {category_breakdown.map((item, index) => {
                                        const maxCount = category_breakdown[0].count;
                                        const percentage = (item.count / maxCount) * 100;
                                        return (
                                            <div key={index}>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="font-medium text-text">{item.name}</span>
                                                    <span className="text-text-secondary font-semibold">{item.count}</span>
                                                </div>
                                                <div className="h-2 w-full bg-surface-muted rounded-full overflow-hidden">
                                                    <div 
                                                        className="h-full bg-primary rounded-full transition-all duration-500" 
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
