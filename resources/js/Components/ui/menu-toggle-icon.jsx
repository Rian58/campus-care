import React from 'react';
import { cn } from '@/lib/utils';

export function MenuToggleIcon({ open, className, duration = 300, ...props }) {
    return (
        <svg
            className={cn("transition-transform duration-300", className)}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            <line
                x1="4"
                y1="6"
                x2="20"
                y2="6"
                className={cn(
                    "origin-center transition-all",
                    open && "translate-y-[6px] rotate-45"
                )}
                style={{ transitionDuration: `${duration}ms` }}
            />
            <line
                x1="4"
                y1="12"
                x2="20"
                y2="12"
                className={cn(
                    "transition-opacity",
                    open && "opacity-0"
                )}
                style={{ transitionDuration: `${duration}ms` }}
            />
            <line
                x1="4"
                y1="18"
                x2="20"
                y2="18"
                className={cn(
                    "origin-center transition-all",
                    open && "-translate-y-[6px] -rotate-45"
                )}
                style={{ transitionDuration: `${duration}ms` }}
            />
        </svg>
    );
}
