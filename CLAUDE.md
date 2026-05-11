# CLAUDE.md — Agent context for Temploo

> Written for AI coding assistants (Claude Code, etc.) working on this
> repo. Read this **first** before making changes — it captures decisions,
> conventions, and "do not do" rules that aren't obvious from the code.

---

## What Temploo is

A playful template marketplace selling **Canva designs and PDF templates**
(later: Figma) across many industries: dental clinics, beauty salons,
aesthetics, doctors, cancer clinics, legal, restaurants, students,
teachers, weddings.

**Sales model**: 100% Etsy redirect. Every "buy" button is just an
`<a href>` to the Etsy listing. We do **not** handle checkout, downloads,
license keys, taxes, or any e-commerce backend. The Etsy shop URL is
`https://www.etsy.com/ca/shop/StratosStudios`.

**Visuals are the #1 priority** per the user. This is a portfolio-tier
showcase site, not a generic SaaS landing page.

**Solo project.** One operator (`murttaza` on GitHub), running on
Windows, deploying to Vercel.

---

## Stack — and what NOT to use

**Stack:**
- **Astro 5** (static output, content collections, View Transitions API)
- **Vanilla CSS** with `@layer` + custom properties
- **GSAP** is installed but **not currently used** for scroll animations
  (see "Removed features" below). Keep it for future deliberate moments.
- **Lenis is installed but not used** — kept as a no-op stub in
  `src/scripts/smooth-scroll.ts`. Do not re-enable.
- **TypeScript** strict mode
- **Sharp** for image processing (used in `scripts/`)

**Do not add:**
- ❌ **Tailwind** — fights the editorial bespoke aesthetic. Vanilla CSS
  with tokens is the deliberate choice.
- ❌ **React / Next.js / Svelte** — Astro components are sufficient. No
  framework runtime needed.
- ❌ **Three.js / WebGL** — overkill for this design language.
- ❌ **A custom checkout / Stripe / Lemon Squeezy** — Etsy handles all of
  that. Buy buttons are `<a href>` only.
- ❌ **Lenis or any other smooth-scroll library** — user explicitly
  rejected scroll hijacking. Native scroll only.
- ❌ **Scroll-triggered reveal animations** — content must be visible at
  initial paint. User explicitly rejected fade-in-on-scroll patterns.

---

## Brand & design system

### Color palette (from brand guidelines)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#FAF5EC` | Warm cream page background |
| `--bg-card` / `--surface` | `#FFF9F0` | Card surfaces (slightly warmer cream) |
| `--bg-toasted` / `--sand` | `#EFE4D2` | Toasted cream for sections |
| `--text` | `#10213B` | Deep ink navy — headings, body text |
| `--text-secondary` | `#4D5A6E` | Secondary copy |
| `--peach` | `#E99A7A` | Primary accent — CTAs, hover, "active" highlights |
| `--sage` | `#8FA08B` | Secondary accent |
| `--lavender` | `#B9A7D8` | Secondary accent |

**Category color grouping** (defined in `src/styles/categories.css`):
- **sage**: dental, doctors, legal, aesthetics (clinical / professional)
- **peach**: beauty, cancer, restaurants, wedding (lifestyle / warmth)
- **lavender**: students, teachers (educational)

### Typography

- **Display**: Fraunces (variable, opsz + SOFT axes) — SemiBold (600) for
  most headlines. Italic + 500 weight for the playful accent moments.
- **Body**: Inter (400/500/600/700)
- **No Caveat** or other handwritten fonts. The brand explicitly does
  not want them.

Loaded from Google Fonts via `<link>` in `BaseLayout.astro`.

### The `--cat-current` cascade pattern (important!)

Every category-aware UI uses `var(--cat-current)` for its accent color
(button bg, hover state, active tab tint, badge color, etc.).

`--cat-current` is **set by the `[data-category="..."]` attribute** on
any ancestor (defined in `categories.css`).

To change the active category color across an entire section, you only
need to change one attribute. JS does this in `CategoryShowcase.astro`
when a tab is clicked:

```ts
section.dataset.category = cat;  // cascades color to everything below
```

**When building category-aware UI, always use `var(--cat-current)`
instead of hardcoding sage/peach/lavender.**

---

## Project structure

```
D:\Websites\Temploo\
├── astro.config.mjs           Astro config (static, sharp, manualChunks)
├── package.json               Dependencies + scripts
├── tsconfig.json              TS strict mode
├── vercel.json                Deploy + cache headers for /images, /fonts
├── logo.png                   Source logo (the cropped one is in /public)
├── public/
│   ├── logo.png               Trimmed logo PNG (1086x380)
│   ├── favicon.svg            Inline SVG favicon (peach doc + navy "oo")
│   └── images/templates/      Per-template thumbnail + gallery SVGs
├── scripts/
│   ├── gen-placeholder-thumbs.mjs  Generates SVG placeholder thumbnails
│   └── tight-logo.mjs              Crops the source logo via sharp
└── src/
    ├── content.config.ts      Zod schema for the templates collection
    ├── env.d.ts
    ├── content/templates/
    │   └── dental/*.md        8 templates (real frontmatter, placeholder URLs)
    ├── pages/
    │   ├── index.astro        Homepage
    │   ├── templates/index.astro                  Browse all
    │   ├── templates/[category]/index.astro       Category page or coming-soon
    │   ├── templates/[category]/[slug].astro      Template detail
    │   ├── about.astro
    │   └── 404.astro
    ├── layouts/
    │   └── BaseLayout.astro   <head>, fonts, ClientRouter, cursor styles
    ├── components/
    │   ├── nav/SiteNav.astro
    │   ├── home/HeroWordCycle.astro
    │   ├── home/CategoryShowcase.astro
    │   ├── home/FeaturedGrid.astro
    │   ├── home/HowItWorks.astro
    │   ├── home/Newsletter.astro
    │   ├── template/TemplateCard.astro
    │   ├── template/TemplateGallery.astro
    │   ├── template/BuyButton.astro
    │   └── SiteFooter.astro
    ├── styles/
    │   ├── tokens.css         Design tokens (colors, type, space, radius)
    │   ├── typography.css     Font + heading classes
    │   ├── categories.css     [data-category] → --cat-current mapping
    │   ├── animations.css     Keyframes + paper-grain texture
    │   └── global.css         Reset, base, components, utilities (@layer)
    └── scripts/
        ├── cursor.ts          Custom sketch cursor (no-lag direct tracking)
        ├── easter-egg.ts      Type "temploo" → confetti
        ├── smooth-scroll.ts   No-op stub (Lenis removed)
        └── scroll-animations.ts  No-op stub (reveal anims removed)
```

---

## Content model

Templates live as Markdown files in `src/content/templates/<category>/`.
Schema is enforced by Zod in `src/content.config.ts`.

**Template frontmatter shape:**

```yaml
---
title: Smile Starter Welcome Kit
category: dental                 # one of: dental, beauty, aesthetics,
                                 # doctors, cancer, legal, restaurants,
                                 # students, teachers, wedding
status: available                # available | coming-soon
price: 18
currency: USD
etsy_url: https://www.etsy.com/ca/shop/StratosStudios  # currently shop URL,
                                                       # not per-listing
thumbnail: /images/templates/dental/smile-starter-welcome-kit/thumb.svg
gallery:
  - /images/templates/dental/smile-starter-welcome-kit/preview-1.svg
  - /images/templates/dental/smile-starter-welcome-kit/preview-2.svg
description: A complete welcome packet for new dental patients...
tags: [canva, new-patient, welcome, printable]
format: canva                    # canva | pdf | figma
page_count: 6
dimensions: 8.5x11in
featured: true                   # surfaces in CategoryShowcase preview
color_palette: ["#E8F4FD", "#5BC4C0", "#FFFFFF"]   # currently unused
publishedAt: 2026-04-12
---

Optional long-form markdown body for SEO description.
```

**To add a new template:**
1. Create `src/content/templates/<category>/<slug>.md` with the frontmatter above.
2. Drop preview SVGs/images into `public/images/templates/<category>/<slug>/`
3. Run `npm run dev` — new page is live at `/templates/<category>/<slug>`.
4. If the category was previously empty (showed coming-soon),
   `/templates/<category>` now renders a real grid.

**To add a new category** (currently 10 are hardcoded):
Edit `src/content.config.ts` — add to `CATEGORIES`, `CATEGORY_LABELS`,
and `CATEGORY_TAGLINES`. Then update `categories.css` with the
`[data-category="newone"]` mapping. Then update `CategoryShowcase.astro`
with the new entry in `TAGLINE`, `SHORT_LABEL`, and `ICONS`.

---

## Routing

| URL | File |
|---|---|
| `/` | `pages/index.astro` |
| `/templates` | `pages/templates/index.astro` |
| `/templates/[category]` | `pages/templates/[category]/index.astro` (renders grid OR coming-soon based on collection contents) |
| `/templates/[category]/[slug]` | `pages/templates/[category]/[slug].astro` |
| `/about` | `pages/about.astro` |
| `/404` | `pages/404.astro` |

The category index dynamically generates all 10 routes via
`getStaticPaths()` over the `CATEGORIES` constant. If a category has no
available templates, the page renders a "Nothing here yet" coming-soon
state with a tinted `--cat-current` background.

---

## Notable conventions / patterns

### View Transitions
`BaseLayout.astro` includes `<ClientRouter />` from `astro:transitions`.
Component scripts that need to run after a transition use:
```ts
document.addEventListener('astro:after-swap', () => { /* re-bind */ });
```
This is why `cursor.ts`, `bindNavScroll`, `bindWordCycle`, etc. all have
that pattern. Don't forget it for new interactive components.

### Custom cursor
- Defined in `src/scripts/cursor.ts` + styles in `BaseLayout.astro`.
- Native cursor is hidden via `cursor: none` inside a `@media (hover:
  hover) and (pointer: fine)` block, only after JS adds
  `html.tp-cursor-on`. Touch devices and reduced-motion users keep
  native cursor.
- **Position is updated synchronously inside the mousemove handler — no
  lerp, no rAF loop.** User explicitly rejected any cursor lag.
- States: default (cream + navy), `--active` (peach, larger), `--press`
  (navy, smaller).

### Sticky pill nav
- `position: sticky` on `.site-nav`. Past 80px scroll, JS adds
  `is-scrolled` class.
- The `.site-nav__shell` morphs from a full-width 72px bar into a 54px
  centered floating pill (max-width 760px) with rounded border, blur
  backdrop, and drop shadow.
- The brand container also crossfades from the full logo PNG to the
  favicon SVG (both stacked absolutely inside `.site-nav__brand`).
- **`overflow-x: clip` on html/body, NOT `hidden`** — `hidden` creates a
  scroll context that breaks `position: sticky`. Don't change this.

### Hero word-cycle
- Stack of 6 words in `.hero__cycle`, all positioned absolutely.
- Container has a fixed slot width (reserved by a hidden `::before`
  containing the longest word "a restaurant") — surrounding text never
  reflows.
- Each word: `left: 50%; transform: translateX(-50%)` — centered in slot.
- Strikethrough is a small navy bar that animates `scaleX 0 → 1`,
  positioned `top: 52%; translateY(-50%)` to cut through the lowercase
  letter midline.
- JS rotates which word has `.is-active` every 2.4s.

### Featured grid
- Homepage shows 8 most recent templates in a 4-column grid (2 rows of 4).
- Drops to 3-col / 2-col / 1-col at responsive breakpoints.
- The `featured: true` frontmatter flag is **not** used as a filter
  here anymore — it only controls which template surfaces as the
  preview thumbnail in `CategoryShowcase`.

### CategoryShowcase tabs
- 10 tabs in a single pill bar (Harvest-style).
- On click, JS toggles `is-active` on tab + pane, updates `data-category`
  on the section wrapper (cascades `--cat-current`).
- **Mobile**: tabs wrap into a 3-col grid below 540px (no horizontal
  scroll). All 10 categories visible and tappable.

### Newsletter
- Form is UI-only. Submit triggers a CSS confetti burst and a "You're on
  the list" message. **Not wired to a real email service yet** — TODO.

---

## Removed features (do NOT add back without explicit ask)

These were intentionally deleted based on user feedback:

- **Lenis smooth scroll** — felt like scroll hijacking. Native scroll
  only. The stub in `smooth-scroll.ts` is just to prevent import errors.
- **Scroll-triggered reveal animations** (`data-reveal`,
  `data-reveal-stagger`, `data-draw-line`) — content must be visible at
  initial paint. The stub in `scroll-animations.ts` is intentional.
- **Cursor lerp / smoothing** — direct mousemove-to-transform only.
- **`overflow-x: hidden`** — replaced with `clip` so sticky works.
- **Emoji category icons** (🦷 💅 etc.) — replaced with inline line-art
  SVG icons per brand guidelines (1.8px stroke).
- **Caveat handwritten font** — dropped per brand guidelines.

---

## Image strategy

All template thumbnails currently live in `public/images/templates/<cat>/<slug>/`
as **placeholder SVGs** generated by `scripts/gen-placeholder-thumbs.mjs`.
They look intentional (tinted card mockups in the category color), but
they are NOT real Canva designs.

**TODO**: Replace with actual Canva mockup exports (PNG/JPG, ~600x450 for
thumbs and 1200x900 for previews).

When real images land:
- Switch from `<img>` to Astro's `<Image />` component for automatic
  webp + srcset (sharp is already installed and configured).
- Update `astro.config.mjs` if needed.

---

## Etsy integration

Currently every template's `etsy_url` points to the **shop home**
(`https://www.etsy.com/ca/shop/StratosStudios`), not to individual
listings.

**TODO**: When real Etsy listings exist, update each template's
`etsy_url` to the per-listing URL. The buy-button works either way, but
deep-linking to the actual listing is the goal.

**Do NOT** build Etsy API integration. Static URLs are fine forever.

---

## Operational commands

```bash
npm run dev        # Astro dev server on http://localhost:4321
npm run build      # Production build → /dist
npm run preview    # Preview the built site
npm run check      # TypeScript + Astro check (catches schema drift)
```

**Image / asset utilities:**
```bash
node scripts/gen-placeholder-thumbs.mjs   # Regenerate placeholder SVGs
                                          # for all templates
node scripts/tight-logo.mjs               # Re-crop the source logo
                                          # if logo.png changes
```

---

## Deployment

Vercel, auto-deploys from `main` branch. Config in `vercel.json`:
- Framework: astro
- Output dir: dist
- Cache headers: 1-year immutable on `/images/*` and `/fonts/*`

No env vars currently needed.

---

## Known TODOs / gotchas

1. **Newsletter is fake** — UI works, no backend. Wire to Buttondown /
   Resend / ConvertKit eventually.
2. **All Etsy URLs point to shop home, not listings** — fix when listings
   exist.
3. **Placeholder SVGs everywhere** — replace with real Canva exports.
4. **Plan file at `C:\Users\Murtaza\.claude\plans\alright-so-what-i-m-recursive-torvalds.md`**
   has the original implementation plan if useful for archaeology.
5. **No automated tests** — solo project, low risk for now.
6. **Site name in `astro.config.mjs`** is `https://temploo.com` — update
   if the actual domain differs.

---

## When in doubt

- The user prefers **iteration in the browser over speccing in advance**.
  Build it, screenshot it, ask "is this what you wanted?"
- The user gives **specific, actionable feedback**. Take it literally.
- **Visuals matter more than novel features.** Polish the existing UI
  before adding new sections.
- **Mobile-first matters** — Etsy template buyers skew heavily mobile.
- When the user says "remove X," they mean it. Don't quietly leave it in
  "for now."
