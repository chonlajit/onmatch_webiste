# ONMATCH Ecosystem — Design Token Specification
**Document ID:** `ONMATCH-DTS-001`  
**Status:** `Approved Baseline / Theming-Ready`  
**Version:** `1.1.0`  
**Target:** ONMATCH Corporate Website & Product Ecosystem (CAR MATCH Master Template, JOB MATCH, HOME MATCH, Future Products)  
**Author:** Senior UI/UX Designer, Design System Architect & Frontend Architect  
**Inspection Date:** 2026-11-17  
**Approved & Revised:** 2026-11-17  

---

## Revision History

| Version | Date | Author | Summary of Changes | Status |
| :--- | :--- | :--- | :--- | :--- |
| `1.0.0` | 2026-11-17 | Architecture Team | Initial Design Token Specification draft based on Figma Desktop inspection. | Superseded |
| `1.0.1` | 2026-11-17 | Architecture Team | Audit & Validation Revision: Fixed 1-to-1 HEX mappings, expanded typography mapping table, defined `radius-xs`, removed unverified Delta E claims. | Superseded |
| `1.1.0` | 2026-11-17 | Architecture Team | **Official Alignment & Theming Release (Approved Decisions Applied):**<br>1. **Text Color Standard:** Unified all body and heading dark text across all products to **Charcoal (`#20201e`)**, completely retiring `#000000`.<br>2. **Accent Unification:** Unified all brand actions and navbar buttons to official **Brand Yellow (`#ffca24`)**, retiring `#fdc529`.<br>3. **Master Product Template:** Formally established **CAR MATCH (`223:405`)** as the Golden Master Template for all current and future products (adopting the 2-column feature card system, banner structure, process steps, and dual-audience layout).<br>4. **Multi-Product Theming Engine:** Architected the token system with CSS variable inheritance (`[data-theme]`) defaulting to `#ffca24` while enabling seamless per-product color theme overrides in the future. | **Approved Baseline** |

---

## 1. Executive Summary & Approved Decisions

ONMATCH is structured as a unified digital product ecosystem. Following the architectural review and stakeholder sign-off, four foundational decisions have been established as the source of truth for engineering:

1. **Charcoal Typography Standard (`#20201e`):** All dark surfaces, headings, and paragraph text across Corporate and all Product pages use signature Charcoal (`#20201e`). Pure black (`#000000`) is eliminated.
2. **Unified Brand Accent (`#ffca24`):** All primary CTA buttons, badges, navbar actions, and highlight elements use `#ffca24`. Navbar button deviation (`#fdc529`) is retired.
3. **CAR MATCH as the Master Product Template (`223:405`):** All product landing pages (JOB MATCH, future HOME MATCH, and upcoming verticals) will adhere to the **CAR MATCH layout template**:
   * Banner layout with platform indicators ("IPHONE / ANDROID") and "Features ↗" button (`202 × 44 px`).
   * 2-column Feature Grid system (`400 × 250 px` cards on `#30302c` background).
   * Process & Stats section (Floating badges: 1,000+ Downloads, 4.4 ★ Rating + 3 sequential step cards).
   * Dual-Audience segmentation section (Buyer/Seller, Employer/Job Seeker).
   * App Store and Google Play download badges.
4. **Future-Proof Multi-Product Theming:** The baseline color for all products is currently Brand Yellow (`#ffca24`), but the token system is architected with scoped CSS variables (`[data-theme]`) to support independent vertical brand colors whenever a product introduces its own identity.

---

## 2. Multi-Product Theming Architecture

To support the requirement: *"Product เริ่มต้นคือสีเหลือง แต่ทำให้รองรับการเปลี่ยนแปลงไว้ด้วย"*, the system implements a 3-tier theming model:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   ONMATCH TOKEN THEMING ARCHITECTURE                   │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Global Primitive Tokens (Raw Palette)                               │
│    color-yellow-400: #FFCA24  |  color-charcoal-900: #20201E          │
│    color-blue-500:   #0288D1  |  color-emerald-500:  #2E7D32          │
├────────────────────────────────────────────────────────────────────────┤
│ 2. Default Semantic Tokens (Inherited by Corporate & Products)         │
│    :root {                                                             │
│      --color-brand-primary: var(--color-yellow-400); /* #FFCA24 */    │
│      --color-text-primary:  var(--color-charcoal-900);/* #20201E */    │
│      --color-surface-card:  var(--color-charcoal-700);/* #30302C */    │
│    }                                                                   │
├────────────────────────────────────────────────────────────────────────┤
│ 3. Product Theme Overrides (Ready for Future Product Colors)           │
│    [data-theme="car-match"]  { /* Currently default Yellow */ }        │
│    [data-theme="job-match"]  { /* Overrides --color-brand-primary */ } │
│    [data-theme="home-match"] { /* Overrides --color-brand-primary */ } │
└────────────────────────────────────────────────────────────────────────┘
```

* **Zero HTML / Component Refactoring:** UI components reference `var(--color-brand-primary)` exclusively. Changing a product vertical from Yellow to Blue or Orange requires only setting the attribute `data-theme="job-match"` on the page root without touching component styles.

---

## 3. Approved Design Tokens (Primitives & Semantics)

### 3.1 Color Palette (Approved Baseline)

| Token Name | Approved Value | Hex / RGB | Role & Usage Context | Governance Status |
| :--- | :--- | :--- | :--- | :--- |
| `color-brand-primary` | `#ffca24` | `rgb(255, 202, 36)` | Universal primary brand color across Corporate, Navbar, Hero, Badges, and all Products. | **Approved Standard** |
| `color-brand-amber` | `#8a6a00` | `rgb(138, 106, 0)` | Sub-brand label accent in editorial sections ("ONMATCH"). | **Approved Standard** |
| `color-brand-olive-eyebrow`| `#5b4a14` | `rgb(91, 74, 20)` | Category eyebrow text ("OUR PRODUCTS", "KEY FEATURES"). | **Approved Standard** |
| `color-text-primary` | `#20201e` | `rgb(32, 32, 30)` | Universal dark text color for all headings, body copy, and UI labels. (*Replaces #000000*). | **Approved Standard** |
| `color-text-inverse` | `#ffffff` | `rgb(255, 255, 255)` | High-contrast white text on dark surfaces and cards. | **Approved Standard** |
| `color-text-secondary` | `#65655c` | `rgb(101, 101, 92)` | Secondary narrative text in About sections. | **Approved Standard** |
| `color-text-muted-dark` | `#cfcec4` | `rgb(207, 206, 196)` | Secondary description text inside dark cards. | **Approved Standard** |
| `color-text-footer` | `#f4f2e9` | `rgb(244, 242, 233)` | Footer navigation links, brand subtext, and copyright. | **Approved Standard** |
| `color-surface-base` | `#ffffff` | `rgb(255, 255, 255)` | Standard page canvas and light section background. | **Approved Standard** |
| `color-surface-dark-primary`| `#20201e`| `rgb(32, 32, 30)` | Dark surface for Hero, Footer, and dark section containers. | **Approved Standard** |
| `color-surface-dark-card` | `#30302c` | `rgb(48, 48, 44)` | Universal dark card surface for Feature Cards and Pillar Cards. | **Approved Standard** |
| `color-surface-warm-primary`| `#f6f5f0`| `rgb(246, 245, 240)` | Warm sand container surface for News and Contact sections. | **Approved Standard** |
| `color-surface-warm-card` | `#fffcf2` | `rgb(255, 252, 242)` | Warm cream surface for product teaser cards. | **Approved Standard** |
| `color-border-subtle` | `#deded6` | `rgb(222, 222, 214)` | Light horizontal dividing lines. | **Approved Standard** |
| `color-border-input` | `#dddbd0` | `rgb(221, 219, 208)` | Default border for form input fields. | **Approved Standard** |
| `color-border-dark` | `#6f6d64` | `rgb(111, 109, 100)` | Dividing lines on dark surfaces (opacity 50%). | **Approved Standard** |

---

### 3.2 Spacing & Layout Tokens

| Token Name | Value | Application in ONMATCH Layout |
| :--- | :--- | :--- |
| `space-1` | `4px` | Micro offsets and inline badge spacing |
| `space-2` | `8px` | Inner padding of small badges and tags |
| `space-4` | `16px` | Compact element padding / mobile side padding |
| `space-5` | `20px` | Contact form horizontal column gap |
| `space-6` | `24px` | Grid column gap across cards |
| `space-8` | `32px` | Vertical spacing between subheadings and content |
| `space-10` | `40px` | Standard spacing between navbar navigation links |
| `space-16` | `64px` | Standard Desktop container margin (`1312px` content area) |
| `space-24` | `96px` | Large section padding and rhythm |

---

### 3.3 Border Radius Tokens

| Token Name | Value | Target UI Elements |
| :--- | :--- | :--- |
| `radius-none` | `0px` | Full-bleed section containers, square backgrounds |
| `radius-xs` | `5px` | Form input boxes in Contact section (`83:51`) |
| `radius-sm` | `6px` | Image thumbnails inside cards (`112:557`) |
| `radius-md` | `8px` | Badges, banners, and stat cards |
| `radius-lg` | `10px` | Product cards container (`112:556`) |
| `radius-xl` | `12px` | Large feature containers and collage cards (`76:376`) |
| `radius-full` | `9999px` | All Pill Buttons (Hero CTA, Navbar Contact, Features button, Send message) |

---

## 4. CAR MATCH Master Product Template Specification (`223:405`)

In accordance with stakeholder decision #3, **CAR MATCH (`223:405`) is officially designated as the Golden Master Template** for all product pages across the ecosystem.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   CAR MATCH MASTER PRODUCT TEMPLATE                    │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Global Shell: Navbar (h: 94px)                                      │
├────────────────────────────────────────────────────────────────────────┤
│ 2. Product Hero Banner (h: 874px)                                      │
│    • Headline (Display 85px/72px): "Matching with [Feature]."          │
│    • Tagline (Inter Bold 15px #FFCA24): "Your [Product Value]"         │
│    • Body copy (Charcoal #20201E, 23px)                                │
│    • CTA Button ("Features ↗", 202 × 44 px, radius-full, #FFCA24)      │
│    • Platform Indicators: "IPHONE" / "ANDROID" (20px Medium)           │
│    • Yellow Utility Strip: "ONMATCH / CONNECTING POSSIBILITIES"        │
├────────────────────────────────────────────────────────────────────────┤
│ 3. About Product & Sequential Process Section                          │
│    • Eyebrow: "ABOUT [PRODUCT NAME]" (15px #5B4A14)                    │
│    • Narrative Headline (Noto Bold 42px)                               │
│    • Floating Stat Badges: "1,000+ Downloads" & "4.4 ★ Rating"         │
│    • 3 Process Cards (01 ค้นหา..., 02 จับคู่ตรงใจ, 03 เชื่อมต่อโดยตรง) │
├────────────────────────────────────────────────────────────────────────┤
│ 4. Standard 2-Column Feature Grid Section                              │
│    • Eyebrow: "key features" & Title: "ฟีเจอร์หลัก"                    │
│    • 2 Columns × 3 Rows = 6 Cards total                                │
│    • Card Dimensions: 400px width × 250px height                       │
│    • Card Surface: Dark Charcoal #30302C with 25px Bold White text     │
│    • Feature Icon: Brand Yellow #FFCA24 SVG center-aligned             │
├────────────────────────────────────────────────────────────────────────┤
│ 5. How It Works Section                                                │
│    • Video Container (1456 × 831 px, 16:9 aspect ratio)                │
│    • Step-by-step visual demonstration flow                            │
├────────────────────────────────────────────────────────────────────────┤
│ 6. Dual-Audience Segmentation & Download Section ("Why & Download")    │
│    • Column A (Demand Side, e.g. Buyer / Job Seeker): 3 step cards     │
│    • Column B (Supply Side, e.g. Seller / Employer): 3 step cards      │
│    • App Store & Google Play download badges                           │
├────────────────────────────────────────────────────────────────────────┤
│ 7. Global Shell: Footer (h: 334px, Charcoal #20201E)                   │
└────────────────────────────────────────────────────────────────────────┘
```

### Key Components to Standardize:
1. **Feature Card Grid Component (`<ProductFeatureGrid />`):**
   * All products (including JOB MATCH) will transition to the CAR MATCH 2-column layout (`400 × 250 px` cards), replacing the cramped 3-column layout (`251 × 260 px`).
2. **Product Primary Button (`<ProductButton />`):**
   * Standard product action button height is fixed at `44px` with width `202px` and `border-radius: 9999px`.
3. **Platform Indicator Badges (`<PlatformBadge />`):**
   * Reusable tags for mobile platforms ("IPHONE", "ANDROID").

---

## 5. Typography Scale (Approved 10-Tier Scale)

| Token Name | Size | Line Height | Weight | Fonts (EN / TH) | Typical Layer Application |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `font-display-2xl` | `85px` / `72px` | `1.08` | Bold (700) | Inter | Product Hero H1 (`85px`) & Corporate H1 (`72px`) |
| `font-display-xl` | `54px` | `1.35` | Inter / Noto | Contact H2, Stat badge numeral "3" |
| `font-display-lg` | `48px` | `1.5` | Noto Sans Thai | Mission pillar numerals 01–04 |
| `font-heading-xl` | `42px` – `44px` | `1.35` / `1.4` | Noto Sans Thai | Section H2s across About, Mission, News, Products |
| `font-heading-lg` | `36px` | `1.35` | Noto Sans Thai | Contact sub-heading |
| `font-heading-md` | `30px` – `32px` | `1.45` / `1.5` | Inter / Noto | Product teaser card titles, About sub-headings |
| `font-heading-sm` | `24px` – `25px` | `1.45` / `1.5` | Noto Sans Thai | Feature card titles, Process card titles, Sub-tags |
| `font-body-lead` | `22px` – `23px` | `1.35` / `1.5` | Inter / Noto | Banner descriptions, Intro lead paragraphs |
| `font-body-base` | `20px` | `1.5` | Noto Sans Thai | Standard card copy, Navbar navigation links |
| `font-caption` | `14px` – `15px` | `1.35` / `1.45` | Inter / Noto | Category eyebrow tags, ticker text, indicators |

---

## 6. Implementation Readiness & Handoff Checklist

With decisions 1–4 officially resolved, the design system architecture is ready for frontend implementation:

- [x] **Text Color:** Unified to `#20201e`.
- [x] **Brand Yellow:** Unified to `#ffca24`.
- [x] **Product Master Template:** Defined based on CAR MATCH (`223:405`).
- [x] **Theming Engine:** Defined via CSS Custom Properties (`[data-theme]`).
- [ ] **Next Action:** Generate CSS Variables & Tailwind Preset (`tailwind.config.js`).
- [ ] **Next Action:** Build reusable React Shell Components (`Navbar`, `Footer`, `ProductBanner`, `FeatureGrid`).
