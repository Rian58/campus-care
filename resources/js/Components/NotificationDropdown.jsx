import React, { useState, useRef, useEffect } from 'react';
import { usePage, router, Link } from '@inertiajs/react';
import { 
    Bell, 
    Check, 
    CheckCheck, 
    AlertCircle, 
    CheckCircle2, 
    Clock, 
    Info, 
    X,
    ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function NotificationDropdown() {
    const { notifications } = usePage().props;
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('all'); // 'all' | 'unread'
    const dropdownRef = useRef(null);

    const unreadCount = notifications?.unread_count ?? 0;
    const items = notifications?.latest ?? [];

    // Filter items based on tab
    const filteredItems = activeTab === 'unread' 
        ? items.filter(n => !n.read_at)
        : items;

    // Handle outside click
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const handleMarkAllRead = (e) => {
        e.stopPropagation();
        router.post(route('notifications.mark-all-read'), {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleItemClick = (item) => {
        // Mark as read if not read
        if (!item.read_at) {
            router.patch(route('notifications.read', item.id), {}, {
                preserveScroll: true,
                preserveState: true,
            });
        }
        setIsOpen(false);

        // Navigate to target action url if available
        if (item.data?.action_url) {
            router.visit(item.data.action_url);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'urgent':
                return <AlertCircle size={15} className="text-error" />;
            case 'success':
                return <CheckCircle2 size={15} className="text-success" />;
            case 'warning':
                return <Clock size={15} className="text-warning" />;
            default:
                return <Info size={15} className="text-primary" />;
        }
    };

    const getIconBg = (type) => {
        switch (type) {
            case 'urgent':
                return 'bg-error-tint border-error/20';
            case 'success':
                return 'bg-success-tint border-success/20';
            case 'warning':
                return 'bg-warning-tint border-warning/20';
            default:
                return 'bg-primary-tint border-primary/20';
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Bell Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "relative p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20",
                    isOpen 
                        ? "bg-primary-tint text-primary" 
                        : "text-text-secondary hover:bg-surface-subtle"
                )}
                aria-label="Lihat Notifikasi"
                aria-expanded={isOpen}
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-error text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown Popover */}
            {isOpen && (
                <div 
                    className="absolute right-0 mt-2 w-[340px] sm:w-[380px] bg-white rounded-xl shadow-xl border border-border z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                    role="dialog"
                    aria-label="Daftar Notifikasi"
                >
                    {/* Header */}
                    <div className="p-3.5 border-b border-border bg-surface-card flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-sm text-text">Notifikasi</h3>
                            {unreadCount > 0 && (
                                <span className="bg-primary-tint text-primary text-[11px] font-bold px-2 py-0.5 rounded-full">
                                    {unreadCount} baru
                                </span>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={handleMarkAllRead}
                                className="text-xs text-primary hover:text-primary-hover font-medium flex items-center gap-1 transition-colors"
                            >
                                <CheckCheck size={14} />
                                <span>Tandai dibaca</span>
                            </button>
                        )}
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex border-b border-border bg-surface-muted/50 px-3 text-xs">
                        <button
                            type="button"
                            onClick={() => setActiveTab('all')}
                            className={cn(
                                "py-2 px-3 font-medium transition-colors border-b-2",
                                activeTab === 'all'
                                    ? "border-primary text-primary"
                                    : "border-transparent text-text-secondary hover:text-text"
                            )}
                        >
                            Semua ({items.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('unread')}
                            className={cn(
                                "py-2 px-3 font-medium transition-colors border-b-2",
                                activeTab === 'unread'
                                    ? "border-primary text-primary"
                                    : "border-transparent text-text-secondary hover:text-text"
                            )}
                        >
                            Belum Dibaca ({unreadCount})
                        </button>
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[360px] overflow-y-auto divide-y divide-border">
                        {filteredItems.length === 0 ? (
                            <div className="p-8 text-center space-y-2">
                                <div className="w-10 h-10 rounded-full bg-surface-muted text-text-muted mx-auto flex items-center justify-center">
                                    <Bell size={18} />
                                </div>
                                <p className="text-xs font-semibold text-text">
                                    {activeTab === 'unread' ? 'Tidak ada notifikasi baru' : 'Belum ada notifikasi'}
                                </p>
                                <p className="text-[11px] text-text-secondary max-w-[200px] mx-auto">
                                    Aktivitas terkait pengaduan dan perbaikan fasilitas akan tampil di sini.
                                </p>
                            </div>
                        ) : (
                            filteredItems.map((n) => {
                                const isUnread = !n.read_at;
                                const data = n.data || {};

                                return (
                                    <div
                                        key={n.id}
                                        onClick={() => handleItemClick(n)}
                                        className={cn(
                                            "p-3.5 flex items-start gap-3 cursor-pointer transition-colors relative group",
                                            isUnread 
                                                ? "bg-primary-tint/30 hover:bg-primary-tint/50" 
                                                : "bg-white hover:bg-surface-subtle"
                                        )}
                                    >
                                        {/* Icon */}
                                        <div className={cn(
                                            "w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5",
                                            getIconBg(data.type)
                                        )}>
                                            {getIcon(data.type)}
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0 space-y-0.5">
                                            <div className="flex items-center justify-between gap-1">
                                                <p className={cn(
                                                    "text-xs leading-snug line-clamp-1",
                                                    isUnread ? "font-bold text-text" : "font-medium text-text-secondary"
                                                )}>
                                                    {data.title || 'Pemberitahuan Sistem'}
                                                </p>
                                                {isUnread && (
                                                    <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                                                )}
                                            </div>

                                            <p className="text-[11px] text-text-secondary leading-relaxed line-clamp-2">
                                                {data.message}
                                            </p>

                                            <div className="flex items-center justify-between pt-1 text-[10px] text-text-muted">
                                                <span>{n.created_at}</span>
                                                {data.ticket_code && (
                                                    <span className="font-mono font-semibold text-brand-700 bg-brand-50 px-1.5 py-0.2 rounded">
                                                        {data.ticket_code}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-2 border-t border-border bg-surface-muted text-center">
                        <span className="text-[10px] text-text-secondary">
                            CampusCare AI • Notifikasi Otomatis
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
