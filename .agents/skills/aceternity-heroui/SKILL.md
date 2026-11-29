---
name: aceternity-heroui
description: Guidelines and patterns for implementing Aceternity UI and HeroUI style animated, dynamic components (FloatingNavbar, dynamic tabs, animated modal, smooth transitions) in React, Tailwind CSS, and Framer Motion.
---

# Aceternity UI & HeroUI Dynamic Components Guide

This skill provides best practices and reusable component patterns for building high-end, responsive, and animated user interfaces inspired by Aceternity UI and HeroUI.

## 1. Core Principles
- **Framer Motion Integration:** Use `framer-motion` for fluid state transitions, layout animations (`layoutId`), hover tabs, and scroll-direction awareness.
- **Dynamic Floating Navbar (`FloatingNav`):**
  - Tracks scroll direction using `useScroll` and `useMotionValueEvent`.
  - Disappears smoothly when scrolling down and reappears immediately with a subtle bounce/fade when scrolling up.
  - Floating pill aesthetic with glassmorphic backdrop blur (`backdrop-blur-md bg-white/80 border border-white/40`).
  - Active/hover indicator using `motion.span` with `layoutId="nav-pill"`.
  - Mobile drawer/overlay with staggered animation items.
- **HeroUI Interactive Elements:**
  - Dynamic pill badges with glowing dot indicators.
  - Smooth expandable cards, tab switchers, and tooltips.
  - Role-aware buttons with subtle elevation and micro-interactions.

## 2. Utility Helper (`cn`)
Standard utility for merging Tailwind classes:
```js
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
```

## 3. Dynamic Floating Navbar Pattern
```jsx
import React, { useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';

export const FloatingNav = ({ navItems, className }) => {
    const { scrollYProgress, scrollY } = useScroll();
    const [visible, setVisible] = useState(true);

    useMotionValueEvent(scrollY, "change", (current) => {
        if (typeof current === "number") {
            const direction = current - scrollY.getPrevious();
            if (scrollY.get() < 50) {
                setVisible(true);
            } else {
                if (direction < 0) {
                    setVisible(true);
                } else {
                    setVisible(false);
                }
            }
        }
    });

    return (
        <AnimatePresence mode="wait">
            <motion.div
                initial={{ opacity: 1, y: -100 }}
                animate={{ y: visible ? 0 : -100, opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.2 }}
                className="fixed top-4 inset-x-0 mx-auto z-50 ..."
            >
                {/* Navbar Content */}
            </motion.div>
        </AnimatePresence>
    );
};
```
