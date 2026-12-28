# STYLE.md — Touch Care Frontend Styling Guide

This file locks down the visual design rules for **Touch Care** so every public, customer, and admin page feels like one cohesive, calm, modern salon website. Use **Tailwind CSS v4** utility classes mapped to these exact tokens—do not invent random colors, fonts, or inconsistent spacing per page.

---

## 1. Brand Personality

- **Feel:** Warm, calm, clean, welcoming, and trustworthy (boutique salon, not flashy/neon tech).
- **Priority:** Effortless reading and booking on both mobile phones and desktop screens.
- **Simplicity:** Generous whitespace, soft warm surfaces, crisp dark text, and one restrained accent color.

---

## 2. Color Palette (Tailwind v4 `@theme` Tokens)

Define these semantic tokens once in `frontend/touch/src/index.css` using Tailwind CSS v4 `@theme`:

| Token / Role | Hex | Usage |
|---|---|---|
| `cream` (Page Canvas) | `#FAF8F5` | Default app background across all pages |
| `surface` (Cards & Modals) | `#FFFFFF` | Cards, forms, tables, navbar, modals |
| `sand` (Subtle Surface) | `#F2ECE6` | Hover fills, table headers, secondary strips, disabled chips |
| `border` (Dividers & Strokes) | `#E6DFD7` | Card borders, input borders, dividers |
| `ink` (Primary Text) | `#1F1D1B` | Headings, body text, prices, primary labels |
| `ink-muted` (Secondary Text) | `#655D56` | Descriptions, helper text, metadata, captions |
| `brand` (Primary Accent) | `#9D4E5A` | Primary CTA buttons, active links, selected slot/tab |
| `brand-dark` (Hover Accent) | `#823D48` | Hover/active state for primary brand buttons |
| `brand-soft` (Tint Surface) | `#F9EFF0` | Soft accent backgrounds, AI Advisor callouts, active badges |

### Semantic Status Colors
Keep status pills soft, readable, and high-contrast:

| State | Background | Text | Border |
|---|---|---|---|
| `booked` / Upcoming | `#FEF6E7` (soft amber) | `#9A5B13` | `#F5DFB0` |
| `completed` / Active / Success | `#EDF7F1` (soft sage) | `#226341` | `#C7E6D3` |
| `cancelled` / Error / Danger | `#FDF0F0` (soft rose-red) | `#9B2C2C` | `#F4CCCC` |
| `inactive` / Disabled / Past | `#F2ECE6` (sand) | `#655D56` | `#E6DFD7` |

**Color Rules:**
- **Light mode only** for v1 (remove the Vite template's automatic dark-mode media query so colors never flip unexpectedly).
- Use `brand` (`#9D4E5A`) sparingly for primary actions and highlights—avoid coloring large page sections heavy dark rose.
- Maintain WCAG AA text contrast (`≥ 4.5:1` for normal text).

---

## 3. Typography

Load two clean Google Fonts in `frontend/touch/index.html` with sensible system fallbacks:

- **Headings (`font-serif`):** `Playfair Display`, fallback `Georgia, serif` — used **only** for hero titles, page headings (`h1`), and major section headings (`h2`).
- **UI & Body (`font-sans`):** `Inter`, fallback `system-ui, -apple-system, sans-serif` — used for body copy, buttons, forms, navigation, tables, prices, dates, and cards.

### Type Scale
| Element | Mobile | Desktop | Weight | Line Height |
|---|---|---|---|---|
| Hero `h1` | `text-3xl` (30px) | `text-5xl` (48px) | `font-semibold` | `leading-tight` |
| Page `h1` | `text-2xl` (24px) | `text-3xl` (30px) | `font-semibold` | `leading-tight` |
| Section `h2` | `text-xl` (20px) | `text-2xl` (24px) | `font-semibold` | `leading-snug` |
| Card Title `h3` | `text-lg` (18px) | `text-lg` (18px) | `font-semibold` (`font-sans`) | `leading-snug` |
| Body Copy | `text-sm`–`text-base` | `text-base` (16px) | `font-normal` | `leading-relaxed` |
| Helper / Meta | `text-sm` (14px) | `text-sm` (14px) | `font-normal` | `leading-normal` |
| Badge / Label | `text-xs` (12px) | `text-xs` (12px) | `font-medium` | `leading-none` |

- Format prices cleanly with the rupee symbol and `tabular-nums` (e.g., `₹1,200`) so columns align neatly.

---

## 4. Layout, Spacing & Shape

- **Max page width:** `max-w-6xl mx-auto px-4 sm:px-6 lg:px-8` for standard pages; `max-w-md` or `max-w-lg` for centered auth forms (`Login`, `Register`).
- **Page vertical padding:** `py-8 sm:py-12`.
- **Section spacing:** `space-y-8` or `mb-10` between major blocks.
- **Card internal padding:** `p-5 sm:p-6`.
- **Grid gaps:** `gap-4 sm:gap-6` (service cards: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`; slot picker buttons: `grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3`).
- **Border radius:**
  - Cards & modals: `rounded-2xl` (16px)
  - Buttons, inputs, alerts, slot buttons: `rounded-xl` (12px)
  - Status badges & filter chips: `rounded-full`
- **Elevation:** Prefer crisp `1px` borders (`border border-stone-border`) with subtle shadows (`shadow-sm` on cards, `shadow-md` on dropdowns/modals). Avoid heavy drop shadows.

---

## 5. Core Component Rules

| Component | Standard Styling |
|---|---|
| **Navbar** | Sticky top, `bg-white/95 backdrop-blur border-b border-stone-border`, height `64px` (`h-16`), mobile menu toggle with Lucide icons. |
| **Primary Button** | `bg-brand hover:bg-brand-dark text-white font-medium px-5 py-2.5 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed`. Min touch height `44px` on mobile. |
| **Secondary Button** | `bg-white hover:bg-sand text-ink border border-stone-border font-medium px-5 py-2.5 rounded-xl transition`. |
| **Danger Button** | `bg-white hover:bg-[#FDF0F0] text-[#9B2C2C] border border-[#F4CCCC] font-medium px-4 py-2 rounded-xl transition`. |
| **Form Inputs & Textareas** | Full width, `bg-white border border-stone-border rounded-xl px-4 py-2.5 text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand`. Always show a visible `<label>` above every field and inline error text below in `#9B2C2C`. |
| **Service Card** | `bg-white border border-stone-border rounded-2xl p-6 flex flex-col justify-between gap-4`. Displays category pill, name, short description, `30 min` meta, price (`₹`), and primary **Book** action at bottom. |
| **Slot Button** | Clear selectable tile: Default (`bg-white border-stone-border hover:border-brand`), Selected (`bg-brand text-white border-brand`), Disabled/Booked (`bg-sand text-ink-muted opacity-60 cursor-not-allowed line-through`). Always display IST time (`10:00 AM`). |
| **Status Badge** | Pill (`px-2.5 py-1 rounded-full text-xs font-medium border`), using the semantic status colors above. |
| **Tables (Admin)** | Wrapped in `overflow-x-auto` card container so mobile viewports scroll horizontally instead of breaking layout. Header row uses `bg-sand text-ink-muted text-xs uppercase tracking-wide`. |
| **Confirm Dialog** | Centered modal on a soft dark overlay (`bg-black/40`), clear title, plain-language consequence, **Cancel** (secondary) and **Confirm** (primary/danger) buttons. |
| **Loading / Empty / Error** | Always include all three states on data-fetching views. Use `Loader2` spinning icon from Lucide, calm centered empty messages with a helpful next-step button, and inline alert banners for errors. |

---

## 6. Icons, Imagery & Responsiveness

- **Icons:** Use **Lucide React** exclusively (`size={18}` or `size={20}`, `strokeWidth={1.75}`). Do not mix icon libraries or rely on emojis for UI chrome.
- **Mobile-first:** Design for `375px` width first, then enhance at `sm:` (640px), `md:` (768px), and `lg:` (1024px). Ensure zero horizontal page overflow.
- **Touch targets:** Keep buttons, slot tiles, and nav links comfortable to tap (`≥ 40–44px` tall on mobile).
- **Focus visibility:** Never remove focus outlines without replacing them with an accessible focus ring (`focus-visible:ring-2`).
- **Motion:** Keep transitions minimal and quick (`transition-colors duration-150`, subtle button/card feedback). Avoid distracting animations.
- **Copy tone:** Short, clear, friendly English. Label times clearly as **IST** (e.g., `10:00 AM IST`). Avoid technical jargon in user-facing messages.

---

## 7. Quick Do / Don't Checklist

- **Do** reuse shared components (`ServiceCard`, `StatusBadge`, `ConfirmDialog`, `SlotButton`) across pages.
- **Do** keep Tailwind class lists readable and consistent.
- **Do** test pages on both mobile (`~375px`) and desktop (`~1280px`).
- **Don't** hardcode arbitrary hex colors when a theme token exists.
- **Don't** use `dangerouslySetInnerHTML` for styling or formatting AI/user output.
- **Don't** add component UI libraries (MUI, Chakra, Bootstrap) on top of Tailwind CSS v4.
