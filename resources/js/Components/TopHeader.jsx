import React, { useState, useRef, useEffect } from 'react';
import { Menu, User, LogOut, ChevronDown } from 'lucide-react';
import { Link } from '@inertiajs/react';
import Breadcrumb from './Breadcrumb';
import NotificationDropdown from './NotificationDropdown';
import { usePortalLabel } from '@/utils/portalLabel';

export default function TopHeader({ user, breadcrumb = [], onMenuClick }) {
    const portalLabel = usePortalLabel();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';

    const secondaryText = (() => {
        if (user?.role === 'mahasiswa') return user.nim || 'Mahasiswa';
        if (user?.role === 'admin') return 'Admin Kampus';
        if (user?.role === 'developer') return 'Super Developer';
        return user?.role || '';
    })();

    const profileUrl = user?.role === 'admin' 
        ? '/admin/profile' 
        : (user?.role === 'developer' ? '/developer/profile' : '/student/profile');

    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const finalBreadcrumb = breadcrumb.map((item, index) => {
        if (index === 0 && (item.label === 'Beranda' || item.label === 'Admin Portal')) {
            return { ...item, label: portalLabel };
        }
        return item;
    });

    return (
        <header className="h-[64px] bg-surface-card border-b border-border px-4 lg:px-8 flex items-center justify-between gap-2 sticky top-0 z-30">
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                <button 
                    onClick={onMenuClick}
                    className="p-2 -ml-2 text-text-secondary hover:bg-surface-subtle rounded-md lg:hidden shrink-0"
                    aria-label="Buka Menu"
                >
                    <Menu size={24} />
                </button>
                <div className="hidden sm:block min-w-0 truncate">
                    <Breadcrumb items={finalBreadcrumb} />
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                <NotificationDropdown />

                <div className="w-[1px] h-6 bg-border mx-1"></div>

                <div className="relative" ref={menuRef}>
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-full hover:bg-surface-subtle transition-colors outline-none focus:outline-none"
                        aria-expanded={isMenuOpen}
                    >
                        <div className="w-8 h-8 rounded-full bg-primary-tint text-primary font-bold text-sm flex items-center justify-center shrink-0 border border-primary/20">
                            {initials}
                        </div>
                        <div className="hidden sm:flex flex-col text-left">
                            <span className="text-sm font-semibold text-text leading-tight">{user?.name || 'User'}</span>
                            <span className="text-xs text-text-secondary">{secondaryText}</span>
                        </div>
                        <ChevronDown size={14} className={`text-text-secondary transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isMenuOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-surface-card rounded-xl shadow-lg border border-border py-1.5 z-50 animate-in fade-in duration-150">
                            <div className="px-4 py-2.5 border-b border-border sm:hidden">
                                <p className="text-sm font-semibold text-text">{user?.name}</p>
                                <p className="text-xs text-text-secondary capitalize">{secondaryText}</p>
                            </div>
                            
                            <Link
                                href={profileUrl}
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-sm text-text hover:bg-surface-muted transition-colors"
                            >
                                <User size={16} className="text-text-secondary" />
                                <span>Profil Saya</span>
                            </Link>
                            
                            <div className="my-1 border-t border-border"></div>

                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-error hover:bg-error-tint/50 transition-colors text-left"
                            >
                                <LogOut size={16} />
                                <span>Keluar</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
