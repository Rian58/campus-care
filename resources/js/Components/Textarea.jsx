import React, { forwardRef } from 'react';

/**
 * Textarea Component
 *
 * @param {string} error - Optional error message
 * @param {string} className - Additional container classes
 */
const Textarea = forwardRef(({ error, className = '', ...props }, ref) => {
    return (
        <div className={`relative w-full ${className}`.trim()}>
            <textarea
                ref={ref}
                className={`w-full bg-white text-text border rounded-lg min-h-[100px] p-[14px] text-[14px] transition-shadow resize-y focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${error ? 'border-error focus:border-error focus:ring-error/20' : 'border-border'}`.trim()}
                {...props}
            />
            {error && <p className="mt-1.5 text-xs text-error">{error}</p>}
        </div>
    );
});

Textarea.displayName = 'Textarea';
export default Textarea;
