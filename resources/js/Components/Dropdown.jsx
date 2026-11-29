import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown } from 'lucide-react';

/**
 * Dropdown Component dengan Portal rendering.
 *
 * Render popover via createPortal ke document.body untuk mencegah clipping
 * dari parent yang memiliki overflow:hidden. Position di-throttle via
 * requestAnimationFrame agar tidak trigger reflow berulang saat scroll.
 *
 * @param {Array}    options     - Array of { value, label }
 * @param {any}      value       - Nilai terpilih
 * @param {Function} onChange    - Callback ketika opsi dipilih
 * @param {string}   placeholder - Teks placeholder
 * @param {string}   className   - Class tambahan
 */
export default function Dropdown({
    options = [],
    value,
    onChange,
    placeholder = 'Select an option',
    className = '',
}) {
    const [isOpen, setIsOpen]         = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [coords, setCoords]         = useState({ top: 0, left: 0, width: 0, maxHeight: 256 });

    const triggerRef     = useRef(null);
    const menuRef        = useRef(null);
    const searchInputRef = useRef(null);
    const rafRef         = useRef(null);

    // Memoize filtered options agar tidak dihitung ulang saat re-render yang tidak berkaitan
    const filteredOptions = useMemo(() =>
        options.filter(opt =>
            (opt?.label ?? '').toLowerCase().includes(searchTerm.toLowerCase())
        ),
        [options, searchTerm],
    );

    const selectedOption = useMemo(() =>
        options.find(opt => String(opt?.value ?? '') === String(value ?? '')),
        [options, value],
    );

    /**
     * Hitung posisi dropdown dan simpan ke state.
     * Di-throttle dengan requestAnimationFrame agar tidak menyebabkan
     * reflow berlebihan saat event scroll/resize dipicu berulang.
     */
    const schedulePositionUpdate = useCallback(() => {
        if (rafRef.current) return; // sudah ada frame yang di-schedule
        rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;
            if (!triggerRef.current) return;

            const rect          = triggerRef.current.getBoundingClientRect();
            const viewportH     = window.innerHeight;
            const viewportW     = window.innerWidth;

            if (rect.width === 0 && rect.height === 0) return;

            const spaceBelow  = viewportH - rect.bottom;
            const spaceAbove  = rect.top;
            const openUpwards = spaceBelow < 220 && spaceAbove > spaceBelow;

            const maxHeight = Math.min(260, Math.max(120,
                openUpwards ? spaceAbove - 16 : spaceBelow - 16,
            ));

            const top  = openUpwards ? Math.max(8, rect.top - maxHeight - 4) : rect.bottom + 4;
            const left = Math.max(8, Math.min(rect.left, viewportW - rect.width - 8));

            setCoords({ top, left, width: rect.width, maxHeight });
        });
    }, []);

    const handleToggle = useCallback(() => {
        if (!isOpen) schedulePositionUpdate();
        setIsOpen(prev => !prev);
    }, [isOpen, schedulePositionUpdate]);

    const handleSelect = useCallback((optValue) => {
        onChange(optValue);
        setIsOpen(false);
        setSearchTerm('');
    }, [onChange]);

    // Reposisi saat scroll / resize (hanya saat dropdown terbuka)
    useEffect(() => {
        if (!isOpen) return;

        schedulePositionUpdate();

        const handleEvent = (e) => {
            // Abaikan scroll di dalam list dropdown sendiri
            if (menuRef.current?.contains(e.target)) return;
            schedulePositionUpdate();
        };

        window.addEventListener('scroll', handleEvent, { passive: true, capture: true });
        window.addEventListener('resize', handleEvent, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleEvent, { capture: true });
            window.removeEventListener('resize', handleEvent);
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
                rafRef.current = null;
            }
        };
    }, [isOpen, schedulePositionUpdate]);

    // Tutup saat klik di luar atau tekan Escape
    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (e) => {
            if (
                !triggerRef.current?.contains(e.target) &&
                !menuRef.current?.contains(e.target)
            ) {
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    // Focus search input saat dropdown terbuka
    useEffect(() => {
        if (isOpen) {
            searchInputRef.current?.focus({ preventScroll: true });
        }
    }, [isOpen]);

    return (
        <div className={`relative w-full ${className}`.trim()} ref={triggerRef}>
            <button
                type="button"
                onClick={handleToggle}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                className="w-full bg-white text-text border border-border rounded-lg h-[42px] px-[14px] flex items-center justify-between transition-shadow focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-[14px]"
            >
                <span className={`truncate ${selectedOption ? 'text-text' : 'text-text-secondary'}`}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <ChevronDown
                    size={16}
                    className={`text-text-secondary shrink-0 ml-2 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {isOpen && typeof document !== 'undefined' && createPortal(
                <div
                    ref={menuRef}
                    role="listbox"
                    style={{
                        position:  'fixed',
                        top:       `${coords.top}px`,
                        left:      `${coords.left}px`,
                        width:     `${coords.width}px`,
                        maxHeight: `${coords.maxHeight}px`,
                        zIndex:    9999,
                    }}
                    className="bg-white border border-border rounded-lg shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-100"
                >
                    <div className="p-2 border-b border-border flex items-center gap-2 shrink-0 bg-white">
                        <Search size={16} className="text-text-secondary ml-1 shrink-0" />
                        <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Cari..."
                            className="w-full bg-transparent border-none p-1 text-[13px] focus:ring-0 focus:outline-none text-text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <ul className="overflow-y-auto p-1 text-[13px] flex-1" role="listbox">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt) => {
                                const isSelected = String(value ?? '') === String(opt.value ?? '');
                                return (
                                    <li
                                        key={opt.value}
                                        role="option"
                                        aria-selected={isSelected}
                                        className={`px-3 py-2 cursor-pointer rounded-md transition-colors ${
                                            isSelected
                                                ? 'bg-primary-tint text-primary font-semibold'
                                                : 'text-text hover:bg-surface-subtle'
                                        }`}
                                        onClick={() => handleSelect(opt.value)}
                                    >
                                        {opt.label}
                                    </li>
                                );
                            })
                        ) : (
                            <li className="px-3 py-4 text-center text-text-secondary text-[13px]">
                                Tidak ditemukan
                            </li>
                        )}
                    </ul>
                </div>,
                document.body,
            )}
        </div>
    );
}
