# ONMATCH Ecosystem — Design System Gap Analysis
**Document ID:** `ONMATCH-GAP-001`  
**Status:** `Completed / Read-Only Audit`  
**Version:** `1.0.0`  
**Scope:** Complete Figma Document Audit across Corporate Website, JOB MATCH, and CAR MATCH  
**Target:** ONMATCH Design System Architecture & Frontend Handoff  
**Auditor:** Senior Design System Architect & UI/UX Auditor  
**Inspection Date:** 2026-11-17  

---

## 1. Executive Summary

This Gap Analysis provides a comprehensive, second-pass audit of the official ONMATCH Figma workspace to identify architectural, structural, and visual inconsistencies across all available designs before initiating Design System code implementation.

### Key Audit Findings

1. **Discovered Product Pages:**
   * **ONMATCH Corporate Website** (`landing page`, Node ID: `2:2`): Fully designed desktop frame (`1440 × 5762 px`).
   * **JOB MATCH Product Page** (`product`, Node ID: `114:809`): Fully designed desktop frame (`1440 × 7199 px`, hidden in layer tree).
   * **CAR MATCH Product Page** (`product template`, Node ID: `223:405`): Fully designed desktop frame (`1440 × 7454 px`).
   * **HOME MATCH Product Page:** **NOT AVAILABLE.** Only teaser card representations exist on the corporate landing page; no dedicated product page frame exists in the Figma document.
2. **Component Synchronization Gaps:**
   * **Shared Shell vs. Divergent Core:** The header (`navbar`) and `footer` are successfully shared across all three pages. However, inner content blocks—specifically **Feature Cards**, **Product Banners**, and **Process Sections**—diverge significantly in layout grid, card sizing, and typographic scale between JOB MATCH and CAR MATCH.
   * **Feature Card Grid Disconnect:** JOB MATCH utilizes a 3-column × 2-row grid of compact cards (`251 × 260 px`), while CAR MATCH implements a 2-column × 3-row grid of elongated cards (`400 × 250 px`), despite displaying almost identical feature types (Swipe, Chat, Filters, Announcements).
3. **Design Token Inconsistencies:**
   * **Color Drift:** While `#ffca24` (Brand Yellow) and `#30302c` (Dark Card Surface) are consistent across all three pages, CAR MATCH introduces pure `#000000` (`text-black`) for headline and body text, contrasting with the `#20201e` charcoal used on Corporate and JOB MATCH.
   * **Typography Escalation:** CAR MATCH introduces an `85px` banner headline, superseding the corporate `72px` Display H1 without token definition.
4. **Critical Production Blockers:**
   * **Zero Responsive Specifications:** No tablet or mobile artboards exist in the entire Figma document.
   * **Zero Interaction States:** No hover, focus, active, disabled, or form validation states are designed.
   * **Multi-Product Theming Void:** All products currently share the identical yellow/charcoal corporate theme, lacking visual differentiation for distinct verticals.

---

## 2. Figma Inspection Scope

The second-pass audit thoroughly inspected all canvases and top-level frames in the Figma document via Figma MCP tools:

| Canvas | Frame Name | Node ID | Dimensions | Visibility | Page / Product Coverage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0:1` (`Onmatch concept and design - pc`) | `landing page` | `2:2` | `1440 × 5762 px` | Visible | **ONMATCH Corporate Portal** (7 sections: Navbar, Hero, About, Mission, Products, News, Contact, Footer) |
| `0:1` (`Onmatch concept and design - pc`) | `product` | `114:809` | `1440 × 7199 px` | **Hidden** | **JOB MATCH Product Landing Page** (Navbar, Banner, About Product, Features, How it works, Why & Download, Footer) |
| `0:1` (`Onmatch concept and design - pc`) | `product template` | `223:405` | `1440 × 7454 px` | Visible | **CAR MATCH Product Landing Page** (Navbar, Banner, About Product, Features, How it works, Why & Download, Footer) |
| `0:1` (`Onmatch concept and design - pc`) | *HOME MATCH* | *None* | *None* | **Not Available** | **Missing in Figma.** Only referenced in corporate card `I114:775;112:572`. |
| `0:2` (`Internal Only Canvas`) | Master Symbols | `0:2` | — | Hidden | Master symbols for Navbar items (`12:465`, `28:24`, `28:41`, `28:96`) and empty variable sets. |

---

## 3. Shared Component Inventory & Classification

To establish an efficient component library, elements across the three pages are classified into three governance tiers:

```
┌────────────────────────────────────────────────────────────────────────┐
│                      ONMATCH COMPONENT TAXONOMY                        │
├──────────────────────────┬─────────────────────────┬───────────────────┤
│ Tier 1: Shared Corporate │ Tier 2: Shared Product  │ Tier 3: Product-  │
│ Components               │ Components              │ Specific          │
├──────────────────────────┼─────────────────────────┼───────────────────┤
│ • Navbar (Shell)         │ • Product Banner (Hero) │ • Product Teaser  │
│ • Footer (Global)        │ • About Product Intro   │   Cards (Corp)    │
│ • Yellow Utility Strip   │ • Process / Stat Cards  │ • Job Match Grid  │
│ • Capsule CTA Buttons    │ • Dual-Audience Section │ • Car Match Grid  │
│ • Text Dividers & Rules  │ • App Store Badges      │ • Corp Contact    │
│                          │ • Video Showcase Block  │ • Corp Mission    │
└──────────────────────────┴─────────────────────────┴───────────────────┘
```

### 3.1 Tier 1: Shared Corporate Components
*Components that are visually and structurally identical across all pages.*

1. **Global Navbar (`104:535`, `114:810`, `223:554`):**
   * *Dimensions:* `1440 × 94 px`.
   * *Structure:* Gradient backdrop (`104:536`), geometric brand mark (`39:114`), typography brand "ONMATCH" (`28px`), navigation buttons (`home btn`, `about us btn`, `product btn`), and pill CTA button (`contact btn`).
   * *Status:* Fully shared.
2. **Global Footer (`85:393`, `140:2110`, `223:542`):**
   * *Dimensions:* `1441 × 334 px`.
   * *Structure:* Background `#20201e`, 2-column layout. Left: Brand logo (`43px`), sub-slogan (`22px`), copyright. Right: "สำรวจ" links (`#ffca24`), "ติดต่อเรา" links (`#ffca24`), contact email.
   * *Status:* Fully shared.
3. **Yellow Utility Strip (`112:553`, `118:888`, `223:448`):**
   * *Dimensions:* `1440 × 44 px`.
   * *Structure:* Background `#ffca24`. Left: "ONMATCH / CONNECTING POSSIBILITIES" (Inter Bold 13px, `#20201e`). Right: "สร้างเทคโนโลยี เชื่อมต่อทุกความเป็นไปได้" (Inter Regular 15px, `#20201e`).
   * *Status:* Fully shared.
4. **Primary Capsule Action Button:**
   * *Structure:* Yellow background `#ffca24`, text `#20201e`, fully rounded pill shape (`radius-full: 9999px`).

---

### 3.2 Tier 2: Shared Product Components (Template Candidates)
*Components that appear on both JOB MATCH and CAR MATCH with identical functional roles but slight structural variance.*

1. **Product Hero Banner:**
   * *Job Match (`122:917`):* Tagline + H1 + Body + "Features ↗" button (`202 × 44 px`) + background visual + utility strip.
   * *Car Match (`223:440`):* Tagline + H1 + Body + "Features ↗" button (`202 × 44 px`) + "IPHONE/ANDROID" indicator + background visual + utility strip.
   * *Assessment:* Can be unified into a single `<ProductHeroBanner />` component.
2. **Product Stats & Process Intro:**
   * *Job Match (`122:920`) & Car Match (`223:406`):* Both feature:
     * Eyebrow header (`ABOUT JOB MATCH` / `ABOUT CAR MATCH`)
     * Key narrative headline ("เปลี่ยนการหางาน..." / "เปลี่ยนการซื้อขายรถยนต์...")
     * Two floating stat badges ("1,000 Download" and "4.4 ★ Rating")
     * Three sequential process steps with numerals ("01", "02", "03")
   * *Assessment:* Identical functional architecture; directly reusable as `<ProductIntroSection />`.
3. **Dual-Audience Section ("Why and Download"):**
   * *Job Match (`140:2097`):* Two columns: "สำหรับนายจ้าง (Employer)" vs. "สำหรับผู้สมัครงาน (Job Seeker)" with 3 feature cards each.
   * *Car Match (`223:473`):* Two columns: "สำหรับผู้ซื้อ (Buyer)" vs. "สำหรับผู้ขาย (Seller)" with 3 feature cards each.
   * *Download Badges:* Both pages share identical Google Play and Apple App Store badge components.
   * *Assessment:* Directly reusable as `<DualAudienceSection />`.
4. **Video Showcase Block ("How it works"):**
   * *Job Match (`132:1583`) & Car Match (`223:457`):* Video container (`1456 × 831 px`) with play overlay and sequential usage step flow (`140:2040`).

---

### 3.3 Tier 3: Product-Specific Components
*Components unique to a single product or the corporate portal.*

1. **Corporate Product Teaser Cards (`114:775`):** Specific to Corporate Landing Page; previews Job, Car, and Home Match in 3 vertical cards.
2. **Corporate Mission 4-Pillar Grid (`97:58`):** 4-column cards (`310 × 375 px`) unique to the corporate narrative.
3. **Corporate Contact Form (`85:394`):** Interactive inquiry form specific to corporate sales and partnerships.
4. **Feature Cards Grid Discrepancy (JOB vs. CAR):**
   * *JOB MATCH:* 3-column × 2-row grid (`251 × 260 px` cards).
   * *CAR MATCH:* 2-column × 3-row grid (`400 × 250 px` cards).
   * *Gap Finding:* This represents an unnecessary component fork. The feature grid should be standardized into a single unified `<FeatureGrid />` component.

---

## 4. Product Design Comparison Matrix

| Design Aspect | ONMATCH Corporate (`2:2`) | JOB MATCH (`114:809`) | CAR MATCH (`223:405`) | Alignment Status |
| :--- | :--- | :--- | :--- | :--- |
| **Canvas Viewport** | `1440 × 5762 px` | `1440 × 7199 px` | `1440 × 7454 px` | **Aligned (Desktop 1440px)** |
| **Hero Headline Size**| `72px` (Inter Bold) | Auto-wrap (`~60px`) | `85px` (Inter Bold) | **Divergent** (72px vs 85px) |
| **Headline Color** | `#ffffff` | `#ffffff` | `#000000` & `#ffca24` | **Divergent** (White vs. Black) |
| **Body Text Color** | `#20201e` (Charcoal) | `#20201e` (Charcoal) | `#000000` (Pure Black) | **Divergent** (#20201e vs #000000) |
| **Hero CTA Button** | `222 × 58 px` (Explore) | `202 × 44 px` (Features) | `202 × 44 px` (Features) | **Split** (58px vs 44px height) |
| **Feature Card Grid** | *None* | 3 cols × 2 rows (`251 × 260 px`)| 2 cols × 3 rows (`400 × 250 px`)| **Critical Inconsistency** |
| **Feature Card Bg** | — | `#30302c` (Dark Card) | `#30302c` (Dark Card) | **Aligned** (`#30302c`) |
| **Feature Card Icon** | — | Yellow `#ffca24` SVG Icons | Yellow `#ffca24` SVG Icons | **Aligned** (`#ffca24`) |
| **Feature Card Text** | — | 25px Noto Sans Thai Bold | 25px Noto Sans Thai Bold | **Aligned** (25px Bold White) |
| **Process Cards (01-03)**| *None* | 3 cards in row (`251 × 260 px`)| 3 cards in row (`300 × 260 px`)| **Minor Divergence** (251 vs 300px) |
| **Stat Badges** | *None* | 1000 Download / 4.4 Rating | 1000 Download / 4.4 Rating | **Aligned** |
| **Download Section** | *None* | Employer vs Job Seeker | Buyer vs Seller | **Aligned Architecture** |
| **Navbar & Footer** | Standard Global | Standard Global | Standard Global | **100% Aligned** |

---

## 5. Token Consistency Audit Across Pages

This audit evaluated values across all three pages against `ONMATCH_DESIGN_TOKEN_SPEC.md` v1.0.1:

### 5.1 Color Tokens
* **Confirmed Universal Palette:**
  * `#ffca24`: Used consistently as primary yellow across Corporate, JOB MATCH, and CAR MATCH.
  * `#30302c`: Used consistently as the dark card background across Corporate pillars, JOB MATCH feature cards, and CAR MATCH feature cards.
  * `#20201e`: Used as primary dark surface for Hero/Footer across Corporate and JOB MATCH.
* **Deviations Discovered:**
  1. **Pure Black Drift (`#000000`):** CAR MATCH uses `text-black` (`#000000`) for its banner headline, body text, and platform indicators ("ANDROID / IPHONE"), whereas Corporate and JOB MATCH strictly use `#20201e`. Pure black is not defined in the specification.
  2. **Navbar Button Yellow (`#fdc529`):** All three pages use the identical navbar symbol instance containing `#fdc529`, confirming that this deviation is inherited globally.

### 5.2 Typography Tokens
* **Display Scale Escalation:**
  * Specification v1.0.1 defines `font-display-2xl: 72px` (from Corporate Hero).
  * CAR MATCH introduces **`85px`** in `223:444` (`Matching with Digital Showroom .`).
  * *Impact:* A new Display size exists in the design that is unmapped in the current specification.
* **Body & Headline Consistency:**
  * Process titles (`25px` Bold), Section H2s (`40–44px`), and category tags (`15px`) match the specification's mapping table across all three pages.

### 5.3 Spacing & Container Tokens
* **Outer Margins:**
  * Corporate content sits at `64px` margin (`1312px` container).
  * JOB MATCH content aligns at `60px`–`64px` margin.
  * CAR MATCH feature content aligns at `60px`–`110px` margin.
* **Component Height Inconsistencies:**
  * Corporate Primary CTA button: Height = `58px`.
  * Product Page Primary CTA button: Height = `44px`.
  * Contact Submit button: Height = `65px`.
  * *Impact:* 3 distinct button heights exist for primary action buttons.

### 5.4 Border Radius Tokens
* Pill buttons on Corporate use `rounded-[29px]` (height 58px) and `rounded-[32px]` (height 65px).
* Pill buttons on JOB and CAR MATCH use `rounded-[29px]` (height 44px).
* Both product pages confirm that `radius-full: 9999px` is the correct responsive solution to unify pill button styling regardless of button height.

---

## 6. Multi-Product Theming Recommendations

### 6.1 The Theming Problem
Currently, **ONMATCH Corporate**, **JOB MATCH**, and **CAR MATCH** share the exact same visual identity:
* Primary Action: Yellow `#ffca24`
* Dark Surface: Charcoal `#20201e`
* Card Surface: Dark Charcoal `#30302c`

While this ensures corporate brand cohesion, it presents two major product UX challenges:
1. **Lack of Visual Differentiation:** Users transitioning between JOB MATCH, CAR MATCH, and HOME MATCH have no instant color-coded context of which vertical they are currently browsing.
2. **Single Point of Theming Failure:** If JOB MATCH requires independent marketing branding or app store alignment in the future, hardcoding `#ffca24` into product components will require extensive code refactoring.

### 6.2 Architectural Recommendation: Token Extension Strategy
The Design System should be architected with a **Tier-2 Semantic Override Layer**:

```
                       ┌──────────────────────────────┐
                       │   Global Primitive Tokens    │
                       │   (Palette: Yellow, Charcoal,│
                       │    Blue, Emerald, Slate...)  │
                       └──────────────┬───────────────┘
                                      │
                       ┌──────────────▼───────────────┐
                       │   Default Semantic Tokens    │
                       │   brand-primary: #FFCA24     │
                       │   surface-dark:  #20201E     │
                       └──────────────┬───────────────┘
                                      │
         ┌────────────────────────────┼────────────────────────────┐
         │                            │                            │
┌────────▼───────────┐      ┌─────────▼──────────┐       ┌─────────▼──────────┐
│ Corporate Theme    │      │ JOB MATCH Theme    │       │ CAR MATCH Theme    │
│ (Default Yellow)   │      │ (e.g. Career Blue  │       │ (e.g. Speed Amber  │
│ brand-primary:     │      │  or Shared Yellow) │       │  or Shared Yellow) │
│ #FFCA24            │      │ brand-primary: ... │       │ brand-primary: ... │
└────────────────────┘      └────────────────────┘       └────────────────────┘
```

* **Default Behavior:** All product pages inherit Corporate Brand Yellow (`#FFCA24`).
* **Extension Capability:** The CSS variable / Tailwind token architecture allows `[data-theme="job-match"]` or `[data-theme="car-match"]` to override `--color-brand-primary` without altering any HTML markup or React component code.

---

## 7. Responsive Design Gaps

Because zero mobile or tablet artboards exist in the Figma file, the following layout breaks will occur if desktop designs are implemented directly without responsive intervention:

| Component | Desktop Behavior (Verified Figma) | Mobile Failure Mode (< 768px) | Required Responsive Decision | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **Global Navbar** | Horizontal list of 4 links + pill button (`94px` height) | Text links overlap logo; total width exceeds mobile screen width (`375px`) | Implement collapsible hamburger menu with full-screen or slide-over drawer | **Critical (P0)** |
| **Product Banner Headline** | Single-line `85px` / `72px` typography | Words like "Showroom" or "Possibility" exceed mobile screen width (~350px) | Fluid scaling down to `36px`–`40px` on screens `< 768px` | **Critical (P0)** |
| **Feature Cards (JOB)** | 3-column grid (`251px` width per card) | Container width `998px` causes severe horizontal overflow / clipping | Collapse to 1 column vertical stack or horizontal swipe carousel | **High (P1)** |
| **Feature Cards (CAR)** | 2-column grid (`400px` width per card) | `400px` card width exceeds `375px` mobile screen width | Collapse to 1 column full-width (`100%`) with `16px` padding | **High (P1)** |
| **Dual-Audience Section** | 2 parallel columns (`655px` width each) | Side-by-side layout requires minimum `1340px` width | Stack vertically: Employer/Buyer top, Job Seeker/Seller bottom | **High (P1)** |
| **Video Section** | Fixed `1456 × 831 px` video container | Hardcoded pixel width overflows mobile viewport | Fluid aspect-ratio container (`16:9` responsive wrapper) | **High (P1)** |
| **Process Steps (01-03)** | 3 horizontal cards across screen | Horizontal cards compress to unreadable widths | Stack vertically into a vertical step-by-step timeline | **Medium (P2)** |

---

## 8. Interaction State Gaps

The Figma design exclusively depicts **Static Default States**. The following interaction states are completely undefined in the design:

### 8.1 Button States
* **Default:** Defined (`#ffca24`, text `#20201e`).
* **Hover:** *Missing.* (Needs definition: e.g., brightness increase, shadow lift, or `#e5b520`).
* **Focus / Keyboard Ring:** *Missing.* (Needs accessibility ring: e.g., `2px solid #ffffff`, offset `2px`).
* **Active / Pressed:** *Missing.* (Needs definition: e.g., slight scale `0.98` or darker tone).
* **Disabled:** *Missing.* (Needs definition: e.g., `#deded6` background, `#77776e` text).
* **Loading / Spinner:** *Missing.* (Needs definition for form submissions).

### 8.2 Navigation States
* **Active Page Indicator:** *Missing.* Currently all menu links ("Home", "About us", "Products") look identical; no active page styling (underline, bolding, or color shift) exists to show the user's current location.
* **Hover State:** *Missing.* No link color transition defined.

### 8.3 Card States
* **Product Teaser Cards (`114:775`):** No hover elevation, border highlight, or zoom transition specified for cards with CTA links ("สำรวจ JOB MATCH →").
* **Feature Cards (`30302c`):** Static cards; undefined whether cards are clickable or purely informational.

### 8.4 Form Field States (Contact Section)
* **Default Border:** Defined (`#dddbd0`).
* **Focus Border:** *Missing.* (Standard accessible focus border undefined).
* **Validation Error State:** *Missing.* (No red border, error icon, or error helper text designed).
* **Success Confirmation State:** *Missing.* (No submission success alert or thank-you modal designed).

---

## 9. Priority Classification (Gaps & Action Items)

```
┌────────────────────────────────────────────────────────────────────────┐
│                        GAP SEVERITY MATRIX                             │
├─────────────┬──────────────────────────────────────────────────────────┤
│ CRITICAL    │ • Zero Mobile & Tablet Design Specifications             │
│ (P0)        │ • Inconsistent Text Colors (#000000 vs. #20201e)         │
│             │ • Mobile Navigation & Hamburger Menu missing             │
├─────────────┼──────────────────────────────────────────────────────────┤
│ HIGH        │ • Missing Dedicated HOME MATCH Product Page              │
│ (P1)        │ • Feature Card Grid Disconnect (3-col Job vs. 2-col Car) │
│             │ • Undefined Button & Form Interaction States             │
│             │ • Unmapped 85px Typography Token                         │
├─────────────┼──────────────────────────────────────────────────────────┤
│ MEDIUM      │ • Multi-Product Theming Decision (Shared vs. Accents)    │
│ (P2)        │ • Primary Button Height Inconsistencies (58 vs 44 vs 65) │
│             │ • Dual-Audience Layout Alignment between Job and Car     │
├─────────────┼──────────────────────────────────────────────────────────┤
│ LOW         │ • Typographical errors in Figma text ("Donwload",        │
│ (P3)        │   "Ratting", "worl", "how it wok")                       │
└─────────────┴──────────────────────────────────────────────────────────┘
```

---

## 10. Recommended Next Steps

Prior to writing any CSS, Tailwind configuration, or React component code, the following human decisions and design actions must be completed:

### 1. Design Actions (UI/UX Team)
- [ ] **Author Mobile Designs:** Create at least one responsive mobile artboard (`375px` or `390px`) for Corporate, JOB MATCH, and CAR MATCH.
- [ ] **Define Mobile Navigation:** Design the open/closed state of the mobile navbar drawer.
- [ ] **Unify Feature Cards:** Decide whether feature cards should be 3-column (`251px`) or 2-column (`400px`), and align both JOB MATCH and CAR MATCH to the winning pattern.
- [ ] **Clarify Text Color:** Confirm whether CAR MATCH's `#000000` text should be normalized to corporate `#20201e`.
- [ ] **Design Interactive States:** Provide hover, focus, and error states for buttons and inputs.
- [ ] **Author HOME MATCH:** Confirm whether HOME MATCH requires a product landing page artboard.

### 2. Architectural Actions (Engineering Team)
- [ ] **Maintain Specification v1.0.1 as Baseline:** Keep `ONMATCH_DESIGN_TOKEN_SPEC.md` v1.0.1 intact as the desktop reference.
- [ ] **Prepare Token Overrides:** Structure Style Dictionary and Tailwind presets to support vertical theming (`[data-theme]`) once business decisions are finalized.
- [ ] **Standardize Button Tokens:** Propose a single standardized height scale (`sm: 36px`, `md: 44px`, `lg: 56px`) with `radius-full: 9999px`.
