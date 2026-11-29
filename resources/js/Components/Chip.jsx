import React from 'react';

/**
 * Chip Component (Bordered, small text)
 *
 * @param {React.ReactNode} icon - Optional icon element
 * @param {boolean} active - Whether the chip is active
 * @param {string} className - Additional classes
 */
export default function Chip({
    icon,
    active = false,
    className = '',
    children,
    ...props
}) {
    const baseClasses = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-chip border text-label-sm transition-colors cursor-pointer';
    
    const stateClasses = active 
        ? 'border-primary bg-primary-tint text-primary-ink' 
        : 'border-border bg-surface-card text-text-secondary hover:bg-surface-muted';

    return (
        <div className={`${baseClasses} ${stateClasses} ${className}`} {...props}>
            {icon && <span className="flex-shrink-0">{icon}</span>}
            <span>{children}</span>
        </div>
    );
}
