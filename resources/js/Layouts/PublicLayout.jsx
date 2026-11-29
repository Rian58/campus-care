import React from 'react';
import { usePage } from '@inertiajs/react';
import { Header } from '@/Components/ui/header-2';
import LandingFooter from '@/Components/Landing/LandingFooter';

export default function PublicLayout({ children, systemInfo = {} }) {
    const { auth } = usePage().props;

    return (
        <div className="min-h-screen flex flex-col bg-white overflow-x-hidden">
            <Header
                auth={auth}
                canLogin={true}
                canRegister={true}
                systemInfo={systemInfo}
            />

            <main className="flex-1 pt-16">
                {children}
            </main>

            <LandingFooter systemInfo={systemInfo} />
        </div>
    );
}
