import React from 'react';
import { usePage } from '@inertiajs/react';

export default function GuestLayout({ children, rightPanel }) {
    const { props } = usePage();
    const flash = props?.flash;
    const bannerMessage = flash?.error || flash?.warning || flash?.success;
    const bannerStyle = flash?.error
        ? 'bg-rose-50 border-rose-200 text-rose-700'
        : flash?.warning
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : 'bg-emerald-50 border-emerald-200 text-emerald-800';

    return (
        <div className="min-h-screen flex flex-col lg:flex-row items-stretch overflow-x-hidden">
            {/* LEFT: Form Area */}
            <div className="flex-1 flex flex-col justify-center items-center py-8 sm:py-12 px-4 sm:px-6 lg:p-8 bg-[#F8FAFC] min-w-0">
                <div className="w-full max-w-[440px]">
                    {bannerMessage && (
                        <div className={`mb-4 rounded-xl border px-4 py-3 text-xs font-medium ${bannerStyle}`}>
                            {bannerMessage}
                        </div>
                    )}
                    {children}
                </div>
            </div>

            {/* RIGHT: Info Panel */}
            {rightPanel && (
                <div className="hidden lg:flex w-[560px] bg-[#FFFFFF] border-l border-[#E2E8F0] flex-col justify-center p-12">
                    <div className="max-w-[420px] mx-auto flex flex-col w-full py-8">
                        {rightPanel}
                    </div>
                </div>
            )}
        </div>
    );
}
