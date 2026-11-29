import React from 'react';

/**
 * Button Component
 *
 * @param {string} variant - primary | secondary | outline | ghost | danger
 * @param {string} size - sm | md | lg
 * @param {boolean} disabled - Whether the button is disabled
 * @param {string} className - Additional classes
 */
export default function Button({
    variant = 'primary',
    size = 'md',
    disabled = false,
    className = '',
    children,
    ...props
}) {
    const baseClasses = 'inline-flex items-center justify-center font-semibold transition-colors duration-150 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-primary text-white hover:brightness-110',
        secondary: 'bg-white border border-border text-text hover:bg-surface-subtle',
        outline: 'bg-white border border-border text-text hover:bg-surface-subtle',
        ghost: 'bg-transparent text-text hover:bg-surface-subtle',
        danger: 'bg-error text-white hover:brightness-110',
    };

    const sizes = {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
    };

    const variantClasses = variants[variant] || variants.primary;
    const sizeClasses = sizes[size] || sizes.md;

    return (
        <button
            disabled={disabled}
            className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`.trim()}
            {...props}
        >
            {children}
        </button>
    );
}
