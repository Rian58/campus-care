import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Button, buttonVariants } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import { MenuToggleIcon } from '@/Components/ui/menu-toggle-icon';
import { useScroll } from '@/Components/ui/use-scroll';
import { LayoutDashboard } from 'lucide-react';

const HELP_ROUTES = [
    '/pusat-bantuan',
    '/panduan-pengguna',
    '/faq',
    '/kontak',
    '/kebijakan-privasi',
    '/syarat-ketentuan',
    '/coming-soon',
];

export function Header({ auth, canLogin = true, canRegister = true, systemInfo = {} }) {
    const [open, setOpen] = React.useState(false);
    const scrolled = useScroll(15);
    const { url } = usePage();
    const currentPath = (url || '/').split('?')[0].split('#')[0];
    const isHome = currentPath === '/';
    const isHelpSection = HELP_ROUTES.some((prefix) => currentPath === prefix || currentPath.startsWith(`${prefix}/`));

    const links = [
        {
            label: 'Layanan',
            href: '#layanan',
        },
        {
            label: 'Cara Kerja',
            href: '#cara-kerja',
        },
        {
            label: 'Transparansi',
            href: '#transparansi',
        },
        {
            label: 'Testimoni',
            href: '#testimoni',
        },
        {
            label: 'Bantuan',
            href: '/pusat-bantuan',
            isRoute: true,
        },
    ];

    const resolveLinkHref = (link) => {
        if (link.isRoute) return link.href;
        return isHome ? link.href : `/${link.href}`;
    };

    React.useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }

        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    const getDashboardRoute = () => {
        if (!auth?.user) return route('login');
        const role = auth.user.role;
        if (role === 'developer') return route('developer.dashboard');
        if (role === 'admin') return route('admin.dashboard');
        return route('student.dashboard');
    };

    return (
        <header
            className={cn(
                'fixed top-0 left-0 right-0 z-50 flex justify-center w-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none',
                scrolled ? 'pt-3 px-4' : 'pt-0 px-0'
            )}
        >
            <nav
                className={cn(
                    'pointer-events-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-between',
                    scrolled
                        ? 'w-full max-w-4xl md:rounded-full bg-white/90 supports-[backdrop-filter]:bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-lg shadow-slate-900/5 px-4 md:px-5 h-12'
                        : 'w-full max-w-7xl mx-auto rounded-none bg-white/95 supports-[backdrop-filter]:bg-white/85 backdrop-blur-md border-b border-slate-200/60 px-4 sm:px-8 h-16 shadow-none'
                )}
            >
                {/* Brand Logo */}
                {isHome ? (
                    <a href="#beranda" className="flex items-center gap-2.5 shrink-0 group">
                        <div className="w-7 h-7 rounded-lg bg-brand-700 text-white flex items-center justify-center font-extrabold text-xs shadow-xs transition-transform group-hover:scale-105">
                            C
                        </div>
                        <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900">
                            CampusCare <span className="text-brand-600">AI</span>
                        </span>
                    </a>
                ) : (
                    <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
                        <div className="w-7 h-7 rounded-lg bg-brand-700 text-white flex items-center justify-center font-extrabold text-xs shadow-xs transition-transform group-hover:scale-105">
                            C
                        </div>
                        <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900">
                            CampusCare <span className="text-brand-600">AI</span>
                        </span>
                    </Link>
                )}

                {/* Desktop Nav Links & Auth Buttons */}
                <div className="hidden items-center gap-1.5 md:flex">
                    {links.map((link, i) => {
                        const targetHref = resolveLinkHref(link);
                        const isActiveLink = link.isRoute && isHelpSection;
                        const linkClasses = cn(
                            buttonVariants({ variant: 'ghost', size: 'sm' }),
                            'text-xs font-semibold transition-colors',
                            isActiveLink
                                ? 'text-brand-700 bg-brand-50/70'
                                : 'text-slate-600 hover:text-slate-900',
                        );

                        return link.isRoute || !isHome ? (
                            <Link key={i} className={linkClasses} href={targetHref}>
                                {link.label}
                            </Link>
                        ) : (
                            <a key={i} className={linkClasses} href={targetHref}>
                                {link.label}
                            </a>
                        );
                    })}

                    <div className="h-4 w-px bg-slate-200 mx-2" />

                    {auth?.user ? (
                        <Link 
                            href={getDashboardRoute()}
                            className={cn(buttonVariants({ variant: 'default', size: 'sm' }), "text-xs font-semibold flex items-center gap-1.5 shadow-xs")}
                        >
                            <LayoutDashboard size={13} />
                            <span>Dashboard</span>
                        </Link>
                    ) : (
                        <div className="flex items-center gap-2">
                            {canLogin && (
                                <Link 
                                    href={route('login')}
                                    className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), "text-xs font-semibold text-slate-700 hover:text-brand-700")}
                                >
                                    Masuk
                                </Link>
                            )}
                            {canRegister && (
                                <Link 
                                    href={route('register')}
                                    className={cn(buttonVariants({ variant: 'default', size: 'sm' }), "text-xs font-semibold shadow-xs")}
                                >
                                    Daftar Akun
                                </Link>
                            )}
                        </div>
                    )}
                </div>

                {/* Mobile Hamburger Toggle */}
                <Button 
                    size="icon" 
                    variant="outline" 
                    onClick={() => setOpen(!open)} 
                    className="md:hidden h-9 w-9 rounded-lg"
                    aria-label="Toggle Navigation Menu"
                >
                    <MenuToggleIcon open={open} className="size-4 text-slate-700" duration={300} />
                </Button>
            </nav>

            {/* Mobile Fullscreen Drawer */}
            <div
                className={cn(
                    'pointer-events-auto bg-white/95 backdrop-blur-xl fixed top-16 right-0 bottom-0 left-0 z-50 flex flex-col overflow-y-auto border-y border-slate-200 md:hidden',
                    open ? 'block' : 'hidden',
                )}
            >
                <div
                    data-slot={open ? 'open' : 'closed'}
                    className={cn(
                        'data-[slot=open]:animate-in data-[slot=open]:zoom-in-95 data-[slot=closed]:animate-out data-[slot=closed]:zoom-out-95 ease-out',
                        'flex min-h-full w-full flex-col justify-between gap-y-4 p-5',
                    )}
                >
                    <div className="grid gap-y-2">
                        {links.map((link) => {
                            const targetHref = resolveLinkHref(link);
                            const isActiveLink = link.isRoute && isHelpSection;
                            const mobileClasses = cn(
                                buttonVariants({
                                    variant: 'ghost',
                                    className: cn(
                                        'justify-start text-sm font-semibold',
                                        isActiveLink ? 'text-brand-700 bg-brand-50/70' : 'text-slate-700',
                                    ),
                                }),
                            );

                            return link.isRoute || !isHome ? (
                                <Link
                                    key={link.label}
                                    onClick={() => setOpen(false)}
                                    className={mobileClasses}
                                    href={targetHref}
                                >
                                    {link.label}
                                </Link>
                            ) : (
                                <a
                                    key={link.label}
                                    onClick={() => setOpen(false)}
                                    className={mobileClasses}
                                    href={targetHref}
                                >
                                    {link.label}
                                </a>
                            );
                        })}
                    </div>

                    <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
                        {auth?.user ? (
                            <Link 
                                href={getDashboardRoute()}
                                className={cn(buttonVariants({ variant: 'default' }), 'w-full text-center flex items-center justify-center gap-2')}
                            >
                                <LayoutDashboard size={14} />
                                <span>Buka Dashboard ({auth.user.role})</span>
                            </Link>
                        ) : (
                            <>
                                {canLogin && (
                                    <Link 
                                        href={route('login')}
                                        className={cn(buttonVariants({ variant: 'outline' }), 'w-full text-center')}
                                    >
                                        Masuk
                                    </Link>
                                )}
                                {canRegister && (
                                    <Link 
                                        href={route('register')}
                                        className={cn(buttonVariants({ variant: 'default' }), 'w-full text-center')}
                                    >
                                        Daftar Akun Baru
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
