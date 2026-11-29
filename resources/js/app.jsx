import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { ToastProvider } from '@/Components/Toast';
import { ConfirmProvider } from '@/Components/ConfirmDialog';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Pastikan cache prefetch klien dibersihkan setiap selesai mutasi data (POST/PUT/PATCH/DELETE)
router.on('finish', (event) => {
    if (event.detail?.visit?.method && event.detail.visit.method !== 'get') {
        router.flushAll();
    }
});

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const WrappedApp = (
            <ToastProvider>
                <ConfirmProvider>
                    <App {...props} />
                </ConfirmProvider>
            </ToastProvider>
        );

        if (import.meta.env.SSR) {
            hydrateRoot(el, WrappedApp);
            return;
        }

        createRoot(el).render(WrappedApp);
    },
    progress: {
        delay: 150,
        color: '#4F46E5',
        showSpinner: false,
    },
});
