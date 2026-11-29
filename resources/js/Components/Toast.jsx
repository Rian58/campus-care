import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within ToastProvider');
    return context;
};

let toastIdCounter = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 3500) => {
        const id = ++toastIdCounter;
        setToasts(prev => {
            const updated = [...prev, { id, message, type }];
            if (updated.length > 3) return updated.slice(updated.length - 3);
            return updated;
        });

        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, duration);
    }, []);

    const toast = {
        success: (msg, duration) => addToast(msg, 'success', duration),
        error: (msg, duration) => addToast(msg, 'error', duration ?? 4500),
        warning: (msg, duration) => addToast(msg, 'warning', duration ?? 4500),
        info: (msg, duration) => addToast(msg, 'info', duration),
    };

    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className="fixed top-4 left-4 right-4 sm:left-auto z-[9999] flex flex-col gap-2 pointer-events-none">
                {toasts.map(t => (
                    <ToastItem key={t.id} toast={t} onRemove={() => removeToast(t.id)} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function ToastItem({ toast, onRemove }) {
    const icons = {
        success: <CheckCircle className="text-green-500 shrink-0" size={20} />,
        error: <AlertCircle className="text-red-500 shrink-0" size={20} />,
        warning: <AlertTriangle className="text-orange-500 shrink-0" size={20} />,
        info: <Info className="text-indigo-500 shrink-0" size={20} />
    };

    return (
        <div className="pointer-events-auto bg-white border border-gray-200 shadow-lg rounded-lg p-3 flex items-start gap-3 w-full sm:w-auto sm:min-w-[300px] max-w-sm ml-auto animate-in slide-in-from-right-8 duration-300">
            <div className="mt-0.5">{icons[toast.type]}</div>
            <div className="flex-1 text-sm text-gray-800 font-medium py-0.5 break-words min-w-0">{toast.message}</div>
            <button onClick={onRemove} className="text-gray-400 hover:text-gray-600 transition-colors p-0.5 shrink-0" aria-label="Tutup notifikasi">
                <X size={16} />
            </button>
        </div>
    );
}
