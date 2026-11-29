import React from 'react';
import { Head } from '@inertiajs/react';
import { Header } from '@/Components/ui/header-2';
import HeroSection from '@/Components/Landing/HeroSection';
import FeatureCardsSection from '@/Components/Landing/FeatureCardsSection';
import WorkflowDiagramSection from '@/Components/Landing/WorkflowDiagramSection';
import TechBackboneSection from '@/Components/Landing/TechBackboneSection';
import TestimonialsSection from '@/Components/Landing/TestimonialsSection';
import CtaBanner from '@/Components/Landing/CtaBanner';
import LandingFooter from '@/Components/Landing/LandingFooter';

export default function Landing({
    auth,
    canLogin = true,
    canRegister = true,
    stats = {},
    trend = [],
    recentReports = [],
    categories = [],
    categoryBreakdown = [],
    slaMatrix = [],
    systemInfo = {},
}) {
    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-brand-600 selection:text-white overflow-x-hidden">
            <Head>
                <title>{`${systemInfo.app_name || 'CampusCare AI'} — Pengaduan Fasilitas Terpadu UPS Tegal`}</title>
                <meta
                    name="description"
                    content="Sistem informasi pengaduan fasilitas kampus terpadu dengan integrasi Artificial Intelligence untuk Universitas Pancasakti Tegal."
                />
            </Head>

            {/* 1. FLOATING NAVBAR */}
            <Header
                auth={auth}
                canLogin={canLogin}
                canRegister={canRegister}
                systemInfo={systemInfo}
            />

            {/* 2. HERO SECTION (2-Kolom: Teks & CTA + Mockup Simulasi AI) */}
            <HeroSection
                auth={auth}
                canLogin={canLogin}
                canRegister={canRegister}
                systemInfo={systemInfo}
                stats={stats}
            />

            {/* 3. CAKUPAN LAYANAN (4 Kartu Kategori Fasilitas) */}
            <FeatureCardsSection auth={auth} />

            {/* 4. ALUR PRAKTIS 4 LANGKAH (Simple Solutions) */}
            <WorkflowDiagramSection auth={auth} />

            {/* 5. STANDAR LAYANAN & METRIK KAMPUS (SLA & Transparansi) */}
            <TechBackboneSection slaMatrix={slaMatrix} />

            {/* 6. SUARA CIVITAS AKADEMIKA (Testimoni Singkat) */}
            <TestimonialsSection />

            {/* 7. CTA BANNER AJAKAN LAPOR */}
            <CtaBanner
                auth={auth}
                canRegister={canRegister}
            />

            {/* 8. FOOTER BERSIH & MINIMALIS */}
            <LandingFooter
                systemInfo={systemInfo}
            />
        </div>
    );
}
