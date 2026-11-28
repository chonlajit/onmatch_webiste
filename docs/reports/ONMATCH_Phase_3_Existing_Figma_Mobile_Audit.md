# ONMATCH Phase 3 — Existing Figma Mobile Design Discovery & Read-Only Audit

**Document ID:** `ONMATCH-PH3-FIGMA-DISCOVERY-REP-001`  
**Task ID:** `ONMATCH-PH3-FIGMA-DISCOVERY-001`  
**Mode:** `READ-ONLY INSPECTION ONLY`  
**Target Figma File:** `Onmatch_web`  
**Target File Key:** `iWHmlWyC4FryNrnEu1nsew` *(inspected via active Figma Desktop MCP session)*  
**Baseline Specification Checked Against:** `ONMATCH-PH3-FIGMA-UPDATE-REP-001` Version `1.2` (`DD-01` – `DD-05`)  
**Audit Date:** 2026-11-28  
**Restrictions Honored:** Zero Figma modifications, zero application code edits, zero manual editing started

---

## 1. File Identity & Reconciliation (`dBVFiOO3kJmL1dKiA2nrNl` vs `iWHmlWyC4FryNrnEu1nsew`)

### 1.1 Findings
* **Top-Level Pages (6 Pages — Identical Page IDs & Names):**
  * `0:1` — `Onmatch concept and design - pc` (`11,695` bytes XML — **byte-for-byte identical** Desktop masters `2:2`, `223:405`, `303:702`, `104:535`, `223:554`, `223:406`)
  * `89:396` — `Onmatch concept and design - mobile` (**NOW POPULATED** with **all 5 Mobile Designs** as top-level frames — previously returned empty `0×0` during earlier inspection before this file/page was loaded in Figma Desktop)
  * `12:407` — `component` (identical Desktop symbols + `175:232` `product mobile`)
  * `280:1644` — `Product card motion` (identical Desktop card drawers `280:855`)
  * `309:750` — `Mobile motion components` (identical Corporate mobile sections + 5 legacy JOB MATCH mobile frames + `309:1551` footer)
  * `315:1570` — `Mobile product components` (identical `350px` mobile touch card drawers `315:819` & role selector `315:1458`)
* **Important Technical Caveat:** The local Figma Desktop MCP (`get_metadata`) queries whichever file is currently active in Figma Desktop and does not echo the `fileKey` string back in its XML response. Inspection was executed immediately against the active `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`) document.

### 1.2 File Authority Verdict
* **Classification:** `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`) is a **direct working continuation / populated authoritative copy** of the earlier file (`dBVFiOO3kJmL1dKiA2nrNl`), sharing the exact Desktop & Component node IDs while containing the complete assembled Mobile artboards inside Page `89:396`.
* **Authoritative Status:** **`YES — TREAT iWHmlWyC4FryNrnEu1nsew (Onmatch_web) AS THE CURRENT AUTHORITATIVE WORKING FILE`** and update future Phase 3 specification references from `dBVFiOO3kJmL1dKiA2nrNl` to `iWHmlWyC4FryNrnEu1nsew`.
* **Structural Discovery:** The 5 requested mobile names (`landing-drawer-mobile`, `landing-page-mobile`, `product-page-mobile`, `product-drawer-mobile`, `contact-page-mobile`) are **not separate top-level Figma Pages** — they all exist as **5 Top-Level Frames inside Page `89:396` (`Onmatch concept and design - mobile`)**.

---

## 2. Complete Figma Page & Mobile Frame Inventory

### 2.1 All Top-Level Pages in `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`)

| Page ID | Exact Page Name | Content Summary |
|---|---|---|
| `0:1` | `Onmatch concept and design - pc` | Desktop `1440px` masters (`2:2`, `223:405`, `303:702`) + Desktop section frames |
| `89:396` | `Onmatch concept and design - mobile` | **Contains ALL 5 discovered Mobile Top-Level Frames** (`329:551`, `104:367`, `313:2571`, `322:551`, `309:751`) |
| `12:407` | `component` | Desktop nav/card symbols (`12:455`, `137:1727`, `175:453`) + `175:232` (`product mobile`) |
| `280:1644` | `Product card motion` | Desktop interactive card drawer component sets (`280:855`) |
| `309:750` | `Mobile motion components` | Corporate `390px` mobile section symbols (`309:775`–`309:1067`) + 5 Legacy JOB MATCH frames (`309:1093`, `1131`, `1209`, `1283`, `1399`) + Footer (`309:1551`, `309:1577`) |
| `315:1570` | `Mobile product components` | Reusable `350px` CAR MATCH mobile touch drawers (`315:819`: Benefits, Features, Advantages) + Mobile Role Selector (`315:1458`) |

### 2.2 Discovered Mobile Top-Level Frames (Inside Page `89:396`)

| Target Name Requested | Exact Frame Name in Figma | Parent Page ID | Top-Level Frame ID | Dimensions (`W × H`) | Overall Audit Status |
|---|---|---|---|---|---|
| `landing-drawer-mobile` | `landing-drawer-mobile` | `89:396` | **`329:551`** | `390 × 844 px` | **`EXISTS — REQUIRES CORRECTION`** |
| `landing-page-mobile` | `landing-page-mobile` | `89:396` | **`104:367`** | `390 × 6393 px` | **`EXISTS — REQUIRES CORRECTION`** |
| `product-page-mobile` | `product-page-mobile` | `89:396` | **`313:2571`** | `390 × 10633.65 px` | **`EXISTS — REQUIRES CORRECTION`** |
| `product-drawer-mobile` | `product-drawer-mobile` | `89:396` | **`322:551`** | `390 × 844 px` | **`EXISTS — REQUIRES CORRECTION`** |
| `contact-page-mobile` | `contact-page-mobile` | `89:396` | **`309:751`** | `390 × 1612 px` | **`EXISTS — REQUIRES CORRECTION`** |

---

## 3. Existing Frame, Layer Hierarchy & Component Inventory

### 3.1 `329:551` — `landing-drawer-mobile` (`390 × 844 px`)
* `331:585` `landing-drawer__drawer-backdrop` (`90 × 844 px`, dark overlay on left)
* `331:571` `drawer` (`300 × 844 px`, white right panel):
  * `331:572` `drawer__header` (`252 × 44 px`): `331:573` text `"Menu"` + `331:574` `drawer-header__close-button` (`44 × 44 px` `✕`)
  * `331:577` `drawer__divider` (`252 × 1 px`)
  * `331:578` `drawer__navigation` (`252 × 160 px`):
    * `331:579` `drawer-navigation__home-link` (`"Home"`, `252 × 48 px`)
    * `331:581` `drawer-navigation__about-link` (`"About us"`, `252 × 48 px`)
    * `331:583` `drawer-navigation__products-link` (`"Products"`, `252 × 48 px`)
* *Missing inside drawer:* `News`, `Contact us`, Products expandable accordion, full-width `Contact us .` CTA button, `ONMATCH` logo in drawer header.

### 3.2 `322:551` — `product-drawer-mobile` (`390 × 844 px`)
* `322:552` `product-drawer__drawer-backdrop` (`90 × 844 px`)
* `319:551` `drawer` (`300 × 844 px`, white right panel):
  * `319:552` `drawer__header`: `319:553` text `"Menu"` + `319:554` `drawer-header__close-button` (`44 × 44 px` `✕`)
  * `319:557` `drawer__divider` (`252 × 1 px`)
  * `319:558` `drawer__navigation` (`252 × 160 px`):
    * `313:2580` `drawer-navigation__home-link` (`"Home"`, `252 × 48 px`)
    * `313:2582` `drawer-navigation__features-link` (`"Features"`, `252 × 48 px`)
    * `313:2584` `drawer-navigation__how-it-works-link` (`"How to use"`, `252 × 48 px`)
* *Missing inside drawer:* `Product Switcher` accordion (Collapsed & Expanded variants), `Download` CTA button inside drawer, anchor labels aligned to `Product`, `Features`, `How it works`.

### 3.3 `104:367` — `landing-page-mobile` (`390 × 6393 px`)
* `166:93` `site-header` (`390 × 83 px`): Logo + `ONMATCH` (`331:558`) + Yellow `Contact` pill (`331:561`, `104 × 44 px`) + Hamburger (`163:402`, `44 × 44 px`)
* `309:801` `hero` (instance of `309:775`, `390 × 801 px`)
* `309:849` `about` (instance of `309:821`, `390 × 1331 px` — legacy collage + large blank top gap from `y=519` offset)
* `309:896` `mission` (instance of `309:871`, `390 × 993 px`)
* `309:952` `products` (instance of `309:915`, `390 × 1996 px`)
* `309:1000` `news` (instance of `309:983`, `390 × 843 px`)
* `309:1083` `site-footer` (instance of `309:1067`, `390 × 429 px`)
* *Note:* Contact section is not embedded on `landing-page-mobile`; it is a dedicated frame `309:751` (`contact-page-mobile`), matching the React app's `/contact` route.

### 3.4 `313:2571` — `product-page-mobile` (`390 × 10633.65 px`)
* `313:2572` `site-header` (`390 × 64 px`): Logo + `ONMATCH` (`313:2574`) + Yellow `Download` pill (`313:2577`, `104 × 44 px`) + Hamburger (`319:559`, `44 × 44 px`)
* `313:2586` `hero` (`390 × 716 px`) + `313:2615` `brand-strip` (`390 × 69 px`) — CAR MATCH Hero on **light/white background** (differs from Desktop dark gradient); `313:2593` phone preview image (`717 × 288 px` clipped inside `350 × 288 px`)
* `313:2618` `product-about` (`390 × 1150.7 px`): Dark `#242421` panel, CAR MATCH yellow logo (`313:2620`), title, description, 2-col metrics (`313:2626`: `"1,000 Donwload"` / `"4.4 ★ Ratting"` — legacy typos, no `BASELINE_MOCK` note) + inline `313:2633` `product-about__app-preview` (`overview-phone.png`, `350 × 487 px`, cropped image `313:2634` at `w=373.88px`)
* `313:2635` `benefits` (`390 × 1219.5 px`): Headline + `"แตะการ์ดเพื่อดูรายละเอียด"` + **3 instances of `315:1570` touch cards** (`313:2638`, `313:2639`, `313:2640`, `350px` wide, 1-col)
* `313:2641` `features` (`390 × 1598.5 px`): Dark section + `"แตะการ์ดเพื่อดูรายละเอียด"` + **6 instances of `315:1570` touch cards** (`313:2645`–`313:2650`, `350 × 218.75 px`, 1-col)
* `313:2651` `how-it-works` (`390 × 3042 px`): Yellow section + `313:2654` instance of `315:1458` (`Mobile how-to-use role selector`, `350 × 2820 px`) — *bug: active `ผู้ซื้อ` tab shows `"สำหรับผู้ขาย"` heading and legacy JOB MATCH step copy/images*
* `313:2655` `product-video` (`390 × 385 px`): Dark section + landscape poster `313:2658` (`350 × 178 px`, aspect ~`1.97:1`) with left/right yellow triangles + 4 pagination dots (`313:2663`)
* `313:2668` `product-advantages` (`390 × 1535.3 px`): Yellow bg, `WHY CAR MATCH?`, CAR MATCH logo (`313:2672`), Buyer group (`313:2675` — **3 instances of `315:1570` `350 × 140 px` touch cards** `313:2677`–`2679`), Seller group (`313:2680` — **3 instances of `315:1570` `350 × 140 px` touch cards** `313:2682`–`2684`)
* `313:2685` `app-download` (`390 × 434.6 px`): White bg, headline (`"CARMATCH"` missing space), vertical `260 × 79 px` Google Play (`313:2687`) & App Store (`313:2708`) badges (no Coming Soon disabled state on App Store)
* `313:2716` `site-footer` (`390 × 419 px`): **Legacy JOB MATCH footer** (`"JOB MATCH"` brand heading + `Home / Features / How to use` instead of shared `ONMATCH` Global Footer)

### 3.5 `309:751` — `contact-page-mobile` (`390 × 1612 px`)
* `309:762` `site-header` (`390 × 83 px`): Same `83px` Corporate header with redundant `Contact` pill button on the header bar
* `309:1042` `contact` (instance of `309:1011`, `390 × 1100 px`): Clean 1-column stack (Contact Intro → Details → 4 vertical form fields → full-width yellow submit button `ส่งข้อความ` → disclaimer)
* `309:1593` `site-footer` (instance of `309:1067`, `390 × 429 px`): Clean 1-column ONMATCH mobile footer

---

## 4. Screenshot Evidence Index (Captured Read-Only from Active Figma)

| Node ID | Frame / Section Name | Evidence Screenshot Path | Key Visual Observation |
|---|---|---|---|
| `329:551` | `landing-drawer-mobile` | `steps/2772/media_0.png` | Shows `"Menu"`, `Home`, `About us`, `Products`; missing `News`, `Contact us`, Products accordion, CTA |
| `322:551` | `product-drawer-mobile` | `steps/2773/media_0.png` | Shows `"Menu"`, `Home`, `Features`, `How to use`; missing Product Switcher accordion & `Download` CTA |
| `166:93` | `landing-page-mobile` → `site-header` | `steps/2775/media_0.png` | `83px` tall with yellow `Contact` pill next to Hamburger |
| `313:2572` | `product-page-mobile` → `site-header` | `steps/2776/media_0.png` | `64px` tall with yellow `Download` pill next to Hamburger (conflicts with `DG-01`) |
| `309:751` | `contact-page-mobile` | `steps/2774/media_0.png` | Clean 1-col Contact page & footer; header `309:762` has redundant `Contact` button |
| `309:849` | `landing-page-mobile` → `about` | `steps/2796/media_0.png` | Large blank top gap + legacy collage (`3 ผลิตภัณฑ์`) instead of Desktop Content Master |
| `313:2586` | `product-page-mobile` → `hero` | `steps/2782/media_0.png` | Light/white background CAR MATCH Hero (vs Desktop dark gradient) |
| `313:2618` | `product-page-mobile` → `product-about` | `steps/2777/media_0.png` | Dark `#242421` panel; typos `"1,000 Donwload"` / `"4.4 ★ Ratting"`; inline `350px` cropped app preview |
| `313:2635` | `product-page-mobile` → `benefits` | `steps/2783/media_0.png` | 1-col `350px` `315:1570` touch cards — clean & compliant |
| `313:2641` | `product-page-mobile` → `features` | `steps/2784/media_0.png` | 6× 1-col `350px` `315:1570` touch cards — compliant with `DG-04.1` |
| `313:2651` | `product-page-mobile` → `how-it-works` | `steps/2795/media_0.png` | Active `ผู้ซื้อ` tab paired with `"สำหรับผู้ขาย"` heading & JOB MATCH placeholder steps |
| `313:2655` | `product-page-mobile` → `product-video` | `steps/2785/media_0.png` | Landscape `350×178` poster (`~1.97:1`) with yellow side arrows + JOB MATCH thumbnail |
| `313:2668` | `product-page-mobile` → `product-advantages` | `steps/2786/media_0.png` | 1-col `350px` Buyer + Seller `315:1570` touch cards — compliant with `DG-04.3` |
| `313:2685` | `product-page-mobile` → `app-download` | `steps/2787/media_0.png` | Vertical `260×79` badges; `"CARMATCH"` copy & missing Coming Soon disabled state on App Store |
| `313:2716` | `product-page-mobile` → `site-footer` | `steps/2800/media_0.png` | Legacy `"JOB MATCH"` footer heading instead of shared `ONMATCH` Global Footer |

---

## 5. Requirement-by-Requirement Compliance Matrix (vs Version 1.2)

### A. Corporate Mobile Drawer — `DD-01` & `DG-02` (`329:551`, `166:93`, `309:762`)

| Requirement | Status | Audit Finding |
|---|---|---|
| No separate `Home` menu item (`DD-01`) | **`EXISTS — REQUIRES CORRECTION`** | `331:579` currently displays `"Home"` — must be removed |
| ONMATCH Logo navigates to `/` | **`EXISTS — PARTIAL`** | Logo exists in closed header (`331:558`), but open drawer header (`331:573`) shows `"Menu"` text instead of `ONMATCH` logo |
| Menu includes `About us`, `Products`, `News`, `Contact us` | **`EXISTS — PARTIAL`** | Has `About us` (`331:581`) and `Products` (`331:583`, flat — no accordion); **`News` and `Contact us` are MISSING** |
| `Contact us .` CTA inside Drawer | **`MISSING`** | Currently placed on closed header (`331:561`) instead of inside drawer (`331:571`) |
| Closed Header: `72px`, Logo + Hamburger only | **`EXISTS — REQUIRES CORRECTION`** | Currently `83px` tall (`166:93` / `309:762`) and contains `Contact` pill button on bar |

### B. Product Mobile Drawer — `DG-01` (`322:551`, `313:2572`)

| Requirement | Status | Audit Finding |
|---|---|---|
| Closed Header `72px`, NO `Download` CTA on bar | **`EXISTS — REQUIRES CORRECTION`** | `313:2572` is `64px` tall and shows `Download` pill (`313:2577`) on closed header bar |
| `Download` CTA inside Drawer | **`MISSING`** | Not present in `319:551` |
| Product Switcher Accordion (Collapsed & Expanded states) | **`MISSING`** | Neither collapsed nor expanded Product Switcher exists in `322:551` |
| Section anchors: `Product`, `Features`, `How it works` | **`EXISTS — REQUIRES CORRECTION`** | Currently labeled `"Home"` (`313:2580`), `"Features"` (`313:2582`), `"How to use"` (`313:2584`) |

### C. Corporate Mobile Page — `DG-03` / `DG-06` (`104:367`)

| Requirement | Status | Audit Finding |
|---|---|---|
| Hero (`309:801`), Mission (`309:896`), Products (`309:952`), News (`309:1000`), Footer (`309:1083`) | **`EXISTS — COMPLIANT`** | All 5 sections exist cleanly as `390px` stacked instances from `309:750` |
| Contact section coverage | **`EXISTS — COMPLIANT`** | Lives on dedicated `309:751` (`contact-page-mobile`), matching `/contact` route |
| About section follows approved Desktop Content Master (`DG-06`) | **`EXISTS — REQUIRES CORRECTION`** | `309:849` (instance of `309:821`) still has blank top gap + legacy `"3 ผลิตภัณฑ์"` collage; lacks Infographic, `ONMATCH ECOSYSTEM`, and updated Commitment card |
| Corporate About statistics carry `BASELINE_MOCK` attribution (v1.2) | **`MISSING`** | Stats block does not exist yet in `309:821` |

### D. Product Mobile Page — `DG-04` / `DD-02` (`313:2571`)

| Requirement | Status | Audit Finding |
|---|---|---|
| All 8 Product Sections present (`#hero`..`#download`) | **`EXISTS — COMPLIANT`** | All 8 sections (`313:2586`, `2618`, `2635`, `2641`, `2651`, `2655`, `2668`, `2685`) are assembled in `313:2571` |
| `overview-phone.png` inline & centered between About and Benefits (`DD-02`) | **`EXISTS — REQUIRES CORRECTION`** | Exists inline at `313:2633` with zero absolute-position overlap ✓, **but** is `350 × 487 px` cropped inside `#about` (`313:2634` width `373.88px`) instead of centered uncropped `max-width: 260px` (`height: auto`) between `#about` and `#benefits` |
| Benefits (`313:2635`), Features (`313:2641`), Advantages (`313:2668`) use `315:1570` touch drawers | **`EXISTS — COMPLIANT`** | All 3 sections already instance `315:1570` 1-column `350px` touch drawers! |
| Video (`313:2655`) is responsive 16:9 landscape | **`EXISTS — REQUIRES CORRECTION`** | Landscape container exists (`350 × 178 px`, ~`1.97:1`) — adjust height to `197px` for exact 16:9, remove decorative arrows/play label mismatch |
| Copy / Theme / Footer consistency | **`EXISTS — REQUIRES CORRECTION`** | Product About has typos (`"1,000 Donwload"`, `"4.4 ★ Ratting"`) & lacks `BASELINE_MOCK` note; Hero (`313:2586`) is white bg (vs Desktop dark); How It Works (`313:2651`) shows `"สำหรับผู้ขาย"` under active `ผู้ซื้อ` tab + JOB MATCH steps; Download says `"CARMATCH"` without disabled Coming Soon App Store state; Footer (`313:2716`) shows legacy `"JOB MATCH"` instead of `ONMATCH` |

### E. Contact Mobile Page (`309:751`)

| Requirement | Status | Audit Finding |
|---|---|---|
| Single-column layout (`309:1042`) | **`EXISTS — COMPLIANT`** | Clean 1-column vertical stack |
| Form fields & full-width Submit button | **`EXISTS — COMPLIANT`** | All 4 fields (`ชื่อ-นามสกุล`, `บริษัท`, `อีเมล`, `ข้อความ`) + full-width yellow submit button + disclaimer |
| Spacing & touch targets | **`EXISTS — COMPLIANT`** | Generous vertical spacing and `≥44px` touch targets |
| Header alignment (`309:762`) | **`EXISTS — REQUIRES CORRECTION`** | `83px` height + redundant `Contact` pill button on Contact page header bar (should use `72px` Corporate Mobile Header) |

---

## 6. Existing Design Gaps Summary

1. **Navbar / Drawer Spec Gaps (`329:551`, `322:551`, `166:93`, `309:762`, `313:2572`):**
   * Header heights inconsistent (`83px` Corporate vs `64px` Product — both need `72px`) and both place CTA pills (`Contact` / `Download`) on the closed header bar instead of inside Drawers.
   * Corporate Drawer (`329:551`) includes `Home` (violates `DD-01`), lacks `News`, `Contact us`, Products accordion, and `Contact us .` CTA.
   * Product Drawer (`322:551`) lacks Product Switcher Accordion (Collapsed & Expanded), lacks `Download` CTA, and uses `"Home"` / `"How to use"` instead of `"Product"` / `"How it works"`.
2. **Corporate About Mobile (`309:821` → `309:849`):** Needs Desktop Content Master migration, blank-gap fix, and `BASELINE_MOCK` attribution (`DG-06`).
3. **Product Mobile Refinements (`313:2571`):** `overview-phone.png` resize from `350px` cropped to `max-width: 260px` centered uncropped (`DD-02`), copy typo fixes (`Donwload` / `Ratting` / `CARMATCH` / `สำหรับผู้ขาย` tab mismatch), `16:9` exact video height (`197px`), App Store Coming Soon state, `ONMATCH` Global Footer swap (`313:2716` → `309:1067`), and confirm light vs dark Hero background (`313:2586`).
4. **Legacy Prefix (`DD-04`):** 5 legacy frames on `309:750` (`309:1093`, `1131`, `1209`, `1283`, `1399`) still need `[LEGACY — DO NOT USE]` prefix (`309:1551` excluded).
5. **Tablet Artboards (`DG-05` + `DD-05`):** Completely absent — zero Tablet `1024px` artboards exist anywhere in `Onmatch_web`.

---

## 7. Reusable Existing Assets & Components (Do NOT Rebuild From Scratch!)

| Asset / Component | Source Node ID(s) | Page | Reuse Verdict |
|---|---|---|---|
| Mobile Corporate Hero, Mission, Products, News, Footer | `309:775`, `309:871`, `309:915`, `309:983`, `309:1067` | `309:750` / `89:396` | **REUSE AS-IS** (already instanced in `104:367`) |
| Mobile Contact Section & Footer | `309:1011` (`309:1042`), `309:1067` (`309:1593`) | `309:750` / `89:396` | **REUSE AS-IS** (update header `309:762` & placeholder contact strings only) |
| Mobile Product 1-Col Touch Card Drawers (Benefits, Features, Advantages) | `315:819` (`315:840`–`315:1285`) | `315:1570` / `89:396` | **REUSE AS-IS** (already assembled cleanly in `313:2635`, `313:2641`, `313:2668`!) |
| Mobile Role Selector Component | `315:1458` (`315:1399`, `315:1438`) | `315:1570` | **REUSE STRUCTURE** (fix CAR MATCH Buyer/Seller heading & step copy) |
| Existing Mobile Page Shells (`104:367`, `313:2571`, `309:751`) & Drawer Shells (`329:551`, `322:551`) | `89:396` top-level frames | `89:396` | **REUSE & EDIT IN PLACE** — saves ~70% of manual Figma authoring effort! |

---

## 8. Recommended Reuse & Correction Plan (For Approval Before Manual Editing)

**Do NOT create duplicate Mobile Pages.** Instead, apply targeted in-place corrections inside `Onmatch_web` (`iWHmlWyC4FryNrnEu1nsew`):

1. **Correct Existing Headers & Drawers In Place:**
   * Convert `166:93` / `309:762` → `72px` Corporate Mobile Header (remove header `Contact` button); update `329:551` (`landing-drawer-mobile`) per `DD-01` & `DG-02` (remove `Home`, add `News`, `Contact us`, Products accordion, `Contact us .` CTA, `ONMATCH` logo).
   * Convert `313:2572` → `72px` Product Mobile Header (remove header `Download` button); update `322:551` (`product-drawer-mobile`) per `DG-01` (add Collapsed & Expanded Product Switcher Accordion, rename anchors to `Product` / `Features` / `How it works`, add `Download` CTA inside drawer).
2. **Correct Existing `309:821` / `309:822` (Corporate About Mobile):** Replace legacy collage + blank top gap with Desktop Content Master + `BASELINE_MOCK` attribution (`DG-06`) — automatically updates `309:849` inside `104:367`.
3. **Refine Existing `313:2571` (`product-page-mobile`):**
   * Resize/reposition `313:2633` (`overview-phone.png`) to centered uncropped `max-width: 260px` (`height: auto`) between `#about` and `#benefits` (`DD-02`).
   * Fix typos (`1,000+ Downloads`, `4.4 ★ Rating`, `BASELINE_MOCK`, `CAR MATCH`, Buyer/Seller heading match), adjust `313:2658` video poster to exact 16:9 (`350 × 197 px`), add App Store Coming Soon state, replace `313:2716` JOB MATCH footer with shared `ONMATCH` mobile footer (`309:1067`), and confirm Hero light vs dark bg (`313:2586`).
4. **Prefix Legacy Frames (`DD-04`):** Add `[LEGACY — DO NOT USE]` to `309:1093`, `309:1131`, `309:1209`, `309:1283`, `309:1399` (do NOT prefix `309:1551`).
5. **Create Only What Is Genuinely Missing:** New page `Onmatch concept and design - tablet` with the 3 `1024px` Tablet Landscape Artboards (`DD-05` + `DD-03`).

---

## 9. Exact Frames That Are Genuinely Missing

| Missing Item | Target Location | Required / Optional | Reference |
|---|---|---|---|
| `landing-page-tablet-1024` (`1024px`) | New Page: `Onmatch concept and design - tablet` | **Required** | `DG-05`, `DD-05` |
| `product-page-tablet-1024` (`1024px`) | New Page: `Onmatch concept and design - tablet` | **Required** | `DG-05`, `DD-03`, `DD-05` |
| `contact-page-tablet-1024` (`1024px`) | New Page: `Onmatch concept and design - tablet` | **Required** | `DG-05`, `DD-03`, `DD-05` |
| `product-drawer-mobile` — `Switcher=Expanded` state | Page `89:396` (next to `322:551`) or Component `12:407` | **Required** | `DG-01` |
| `landing-drawer-mobile` — `Products=Expanded` state | Page `89:396` (next to `329:551`) or Component `12:407` | **Required** | `DG-02` |
| `[BOUNDARY TEST] *-mobile-768` (3 frames) | Page `89:396` (Verification section) | Optional (Test reference only) | `DD-05` |

---

## 10. Confirmation of Read-Only Restrictions & Stop Gate

* **Figma Canvas:** **UNCHANGED** (strictly read-only `get_metadata` & `get_screenshot` calls only).
* **Application Source Code / Config / `dist/` / Git:** **UNCHANGED** (only this audit report was created).
* **STOPPING HERE** — Awaiting user approval on the Reuse & Correction Plan before updating `ONMATCH-PH3-FIGMA-UPDATE-REP-001` or starting any Manual Figma Editing.
