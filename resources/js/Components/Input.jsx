import React, { forwardRef } from 'react';

/**
 * Input Component
 *
 * @param {React.ReactNode} icon - Optional icon element (e.g., from lucide-react)
 * @param {string} error - Optional error message
 * @param {string} className - Additional container classes
 */
const Input = forwardRef(({ icon, error, className = '', ...props }, ref) => {
    return (
        <div className={`relative w-full ${className}`.trim()}>
            {icon && (
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary">
                    {icon}
                </div>
            )}
            <input
                ref={ref}
                className={`w-full bg-white text-text border rounded-lg h-[42px] py-[10px] pr-[14px] text-[14px] transition-shadow focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${icon ? 'pl-[40px]' : 'pl-[14px]'} ${error ? 'border-error focus:border-error focus:ring-error/20' : 'border-border'}`.trim()}
                {...props}
            />
            {error && <p className="mt-1.5 text-xs text-error">{error}</p>}
        </div>
    );
});

Input.displayName = 'Input';
export default Input;
