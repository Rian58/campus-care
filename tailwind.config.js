import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/**
 * CampusCare AI design tokens (source: DESIGN.md).
 *
 * Theme-aware colors (surface, border, text, *-tint, *-ink, neutral) resolve to
 * CSS variables declared in resources/css/app.css, so the same class works in
 * light and dark mode (toggle by adding `.dark` to <html>).
 * Brand scales (primary, secondary, success, warning, error) keep fixed 50-900
 * ramps; their DEFAULT/hover/active shades come from DESIGN.md.
 *
 * Variables are stored as space-separated RGB channels so Tailwind opacity
 * modifiers (e.g. `bg-primary/10`) keep working.
 */
const withVar = (name) => `rgb(var(${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',

    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#eef2ff',
                    100: '#e0e7ff',
                    200: '#c7d2fe',
                    500: '#4f46e5',
                    600: '#3b339a',
                    700: '#312b82',
                    800: '#262169',
                },
                // Indigo: focal action color. DEFAULT #4F46E5, hover #4338CA, active #3730A3.
                primary: {
                    DEFAULT: '#4F46E5',
                    50: '#EEF2FF',
                    100: '#E0E7FF',
                    200: '#C7D2FE',
                    300: '#A5B4FC',
                    400: '#818CF8',
                    500: '#6366F1',
                    600: '#4F46E5',
                    700: '#4338CA',
                    800: '#3730A3',
                    900: '#312E81',
                    hover: '#4338CA',
                    active: '#3730A3',
                    deep: '#3525CD', // Stitch "primary"
                    container: '#4F46E5',
                    'on-primary': '#FFFFFF',
                    'on-container': '#DAD7FF',
                    tint: withVar('--color-primary-tint'),
                    ink: withVar('--color-primary-ink'),
                },
                // Deep teal: institutional secondary. DEFAULT #0F766E, hover #115E59.
                secondary: {
                    DEFAULT: '#0F766E',
                    50: '#F0FDFA',
                    100: '#CCFBF1',
                    200: '#99F6E4',
                    300: '#5EEAD4',
                    400: '#2DD4BF',
                    500: '#14B8A6',
                    600: '#0D9488',
                    700: '#0F766E',
                    800: '#115E59',
                    900: '#134E4A',
                    hover: '#115E59',
                    container: '#99EFE5',
                    'on-secondary': '#FFFFFF',
                    'on-container': '#006F67',
                },
                // Emerald: Selesai / resolved / verified.
                success: {
                    DEFAULT: '#059669',
                    50: '#ECFDF5',
                    100: '#D1FAE5',
                    200: '#A7F3D0',
                    300: '#6EE7B7',
                    400: '#34D399',
                    500: '#10B981',
                    600: '#059669',
                    700: '#047857',
                    800: '#065F46',
                    900: '#064E3B',
                    tint: withVar('--color-success-tint'),
                    ink: withVar('--color-success-ink'),
                },
                // Amber: Diproses / in review / in progress.
                warning: {
                    DEFAULT: '#D97706',
                    50: '#FFFBEB',
                    100: '#FEF3C7',
                    200: '#FDE68A',
                    300: '#FCD34D',
                    400: '#FBBF24',
                    500: '#F59E0B',
                    600: '#D97706',
                    700: '#B45309',
                    800: '#92400E',
                    900: '#78350F',
                    tint: withVar('--color-warning-tint'),
                    ink: withVar('--color-warning-ink'),
                },
                // Red: Mendesak / urgent / critical / destructive.
                error: {
                    DEFAULT: '#DC2626',
                    50: '#FEF2F2',
                    100: '#FEE2E2',
                    200: '#FECACA',
                    300: '#FCA5A5',
                    400: '#F87171',
                    500: '#EF4444',
                    600: '#DC2626',
                    700: '#B91C1C',
                    800: '#991B1B',
                    900: '#7F1D1D',
                    tint: withVar('--color-error-tint'),
                    ink: withVar('--color-error-ink'),
                    'on-error': '#FFFFFF',
                    container: '#FFDAD6',
                    'on-container': '#93000A',
                },
                // Slate neutral ramp. Theme-aware: 50 is the lightest step in light mode and
                // the darkest in dark mode, so `bg-neutral-50` / `text-neutral-900` stay readable.
                neutral: {
                    DEFAULT: withVar('--color-neutral-500'),
                    50: withVar('--color-neutral-50'),
                    100: withVar('--color-neutral-100'),
                    200: withVar('--color-neutral-200'),
                    300: withVar('--color-neutral-300'),
                    400: withVar('--color-neutral-400'),
                    500: withVar('--color-neutral-500'),
                    600: withVar('--color-neutral-600'),
                    700: withVar('--color-neutral-700'),
                    800: withVar('--color-neutral-800'),
                    900: withVar('--color-neutral-900'),
                },
                // Surfaces: canvas (page), card (raised content), plus tonal container steps.
                surface: {
                    DEFAULT: withVar('--color-surface'), // page canvas
                    card: withVar('--color-surface-card'), // cards, modals, tables
                    subtle: withVar('--color-surface-subtle'), // table header, hover rows
                    muted: withVar('--color-surface-muted'), // ghost-button hover, inset zones
                    dim: withVar('--color-surface-dim'),
                    low: withVar('--color-surface-container-low'),
                    container: withVar('--color-surface-container'),
                    high: withVar('--color-surface-container-high'),
                    highest: withVar('--color-surface-container-highest'),
                    inverse: withVar('--color-surface-inverse'),
                    overlay: 'rgb(15 23 42 / 0.4)', // modal backdrop
                },
                // Border / stroke.
                border: {
                    DEFAULT: withVar('--color-border'), // #E2E8F0
                    strong: withVar('--color-border-strong'), // #CBD5E1
                    variant: withVar('--color-border-variant'), // #C7C4D8
                    focus: '#4F46E5',
                },
                // Text.
                text: {
                    DEFAULT: withVar('--color-text'), // primary #0F172A
                    secondary: withVar('--color-text-secondary'), // #64748B
                    muted: withVar('--color-text-muted'), // #94A3B8 (placeholders)
                    inverse: withVar('--color-text-inverse'),
                    link: withVar('--color-text-link'),
                },
            },

            fontFamily: {
                sans: ['"Plus Jakarta Sans"', 'Inter', ...defaultTheme.fontFamily.sans],
                serif: ['"Playfair Display"', ...defaultTheme.fontFamily.serif],
            },

            // Typography scale from DESIGN.md: [size, { lineHeight, letterSpacing, fontWeight }].
            fontSize: {
                display: ['36px', { lineHeight: '44px', letterSpacing: '-0.025em', fontWeight: '700' }],
                'display-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }],
                'headline-lg': ['30px', { lineHeight: '38px', letterSpacing: '-0.02em', fontWeight: '600' }],
                'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '600' }],
                'headline-md': ['20px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }],
                'headline-sm': ['16px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
                'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }],
                'body-md': ['14px', { lineHeight: '22px', letterSpacing: '0em', fontWeight: '400' }],
                'body-sm': ['12px', { lineHeight: '18px', letterSpacing: '0.01em', fontWeight: '400' }],
                'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '500' }],
                'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.02em', fontWeight: '600' }],
                'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.03em', fontWeight: '600' }],
            },

            // Radius scale from DESIGN.md plus component aliases.
            borderRadius: {
                sm: '0.25rem', // 4px
                DEFAULT: '0.5rem', // 8px
                md: '0.75rem', // 12px
                lg: '1rem', // 16px
                xl: '1.5rem', // 24px
                full: '9999px',
                card: '12px',
                btn: '8px',
                chip: '6px',
                input: '8px',
                modal: '16px',
            },

            boxShadow: {
                // Level 1: card & content blocks.
                card: '0 1px 3px 0 rgb(15 23 42 / 0.05), 0 1px 2px -1px rgb(15 23 42 / 0.05)',
                // Level 2: hovered cards, dropdown menus.
                'card-hover': '0 4px 6px -1px rgb(15 23 42 / 0.07), 0 2px 4px -2px rgb(15 23 42 / 0.05)',
                dropdown: '0 4px 6px -1px rgb(15 23 42 / 0.07), 0 2px 4px -2px rgb(15 23 42 / 0.05)',
                // Level 3: modals, slide-over drawers, alerts.
                modal: '0 20px 25px -5px rgb(15 23 42 / 0.1), 0 8px 10px -6px rgb(15 23 42 / 0.05)',
                // Input focus glow.
                focus: '0 0 0 3px rgb(79 70 229 / 0.15)',
                'focus-error': '0 0 0 3px rgb(220 38 38 / 0.15)',
            },

            maxWidth: {
                content: '1440px', // max page content bound
                form: '42rem', // 672px single-column forms (Buat Pengaduan)
                auth: '28rem', // 448px login / register card
                'modal-sm': '24rem',
                'modal-md': '32rem',
                'modal-lg': '42rem',
                'modal-xl': '56rem',
            },

            // Layout metrics and DESIGN.md spacing tokens.
            spacing: {
                sidebar: '260px', // fixed sidebar (desktop)
                header: '64px', // top bar height
                gutter: '1.5rem', // 24px (mobile: 1rem)
                'gutter-mobile': '1rem',
                margin: '2rem', // 32px (mobile: 1rem)
                'margin-mobile': '1rem',
            },

            minHeight: {
                input: '42px',
            },

            height: {
                'btn': '40px', // desktop button height (mobile: 44px)
                'btn-mobile': '44px',
                input: '42px',
            },

            screens: {
                // DESIGN.md: tablet 768-1023, desktop 1024+
                sm: '640px',
                md: '768px',
                lg: '1024px',
                xl: '1280px',
                '2xl': '1440px',
            },

            transitionDuration: {
                DEFAULT: '150ms',
            },
        },
    },

    plugins: [forms],
};
