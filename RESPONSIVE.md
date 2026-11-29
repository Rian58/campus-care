# CampusCare AI Responsive Design Guide

This file defines the responsive design standards for the entire CampusCare AI project. It MUST be referenced in every future build prompt.

═══════════════════════════════════════════════
## BREAKPOINT STANDARD (Tailwind)
═══════════════════════════════════════════════
- default: < 640px (mobile) — 1 column layouts
- md: 640px+ (tablet) — 2 column layouts allowed
- lg: 1024px+ (desktop) — full multi-column, sidebar fixed

**Rule**: Mobile-first. Always write mobile classes first, then add lg: prefixed classes for desktop.

═══════════════════════════════════════════════
## COMPONENT RESPONSIVE BEHAVIOR
═══════════════════════════════════════════════

### 1. SIDEBAR (240px on desktop)
- lg: fixed left, width 240px, always visible
- < lg: hidden by default, opens as drawer
  - Hamburger button in TopHeader toggles drawer
  - Drawer: fixed left, width 280px, slides in from left with overlay bg rgba(15,23,42,0.5)
  - Close: X button, click overlay, or ESC key
  - Lock body scroll when drawer open

### 2. TOP HEADER (64px height)
- lg: breadcrumb left + bell + user chip right
- < lg: hamburger + logo left, avatar only right (hide breadcrumb, bell, name text)

### 3. GRID LAYOUTS
- Stat cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-4
- Feature cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Content + sidebar layout: flex-col lg:flex-row

### 4. DATA TABLE
- lg: standard table (all columns visible)
- < lg: card view — each row becomes a card with label-value pairs stacked vertically
- Implementation: create `<ResponsiveTable>` component that renders table on lg+ and cards on mobile

### 5. MODAL
- lg: max-width 520px, centered, rounded 12px
- < lg: full screen (inset-0), no border radius, no margin

### 6. AUTH SPLIT SCREEN (Login/Register)
- lg: form left (flex-1) + info panel right (560px)
- < lg: form only, info panel hidden (hidden lg:block)
- Form container: padding px-6 lg:px-10

### 7. PADDING
- Main content: p-4 lg:p-8
- Card padding: p-4 lg:p-5
- Section vertical gap: 16px lg:24px

### 8. FONT SIZES (fluid)
- H1: 20px lg:24px
- H2: 15px lg:16px
- Hero title (landing): 28px lg:40px
- Body: 14px (same both)
- Stat number: 24px lg:28px

### 9. LANDING PAGE
- Header: hide nav center on mobile, replace with hamburger that opens drawer
- Hero: text-3xl lg:text-5xl, padding px-6 lg:px-10
- Stats: grid-cols-2 lg:grid-cols-4
- Fitur cards: grid-cols-1 lg:grid-cols-3
- Cara Kerja steps: grid-cols-2 lg:grid-cols-4
- CTA banner: mx-4 lg:mx-10
- Footer: grid-cols-1 md:grid-cols-2 lg:grid-cols-4

═══════════════════════════════════════════════
## TESTING REQUIREMENTS
═══════════════════════════════════════════════
Every screen must be tested at:
- 375px (iPhone SE)
- 390px (iPhone 14)
- 768px (iPad portrait)
- 1024px (iPad landscape / small laptop)
- 1440px (desktop)

**Rule**: No horizontal scroll at any breakpoint. No element overlapping. No text overflow.

═══════════════════════════════════════════════
## VALIDATION RULE
═══════════════════════════════════════════════
Before declaring a screen "done", check:
1. Resize browser to 375px — layout stacks properly?
2. All buttons still clickable (min 44×44px tap target)?
3. Tables convert to cards?
4. Sidebar becomes drawer?
5. Modals full-screen?
6. No horizontal scrollbar?
7. Text readable (min 14px)?

If any check fails, screen is NOT done.
