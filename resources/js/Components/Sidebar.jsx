import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { 
    LayoutDashboard, 
    FileText, 
    PlusCircle,
    User, 
    Tag, 
    Users, 
    BarChart, 
    Settings, 
    HelpCircle, 
    Wrench
} from 'lucide-react';

export default function Sidebar({ role = 'mahasiswa', user, isOpen = false }) {
    const { url } = usePage();
    
    const commonMenus = [
        { label: 'Pusat Bantuan', icon: HelpCircle, isFooter: true, href: '/pusat-bantuan' },
    ];

    const roleMenus = {
        mahasiswa: [
            { label: 'Dashboard', icon: LayoutDashboard, href: '/student/dashboard' },
            { label: 'Pengaduan Saya', icon: FileText, href: '/student/complaints', badge: user?.complaints_count },
            { label: 'Buat Pengaduan', icon: PlusCircle, href: '/student/complaints/create' },
            { label: 'Profil Saya', icon: User, href: '/student/profile' },
        ],
        admin: [
            { label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
            { label: 'Semua Pengaduan', icon: FileText, href: '/admin/complaints', badge: user?.pending_count },
            { label: 'Kategori', icon: Tag, href: '/admin/categories' },
            { label: 'Pengguna', icon: Users, href: '/admin/users' },
            { label: 'Teknisi', icon: Wrench, href: '/admin/technicians' },
            { label: 'Statistik', icon: BarChart, href: '/admin/statistics' },
            { label: 'Profil Admin', icon: User, href: '/admin/profile' },
        ],
        developer: [
            { label: 'Dashboard', icon: LayoutDashboard, href: '/developer/dashboard' },
            { label: 'Pengaduan', icon: FileText, href: '/developer/complaints' },
            { label: 'Kategori', icon: Tag, href: '/developer/categories' },
            { label: 'Pengguna', icon: Users, href: '/developer/users' },
            { label: 'Teknisi', icon: Wrench, href: '/developer/technicians' },
            { label: 'Statistik', icon: BarChart, href: '/developer/statistics' },
            { label: 'Sistem', icon: Settings, href: '/developer/system' },
            { label: 'Profil Pengembang', icon: User, href: '/developer/profile' },
        ],
    };

    const menus = roleMenus[role] || roleMenus['mahasiswa'];

    const checkIsActive = (href) => {
        if (!href) return false;
        const currentPath = (url || '').split('?')[0];
        if (href.endsWith('dashboard')) return currentPath === href;
        return currentPath === href || currentPath.startsWith(href + '/');
    };

    const renderMenuItem = (menu, index) => {
        const isActive = checkIsActive(menu.href);
        const Icon = menu.icon;

        return (
            <Link 
                key={index} 
                href={menu.href || '#'}
                prefetch
                cacheFor="15s"
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg transition-all duration-150 group outline-none focus:outline-none
                    ${isActive 
                        ? 'bg-primary-tint border-l-[3px] border-primary text-primary font-semibold shadow-xs' 
                        : 'text-text-secondary hover:text-text hover:bg-surface-muted border-l-[3px] border-transparent'
                    }
                `}
            >
                <div className="flex items-center gap-3 min-w-0">
                    <Icon size={19} className={`shrink-0 transition-colors ${isActive ? 'text-primary' : 'text-text-muted group-hover:text-primary'}`} />
                    <span className="font-medium text-body-sm truncate">{menu.label}</span>
                </div>
                {menu.badge && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${isActive ? 'bg-primary text-white' : 'bg-surface-muted text-text-secondary'}`}>
                        {menu.badge}
                    </span>
                )}
            </Link>
        );
    };

    return (
        <aside className={`w-sidebar flex-shrink-0 h-screen fixed left-0 top-0 bg-surface-card border-r border-border flex flex-col z-50 transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
            <div className="p-5">
                <Link 
                    href="/dashboard" 
                    prefetch
                    cacheFor="15s"
                    className="flex items-center gap-3 group cursor-pointer outline-none focus:outline-none select-none transition-opacity hover:opacity-90"
                    aria-label="Kembali ke Dashboard"
                >
                    <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                        C
                    </div>
                    <div className="flex flex-col text-left">
                        <h1 className="font-bold text-body-lg text-text leading-tight group-hover:text-primary transition-colors">
                            CampusCare <span className="text-primary font-bold">AI</span>
                        </h1>
                        <p className="text-[11px] text-text-secondary mt-0.5">Sistem Fasilitas Kampus</p>
                    </div>
                </Link>
            </div>

            <div className="px-4 py-3 border-t border-border flex-1 overflow-y-auto">
                <div className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2 px-2">
                    Menu Utama
                </div>
                <nav className="flex flex-col gap-1">
                    {menus.map((menu, index) => renderMenuItem(menu, index))}
                </nav>
            </div>

            <div className="mt-auto px-4 py-3 border-t border-border bg-surface-card">
                <nav className="flex flex-col gap-1">
                    {commonMenus.map((menu, index) => renderMenuItem(menu, `footer-${index}`))}
                </nav>
            </div>
        </aside>
    );
}
