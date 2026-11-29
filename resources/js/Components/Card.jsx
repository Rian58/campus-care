import React from 'react';

/**
 * Card Component
 *
 * @param {string} variant - default | accent
 * @param {string} accentColor - e.g., 'border-primary', 'border-error' (used when variant is 'accent')
 * @param {string} overflow - hidden (default) | visible | auto
 * @param {string} className - Additional classes
 */
export default function Card({
    variant = 'default',
    padding = 'md',
    accentColor = 'border-primary',
    overflow = 'hidden',
    className = '',
    children,
    ...props
}) {
    const paddings = {
        sm: 'p-4',
        md: 'p-5',
        lg: 'p-6',
        none: 'p-0',
    };

    const overflowClass = `overflow-${overflow}`;
    const baseClasses = `bg-white border border-border rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${overflowClass}`;
    
    let variantClasses = '';
    if (variant === 'accent') {
        variantClasses = `border-l-4 ${accentColor}`;
    }

    const paddingClass = paddings[padding] !== undefined ? paddings[padding] : paddings.md;

    return (
        <div className={`${baseClasses} ${paddingClass} ${variantClasses} ${className}`.trim()} {...props}>
            {children}
        </div>
    );
}
