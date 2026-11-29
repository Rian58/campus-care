import React from 'react';

export default function StatCard({ 
    label, 
    value, 
    caption, 
    variant = 'default',
    icon = null,
    className = '',
}) {
    const variantStyles = {
        default: { dot: 'bg-[#64748B]', number: 'text-[#0F172A]', icon: 'text-text-secondary' },
        primary: { dot: 'bg-primary',   number: 'text-primary',   icon: 'text-primary' },
        warning: { dot: 'bg-[#D97706]', number: 'text-[#D97706]', icon: 'text-[#D97706]' },
        success: { dot: 'bg-[#059669]', number: 'text-[#059669]', icon: 'text-[#059669]' },
        info:    { dot: 'bg-[#4F46E5]', number: 'text-[#4F46E5]', icon: 'text-[#4F46E5]' },
        error:   { dot: 'bg-[#DC2626]', number: 'text-[#DC2626]', icon: 'text-[#DC2626]' },
    };
    const style = variantStyles[variant] || variantStyles.default;

    return (
        <div className={`bg-white border border-border rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`.trim()}>
            <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
                    {label}
                </span>
                {icon ? (
                    <span className={`flex items-center justify-center ${style.icon}`}>
                        {icon}
                    </span>
                ) : (
                    <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                )}
            </div>
            <div className={`text-[28px] font-bold leading-none ${style.number}`}>
                {value}
            </div>
            {caption && (
                <div className="text-xs text-text-secondary mt-2">
                    {caption}
                </div>
            )}
        </div>
    );
}
