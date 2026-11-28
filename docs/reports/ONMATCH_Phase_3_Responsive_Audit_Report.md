# ONMATCH Phase 3 — Responsive Audit Report (Audit Only)

**Document ID:** `ONMATCH-PH3-AUD-001`  
**Project:** ONMATCH Corporate Website (`D:\onmatchweb`)  
**Phase:** Phase 3 — Responsive Improvements (Step 1: Audit Only)  
**Baseline Status:** Phase 2 (`Shared Product Template Refactoring`) closed with `GATE C PASSED`  
**Audit Date:** 2026-11-28  
**Audit Mode:** Read-Only Inspection (Zero modifications to source code, CSS, HTML, `package.json`, dependencies, `dist/`, or Git history)  
**Final Audit Verdict:** **`CONDITIONALLY READY — DESIGN APPROVAL REQUIRED`**

---

## 1. Executive Summary

การตรวจสอบ Responsive Audit รอบนี้ประเมินพฤติกรรมของเว็บไซต์ ONMATCH จริงผ่าน Headless Chrome (CDP Device Emulation) ครบทั้ง **7 ขนาดหน้าจอ** (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `375×667`) บนทุกหน้าหลัก (`/`, `/products/car-match`, `/contact`) และเปรียบเทียบโดยตรงกับไฟล์ Figma ที่เชื่อมต่ออยู่จริงครบทุก Canvas (`0:1`, `89:396`, `12:407`, `280:1644`, `309:750`, `315:1570`)

| Audit Metric | Count / Status |
|---|---|
| **Overall Responsive Status** | **NOT RESPONSIVE-READY** — หน้าเว็บปัจจุบันออกแบบและเขียน CSS แบบ Desktop-first (`1440px`) เกือบทั้งหมด มี `@media` เพียง 6 จุดทั่วระบบ ทำให้เกิดการซ้อนทับ, ตัดขอบ (clipping) และล้นหน้าจออย่างรุนแรงตั้งแต่ระดับ `1280px` (Product Page), `1024px` (Contact/Product) จนถึง `768px` และ Mobile (`430/390/375px`) |
| **Pages Audited** | `3` pages (`CorporateLandingPage`, `ProductPage / ProductTemplate` for `CAR MATCH`, `ContactPage`) |
| **Shared Components Verified** | `8` shared/core units (`Corporate Navbar`, `Product Navbar`, `Product Dropdown`, `Footer`, `YellowUtilityStrip`, `Primary Buttons`, `Product/Feature/Benefit/Advantage Cards`, `Images & Media`) |
| **Total Issues Found** | **`15` Issues** (`8 Critical`, `6 High`, `1 Medium`) — แยกชัดเจนจาก Design Gaps |
| **Total Design Gaps Found** | **`6` Design Gaps (`DESIGN GAP — NEEDS APPROVAL`)** — รวมถึง Mobile Canvas `89:396` ที่ว่างเปล่า, ไม่มี Figma Mobile Navbar/Product Drawer, ไม่มี Tablet artboards ทั้งหมด และความขัดแย้งระหว่าง Mobile Canvas `309:750` (JOB MATCH เดิม) กับ `315:1570` (`350px` touch drawers) |
| **Readiness for Implementation** | **CONDITIONALLY READY — DESIGN APPROVAL REQUIRED** (สามารถแก้ Desktop/overflow bugs ที่มี Figma Desktop ยืนยันได้ แต่ต้องรอการอนุมัติข้อกำหนด Mobile & Tablet Design Gaps ก่อนเริ่มทำ Phase 3 เต็มรูปแบบ) |

> [!NOTE]
> Figma MCP แจ้งคำแนะนำเพิ่มเติมจาก Figma ให้พิจารณาใช้งาน Remote MCP Server สำหรับเวิร์กโฟลว์ Design-to-Code: https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/

---

## 2. Project Inspection

### 2.1 Pages Inspected
* `src/pages/CorporateLandingPage.tsx` (Route `/`) — Sections: Hero + `YellowUtilityStrip`, About Us (`#about`), Mission 4 Pillars (`.landing-mission`), Products (`#products`), News & Insights (`#news`) + News Modal
* `src/pages/ProductPage.tsx` + `src/components/ProductTemplate.tsx` (Route `/products/car-match`, 1 published product currently in `DEFAULT_PRODUCTS`) — Shared 8 Sections: `#hero`, `#about`, `#benefits`, `#features`, `#guide`, `#video`, `#advantages`, `#download`
* `src/pages/ContactPage.tsx` (Route `/contact`) — Contact Intro/Details Column + Contact Form Card Column

### 2.2 Shared Components Inspected
* `src/components/Navbar.tsx` (Corporate Navbar, Product Navbar, Product Dropdown)
* `src/components/Footer.tsx` (Global 4-column Footer)
* `src/components/YellowUtilityStrip.tsx` (Marquee brand strip)
* `src/components/icons/ProductIcons.tsx` (`<ProductIcon />` SVG set)
* `src/components/ProductTemplate.tsx` (Cards, Role Switcher, Video Player, Store Badges)
* `src/App.tsx` (Shell & Routing)

### 2.3 Relevant CSS Files
* `src/styles/tokens.css` (157 lines) — Defines `--container-max-width: 1440px`, `--container-content-width: 1312px`, `--navbar-height-desktop: 94px`, `--navbar-height-mobile: 72px`, and fluid `clamp()` typography tokens (`--font-size-display-2xl` etc., though many `.prd-*` selectors override with fixed px values such as `85px`).
* `src/styles/global.css` (146 lines) — Reset, `body { overflow-x: hidden; }` (L26 — masks horizontal overflow scrollbars while clipping content off-screen), `.container`, `.section`, `.btn-primary`.
* `src/styles/components.css` (2,759 lines) — All page and component layout styles.

### 2.4 Responsive Breakpoints Currently Found in Code

ทั้งโปรเจกต์มี `@media` rules เพียง **6 จุดเท่านั้น**:

| # | File & Line | Media Query | Scope Currently Covered |
|---|---|---|---|
| 1 | `src/styles/global.css` L63–68 | `@media (max-width: 768px)` | `.container` horizontal padding `24px` → `16px` |
| 2 | `src/styles/global.css` L75–80 | `@media (max-width: 768px)` | `.section` vertical padding `80px` → `48px` |
| 3 | `src/styles/components.css` L997–1001 | `@media (max-width: 1024px)` | `.landing-products__cards-wrap { flex-wrap: wrap; }` |
| 4 | `src/styles/components.css` L1003–1029 | `@media (max-width: 768px)` | `.landing-products` header stacking, divider hide, vertical card stack, hover width `100%` |
| 5 | `src/styles/components.css` L1697–1703 | `@media (max-width: 1440px)` | `.prd-overview__right-phone-wrap { left: auto; right: -80px; width: 680px; }` *(สาเหตุโดยตรงของ bug ทับ `#benefits` ตั้งแต่ `1440px` ลงมา)* |
| 6 | `src/styles/components.css` L2731–2735 | `@media (max-width: 768px)` | `.product-page section[id] { scroll-margin-top: var(--navbar-height-mobile); }` |

**Components with ZERO `@media` rules:** `Navbar` (Corporate & Product), `Footer`, `Landing Hero`, `Landing About`, `Landing Mission`, `Landing News`, `Contact Page`, `Product Hero`, `Product About`, `Product Benefits`, `Product Features`, `Product Guide`, `Product Video`, `Product Advantages`, `Product Download`.

---

## 3. Viewport Test Results

สัญลักษณ์สถานะ:
* **`PASS`** — แสดงผลเหมาะสม ไม่มี overflow/overlap/clipping
* **`ISSUE`** — พบ Implementation Bug (ซ้อนทับ, ล้นจอ, ตัดขอบ, อ่านไม่ได้)
* **`DESIGN GAP`** — ขาดแบบ Figma ที่อนุมัติหรือสเปกขัดแย้งกัน ต้องขออนุมัติก่อนออกแบบ/พัฒนา
* **`ISSUE + DESIGN GAP`** — พบทั้งปัญหาการแสดงผลในโค้ดปัจจุบันและขาดแบบ Figma สำหรับขนาดหน้านั้น

### 3.1 Page & Section Matrix Across All 7 Audit Viewports

| Page / Component | 1440×900 | 1280×800 | 1024×768 | 768×1024 | 430×932 | 390×844 | 375×667 |
|---|---|---|---|---|---|---|---|
| **Corporate Navbar** | PASS | PASS | PASS | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Product Navbar & Dropdown** | PASS | PASS | PASS | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Landing — Hero** | PASS | PASS | PASS | PASS | ISSUE | ISSUE | ISSUE |
| **Landing — About Us** | PASS | PASS | PASS | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Landing — Mission (4 Pillars)** | PASS | PASS | PASS | ISSUE + DESIGN GAP | ISSUE | ISSUE | ISSUE |
| **Landing — Products** | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| **Landing — News & Insights** | PASS | PASS | PASS | ISSUE + DESIGN GAP | ISSUE | ISSUE | ISSUE |
| **Product — 1. Hero (`#hero`)** | PASS | PASS | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Product — 2. About (`#about`)** | PASS | PASS | PASS | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Product — 3. Benefits (`#benefits`)** | **ISSUE** *(ISS-01)* | **ISSUE** *(ISS-01)* | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Product — 4. Features (`#features`)** | **ISSUE** *(ISS-01)* | **ISSUE** *(ISS-01)* | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Product — 5. Guide (`#guide`)** | PASS | PASS | PASS | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Product — 6. Video (`#video`)** | PASS | PASS | PASS | PASS *(no tablet spec)* | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Product — 7. Advantages (`#advantages`)** | PASS *(+3px edge)* | **ISSUE** *(ISS-03)* | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Product — 8. Download (`#download`)** | PASS | PASS | PASS | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP | ISSUE + DESIGN GAP |
| **Contact Page (Intro + Form)** | PASS | PASS | **ISSUE** *(ISS-04)* | ISSUE + DESIGN GAP | ISSUE | ISSUE | ISSUE |
| **Global Footer** | PASS | PASS | PASS | PASS *(tight 4-col)* | ISSUE | ISSUE | ISSUE |

### 3.2 Measured Document Horizontal Width (`documentElement.scrollWidth` vs `window.innerWidth`)

| Viewport (`width`) | Landing `scrollWidth` | Product `scrollWidth` | Contact `scrollWidth` |
|---:|---:|---:|---:|
| **1440px** | `1425px` (OK) | `1425px` *(internal overlap)* | `1425px` (OK) |
| **1280px** | `1265px` (OK) | `1265px` *(internal clip +106px on `#advantages`)* | `1265px` (OK) |
| **1024px** | `1009px` (OK) | `1009px` *(internal clip +362px on `#advantages`)* | **`1148px` (+124px OVERFLOW)** |
| **768px** | **`976px` (+208px OVERFLOW)** | `753px` *(internal clip +610px on `#advantages`)* | **`1140px` (+372px OVERFLOW)** |
| **430px** | **`976px` (+546px OVERFLOW)** | **`614px` (+184px OVERFLOW; +764px internal clip)** | **`1140px` (+710px OVERFLOW)** |
| **390px** | **`977px` (+587px OVERFLOW)** | **`614px` (+224px OVERFLOW; +764px internal clip)** | **`1140px` (+750px OVERFLOW)** |
| **375px** | **`976px` (+601px OVERFLOW)** | **`614px` (+239px OVERFLOW; +764px internal clip)** | **`1140px` (+765px OVERFLOW)** |

*(หมายเหตุ: ค่า `1425px` บน `1440px` เกิดจาก scrollbar width `15px`; ใน Product Page หลาย section ใช้ `overflow: hidden` จึงทำให้ `docScrollW` แสดงต่ำกว่าความกว้างจริงของ element ที่ถูกตัดทิ้ง)*

---

## 4. Figma Reference Matrix

ตรวจสอบโดยตรงผ่าน Figma MCP (`get_metadata` & `get_screenshot`) ครบทุก Top-Level Canvas ในเอกสาร Figma:

| Page / Component | Figma Frame Name | Node ID | Canvas | Device Category | Design Completeness | Comparison Result |
|---|---|---|---|---|---|---|
| **Corporate Landing Page** | `landing-page-desktop` (`261:2173`–`261:2456`) | `2:2` | `0:1` (`pc`) | Desktop (`1440px`) | **Complete** | **Aligned** at `1440px` & `1280px` |
| **Corporate Navbar** | `site-header` | `104:535` | `0:1` (`pc`) | Desktop (`1440px`) | **Complete** | **Aligned** at `1440/1280/1024px` |
| **Product Page (CAR MATCH Master)** | `product-page-desktop` (`280:372`–`280:842`) | `223:405` | `0:1` (`pc`) | Desktop (`1440px`) | **Complete** | **Implementation Bug** at `1440px` (`223:406` has ZERO phone overlap; code overlaps `#benefits` & `#features`) |
| **Product Navbar** | `site-header` | `223:554` | `0:1` (`pc`) | Desktop (`1440px`) | **Complete** | **Aligned** at `1440/1280/1024px` |
| **Contact Page** | `contact-page-desktop` / `contact-section-desktop` | `303:702` / `261:2413` | `0:1` (`pc`) | Desktop (`1440px`) | **Complete** | **Aligned** at `1440/1280px`; overflows at `≤1024px` |
| **Global Footer** | `site-footer` / `site-footer-desktop` | `223:542` / `261:2456` | `0:1` (`pc`) | Desktop (`1440px`) | **Complete** | **Aligned** at `1440/1280/1024px` |
| **Desktop Card Drawers** | `Product card drawers — motion components` | `280:855` | `280:1644` | Desktop | **Complete** | **Aligned** (hover drawers implemented) |
| **All Tablet Layouts (1024 / 768)** | *None* | *None* | All Canvases | Tablet (`1024` / `768`) | **MISSING (0%)** | **`DESIGN GAP — NEEDS APPROVAL`** |
| **Full Mobile Page Canvas** | `Onmatch concept and design - mobile` | `89:396` | `89:396` | Mobile | **EMPTY (`0×0`)** | **`DESIGN GAP — NEEDS APPROVAL`** |
| **Mobile Corporate Navbar & Product Navbar / Drawer** | *None* *(top of `309:775` is blank)* | *None* (`89:396` empty) | `89:396` / `309:750` | Mobile / Tablet | **MISSING (0% in Figma)** *(Text wireframe only in Arch §10 for Corporate)* | **`DESIGN GAP — NEEDS APPROVAL`** |
| **Mobile Corporate Sections** | `Mobile section motion / Hero, About, Mission, Products, News, Contact, Footer` | `309:775`, `309:821`, `309:871`, `309:915`, `309:983`, `309:1011`, `309:1067` | `309:750` | Mobile (`390px`) | **Partial** *(Hero/Mission/Products/News/Contact/Footer usable; About `309:821` diverges from Desktop blocks; no Navbar)* | **Not Yet Implemented** (except `#products` basic stack) |
| **Mobile Product Sections (Motion)** | `Mobile product motion / Hero, About, Key Features, How to Use+Video, Why+Download, Footer` | `309:1093`, `309:1131`, `309:1209`, `309:1283`, `309:1399`, `309:1551` | `309:750` | Mobile (`390px`) | **INCOMPLETE / LEGACY** *(Based on old JOB MATCH, `309:1093` width is broken `614px`, old typos, NOT aligned to CAR MATCH Master `223:405`)* | **`DESIGN GAP — NEEDS APPROVAL`** |
| **Mobile Product Touch Components** | `Mobile product — reusable touch components` (Benefit/Feature/Advantage `350px` drawers, Role Selector) | `315:819`, `315:1458` | `315:1570` | Mobile (`350px` cards) | **Component-only** *(Conflicts with `309:1209` 2-col features & `309:1399` 3-col advantages)* | **`DESIGN GAP — NEEDS APPROVAL`** |
| **Mobile Product Card Variants** | `product mobile` (`Component 1`) | `175:232` / `175:272` | `12:407` | Mobile (`390px`) | **Component-only** (7 variants) | Reference only; not assembled into page |

---

## 5. Detailed Issue List

> หมายเหตุ: รายการนี้แยก **Implementation Bugs** ออกจาก **Design Gaps** (ซึ่งอยู่ใน Section 6)

| ID | Classification | Description | Location | Viewports Affected | Severity | Evidence | Figma Ref | Suggested Next Action |
|---|---|---|---|---|---|---|---|---|
| **ISS-01** | Implementation Bug | **Pre-existing Confirmed:** `overview-phone.png` overlaps `#benefits` yellow headline, Benefit cards, and `#features` cards. At `1440px`, `@media (max-width: 1440px)` activates (`right: -80px; width: 680px`), pushing phone left edge to `x=825px` and covering 3rd benefit card (`213×270px`), headline (`199×128px`), and right feature cards (`85px`). Escalates to cover card 2+3 at `1280px`, cards 2–3 + features `f1–f4` at `1024px`, all 3 cards at `768px`, and entire section at `≤430px`. | `src/styles/components.css` L1690–1703 (`.prd-overview__right-phone-wrap`) | `1440`, `1280`, `1024`, `768`, `430`, `390`, `375` | **Critical** | `p3_audit_product_1440x900_benefits.png` (ref `gate_c_after_sec_benefits.png`), `p3_audit_product_1280x800_benefits.png`, `p3_audit_product_1024x768_benefits.png`, `p3_audit_product_768x1024_benefits.png`, `p3_audit_product_390x844_benefits.png` | `223:406` (Desktop has **zero** overlap at `1440px`) | Align `1440px` positioning to Figma `223:406` (prevent overlap on desktop) and confirm mobile/tablet visibility rule (hide vs stack) under `DG-04` |
| **ISS-02** | Implementation Bug (+ `DG-01`/`DG-02`) | Global Navbar (Corporate & Product) has no responsive collapse: on Mobile (`430/390/375px`), `Home` / `Product` link collides directly on top of `ONMATCH` brand text, `About us` / `How it works` wrap vertically, `Contact us .` / `Download` buttons are pushed off-screen right, and header stays `94px` tall instead of `--navbar-height-mobile` (`72px`). At `768px`, links sit tightly against brand text. | `src/components/Navbar.tsx`, `src/styles/components.css` L11–180 (`.site-header*`) | `768`, `430`, `390`, `375` | **Critical** | `p3_audit_landing_390x844_top.png`, `p3_audit_product_390x844_top.png`, `p3_audit_contact_390x844_top.png`, `p3_audit_landing_768x1024_top.png` | `104:535`, `223:554` (Desktop); Arch §10 (Corporate Drawer); `DG-01`/`DG-02` | Implement responsive Mobile Drawer + `72px` mobile header after approving Mobile Product Navbar spec (`DG-01`) and breakpoint (`<1024px` vs `<768px`) |
| **ISS-03** | Implementation Bug | Product `#advantages` Dual Panels (`.prd-advantages__dual-panels` 2-col grid with `669px`-wide panels built from 3× `191px` cards + padding) overflow and clip the right Seller panel starting at **`1280px`** (`+106px`), **`1024px`** (`+362px`), **`768px`** (`+610px` — Seller panel completely cut off), and **`≤430px`** (`+764px`). | `src/styles/components.css` L2513–2580 (`.prd-advantages__dual-panels`, `.prd-advantages__panel`, `.prd-adv-card`) | `1280`, `1024`, `768`, `430`, `390`, `375` | **Critical** | `p3_audit_product_768x1024_advantages.png`, `p3_audit_product_390x844_advantages.png`, `phase3_audit_results.json` | `223:473` / `280:722` (Desktop); `DG-04` (Mobile conflict `309:1399` vs `315:1570`) | Make card widths fluid (`minmax(0, 1fr)`) on desktop (`1280px`) and stack panels vertically on tablet/mobile after approving mobile card pattern (`DG-04`) |
| **ISS-04** | Implementation Bug | Contact Page uses fixed `grid-template-columns: 520px 1fr; gap: 64px` (`.contact-section__container`) with no media queries. Causes real horizontal overflow at **`1024px`** (`docScrollW = 1148px`, form clipped `+124px`), **`768px`** (`1140px`, form clipped `+372px`), and **`430/390/375px`** (`1140px`, form completely off-screen right and title clipped). | `src/styles/components.css` L1262–1410 (`.contact-section__container`, `.contact-form-col`, `.contact-form__row-split`) | `1024`, `768`, `430`, `390`, `375` | **Critical** | `p3_audit_contact_1024x768_top.png`, `p3_audit_contact_390x844_top.png`, `phase3_audit_results.json` | `303:702` (Desktop), `309:1011` (Mobile 390px single-col stack) | Switch to fluid columns (`minmax(0, 1fr)`) on `1024px` and stack Intro above single-column Form on `≤768px` matching `309:1011` |
| **ISS-05** | Implementation Bug | Corporate Landing `#about` uses fixed `grid-template-columns: 580px 1fr; gap: 64px` (`.landing-about__content-grid`). At `768px`, right narrative/ecosystem column overflows right edge (`+208px`, `docScrollW = 976px`); at `430/390/375px`, narrative column is pushed completely off-screen and header row squeezes title/description into narrow ~150px strips. | `src/styles/components.css` L380–650 (`.landing-about__header-row`, `.landing-about__content-grid`) | `768`, `430`, `390`, `375` | **Critical** | `p3_audit_landing_768x1024_about.png`, `p3_audit_landing_390x844_about.png`, `phase3_audit_results.json` | `261:2218` (Desktop), `309:821` (Mobile — see `DG-06`) | Stack header row & content grid to 1 column at tablet/mobile after confirming block order under `DG-06` |
| **ISS-06** | Implementation Bug | Corporate Landing `#news` uses fixed `grid-template-columns: 520px 1fr; gap: 48px` (`.landing-news__featured-grid`). At `768px`, text column and "อ่านบทความฉบับเต็ม →" button clip off right edge and collide with Prev/Next controls; at `430/390/375px`, entire text column is pushed off-screen (`docScrollW = 976px`). | `src/styles/components.css` L1066–1180 (`.landing-news__featured-grid`, `.landing-news__image-col`, `.landing-news__controls`) | `768`, `430`, `390`, `375` | **Critical** | `p3_audit_landing_768x1024_site_footer.png` (top shows `#news` clip & button collision), `phase3_audit_results.json` | `261:2369` (Desktop), `309:983` (Mobile 390px vertical card stack) | Stack image above article text on `≤768px` (and fluid grid on `≤1024px`) matching `309:983` |
| **ISS-07** | Implementation Bug | Product `#features` uses fixed `grid-template-columns: 400px 400px` (`.prd-features__grid`). At `768px`, 2nd column clips off right edge (`+142px`, e.g., `"Swipe Matc"`, `"Real-time C"`); at `430/390/375px`, even 1st card (`400px` + panel padding) clips off right edge (`+296px`). | `src/styles/components.css` L2037–2080 (`.prd-features__dark-panel`, `.prd-features__grid`, `.prd-feature-card`) | `768`, `430`, `390`, `375` | **Critical** | `p3_audit_product_768x1024_features.png`, `p3_audit_product_390x844_features.png`, `phase3_audit_results.json` | `280:515` (Desktop); `DG-04` (Mobile conflict `309:1209` 2-col vs `315:1570` 1-col) | Replace fixed `400px` tracks with fluid grid after resolving Mobile 1-col vs 2-col decision (`DG-04`) |
| **ISS-08** | Implementation Bug | Product `#benefits` cards (`.prd-benefits__cards`) use non-wrapping `display: flex; gap: 46px` with three `300px`-wide cards (`992px` total). Clips 3rd card at `1024px` (`+14px`), clips cards 2–3 at `768px` (`+270px`), and overflows off-screen at `430/390/375px` (`+424px`). | `src/styles/components.css` L1850–1940 (`.prd-benefits__dark-panel`, `.prd-benefits__cards`, `.prd-benefit-card`) | `1024`, `768`, `430`, `390`, `375` | **Critical** | `p3_audit_product_1024x768_benefits.png`, `p3_audit_product_390x844_benefits.png`, `phase3_audit_results.json` | `280:457` (Desktop), `315:840`–`315:905` (`350px` mobile cards) | Allow fluid flex/grid wrapping on tablet and vertical full-width cards on mobile per `315:1570` / `DG-04` |
| **ISS-09** | Implementation Bug | Product `#hero` uses fixed `font-size: 85px` (`.prd-hero__headline`) instead of fluid `clamp()` token, clipping `"Matching"` and `"Showroom"` off the right edge on Mobile (`430/390/375px`). Hero phone background sits directly behind text reducing legibility; `.prd-hero__yellow-strip` overflows horizontally on Mobile. | `src/styles/components.css` L1550–1670 (`.prd-hero*`) | `1024` (tight), `768`, `430`, `390`, `375` | **High** | `p3_audit_product_390x844_top.png`, `phase3_audit_results.json` | `280:372` (Desktop); `309:1093` is broken (`DG-04`) | Scale headline fluidly (`--font-size-display-2xl` / `clamp()`), wrap yellow strip text, and confirm mobile hero visual layout under `DG-04` |
| **ISS-10** | Implementation Bug | Product `#about` (`.prd-about__inner`) uses fixed `grid-template-columns: 220px 1fr auto; gap: 40px`. Clips `.prd-about__stats` badges off right edge at `768px` (`+66px`) and pushes stats completely off-screen at `430/390/375px` (`+220px`). | `src/styles/components.css` L1732–1845 (`.prd-about__inner`, `.prd-about__stats`) | `768`, `430`, `390`, `375` | **High** | `phase3_audit_results.json` (`tablet_768`..`mobile_375`) | `280:418` (Desktop); `DG-04` (Mobile) | Stack logo, text, and stat badges vertically on tablet/mobile once mobile Product About layout is confirmed (`DG-04`) |
| **ISS-11** | Implementation Bug | Product `#download` (`.prd-download__inner`) uses horizontal `display: flex; justify-content: space-between; gap: 40px` without wrapping. On Mobile (`430/390/375px`), headline crushes into 1 word per line (~90px wide) and both Store Badges clip off the right edge. | `src/styles/components.css` L2664–2735 (`.prd-download__inner`, `.prd-download__badges`) | `768` (tight), `430`, `390`, `375` | **High** | `p3_audit_product_390x844_download.png`, `phase3_audit_results.json` | `280:796` (Desktop); `DG-04` (Mobile) | Stack headline above centered/full-width store badges (`flex-direction: column`) on `≤768px` |
| **ISS-12** | Implementation Bug | Product `#guide` (`.prd-guide__grid` fixed `1fr 1fr; column-gap: 80px`, `.prd-guide__banner-inner` non-wrapping flex, fixed large `.prd-guide__role-heading`) overflows horizontally and crushes step cards on Mobile (`430/390/375px`). | `src/styles/components.css` L2140–2310 (`.prd-guide*`) | `768` (tight), `430`, `390`, `375` | **High** | `phase3_audit_results.json` (`mobile_430`..`mobile_375`) | `280:601` (Desktop), `309:1283` / `315:1458` (Mobile 1-col vertical steps) | Collapse `.prd-guide__grid` to `1fr`, stack banner header + role selector, and scale role heading fluidly on `≤768px` |
| **ISS-13** | Implementation Bug | Corporate Landing `#mission` (`.landing-mission__pillars-grid`) uses fixed `grid-template-columns: repeat(4, 1fr)` with fixed `height: 375px` cards, causing overflow on `768px` and Mobile (`430/390/375px`). | `src/styles/components.css` L680–730 (`.landing-mission__pillars-grid`, `.mission-pillar-card`) | `768`, `430`, `390`, `375` | **High** | `phase3_audit_results.json` (`tablet_768`..`mobile_375`) | `261:2264` (Desktop), `309:871` (Mobile 1-col vertical stack) | Use 2-col on tablet (confirm under `DG-05`) and 1-col with `height: auto` on mobile matching `309:871` |
| **ISS-14** | Implementation Bug | Global Footer (`.site-footer__grid`) uses fixed `grid-template-columns: 2fr 1fr 1fr 1.5fr; gap: 40px` across all viewports. On Mobile (`430/390/375px`), all 4 columns jam side-by-side (`136px 109px 95px 136px` = `476px` + gaps) overflowing the `343–398px` container. | `src/styles/components.css` L1438–1520 (`.site-footer__grid`, `.site-footer__bottom`) | `430`, `390`, `375` | **High** | `phase3_audit_results.json` (`mobile_430`..`mobile_375`: `scrollOverflowsSelf: true`) | `261:2456` (Desktop), `309:1067` (Mobile 1-col vertical stack) | Stack Footer to 1 column on mobile matching `309:1067` (and 2×2 on tablet under `DG-05`) |
| **ISS-15** | Implementation Bug | Corporate Landing `#hero` minor mobile wrap issues: `.landing-hero__divider` overflows `.landing-hero__content-box` on `430/390/375px`, `Learn more →` wraps the arrow onto a second line at `390/375px`, and hero background photo crops subject off-frame on Mobile. Additionally, `body { overflow-x: hidden }` (`global.css` L26) silently hides clipped off-screen content across all pages. | `src/styles/components.css` L200–350 (`.landing-hero*`), `src/styles/global.css` L26 | `430`, `390`, `375` | **Medium** | `p3_audit_landing_390x844_top.png`, `phase3_audit_results.json` | `261:2173` (Desktop), `309:775` (Mobile stacked hero layout) | Make `.landing-hero__divider` `width: 100%`, keep `Learn more →` `white-space: nowrap`, and align mobile hero framing with `309:775` |

---

## 6. Design Gaps (`DESIGN GAP — NEEDS APPROVAL`)

รายการต่อไปนี้คือ **ช่องว่างของแบบ Figma** ที่ไม่สามารถเดาหรือออกแบบเองได้ และต้องได้รับคำยืนยัน/อนุมัติก่อนลงมือพัฒนา Phase 3:

| Gap ID | Component / Area | Status | What Is Missing or Conflicting in Figma | Decision Required Before Implementation |
|---|---|---|---|---|
| **DG-01** | **Mobile Product Navbar & Product Switcher Dropdown** | `DESIGN GAP — NEEDS APPROVAL` | Mobile Canvas `89:396` ว่างเปล่า (`0×0`) และ `ONMATCH_SYSTEM_ARCHITECTURE.md` §10 ระบุโครงสร้าง Drawer เฉพาะเมนู Corporate (`About us`, `Products`, `News`, `Contact us`) **ไม่ได้ระบุโครงสร้างของ Product Page Mobile Navbar** (เช่น ปุ่ม `Download` จะยังอยู่บน header bar `72px` หรือย้ายเข้า Drawer, รายการ section links `Features` / `How it works` และ Product Switcher จะจัดวางอย่างไรใน Drawer) | อนุมัติโครงสร้าง Mobile Product Header + Drawer Content (header CTA vs drawer CTA, section anchor links + product switcher accordion) |
| **DG-02** | **Mobile Corporate Navbar & Drawer Visual Spec** | `DESIGN GAP — NEEDS APPROVAL` | `309:775` (Mobile Corporate Hero) เว้นแถบดำว่างไว้ด้านบน ไม่มีดีไซน์ Navbar/Hamburger/Drawer ใน Figma เลย (มีเฉพาะ text wireframe ใน Architecture §10) | ยืนยันให้ใช้ Architecture §10 Slide-over Drawer specification เป็น baseline visual spec (height `72px`, slide-in right `250ms ease-out`, backdrop `rgba(32,32,30,0.6)` blur) หรือรอ Figma artboard เพิ่มเติม |
| **DG-03** | **Full Mobile Page Canvas (`89:396`)** | `DESIGN GAP — NEEDS APPROVAL` | Canvas `89:396` (`Onmatch concept and design - mobile`) ว่างเปล่า 0 artboards | ยืนยันว่าอนุญาตให้อ้างอิง Mobile Corporate sections จาก Canvas `309:750` (`309:775`–`309:1067`) เป็นแหล่งอ้างอิงหลักสำหรับหน้า Corporate & Contact Mobile ได้หรือไม่ |
| **DG-04** | **Mobile Product Page Layout vs Approved CAR MATCH Master Template (`223:405`)** | `DESIGN GAP — NEEDS APPROVAL` | Mobile Product frames ใน Canvas `309:750` (`309:1093`, `309:1131`, `309:1209`, `309:1283`, `309:1399`) เป็นแบบเก่าของ **JOB MATCH** (frame `309:1093` กว้าง `614px` ล้นกรอบ, About ใช้พื้นขาวและคำผิดเก่า, Why Us ใช้การ์ด 3 คอลัมน์เบียดกัน) และ **ขัดแย้ง** กับ Canvas `315:1570` (`Mobile product components`) ซึ่งออกแบบเป็น `350px` single-column touch drawers | ต้องการคำตัดสิน 4 ข้อสำหรับ Shared Product Template บน Mobile:<br>1. `#features`: ใช้ **1-col touch drawers** (`315:1570`) หรือ **2-col grid** (`309:1209`)?<br>2. `overview-phone.png`: **ซ่อน** บน `<1024px` หรือแสดงแบบ inline stack?<br>3. `#advantages` step cards: ใช้ **1-col touch drawers** (`315:1570`) หรือ **3-col row** (`309:1399`)?<br>4. `#video`: ใช้ **16:9 responsive landscape** หรือ portrait (`309:1283`)? |
| **DG-05** | **Tablet Layouts & Breakpoint Policy (`1024px` & `768px`)** | `DESIGN GAP — NEEDS APPROVAL` | ไม่มี Tablet artboards เลยในทุก Canvas ของ Figma | ยืนยันนโยบาย Tablet:<br>1. Breakpoint สำหรับสลับเป็น Mobile Drawer (`<1024px` ตาม Architecture §10 หรือ `<768px`)?<br>2. Grid collapse บน Tablet (`768px`–`1024px`): Mission 2×2, Footer 2×2, About/News/Contact stack ที่ `≤1024px` หรือ `≤768px`? |
| **DG-06** | **Corporate Mobile About Section Alignment (`309:821` vs Desktop Implementation)** | `DESIGN GAP — NEEDS APPROVAL` | Figma `309:821` แสดงภาพประกอบสี่เหลี่ยม + กล่องเหลืองตัวเลข `3` ซึ่งต่างจาก Desktop implementation ปัจจุบันที่มีภาพ Infographic + `ONMATCH ECOSYSTEM` dark card + `Commitment` banner | ยืนยันให้คงเนื้อหาชุดเดียวกับ Desktop ปัจจุบันแล้วจัดเรียงแบบ 1 คอลัมน์แนวตั้งบน Mobile (ไม่เปลี่ยนเนื้อหา/asset) |

---

## 7. Screenshots and Evidence

ภาพหลักฐานทั้งหมดถูกจัดเก็บไว้ที่ `C:\Users\Admin\.gemini\antigravity\brain\61cc5e9b-0f88-47c8-83a1-ffd63b2233cf\` พร้อมผลวัดเชิงตัวเลขใน `scratch\phase3_audit_results.json`:

| Filename | Page & Viewport | Key Finding Demonstrated |
|---|---|---|
| `p3_audit_product_1440x900_benefits.png` | Product `1440×900` | `ISS-01`: `overview-phone.png` overlaps headline (`199px`) and 3rd benefit card (`213px`) — compared against Figma `223:406` (`steps/2625/media_0.png`) showing zero overlap |
| `p3_audit_product_1280x800_benefits.png` | Product `1280×800` | `ISS-01`: `overview-phone.png` completely covers 3rd benefit card (`300×270px`) and clips 2nd card |
| `p3_audit_product_1024x768_benefits.png` | Product `1024×768` | `ISS-01`, `ISS-08`: Phone covers cards 2 & 3 (`283px` / `300px`); card 3 overflows right edge |
| `p3_audit_product_768x1024_benefits.png` | Product `768×1024` | `ISS-01`, `ISS-08`: Phone covers almost entire `#benefits` section and overlaps `#features` heading |
| `p3_audit_product_768x1024_features.png` | Product `768×1024` | `ISS-07`: Fixed `400px 400px` grid clips right column (`"Swipe Matc"`, `"Real-time C"`) |
| `p3_audit_product_768x1024_advantages.png` | Product `768×1024` | `ISS-03`: Right Seller panel completely clipped off-screen (`+610px`) |
| `p3_audit_product_390x844_top.png` | Product `390×844` | `ISS-02`, `ISS-09`: `Product` overlaps `ONMATCH` logo, `How it works` wraps, `Download` CTA off-screen, `85px` H1 clips off-screen |
| `p3_audit_product_390x844_benefits.png` | Product `390×844` | `ISS-01`: `overview-phone.png` completely covers the entire `#benefits` content |
| `p3_audit_product_390x844_features.png` | Product `390×844` | `ISS-07`: Single `400px` feature card clips right edge on `390px` screen |
| `p3_audit_product_390x844_advantages.png` | Product `390×844` | `ISS-03`: Dual panels clip off right edge (`+764px`) |
| `p3_audit_product_390x844_download.png` | Product `390×844` | `ISS-11`: Headline squeezed into vertical word column; Store Badges clipped right |
| `p3_audit_landing_768x1024_about.png` | Landing `768×1024` | `ISS-05`: Fixed `580px 1fr` grid clips right narrative column (`+208px`) |
| `p3_audit_landing_768x1024_site_footer.png` | Landing `768×1024` | `ISS-06`: News text & CTA button clip right and collide with slider controls; Footer fits tightly |
| `p3_audit_landing_390x844_top.png` | Landing `390×844` | `ISS-02`, `ISS-15`: `Home` overlaps `ONMATCH`, `About us` wraps, `Contact us .` off-screen, `Learn more →` wraps arrow |
| `p3_audit_landing_390x844_about.png` | Landing `390×844` | `ISS-05`: Header columns crushed; body artwork clips right and narrative column pushed off-screen |
| `p3_audit_contact_1024x768_top.png` | Contact `1024×768` | `ISS-04`: Contact form clipped right (`+124px`, `docScrollW = 1148px`) |
| `p3_audit_contact_390x844_top.png` | Contact `390×844` | `ISS-02`, `ISS-04`: Title clipped, entire Contact Form pushed off-screen (`docScrollW = 1140px`) |

---

## 8. Recommended Implementation Plan (Planning Reference Only — Do Not Execute Yet)

เมื่อได้รับอนุมัติ Design Gaps (`DG-01`–`DG-06`) แนะนำลำดับการดำเนินการ Phase 3 เป็น 4 ขั้นตอน:

1. **Stage 1 — Design Decision Sign-off (Pre-implementation Gate):**
   * อนุมัติคำตัดสินสำหรับ `DG-01` ถึง `DG-06` และล็อก Breakpoint Table อย่างเป็นทางการ (เช่น `≤1280px`, `≤1024px`, `≤768px`, `≤480px`)
2. **Stage 2 — Desktop & Tablet Overflow Fixes (Figma Desktop-backed):**
   * แก้ `ISS-01` (จัดตำแหน่ง `.prd-overview__right-phone-wrap` ที่ `1440px` ให้ตรง Figma `223:406` และไม่ทับการ์ดที่ `1280px`)
   * แก้ `ISS-03` (`#advantages` fluid card widths ที่ `1280px` และ stack บน Tablet/Mobile)
   * แก้ `ISS-04` (Contact Page fluid grid ที่ `1024px` และ single-column stack ที่ `≤768px`)
3. **Stage 3 — Responsive Navigation & Global Shell:**
   * พัฒนา Mobile Slide-over Drawer (`ISS-02`, `DG-01`, `DG-02`) รองรับทั้ง Corporate Navbar และ Product Navbar (รวม Product Switcher, focus trap, scroll lock, `Escape`) พร้อมเปลี่ยนความสูง header เป็น `--navbar-height-mobile: 72px`
   * ปรับ Global Footer (`ISS-14`) เป็น 2-col บน Tablet และ 1-col บน Mobile ตาม `309:1067`
4. **Stage 4 — Page Section Fluidity & Full 7-Viewport Verification:**
   * ปรับ Corporate Landing (`ISS-05`, `ISS-06`, `ISS-13`, `ISS-15`) ตาม `309:750` + การตัดสินใจ `DG-06`
   * ปรับ Shared Product Template (`ISS-07`, `ISS-08`, `ISS-09`, `ISS-10`, `ISS-11`, `ISS-12`) ตามการตัดสินใจ `DG-04` โดยคงโครงสร้าง Data-driven 100%
   * รัน Automated 7-Viewport Audit ซ้ำเพื่อยืนยัน `scrollWidth <= innerWidth`, zero unintended overlaps และ Desktop `1440px` visual regression parity

---

## 9. Final Audit Verdict

### **`CONDITIONALLY READY — DESIGN APPROVAL REQUIRED`**

**เหตุผลประกอบการตัดสิน:**
1. **พบข้อบกพร่องที่ยืนยันได้ชัดเจนด้วยตัวเลขและภาพ (`15 Issues`):** ปัญหาหลายจุดบน Desktop (`1440px` / `1280px` เช่น `ISS-01`, `ISS-03`, `ISS-04`) และ Corporate Mobile sections (`ISS-04`, `ISS-06`, `ISS-13`, `ISS-14`) มีแบบ Figma รองรับชัดเจนและพร้อมแก้ไขได้ทันที
2. **แต่ยังมี `6 Design Gaps` ที่ต้องได้รับคำอนุมัติก่อนลงมือพัฒนา:**
   * Mobile Canvas หลัก `89:396` ยังว่างเปล่า และยังไม่มี Figma artboard สำหรับ Mobile Corporate Navbar และ **Mobile Product Navbar / Product Switcher Dropdown** (`DG-01`, `DG-02`, `DG-03`)
   * Mobile Product frames ใน `309:750` เป็นแบบ JOB MATCH เก่าที่มีความขัดแย้งกับ `315:1570` (`350px` touch drawers) และยังไม่สอดคล้องกับ CAR MATCH Master Template `223:405` (`DG-04`)
   * ไม่มี Tablet artboards (`1024px` / `768px`) เลยในเอกสาร Figma (`DG-05`)

**หยุดการทำงานหลังจบ Audit ตามข้อกำหนด** — รอการอนุมัติคำตัดสินสำหรับ `DG-01`–`DG-06` และคำสั่งอนุมัติเข้าสู่ขั้นตอน Phase 3 Responsive Implementation ครับ
