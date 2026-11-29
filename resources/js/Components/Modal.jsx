import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Transition } from '@headlessui/react';

export default function Modal({ isOpen, onClose, title, subtitle, children, footer, size = 'md' }) {
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEsc);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const sizeClasses = {
        sm: 'max-w-[400px]',
        md: 'max-w-[520px]',
        lg: 'max-w-[720px]',
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div 
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" 
                onClick={onClose}
            ></div>

            {/* Modal Container */}
            <div 
                className={`relative bg-white rounded-xl shadow-[0_20px_40px_rgba(15,23,42,0.15)] w-full overflow-hidden flex flex-col transform transition-all ${sizeClasses[size]}`}
            >
                {/* Header */}
                <div className="flex items-start justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-border gap-3">
                    <div className="min-w-0">
                        <h2 className="text-headline-sm font-semibold text-text">{title}</h2>
                        {subtitle && <p className="text-xs text-text-secondary mt-1">{subtitle}</p>}
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-1.5 text-text-muted hover:text-text hover:bg-surface rounded-md transition-colors shrink-0"
                        aria-label="Tutup dialog"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(100vh-180px)]">
                    {children}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-border bg-surface-subtle flex flex-wrap justify-end gap-2">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
