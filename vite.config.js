import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            ssr: 'resources/js/ssr.jsx',
            refresh: true,
        }),
        react(),
    ],
    optimizeDeps: {
        include: [
            'react',
            'react-dom',
            '@inertiajs/react',
            'lucide-react',
            '@headlessui/react',
            'framer-motion',
            'clsx',
            'tailwind-merge',
        ],
    },
    server: {
        warmup: {
            clientFiles: [
                './resources/js/app.jsx',
                './resources/js/Layouts/AuthenticatedLayout.jsx',
                './resources/js/Components/Sidebar.jsx',
                './resources/js/Components/TopHeader.jsx',
                './resources/js/Pages/Admin/Dashboard.jsx',
                './resources/js/Pages/Admin/ComplaintManagement.jsx',
                './resources/js/Pages/Admin/ComplaintDetail.jsx',
                './resources/js/Pages/Admin/CategoryManagement.jsx',
                './resources/js/Pages/Admin/UserAdminView.jsx',
                './resources/js/Pages/Admin/TechnicianManagement.jsx',
                './resources/js/Pages/Admin/Statistics.jsx',
                './resources/js/Pages/Student/Dashboard.jsx',
                './resources/js/Pages/Student/MyComplaints.jsx',
                './resources/js/Pages/Student/CreateComplaint.jsx',
                './resources/js/Pages/Student/ComplaintDetail.jsx',
                './resources/js/Pages/Student/Profile.jsx',
                './resources/js/Pages/Developer/Dashboard.jsx',
                './resources/js/Pages/Developer/UserDeveloperView.jsx',
            ],
        },
    },
});
