import React, { useEffect, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { usePortalLabel } from '@/utils/portalLabel';
import Card from '@/Components/Card';
import StatCard from '@/Components/StatCard';
import Badge from '@/Components/Badge';
import Button from '@/Components/Button';
import Dropdown from '@/Components/Dropdown';
import { 
    Download, TrendingUp, TrendingDown, FileText, CheckCircle, 
    Clock, AlertCircle, MapPin, Star
} from 'lucide-react';

export default function Statistics({ auth, stats, charts, period, technicians: rawTechnicians }) {
    const portalLabel = usePortalLabel();
    const [periodFilter, setPeriodFilter] = useState(String(period || 30));

    useEffect(() => {
        setPeriodFilter(String(period || 30));
    }, [period]);

    const handlePeriodChange = (val) => {
        setPeriodFilter(val);
        router.get('/admin/statistics', { period: val }, { preserveState: true, replace: true });
    };

    const technicians = rawTechnicians || [];
    const maxLocationCount = charts.top_locations.length > 0 ? Math.max(...charts.top_locations.map(l => l.count)) : 1;

    // Line Chart Logic
    const monthlyData = charts.monthly_trend || [];
    const maxMonthly = monthlyData.length > 0 ? Math.max(...monthlyData.map(d => d.count)) : 10;
    const chartHeight = 160;
    const chartWidth = 600;
    const paddingX = 40;
    const paddingY = 20;
    const stepX = monthlyData.length > 1 ? (chartWidth - 2 * paddingX) / (monthlyData.length - 1) : 0;
    
    const getPoints = (data) => {
        if (data.length === 0) return '';
        if (data.length === 1) return `${paddingX},${chartHeight - paddingY - (data[0].count / maxMonthly) * (chartHeight - 2 * paddingY)}`;
        return data.map((d, i) => {
            const x = paddingX + i * stepX;
            const y = chartHeight - paddingY - (d.count / maxMonthly) * (chartHeight - 2 * paddingY);
            return `${x},${y}`;
        }).join(' ');
    };

    // Donut Chart Logic
    const donutColors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#6366F1', '#8B5CF6'];
    const totalDonut = charts.category_distribution.reduce((acc, curr) => acc + curr.count, 0) || 1;
    let currentOffset = 0;

    return (
        <AuthenticatedLayout
            user={auth?.user}
            breadcrumb={[
                { label: portalLabel },
                { label: 'Statistik' }
            ]}
            activeMenu="Statistik"
        >
            <Head title="Statistik Pengaduan" />
            
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-text">Statistik Pengaduan</h1>
                    <p className="text-sm text-text-secondary mt-1">
                        Analisis data pengaduan untuk evaluasi dan pengambilan keputusan.
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="w-full sm:w-48 z-20">
                        <Dropdown 
                            options={[
                                { value: '7', label: '7 Hari Terakhir' },
                                { value: '30', label: '30 Hari Terakhir' },
                                { value: '90', label: '90 Hari Terakhir' },
                                { value: '180', label: '6 Bulan Terakhir' },
                            ]}
                            value={periodFilter}
                            onChange={handlePeriodChange}
                        />
                    </div>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <StatCard 
                    label="Total Pengaduan" 
                    value={stats.total_complaints} 
                    caption="" 
                    variant="default"
                />
                <StatCard 
                    label="Rata-rata Waktu" 
                    value={`${stats.average_resolution_days} hr`} 
                    caption="" 
                    variant="info"
                />
                <StatCard 
                    label="Tingkat Penyelesaian" 
                    value={`${stats.resolution_rate}%`} 
                    caption="" 
                    variant="success"
                />
                <StatCard 
                    label="Pengaduan Aktif" 
                    value={stats.active_complaints} 
                    caption="Perlu tindak lanjut" 
                    variant="warning"
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                <Card className="lg:col-span-2 flex flex-col">
                    <div className="font-bold text-text mb-6">Tren Pengaduan 6 Bulan Terakhir</div>
                    <div className="flex-1 w-full min-h-[200px] overflow-x-auto pb-1">
                        {monthlyData.length === 0 ? (
                            <div className="min-h-[200px] flex items-center justify-center text-text-secondary">Tidak ada data tren.</div>
                        ) : (
                            <svg viewBox="0 0 600 200" className="min-w-[460px] w-full h-48 sm:h-56 overflow-visible">
                                {/* Grid lines */}
                                {[0, 1, 2, 3, 4].map(i => (
                                    <line 
                                        key={`grid-${i}`}
                                        x1={paddingX} 
                                        y1={paddingY + i * ((chartHeight - 2 * paddingY) / 4)} 
                                        x2={chartWidth - paddingX} 
                                        y2={paddingY + i * ((chartHeight - 2 * paddingY) / 4)} 
                                        stroke="#F1F5F9" 
                                        strokeWidth="1" 
                                    />
                                ))}
                                
                                {/* Line */}
                                <polyline 
                                    fill="none" 
                                    stroke="#4F46E5" 
                                    strokeWidth="3" 
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    points={getPoints(monthlyData)} 
                                />
                                
                                {/* Points & Labels */}
                                {monthlyData.map((d, i) => {
                                    const x = paddingX + i * stepX;
                                    const y = chartHeight - paddingY - (d.count / maxMonthly) * (chartHeight - 2 * paddingY);
                                    return (
                                        <g key={`point-${i}`}>
                                            <circle cx={x} cy={y} r="4" fill="#4F46E5" stroke="white" strokeWidth="2" className="cursor-pointer hover:opacity-80 transition-opacity" />
                                            <text x={x} y={chartHeight} fontSize="10" fill="#64748B" textAnchor="middle">{d.month}</text>
                                        </g>
                                    );
                                })}
                            </svg>
                        )}
                    </div>
                    <div className="flex justify-center mt-4 pt-4 border-t border-border">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-primary"></div>
                            <span className="text-xs font-medium text-text-secondary">Total Pengaduan</span>
                        </div>
                    </div>
                </Card>

                <Card className="flex flex-col">
                    <div className="font-bold text-text mb-6">Kategori Pengaduan</div>
                    <div className="flex-1 flex flex-col items-center justify-center">
                        {charts.category_distribution.length === 0 ? (
                            <div className="text-text-secondary">Tidak ada data kategori.</div>
                        ) : (
                            <>
                                <div className="relative w-40 h-40 mb-6">
                                    <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                                        {charts.category_distribution.map((cat, idx) => {
                                            const percent = (cat.count / totalDonut) * 100;
                                            const dasharray = `${percent} ${100 - percent}`;
                                            const offset = 100 - currentOffset;
                                            currentOffset += percent;
                                            return (
                                                <circle 
                                                    key={idx}
                                                    cx="18" cy="18" r="15.91549430918954" 
                                                    fill="transparent" 
                                                    stroke={donutColors[idx % donutColors.length]} 
                                                    strokeWidth="4" 
                                                    strokeDasharray={dasharray} 
                                                    strokeDashoffset={offset}
                                                    className="cursor-pointer hover:opacity-80 transition-opacity"
                                                />
                                            );
                                        })}
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                        <div className="text-2xl font-bold text-text">{totalDonut}</div>
                                        <div className="text-[10px] uppercase text-text-secondary tracking-wider">Total</div>
                                    </div>
                                </div>
                                <div className="w-full space-y-2">
                                    {charts.category_distribution.map((cat, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: donutColors[idx % donutColors.length] }}></div>
                                                <span className="text-text-secondary truncate max-w-[120px]">{cat.name}</span>
                                            </div>
                                            <span className="font-semibold text-text">{cat.count} ({((cat.count/totalDonut)*100).toFixed(0)}%)</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </Card>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Technician Table */}
                <Card className="lg:col-span-2 flex flex-col p-0">
                    <div className="p-5 font-bold text-text border-b border-border">Kinerja Tim Teknisi</div>
                    {technicians.length === 0 ? (
                        <div className="py-8 text-center text-text-secondary text-sm">
                            Belum ada data teknisi.
                        </div>
                    ) : (
                        <>
                            {/* Desktop View */}
                            <div className="hidden lg:block overflow-x-auto">
                                <table className="w-full text-left text-sm whitespace-nowrap">
                                    <thead className="bg-surface-muted border-b border-border text-text-secondary uppercase text-[11px] font-bold tracking-wider">
                                        <tr>
                                            <th className="p-4">Nama</th>
                                            <th className="p-4">Spesialisasi</th>
                                            <th className="p-4 text-center">Ditugaskan</th>
                                            <th className="p-4 text-center">Selesai</th>
                                            <th className="p-4 text-center">Rata-rata Waktu</th>
                                            <th className="p-4 text-center">Penyelesaian</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border bg-white">
                                        {technicians.map((t, idx) => (
                                            <tr key={t.id || idx} className="hover:bg-surface-subtle transition-colors">
                                                <td className="p-4 font-bold text-text">{t.name}</td>
                                                <td className="p-4 text-text-secondary"><Badge variant="neutral">{t.specialization || t.specialty || 'Teknisi Umum'}</Badge></td>
                                                <td className="p-4 text-center font-medium">{t.assigned}</td>
                                                <td className="p-4 text-center font-medium text-success">{t.resolved}</td>
                                                <td className="p-4 text-center font-medium">{t.avg_days} hari</td>
                                                <td className="p-4 text-center">
                                                    <div className="inline-flex items-center justify-center gap-1 font-bold text-text">
                                                        <CheckCircle size={14} className="text-success" />
                                                        <span>{t.rating || `${t.completion_rate ?? 0}%`}</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile View */}
                            <div className="lg:hidden divide-y divide-border">
                                {technicians.map((t, idx) => (
                                    <div key={t.id || idx} className="p-4">
                                        <div className="flex items-start justify-between gap-2 mb-1">
                                            <div className="min-w-0">
                                                <div className="text-sm font-semibold text-text truncate">
                                                    {t.name}
                                                </div>
                                                <div className="text-xs text-text-secondary">
                                                    {t.specialization || t.specialty || 'Teknisi Umum'}
                                                </div>
                                            </div>
                                            <div className="inline-flex items-center gap-1 text-success text-xs font-semibold shrink-0 bg-success-tint px-2 py-0.5 rounded-full">
                                                <CheckCircle size={12} />
                                                {t.rating || `${t.completion_rate ?? 0}%`}
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                                            <div>
                                                <div className="text-text-secondary">Ditugaskan</div>
                                                <div className="font-semibold text-text">{t.assigned}</div>
                                            </div>
                                            <div>
                                                <div className="text-text-secondary">Selesai</div>
                                                <div className="font-semibold text-success">{t.resolved}</div>
                                            </div>
                                            <div>
                                                <div className="text-text-secondary">Rata-rata</div>
                                                <div className="font-semibold text-text">{t.avg_days} hari</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </Card>

                {/* Location Bars */}
                <Card className="flex flex-col">
                    <div className="font-bold text-text mb-6 flex items-center gap-2">
                        <MapPin size={18} className="text-text-secondary" /> Lokasi Terbanyak
                    </div>
                    <div className="flex-1 flex flex-col justify-center space-y-4">
                        {charts.top_locations.length === 0 ? (
                            <div className="text-text-secondary text-center">Tidak ada data lokasi.</div>
                        ) : (
                            charts.top_locations.map((loc, idx) => {
                                const percentage = (loc.count / maxLocationCount) * 100;
                                return (
                                    <div key={idx} className="w-full">
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="font-bold text-text">{loc.location_building}</span>
                                            <span className="font-semibold text-text-secondary">{loc.count} pengaduan</span>
                                        </div>
                                        <div className="w-full h-2 bg-surface-muted rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-primary rounded-full" 
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
