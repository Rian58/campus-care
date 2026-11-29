import React, { createContext, useContext, useState, useCallback } from 'react';
import Modal from '@/Components/Modal';
import Button from '@/Components/Button';

const ConfirmContext = createContext(null);

export const useConfirm = () => {
    const context = useContext(ConfirmContext);
    if (!context) throw new Error('useConfirm must be used within ConfirmProvider');
    return context;
};

export function ConfirmProvider({ children }) {
    const [confirmState, setConfirmState] = useState(null);

    const confirm = useCallback((options) => {
        return new Promise((resolve) => {
            setConfirmState({
                ...options,
                isOpen: true,
                onResolve: resolve
            });
        });
    }, []);

    const handleClose = () => {
        if (confirmState?.onResolve) {
            confirmState.onResolve(false);
        }
        setConfirmState(null);
    };

    const handleConfirm = () => {
        if (confirmState?.onResolve) {
            confirmState.onResolve(true);
        }
        setConfirmState(null);
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            {confirmState && (
                <ConfirmDialog 
                    {...confirmState} 
                    onClose={handleClose} 
                    onConfirm={handleConfirm} 
                />
            )}
        </ConfirmContext.Provider>
    );
}

function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Ya, Lanjutkan', cancelText = 'Batal', variant = 'primary' }) {
    const isDanger = variant === 'danger';
    
    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={title} 
            size="sm"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>{cancelText}</Button>
                    <Button 
                        onClick={onConfirm} 
                        className={isDanger ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white border-transparent' : 'bg-[#4F46E5] hover:bg-[#4338CA] text-white border-transparent'}
                    >
                        {confirmText}
                    </Button>
                </>
            }
        >
            <div className="text-sm text-text-secondary">
                {message}
            </div>
        </Modal>
    );
}
