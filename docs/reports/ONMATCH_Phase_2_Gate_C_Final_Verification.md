# ONMATCH Phase 2 — Gate C Final Verification Report

**Document ID:** `ONMATCH-PH2-GATE-C-001`  
**Verification Target:** Phase 2 — Shared Product Template Refactoring  
**Baseline Specification:** `docs/architecture/ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.1.md` (`ONMATCH-PH2-002-R1`, v2.1)  
**Verification Date:** 2026-11-28  
**Verification Mode:** Read-Only Verification (No source code, CSS, `package.json`, dependencies, or Git history modified)  
**Final Recommendation:** **`GATE C CONDITIONAL — minor issues remain`**

---

## 1. Executive Summary

การตรวจสอบ Gate C ดำเนินการบนโค้ดจริงใน Workspace `d:\onmatchweb` โดยรันทั้ง:
1. **Static & Type Verification:** `npx tsc --noEmit` (0 errors) และการตรวจโค้ดเทียบกับสเปก `v2.1` + Gate A Approval Notes ครบทุกข้อ
2. **Live Unmodified App Verification (Headless Chrome + CDP, 1440×900, Zoom 100%, DPR 1):** ทดสอบเส้นทาง `/products/car-match`, `/` และ `/contact` โดยตรง (Direct URL, Hard Reload, Scroll Down/Up `IntersectionObserver`, Sticky Header Offset, Store Badge Clicks & `window.dataLayer`, Browser Console, และ Visual Regression ทั้ง 8 Sections)
3. **In-Memory Temporary Fixture Verification:** ทดสอบ Component จริง (`Navbar`, `Footer`, `ProductTemplate`, `ProductPage`, `App`, `productService`, `resolveProductSections`, `isPlaceholderStoreUrl`) ผ่าน Vite virtual middleware ใน scratch directory โดยไม่แก้ไขไฟล์ซอร์สโค้ดหรือ commit fixture ใดๆ

**สรุปผลรวม:**
* **17 / 21 Test Cases ผ่าน (`PASS`)** — โครงสร้าง Shared Product Template, Single Source of Truth (`resolveProductSections` + `App`-level `getPublishedProducts`), Role Guide ทุกโหมด, Missing Asset Guard, Observer Cleanup, Store URL Protection + Analytics และ Visual Layout ทั้ง 8 Sections ทำงานถูกต้องและไม่มี Critical Failure
* **3 / 21 Test Cases พบ Minor Issues (`FAIL (Minor)`)** — ได้แก่ Browser Console network error จาก `videoUrl` ภายนอก (`assets.onmatch.io` DNS error) และ `/favicon.ico` 404 (`TC-10`), Container `#video` ไม่ซ่อนตัวเองอัตโนมัติเมื่อไม่มีทั้ง Video และไฟล์ Thumbnail (`TC-05b`), และ `ProductPage` ยังไม่กรอง `status !== 'published'` เมื่อเข้า Direct URL ของ Draft/Archived (`TC-02b`)
* **1 / 21 Test Case (`NOT TESTED` / Partial Baseline Note):** ภาพ Before ระดับ Post-Phase-1 / Pre-Phase-2 มีเฉพาะ Section 1 (`#hero`) ส่วน Sections 2–8 ถูกเปรียบเทียบกับ Git baseline `ba00afc` (Pre-Phase-1/Pre-Phase-2) แทน (`TC-11`) — ระบุเงื่อนไขไว้อย่างโปร่งใสใน Section 4

---

## 2. Verification Environment & Evidence Artifacts

| Item | Value |
|---|---|
| Workspace | `d:\onmatchweb` |
| Runtime | Node.js `v24.19.0`, Vite `8.3.8`, TypeScript `7.0.2`, React `19.3.1` |
| Browser | Google Chrome (Headless via CDP), Viewport `1440×900`, Zoom `100%`, `deviceScaleFactor: 1` |
| TypeScript Check | `npx tsc --noEmit` → Exit code `0` (0 errors) |
| Production Build (`npm run build`) | **NOT RE-RUN during Gate C** to strictly avoid modifying tracked `dist/` files; last Phase 2 build reported 0 errors (`tsc --noEmit` re-verified 0 errors today) |
| Raw Verification Output | `C:\Users\Admin\.gemini\antigravity\brain\61cc5e9b-0f88-47c8-83a1-ffd63b2233cf\scratch\gate_c_results.json` |
| Before/After Screenshots | `C:\Users\Admin\.gemini\antigravity\brain\61cc5e9b-0f88-47c8-83a1-ffd63b2233cf\gate_c_{before,after}_sec_*.png` + `phase2_baseline_carmatch.png` |

---

## 3. Detailed Test Cases & Verification Results

### 3.1 Summary Matrix

| Test Case ID | Verification Area | Test Scenario | Expected Result | Actual Result | Status | Evidence / Reference |
|---|---|---|---|---|---|---|
| **TC-01a** | 1. Multiple Published Products | Render `Navbar` Dropdown & `Footer` with 3 published products (`car-match`, `fixture-alpha`, `fixture-beta`), active URL `/products/fixture-beta` | Dropdown lists all 3 with `<ProductIcon>` SVG, highlights `FIXTURE BETA` (`.site-header__dropdown-item--active`), `Escape` closes menu; Footer lists all 3 `/products/:slug` links | All 3 rendered in Dropdown (with SVGs) and Footer; `FIXTURE BETA` `isActive: true`; `Escape` closed dropdown (`closedOnEsc: true`) | **PASS** | `gate_c_results.json` → `suiteB.tc01` |
| **TC-01b** | 1. Multiple Published Products (States) | Empty state (`0` published products) & Loading state (`productsLoading: true`) in `Navbar` and `Footer` | Safe fallback text without layout break or crash | Empty: Dropdown `"ยังไม่มีผลิตภัณฑ์ที่เปิดเผยแพร่"`, Footer `"เร็วๆ นี้"`; Loading: both show `"กำลังโหลด..."` | **PASS** | `gate_c_results.json` → `suiteB.tc01` |
| **TC-02a** | 2. Draft / Archived Products (Nav & Footer) | Inject in-memory `fixture-draft` (`draft`), `fixture-archived` (`archived`), `fixture-pub2` (`published`) into `DEFAULT_PRODUCTS` and call `productService.getPublishedProducts()` | Only `published` products appear in `getPublishedProducts()`, Navbar Dropdown, and Footer | `getPublishedProducts()` returned `['car-match', 'fixture-pub2']`; Dropdown & Footer showed only `['CAR MATCH', 'FIXTURE PUB 2']` | **PASS** | `gate_c_results.json` → `suiteB.tc02` |
| **TC-02b** | 2. Draft / Archived Products (Direct URL) | Call `productService.getProductBySlug('fixture-draft')` and render `<ProductPage slug="fixture-draft" />` | Draft / archived product should not render publicly on direct URL (per v2.1 §2 Draft/Not-Found check) | `getProductBySlug` returned the draft & archived entities (`status: 'draft'` / `'archived'`); `<ProductPage>` rendered `<ProductTemplate>` (`directDraftRenderedTemplate: true`) | **FAIL (Minor)** | `gate_c_results.json` → `suiteB.tc02`; `src/services/api.ts#L47-L51`, `src/pages/ProductPage.tsx#L19-L57` |
| **TC-03a** | 3. Role Guide — Single Role | Product with 1 item in `roleTabs` (`member`) | `#guide` renders heading & steps; `.prd-guide__role-selector` switcher pill is hidden | `hasGuideSection: true`, `hasSwitcher: false`, heading `"สำหรับสมาชิกเท่านั้น"`, `stepCount: 2` | **PASS** | `gate_c_results.json` → `suiteB.tc03.single` |
| **TC-03b** | 3. Role Guide — Multiple Custom Roles | Product with 3 custom `roleTabs` (`employer`, `candidate`, `agency`) | Switcher shows 3 tabs; clicking each tab updates heading and steps dynamically | `tabLabels: ['ผู้ว่าจ้าง', 'ผู้สมัครงาน', 'เอเจนซี่']`; clicking tab 2 → `"สำหรับผู้สมัครงาน"` / `"สร้างโปรไฟล์"`; tab 3 → `"สำหรับเอเจนซี่"` | **PASS** | `gate_c_results.json` → `suiteB.tc03.multi` |
| **TC-03c** | 3. Role Guide — Legacy `buyerGuideSteps`/`sellerGuideSteps` | `roleTabs: undefined`, legacy `buyerGuideSteps` + `sellerGuideSteps` provided | Falls back to 2 tabs (`ผู้ซื้อ`, `ผู้ขาย`) and switches steps cleanly | `tabLabels: ['ผู้ซื้อ', 'ผู้ขาย']`, initial `"สำหรับผู้ซื้อ"`, switched `"สำหรับผู้ขาย"` / `"Legacy Seller Step"` | **PASS** | `gate_c_results.json` → `suiteB.tc03.legacyBuyerSeller` |
| **TC-03d** | 3. Role Guide — Legacy `roleGuideSteps` & Empty | (1) Only `roleGuideSteps` provided; (2) All role fields `undefined` | (1) Single role renders without switcher; (2) `#guide` section hidden without crash | (1) `hasGuideSection: true`, `hasSwitcher: false`, heading `"LEGACY SINGLE PROD"`; (2) `hasGuideSection: false` | **PASS** | `gate_c_results.json` → `suiteB.tc03.legacySingle`, `.none` |
| **TC-04a** | 4. Missing Assets | Product with non-existent slug (`nonexistent-fixture-prod`) and 404 URLs across all 8 image slots (`hero`, `overview-phone`, `logo`, guide steps, sub-screenshot, `video-thumbnail`, `advantages`) | `onError` hides broken `<img>`, zero fallback to `/car-match/*`, no horizontal overflow, no JS crash | All 8/8 `<img>` elements set to `style.display = 'none'` (`allHiddenOnError: true`), `anyCarMatchFallback: false`, `overflowX: false`, 0 exceptions | **PASS** | `gate_c_results.json` → `suiteB.tc04` |
| **TC-04b** | 4. Custom Asset Path Override | Product specifying custom `advantagesPhoneImage` and `step.image` alongside a step with empty `image: ''` | Custom paths override default; empty `step.image` resolves via `getStepImage(roleKey, idx)` | `advantagesSrc: "/images/products/car-match/advantages-showcase.png?custom=1"`, `step1Src: "/custom/override/step-1.png"`, `step2DefaultSrc: "/images/products/override-fixture-prod/guide/alpha/step-2.png"` | **PASS** | `gate_c_results.json` → `suiteB.tc04.overrideChecks` |
| **TC-05a** | 5. Video — Missing Video (Valid Thumbnail) | Product with `videoUrl: undefined`, `videos: undefined`, valid `videoArtworkImage` | No `<video>`, no play overlay; renders `<img>` thumbnail cleanly | `hasVideoSection: true`, `hasVideoEl: false`, `hasThumbImg: true` (`naturalWidth: 1091`), `hasPlayOverlay: false` | **PASS** | `gate_c_results.json` → `suiteB.tc05.noVideoValidThumb` |
| **TC-05b** | 5. Video — Missing Video & Missing/Broken Thumbnail | Product with `videoUrl: undefined`, `videos: undefined`, `videoArtworkImage: undefined` (default path 404) | Per v2.1 §4.3: if neither video nor thumbnail is available, `#video` should not render an empty player box | `assets.videoArtwork` is always a truthy convention string, so `#video` still renders (`hasVideoSection: true`), `<img>` hides via `onError`, leaving a `552px` empty black `.prd-video__player-wrap` box and 4 decorative dots | **FAIL (Minor)** | `gate_c_results.json` → `suiteB.tc05.noVideoBrokenThumb`; `src/components/ProductTemplate.tsx#L90-L105` |
| **TC-05c** | 5. Video — Load / Playback Error | Product with broken `videoUrl` (`/videos/products/nonexistent/broken-video-404.mp4`) and live CAR MATCH (`https://assets.onmatch.io/videos/carmatch-overview.mp4`) | `<video onError>` switches to fallback `<img>` thumbnail and removes non-functional play overlay | Both fixture and live CAR MATCH fell back to `<img>` (`hasVideoElAfterError: false`, `hasThumbImgAfterError: true`, `hasPlayOverlayAfterError: false`) | **PASS** | `gate_c_results.json` → `suiteB.tc05.brokenVideoUrl` & `suiteA.directLoadCheck.videoState` |
| **TC-05d** | 5. Video — Multiple Videos (`videos[]`) | Product with 2 items in `videos[]` (slide 0 playable `hover.mp4`, slide 1 broken 404 URL) | Renders 2 interactive dot buttons; slide switch resets error state and falls back per-slide | `interactiveDotCount: 2`; slide 0 renders `<video>`, slide 1 falls back to `<img>` after error, switching back to slide 0 restores `<video>` (`backToSlide0HasVideo: true`) | **PASS** | `gate_c_results.json` → `suiteB.tc05.multiVideo` |
| **TC-06a** | 6. Navigation — IntersectionObserver Scroll Down & Scroll Up | Scroll down `#hero` → `#download` and scroll up `#download` → `#hero` on live `/products/car-match`, plus click Navbar links (`Features`, `How it works`, `Download`) | Active nav link updates accurately on both Scroll Down and Scroll Up; clicked sections are not obscured by sticky header (`94px`) | Scroll Down: `Product` → `Features` → `How it works`; Scroll Up: `How it works` → `Features` → `Product`; Click offsets: `Features` top `94px`, `Guide` top `94px`, `Download` top `322px` (`obscuredByHeader: false` for all 3) | **PASS** | `gate_c_results.json` → `suiteA.sectionScreenshots`, `suiteA.scrollUpSequence`, `suiteA.navClickOffsets` |
| **TC-06b** | 6. Navigation — Product Switch in Full `<App />` | Navigate `/products/car-match` → `/products/fixture-second` via Product Dropdown and scroll to `#features` | Old observer disconnects; new observer observes target product sections and highlights `Features` | Observer #1 disconnected (`disconnected: true`); Observer #2 observed `['hero', 'features', 'guide']`; scrolling to `#features` set active link to `"Features"` | **PASS** | `gate_c_results.json` → `suiteB.tc06b_tc07.fullAppSwitchTest` |
| **TC-07** | 7. Observer Cleanup | Instrumented `window.IntersectionObserver` across: (1) product switch (`car-match` → `prod-b` with `guide.visible: false`), (2) route leave (`/`), (3) full `<Navbar />` unmount | `observer.disconnect()` called on every transition; hidden sections are not observed | Switch: IO#1 `disconnectCount: 1`, IO#2 observed only `['hero', 'features']`; Leave `/`: IO#2 `disconnectCount: 1`; Unmount: IO#3 `disconnectCount: 1` | **PASS** | `gate_c_results.json` → `suiteB.tc06b_tc07.navbarHarness` |
| **TC-08a** | 8. Store URLs & Analytics — Live CAR MATCH | Inspect & click both store badges on live `/products/car-match` (`googlePlay` valid, `appStore` `id000000000`) | Valid Google Play renders `<a>` and pushes `store_click` to `window.dataLayer`; placeholder App Store renders disabled `<div>` (`aria-disabled="true"`), no navigation, 0 `store_click` events | Disabled App Store (`<DIV>`, `"เร็วๆ นี้ (Coming Soon) App Store"`): `window.dataLayer` remained `[]`; Valid Google Play (`<A>`): pushed `{ event: 'store_click', product_slug: 'car-match', store_platform: 'google_play_store', badge_location: 'download_section', target_url: '...' }` | **PASS** | `gate_c_results.json` → `suiteA.directLoadCheck.badges`, `suiteA.liveStoreClickTest` |
| **TC-08b** | 8. Store URLs & Analytics — Helper Matrix & Fixtures | Test `isPlaceholderStoreUrl()` on `''`, `undefined`, `'#'`, `id000000000`, `example.com`, valid Google/Apple URLs + click tests for both-placeholder and both-valid fixtures | All invalid/placeholder inputs return `true` (0 `<a>`, 0 `store_click`); all valid URLs return `false` (2 `<a>`, 2 `store_click`) | Exact match on all 7 helper assertions; both-placeholder: `anchorCount: 0, disabledCount: 2, dataLayerCount: 0`; both-valid: `anchorCount: 2, disabledCount: 0, storeClickEvents: 2` | **PASS** | `gate_c_results.json` → `suiteB.tc08b` |
| **TC-09** | 9. Direct URL & Refresh | Direct navigation to `/products/car-match` followed by hard `Page.reload({ ignoreCache: true })` | All 8 sections render cleanly on both direct hit and hard refresh with `BASELINE_MOCK` intact | Both initial hit and hard reload rendered all 8 section IDs (`hero..download`), H1 `"Matching with Digital Showroom ."`, `data-stat-source="BASELINE_MOCK"`, 11/11 local images loaded | **PASS** | `gate_c_results.json` → `suiteA.directLoadCheck`, `suiteA.afterReloadCheck` |
| **TC-10** | 10. Browser Console | Capture all console errors, warnings, uncaught exceptions, and failed network requests on `/products/car-match`, `/`, and `/contact` | Zero JS/React errors or warnings; zero resource errors | **0** JS/React errors or uncaught exceptions across all 3 routes; **HOWEVER**, `/products/car-match` logs **2 console network errors**: `net::ERR_NAME_NOT_RESOLVED` for `https://assets.onmatch.io/videos/carmatch-overview.mp4` and `404` for `/favicon.ico` | **FAIL (Minor)** | `gate_c_results.json` → `suiteA.consoleAfterDirectLoad`, `consoleLanding`, `consoleContact` |
| **TC-11** | 11. Visual Regression (All 8 Sections, 1440×900, 100%) | Compare Before vs After screenshots across all 8 sections of `/products/car-match` at `1440×900`, zoom `100%` | Zero unintended visual regressions across all 8 sections | Zero Phase 2 regressions across all 8 sections; **Baseline Note:** true Post-Phase-1/Pre-Phase-2 baseline exists only for `#hero` (`phase2_baseline_carmatch.png`), while Sections 2–8 were verified against read-only Git `ba00afc` renders with Phase 1 deltas documented | **PASS (with Baseline Caveat)** | Section 4 below + `gate_c_{before,after}_sec_*.png` |

### 3.2 Additional Schema & Optional-Section Verification

| Check | Result | Evidence |
|---|---|---|
| `tsc --noEmit` (Strict TypeScript check) | **PASS** (0 errors) | `npx tsc --noEmit` exit code `0` |
| `ProductSectionId` strict union (no `\| string`) | **PASS** | `src/types/product.ts#L18-L26` |
| `ProductBenefitItem.iconName` strict `ProductIconKey` (optional) | **PASS** | `src/types/product.ts#L38` (`iconName?: ProductIconKey`) |
| Single shared `resolveProductSections()` + `DEFAULT_PRODUCT_SECTIONS` | **PASS** | Exported from `src/utils/productAssets.ts#L43-L72`, consumed by both `Navbar.tsx` and `ProductTemplate.tsx` |
| Optional section hiding (`sections: [{ id: 'benefits', visible: false }, { id: 'video', visible: false }]` + missing `roleTabs`) & unknown `iconName` fallback | **PASS** | `gate_c_results.json` → `suiteB.tc08b.optionalHidden`: `renderedSectionIds: ['hero', 'about', 'features', 'advantages', 'download']`, `featureIconSvgs: 2` (unknown icon fell back to `ShieldIcon` SVG) |

---

## 4. Visual Regression Comparison (1440×900, Zoom 100%, All 8 Sections)

> **Baseline Transparency Note:**  
> Before Phase 2 implementation started, only Section 1 (`#hero`) was captured as a Post-Phase-1 / Pre-Phase-2 screenshot (`phase2_baseline_carmatch.png`). Sections 2–8 did not have Post-Phase-1 / Pre-Phase-2 screenshots archived. To perform a complete 8-section visual comparison without modifying the repository or Git history, Gate C exported a read-only snapshot of Git baseline commit `ba00afc` into a scratch directory and rendered all 8 sections at the exact same `1440×900`, zoom `100%`, `deviceScaleFactor: 1` settings. Expected Phase 1 visual deltas (`#video` pagination dots & `#download` Figma light redesign) are explicitly distinguished from Phase 2 behavior below.

| # | Section (`id`) | Before Screenshot (1440×900, 100%) | After Screenshot (1440×900, 100%) | Height (Before → After) | Comparison Findings | Status |
|---|---|---|---|---|---|---|
| 1 | **Hero** (`#hero`) | `phase2_baseline_carmatch.png` & `gate_c_before_sec_hero.png` | `gate_c_after_sec_hero.png` | `874px` → `874px` | Layout, typography, gradient, CTA button, platform badges, and hero phones match 1:1. Navbar now shows intended yellow active underline on `Product`. | **PASS** |
| 2 | **About** (`#about`) | `gate_c_before_sec_about.png` | `gate_c_after_sec_about.png` | `443px` → `443px` | Dark rounded card, yellow logo box, `ABOUT CAR MATCH` eyebrow, heading/body, `1,000+ Downloads` and `4.4 ★ Rating` stat pills match 1:1. | **PASS** |
| 3 | **Benefits** (`#benefits`) | `gate_c_before_sec_benefits.png` | `gate_c_after_sec_benefits.png` | `564.75px` → `564.75px` | Yellow headline and 3 dark benefit cards match 1:1. *(Pre-existing non-Phase-2 overlap: `overview-phone.png` overlaps right edge of headline and 3rd card identically in both Before and After).* | **PASS** |
| 4 | **Features** (`#features`) | `gate_c_before_sec_features.png` | `gate_c_after_sec_features.png` | `1054.5px` → `1054.5px` | `key features` / `ฟีเจอร์หลัก`, 2×3 grid, and all 6 yellow SVG icons resolved via `<ProductIcon />` match 1:1. Navbar highlights `Features`. | **PASS** |
| 5 | **How It Works** (`#guide`) | `gate_c_before_sec_guide.png` | `gate_c_after_sec_guide.png` | `3017.19px` → `3017.19px` | Yellow banner, `ผู้ซื้อ / ผู้ขาย` role switcher pill, `สำหรับผู้ซื้อ` heading, and 5 step cards match 1:1. Navbar highlights `How it works`. | **PASS** |
| 6 | **Video** (`#video`) | `gate_c_before_sec_video.png` | `gate_c_after_sec_video.png` | `831px` → `875.86px` | **Expected Phase 1 & Phase 2 delta:** Pagination dots are now visible below the player (Phase 1 fix), and the non-functional play overlay is intentionally removed when `carmatch-overview.mp4` fails to load (Phase 2 fallback separation). | **PASS** |
| 7 | **Advantages** (`#advantages`) | `gate_c_before_sec_advantages.png` | `gate_c_after_sec_advantages.png` | `907.5px` → `907.5px` | Yellow header block (`WHY CAR MATCH?`), right showcase phone (`advantages-showcase.png?v=2`), and dual Buyer/Seller dark panels match 1:1. | **PASS** |
| 8 | **Download** (`#download`) | `gate_c_before_sec_download.png` | `gate_c_after_sec_download.png` | `335px` → `335px` | **Expected Phase 1 & Phase 2 delta:** White Figma `280:799` section with Thai headline and vertical store badges; Google Play remains active (`<a>`), while placeholder App Store (`id000000000`) renders safely as disabled `"เร็วๆ นี้ (Coming Soon)"` (`<div aria-disabled="true">`). | **PASS** |

*Screenshot artifact directory:* `C:\Users\Admin\.gemini\antigravity\brain\61cc5e9b-0f88-47c8-83a1-ffd63b2233cf\`

---

## 5. Browser Console Report (TC-10)

| Route | JS Exceptions | React Warnings | Console Errors / Network Failures | Dev / Informational Logs |
|---|---|---|---|---|
| `/products/car-match` | `0` | `0` | **2 Errors:**<br>1. `Failed to load resource: net::ERR_NAME_NOT_RESOLVED` — `https://assets.onmatch.io/videos/carmatch-overview.mp4` (Media)<br>2. `Failed to load resource: 404 (Not Found)` — `/favicon.ico` | `[vite] connecting...`, `[vite] connected.`, React DevTools info, `[Analytics / DataLayer Dispatch]` (×2 under React StrictMode) |
| `/` (Corporate Landing) | `0` | `0` | `0` *(favicon cached after first request)* | Vite HMR debug, React DevTools info, `[Analytics / DataLayer Dispatch]` |
| `/contact` | `0` | `0` | `0` | Vite HMR debug, React DevTools info, `[Analytics / DataLayer Dispatch]` |

---

## 6. Known Issues & Risk Register

### A. Minor Issues Identified in Phase 2 Scope (Gate C Findings)

1. **KI-01 (`TC-10`, Minor — Console Network Error on CAR MATCH Video URL):**  
   `src/data/products.ts` (L238) still configures `videoUrl: 'https://assets.onmatch.io/videos/carmatch-overview.mp4'`, whose domain does not resolve (`net::ERR_NAME_NOT_RESOLVED`). Although `<video onError>` recovers gracefully to the thumbnail image, every load of `/products/car-match` emits a red network error in Browser Console.  
   *Recommended resolution:* Remove or leave `videoUrl: undefined` until a real hosted video asset exists (or add a placeholder video URL guard analogous to `isPlaceholderStoreUrl`).

2. **KI-02 (`TC-05b`, Minor — Empty `#video` Box When Both Video & Thumbnail Are Missing):**  
   In `src/components/ProductTemplate.tsx` (L94), `if (product.videoUrl || assets.videoArtwork)` is always truthy because `getProductAssets()` always returns the default convention path `${basePath}/video-thumbnail.png`. For a product with no video and no thumbnail file on disk (404), `#video` remains rendered with an empty `552px` black `.prd-video__player-wrap` container and 4 decorative dots unless `sections` explicitly sets `{ id: 'video', visible: false }`.  
   *Recommended resolution:* Track thumbnail `onError` state in `ProductTemplate.tsx` and hide `#video` (or collapse the container) when `!hasPlayableVideo && thumbLoadError`.

3. **KI-03 (`TC-02b`, Minor — Direct URL Access to Draft / Archived Products):**  
   `productService.getProductBySlug()` (`src/services/api.ts#L47-L51`) and `ProductPage.tsx` do not reject products whose `status !== 'published'`. While Navbar Dropdown and Footer properly exclude draft/archived entries, direct navigation to `/products/<draft-slug>` would render the product page once non-published entries are added to `DEFAULT_PRODUCTS`.  
   *Recommended resolution:* Guard `product.status !== 'published'` in `ProductPage.tsx` (or `getProductBySlug`) so unpublished products render the existing Not-Found screen.

### B. Latent Risks & Pre-Existing Non-Phase-2 Items

4. **KI-04 (`TC-06`, Latent Risk — Async API Timing for `Navbar` `IntersectionObserver`):**  
   Currently passes because `productService` uses synchronous mock resolution (`useMock: true`). When migrated to a real network API, if `ProductPage` remains in its loading spinner while `Navbar`'s `useEffect` runs, `document.getElementById(id)` will return `null` and the observer will not attach until a DOM readiness signal or `MutationObserver` triggers re-attachment.

5. **KI-05 (`TC-10`, Pre-Existing — Missing `/favicon.ico`):**  
   `public/favicon.ico` does not exist, causing a `404` in Browser Console on fresh loads.

6. **KI-06 (`TC-11`, Pre-Existing — Desktop Overlap & Placeholder Artworks):**  
   Confirmed identical in Git baseline `ba00afc` (not introduced by Phase 2):
   * `overview-phone.png` overlaps the right portion of `#benefits` headline and 3rd card at 1440px.
   * `public/images/products/car-match/guide/buyer/step-1.png` and `video-thumbnail.png` contain pre-existing JOB MATCH placeholder graphics.
   * `node_modules/` and `dist/` remain tracked in Git (pending explicit cleanup approval).

---

## 7. Final Acceptance Criteria Checklist (`v2.1` §13)

### Product Data
* [x] Product ที่มีครบทั้ง 8 Sections แสดงผลครบถ้วนตรงตาม Data (`TC-09`, `TC-11`)
* [x] Product ที่ขาด Optional Sections (เช่นไม่มี `coreBenefits` หรือ `visible: false`) ซ่อน Section นั้นอย่างปลอดภัยไม่ Crash (`TC-03e`, `TC-08b` optionalHidden)
* [x] Product ที่ขาด Optional Fields ใช้ Default/Fallback ที่กำหนดได้ถูกต้อง (`TC-03c`, `TC-03d`, `TC-04b`, `TC-08b`)
* [x] Product ที่ `status !== 'published'` (`draft` / `archived`) ไม่ปรากฏใน Product Dropdown และ Footer (`TC-02a`) *(หมายเหตุ: Direct URL ใน `ProductPage.tsx` ยังไม่ได้กัน — ดู KI-03)*

### Role Guide
* [x] Product ที่มี 1 Role ซ่อน Role Switcher Pill และแสดง Steps ของ Role นั้นได้ถูกต้อง (`TC-03a`, `TC-03d`)
* [x] Product ที่มีหลาย Roles แสดง Tabs และสลับ Role ได้แบบ Dynamic (`activeRoleKey`) (`TC-03b`, `TC-03c`)
* [x] Role ที่ไม่มีภาพประกอบ (`step.image` ว่าง/โหลดไม่ได้) มี `onError` handling ปลอดภัย ไม่ดึงภาพ CAR MATCH มาใช้ข้ามสินค้า (`TC-04a`)

### Media
* [x] Product ที่ไม่มี Video แสดง Thumbnail โดยไม่ Crash และไม่แสดงปุ่ม Play ปลอม (`TC-05a`)
* [ ] Product ที่ขาดทั้ง Video และ Thumbnail ซ่อน `#video` อัตโนมัติได้โดยไม่เหลือกล่องว่าง (`TC-05b` — **FAIL (Minor)**, ดู KI-02)
* [x] Product ที่ขาด Image จัดการ Missing Asset ได้โดย Layout ไม่พัง/ไม่ overflow (`TC-04a`)
* [x] Custom Image Path (`advantagesPhoneImage`, `step.image`) Override Default Path ได้ถูกต้อง (`TC-04b`)

### Navigation
* [x] รองรับ Multiple Published Products และ Empty State (`0` Published Products) รวมถึง Loading State (`TC-01a`, `TC-01b`)
* [x] Highlight Product ปัจจุบันใน Dropdown ถูกต้องตาม URL (`TC-01a`)
* [x] Active Section Highlighting อัปเดตถูกต้องทั้งการเลื่อนขึ้น (Scroll Up) และเลื่อนลง (Scroll Down) (`TC-06a`)
* [x] กดลิงก์ Section ใน Navbar แล้วเลื่อนตรงตำแหน่งโดยไม่ถูก Sticky Header บัง (`94px`) (`TC-06a`)
* [x] Direct URL (`/products/car-match`) และ Page Refresh ทำงานถูกต้อง (`TC-09`)
* [x] `IntersectionObserver` ถูก `disconnect()` เรียบร้อยเมื่อเปลี่ยน Product, ออกจากหน้า Product หรือ Unmount (`TC-07`, `TC-06b`)

### Store & Statistics
* [x] Valid Store URL เปิดลิงก์และยิง `store_click` analytics ได้ปกติ (`TC-08a`, `TC-08b`)
* [x] Placeholder Store URL (`id000000000`) และ Missing URL ไม่สามารถกดนำทางได้, แสดงสถานะ Coming Soon และ **ไม่ยิง `store_click` event** (`TC-08a`, `TC-08b`)
* [x] สถิติ Mock ยังคง Attribution `BASELINE_MOCK` ไว้ตามเดิม (`TC-09`)

### Technical & Visual Regression
* [x] `tsc` TypeScript checks ผ่าน 0 errors (`npx tsc --noEmit`)
* [ ] `npm run build` รันยืนยันรอบ Gate C — **NOT TESTED ในรอบ Gate C** (งดรันเพื่อไม่ให้ทับ `dist/` ตามข้อกำหนด Verification Only; รอบปิด Gate B ผ่าน 0 errors และ `tsc --noEmit` ยืนยัน 0 errors ในรอบนี้)
* [ ] Browser Console ไม่มี Error หรือ Warning จากการ Refactor — **FAIL (Minor)** (`TC-10`: ไม่มี JS/React error จากการ Refactor แต่พบ 2 network errors: `assets.onmatch.io` DNS error และ `/favicon.ico` 404 — ดู KI-01, KI-05)
* [x] เปรียบเทียบ Before/After Screenshot ของ CAR MATCH ที่ `1440×900` zoom `100%` ครบทั้ง 8 Sections ไม่พบ Visual Regression จาก Phase 2 (`TC-11`, พร้อมหมายเหตุ Baseline ของ Sections 2–8)

---

## 8. Final Gate C Recommendation

### **`GATE C CONDITIONAL — minor issues remain`**

**เหตุผลประกอบการพิจารณา:**
* **ไม่มี Critical Failure:** สถาปัตยกรรม Shared Product Template ของ Phase 2 ทำงานได้ครบถ้วนตามสเปก `ONMATCH-PH2-002-R1` v2.1 ทั้งการแยก Data ออกจาก UI, Single Source of Truth, Role Guide ทุกรูปแบบ, Missing Asset Guard, `IntersectionObserver` Lifecycle/Cleanup, Placeholder Store URL + Analytics Protection และความถูกต้องทางภาพครบทั้ง 8 Sections
* **มี Minor Issues ที่ควรตัดสินใจก่อนปิดขาด (3 รายการ):**
  1. **KI-01 (`TC-10`):** `videoUrl` ของ CAR MATCH ชี้ไปโดเมน `assets.onmatch.io` ที่ไม่ resolve ทำให้เกิด console error ทุกครั้งที่โหลดหน้า
  2. **KI-02 (`TC-05b`):** กรณีสินค้าไม่มีทั้งวิดีโอและไฟล์ thumbnail ทำให้เหลือกล่องดำสูง `552px` แทนที่จะซ่อน `#video` อัตโนมัติ
  3. **KI-03 (`TC-02b`):** `ProductPage.tsx` ยังไม่กรอง `status !== 'published'` หากผู้ใช้เข้า Direct URL ของ Draft/Archived product

**ทางเลือกสำหรับผู้อนุมัติ (รออนุมัติก่อนดำเนินการขั้นถัดไป — ยังไม่เริ่ม Phase 3):**
1. **Option A (แนะนำ):** อนุมัติให้แก้ Minor Issues 3 ข้อ (`KI-01`, `KI-02`, `KI-03`) เป็น Patch เล็กปิด Phase 2 แล้ว re-verify สั้นๆ ก่อนเข้า Phase 3
2. **Option B:** ยอมรับ Minor Issues ทั้ง 3 รายการเป็น Backlog และอนุมัติปิด Phase 2 เพื่อเริ่ม Phase 3 Planning ได้เลย
