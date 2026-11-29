import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from '@inertiajs/react';

export default function Breadcrumb({ items = [] }) {
    if (!items || items.length === 0) return null;

    return (
        <nav className="flex items-center text-body-sm">
            {items.map((item, index) => {
                const isLast = index === items.length - 1;

                return (
                    <React.Fragment key={index}>
                        {isLast ? (
                            <span className="font-semibold text-text">
                                {item.label}
                            </span>
                        ) : (
                            <>
                                {item.href ? (
                                    <Link href={item.href} className="text-text-secondary hover:text-primary transition-colors">
                                        {item.label}
                                    </Link>
                                ) : (
                                    <span className="text-text-secondary">
                                        {item.label}
                                    </span>
                                )}
                                <span className="text-border-strong mx-1.5 flex-shrink-0">/</span>
                            </>
                        )}
                    </React.Fragment>
                );
            })}
        </nav>
    );
}
