import React from 'react';

/**
 * ProgressBar Component
 *
 * @param {number} progress - Progress percentage (0-100)
 * @param {string} variant - primary | success | warning | error
 * @param {boolean} showLabel - Whether to show the percentage label
 * @param {string} className - Additional classes
 */
export default function ProgressBar({
    progress = 0,
    variant = 'primary',
    showLabel = false,
    className = '',
}) {
    const clampedProgress = Math.min(100, Math.max(0, progress));

    const variants = {
        primary: 'bg-primary',
        success: 'bg-success',
        warning: 'bg-warning',
        error: 'bg-error',
    };

    const variantClass = variants[variant] || variants.primary;

    return (
        <div className={`w-full ${className}`}>
            {showLabel && (
                <div className="flex justify-end mb-1">
                    <span className="text-label-sm text-text-secondary font-medium">
                        {clampedProgress}%
                    </span>
                </div>
            )}
            <div className="w-full bg-surface-muted rounded-full h-2 overflow-hidden">
                <div
                    className={`h-full ${variantClass} transition-all duration-500 ease-out`}
                    style={{ width: `${clampedProgress}%` }}
                />
            </div>
        </div>
    );
}
