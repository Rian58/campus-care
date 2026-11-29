# Design System: CampusCare AI Platform

## 1. Color Tokens

### Primary Palette
- **Primary:** `#3525cd`
- **On-Primary:** `#ffffff`
- **Primary Container:** `#4f46e5`
- **On-Primary Container:** `#dad7ff`

### Secondary & Tertiary Palette
- **Secondary:** `#006a63`
- **On-Secondary:** `#ffffff`
- **Secondary Container:** `#99efe5`
- **On-Secondary Container:** `#006f67`
- **Tertiary:** `#005338`
- **On-Tertiary:** `#ffffff`
- **Tertiary Container:** `#006e4c`
- **On-Tertiary Container:** `#7df1bd`

### Surface & Neutral Palette (Light Mode)
- **Background / Canvas:** `#f8f9ff` (Slate 50)
- **Surface / Card:** `#ffffff` (Pure White)
- **Surface Container Highest:** `#d3e4fe`
- **On-Surface (Text Primary):** `#0b1c30` (Slate 900)
- **On-Surface Variant (Text Secondary):** `#464555` (Slate 500)
- **Outline (Border):** `#777587`
- **Outline Variant:** `#c7c4d8`

*(Note: Dark mode tokens follow standard inversion logic based on the primary hex values, maintaining accessible contrast ratios).*

### Semantic / Feedback Colors
- **Error:** `#ba1a1a`
- **On-Error:** `#ffffff`
- **Error Container:** `#ffdad6`
- **On-Error Container:** `#93000a`

---

## 2. Typography Scale
**Font Family:** Inter (with tabular numbers `font-variant-numeric: tabular-nums` for metrics)

| Level | Size | Weight | Line Height | Letter Spacing |
| --- | --- | --- | --- | --- |
| **Display** | 36px | 700 (Bold) | 44px | -0.025em |
| **Display Mobile** | 28px | 700 (Bold) | 36px | -0.02em |
| **Headline Lg** | 30px | 600 (Semibold) | 38px | -0.02em |
| **Headline Lg Mobile** | 24px | 600 (Semibold) | 32px | -0.015em |
| **Headline Md** | 20px | 600 (Semibold) | 28px | -0.015em |
| **Headline Sm** | 16px | 600 (Semibold) | 24px | -0.01em |
| **Body Lg** | 16px | 400 (Regular) | 26px | 0em |
| **Body Md** | 14px | 400 (Regular) | 22px | 0em |
| **Body Sm** | 12px | 400 (Regular) | 18px | 0.01em |
| **Label Lg** | 14px | 500 (Medium) | 20px | 0.005em |
| **Label Md** | 12px | 600 (Semibold) | 16px | 0.02em |
| **Label Sm** | 11px | 600 (Semibold) | 14px | 0.03em |

---

## 3. Spacing System
Built upon an 8-point spatial system.

- **space-xs:** 0.25rem (4px)
- **space-sm:** 0.5rem (8px)
- **space-md:** 1rem (16px)
- **space-lg:** 1.5rem (24px)
- **space-xl:** 2rem (32px)
- **gutter:** 1.5rem (24px) - *Mobile: 1rem (16px)*
- **margin:** 2rem (32px) - *Mobile: 1rem (16px)*

---

## 4. Border Radius
- **sm:** 0.25rem (4px)
- **DEFAULT (md):** 0.5rem (8px) - *For controls, inputs, buttons*
- **lg:** 1rem (16px) - *For nested modules, inner data zones*
- **xl:** 1.5rem (24px) - *For primary cards, modals, slide-overs*
- **full:** 9999px - *For badges, chips, avatars*

---

## 5. Shadows & Elevation
- **Level 0 (Canvas Base):** Zero elevation.
- **Level 1 (Card & Content Blocks):** 1px solid `#E2E8F0` border + `box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)`
- **Level 2 (Hovered Cards & Menus):** 1px solid `#CBD5E1` border + `box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)`
- **Level 3 (Modals, Slide-over Drawers):** `box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.05)`. Backdrops use `rgba(15, 23, 42, 0.4)` with `backdrop-filter: blur(4px)`.

---

## 6. Layout Structure
- **Max Content Width:** 1440px
- **Sidebar Width:** Fixed at 260px (Desktop)
- **Header Height:** ~64px (implied standard for this layout)
- **Grid (Desktop):** 12-column fluid grid, 24px gutter.
- **Grid (Tablet 768-1023px):** 8-column fluid grid, 16px gutter. Secondary panels collapse.
- **Grid (Mobile <768px):** 4-column fluid grid, 16px gutter. Table views become stacked cards.

---

## 7. Component Patterns

### Buttons
- **Primary:** Background `#4F46E5`, text `#FFFFFF`, rounded-md (8px). Hover: `#4338CA`. Active: `#3730A3`. Focus-visible: 2px offset ring `#4F46E5`. Height: 40px (Desktop), 44px (Mobile).
- **Secondary:** Background `#0F766E`, text `#FFFFFF`, rounded-md. Hover: `#115E59`.
- **Outline / Ghost:** Transparent background, 1px solid `#E2E8F0` border, text `#0F172A`. Hover: background `#F1F5F9`.

### Cards (Kartu Aduan)
- Background `#FFFFFF`, border 1px solid `#E2E8F0`, rounded-xl (24px), padding `space-lg` (24px).
- Top: Tracking code (`label-md` Slate 500) and status chip.
- Middle: Title (`headline-sm` Slate 900), description (`body-md` Slate 500, clamped to 2 lines).
- Bottom: Icon-tagged location and timestamp.

### Input Fields
- Surface `#FFFFFF`, border 1px solid `#E2E8F0`, text `#0F172A`, rounded-md (8px).
- Height: 42px, Padding: `8px 12px`.
- Focus: Border `#4F46E5` + glow `box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.15)`.
- Error: Border `#DC2626` with `body-sm` helper text.

### Checkboxes & Radio Buttons
- **Checkbox:** 18x18px, rounded 4px, border 1.5px solid `#CBD5E1`. Selected: background `#4F46E5`.
- **Radio:** 18x18px, circular, border 1.5px solid `#CBD5E1`. Selected: 5px solid `#4F46E5` border with `#FFFFFF` dot.

### Tables
- **Header:** Background `#F8FAFC`, uppercase `label-sm` Slate 500, bottom border 1px solid `#E2E8F0`.
- **Rows:** Background `#FFFFFF`, hover `#F8FAFC`, padding `14px 16px`, text `body-md`.

---

## 8. Status Badge Color Mappings
Constructed with `label-sm` weight, `rounded-full` (pill), padding `4px 10px`, inline-flex with a 6px status dot.

- **Baru (New/Triaged):**
  - Text: `#4338CA`
  - Background: `#EEF2FF`
  - Dot: `#4F46E5`
- **Dalam Tinjauan / Proses (In Review/Progress):**
  - Text: `#B45309`
  - Background: `#FEF3C7`
  - Dot: `#D97706`
- **Selesai (Resolved/Verified):**
  - Text: `#047857`
  - Background: `#ECFDF5`
  - Dot: `#059669`
- **Darurat / Prioritas Tinggi (Urgent/Critical):**
  - Text: `#B91C1C`
  - Background: `#FEF2F2`
  - Dot: `#DC2626`

---

## 9. Icons
- **Library:** Lucide Icons (standard implementation for modern React/Tailwind stacks).
