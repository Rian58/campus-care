import React from 'react';

export default function Pagination({ currentPage = 1, totalPages = 1, onPageChange, totalItems = 0, itemsPerPage = 10 }) {
    const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    const getPageNumbers = () => {
        const pages = [];
        if (totalPages <= 5) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            // Simplified pagination logic for showcase
            if (currentPage <= 3) {
                pages.push(1, 2, 3, 4, '...', totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
            } else {
                pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
            }
        }
        return pages;
    };

    return (
        <div className="flex items-center justify-between py-4">
            <div className="text-[13px] text-text-secondary">
                Menampilkan <span className="font-medium text-text">{startItem}–{endItem}</span> dari <span className="font-medium text-text">{totalItems}</span>
            </div>
            
            <div className="flex items-center gap-1.5">
                <button 
                    type="button"
                    onClick={() => onPageChange?.(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="px-3 py-1.5 text-sm font-medium border border-border rounded-md text-text bg-white hover:bg-surface-subtle disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    ‹ Sebelumnya
                </button>
                
                {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                        <span key={`dots-${index}`} className="px-2 py-1 text-text-muted">...</span>
                    ) : (
                        <button
                            key={`page-${page}`}
                            type="button"
                            onClick={() => onPageChange?.(page)}
                            className={`min-w-[32px] h-8 flex items-center justify-center rounded-md text-sm transition-colors ${
                                currentPage === page 
                                    ? 'bg-primary text-white font-semibold border border-primary' 
                                    : 'bg-white border border-border text-text hover:bg-surface-subtle'
                            }`}
                        >
                            {page}
                        </button>
                    )
                ))}

                <button 
                    type="button"
                    onClick={() => onPageChange?.(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="px-3 py-1.5 text-sm font-medium border border-border rounded-md text-text bg-white hover:bg-surface-subtle disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Berikutnya ›
                </button>
            </div>
        </div>
    );
}
