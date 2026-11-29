import { usePage } from '@inertiajs/react';

export function usePortalLabel() {
    const { url } = usePage();
    
    if (url.startsWith('/developer')) return 'Developer Portal';
    if (url.startsWith('/admin')) return 'Admin Portal';
    if (url.startsWith('/student')) return 'Portal Mahasiswa';
    return 'Portal';
}
