import React from 'react';

/**
 * Badge Component (Solid or Tinted Pills)
 *
 * @param {string} variant - success | warning | error | neutral | info | primary
 * @param {string} className - Additional classes
 */
export default function Badge({
    variant = 'neutral',
    className = '',
    children,
    ...props
}) {
    const baseClasses = 'inline-flex items-center gap-1 text-[11px] font-semibold px-[10px] py-[4px] rounded-md uppercase tracking-[0.3px] whitespace-nowrap';

    const variants = {
        success: 'bg-[#ECFDF5] text-[#059669]',
        warning: 'bg-[#FEF3C7] text-[#D97706]',
        error: 'bg-[#FEF2F2] text-[#DC2626]',
        neutral: 'bg-[#F1F5F9] text-[#64748B]',
        info: 'bg-[#EEF2FF] text-[#4F46E5]',
        primary: 'bg-[#EEF2FF] text-[#4F46E5]',
    };

    const variantClasses = variants[variant] || variants.neutral;

    return (
        <span className={`${baseClasses} ${variantClasses} ${className}`.trim()} {...props}>
            {children}
        </span>
    );
}
