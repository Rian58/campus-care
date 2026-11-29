import React, { useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';
import TopHeader from '@/Components/TopHeader';
import { useToast } from '@/Components/Toast';

export default function AuthenticatedLayout({ user, breadcrumb = [], activeMenu = 'Dashboard', children }) {
    const role = user?.role || 'mahasiswa';
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { props } = usePage();
    const flash = props?.flash;
    const toast = useToast();
    const lastShownFlashRef = useRef(null);

    useEffect(() => {
        if (!flash || flash === lastShownFlashRef.current) return;
        lastShownFlashRef.current = flash;

        if (flash.success) {
            const hasPassword = String(flash.success).toLowerCase().includes('password');
            toast.success(flash.success, hasPassword ? 7000 : undefined);
        }
        if (flash.error) toast.error(flash.error);
        if (flash.warning) toast.warning(flash.warning);
        if (flash.info) toast.info(flash.info);
    }, [flash, toast]);

    return (
        <div className="min-h-screen bg-surface flex overflow-x-hidden">
            <Sidebar 
                role={role} 
                user={user} 
                activeMenu={activeMenu} 
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
            />

            <div className="flex-1 lg:ml-sidebar flex flex-col min-h-screen min-w-0">
                <TopHeader 
                    user={user} 
                    breadcrumb={breadcrumb} 
                    onMenuClick={() => setIsSidebarOpen(true)} 
                />
                
                <main className="flex-1 p-gutter-mobile lg:p-gutter min-w-0">
                    <div className="max-w-content mx-auto w-full">
                        {children}
                    </div>
                </main>
            </div>
            
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-surface-overlay z-40 lg:hidden" 
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}
        </div>
    );
}
