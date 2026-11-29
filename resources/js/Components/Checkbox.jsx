import React, { forwardRef } from 'react';

/**
 * Checkbox Component
 * 
 * @param {string} className - Additional classes
 */
const Checkbox = forwardRef(({ className = '', ...props }, ref) => {
    return (
        <input
            {...props}
            type="checkbox"
            ref={ref}
            className={`rounded-sm border-border-strong text-primary shadow-sm focus:ring-primary focus:ring-offset-0 bg-surface cursor-pointer ${className}`}
        />
    );
});

Checkbox.displayName = 'Checkbox';
export default Checkbox;
