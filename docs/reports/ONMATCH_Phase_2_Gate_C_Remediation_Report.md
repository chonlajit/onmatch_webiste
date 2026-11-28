# ONMATCH Phase 2 — Gate C Remediation & Re-verification Report

**Document ID:** `ONMATCH-PH2-GATE-C-REM-001`  
**Phase:** Phase 2 — Shared Product Template Refactoring (Gate C Remediation)  
**References:**
- `docs/architecture/ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.1.md` (`ONMATCH-PH2-002-R1`)
- `docs/reports/ONMATCH_Phase_2_Gate_C_Final_Verification.md` (`ONMATCH-PH2-GATE-C-001`)  
**Date:** 2026-11-28  
**Scope:** Targeted Remediation for `KI-01`, `KI-02`, and `KI-03` + Full Regression & Production Build Verification  
**Final Recommendation:** **`GATE C PASSED`**

---

## 1. Summary of Issues

จากผลการตรวจสอบ Gate C รอบแรก (`ONMATCH-PH2-GATE-C-001`) พบ Minor Issues 3 รายการที่ต้องแก้ไขแบบ Targeted Remediation ก่อนปิด Phase 2:

| Issue ID | Summary | Severity | Remediation Outcome |
|---|---|---|---|
| **KI-01** | `CAR MATCH` ตั้งค่า `videoUrl` ชี้ไปยัง `https://assets.onmatch.io/videos/carmatch-overview.mp4` ซึ่งโดเมนไม่ resolve (`net::ERR_NAME_NOT_RESOLVED`) ทำให้เกิด console network error ทุกครั้งที่โหลดหน้า | Minor | **RESOLVED** (นำ placeholder URL ที่เสียออก คงการแสดงผลผ่าน local asset จริง `video-thumbnail.png` และบันทึกสถานะวิดีโอ overview ไว้ใน Remaining Known Issues) |
| **KI-02** | เมื่อ Product ไม่มีทั้ง playable video และ Thumbnail ที่โหลดได้ Section `#video` ยังคงถูก Render เหลือกล่องดำว่างสูง `552px` พร้อมจุด decorative dots | Minor | **RESOLVED** (ปรับเงื่อนไขการ Render ใน `ProductTemplate.tsx` ให้ unmount `<section id="video">` ทั้งหมดเมื่อไม่มีทั้งวิดีโอที่เล่นได้และ Thumbnail ที่โหลดได้) |
| **KI-03** | `ProductPage.tsx` และ `productService.getProductBySlug()` ยังไม่กรอง `status === 'published'` ทำให้ Draft / Archived Product ยังเปิดได้หากเข้าผ่าน Direct URL | Minor | **RESOLVED** (สร้าง Single Source of Truth helper `isPublishedProduct()` ใช้ร่วมกันใน `getPublishedProducts()`, `getProductBySlug()` และ `ProductPage.tsx`) |

---

## 2. Root Cause Analysis

### 2.1 KI-01 — Broken External Video URL (`assets.onmatch.io`)
* **Source:** `src/data/products.ts` (L238, ติดมาตั้งแต่ Git baseline commit `ba00afc`) ตั้งค่า `videoUrl: 'https://assets.onmatch.io/videos/carmatch-overview.mp4'`.
* **Verification:**
  * ตรวจสอบ DNS ด้วย `Resolve-DnsName assets.onmatch.io` → ไม่พบ DNS record (`net::ERR_NAME_NOT_RESOLVED` ใน Chrome)
  * ตรวจสอบไฟล์ทั้งหมดใน `public/` → มีเพียง:
    * `public/videos/products/car-match/hover.mp4` (วิดีโอ hover teaser ของ Product Card บน `CorporateLandingPage.tsx`, อ้างอิงใน `src/data/landing.ts` L67 — **ไม่ใช่** overview video ของ Product Page)
    * `public/images/products/car-match/video-thumbnail.png` (ภาพ thumbnail จริงที่มีอยู่ใน repository และกำหนดไว้แล้วที่ `videoArtworkImage` ใน `src/data/products.ts` L23)
* **Remediation Approach:** ไม่เดา URL ใหม่และไม่นำ `hover.mp4` มาสวมแทน overview video แต่ลบค่า placeholder `videoUrl` ที่เสียออกจาก `DEFAULT_PRODUCTS['car-match']` (field `videoUrl?: string` เป็น optional อยู่แล้ว) เพื่อให้ `#video` แสดงภาพ `video-thumbnail.png` ที่มีอยู่จริงโดยไม่เกิด network error และคงระบบ `<video onError>` fallback ไว้ครบถ้วน

### 2.2 KI-02 — Empty `#video` Container When Video & Thumbnail Are Missing
* **Root Cause:** `getProductAssets()` (`src/utils/productAssets.ts` L101) คืนค่า convention path `${basePath}/video-thumbnail.png` เสมอ (truthy string) ทำให้เงื่อนไขเดิมใน `src/components/ProductTemplate.tsx` (`if (product.videoUrl || assets.videoArtwork)`) เป็น `true` เสมอ และเมื่อ `<img>` โหลดไม่สำเร็จ `handleImageError` ซ่อนเฉพาะตัว `<img>` (`display: none`) โดยไม่ได้ซ่อน `<section id="video">` จึงเหลือ `.prd-video__player-wrap` สูง `552px` และ `.prd-video__dots`
* **Remediation Approach:** เพิ่ม state แบบ per-item (`failedVideoIds`, `failedThumbIds`) ใน `ProductTemplate.tsx` และคำนวณ `hasDisplayableVideoContent` เพื่อ Render `<section id="video">` เฉพาะเมื่อมีอย่างน้อย 1 item ที่มี playable video หรือ displayable thumbnail; เมื่อ `<img>` โหลดไม่สำเร็จและไม่มี playable video ระบบจะอัปเดต `failedThumbIds` และ unmount `<section id="video">` ออกทั้ง Section (ไม่ซ่อนด้วย CSS height: 0)

### 2.3 KI-03 — Direct URL Access to Draft / Archived Products
* **Root Cause:** `productService.getPublishedProducts()` กรอง `p.status === 'published'` แล้ว แต่ `productService.getProductBySlug()` (`src/services/api.ts` L47–62) คืนค่า `DEFAULT_PRODUCTS[slug]` โดยไม่ตรวจ `status` และ `ProductPage.tsx` ตรวจเพียง `if (!product)` ทำให้ Direct URL ไปยัง Draft / Archived Product ยัง Render `<ProductTemplate />` ได้
* **Remediation Approach:** ส่งออก predicate กลาง `isPublishedProduct(product)` จาก `src/services/api.ts` เป็น Single Source of Truth เดียวกันสำหรับ `getPublishedProducts()` (เลี้ยง Navbar & Footer), `getProductBySlug()` และ `ProductPage.tsx` เพื่อให้ Draft / Archived แสดงหน้า Not Found (`ไม่พบผลิตภัณฑ์ที่คุณต้องการ`) ตาม Routing เดิมทุกช่องทาง

---

## 3. Files Changed

แก้ไขเฉพาะ **4 ไฟล์** แบบ Targeted Remediation (ไม่มีการแก้ไข CSS, `src/types/product.ts`, `package.json`, Dependencies, `Navbar.tsx`, `Footer.tsx`, `App.tsx`, `CorporateLandingPage.tsx`, `ContactPage.tsx` หรือ `dist/`):

| # | File | Issue | Reason & Summary of Change |
|---|---|---|---|
| 1 | `src/data/products.ts` | KI-01 | ลบ placeholder `videoUrl: 'https://assets.onmatch.io/videos/carmatch-overview.mp4'` ที่ไม่ resolve ออกจาก `car-match` พร้อมระบุ comment ว่าใช้ `videoArtworkImage` (`/images/products/car-match/video-thumbnail.png`) จนกว่าจะมีไฟล์ overview video จริง |
| 2 | `src/components/ProductTemplate.tsx` | KI-02 | เปลี่ยนจาก `videoLoadError` boolean เป็น `failedVideoIds` / `failedThumbIds` (`Set<string>`), เพิ่ม `hasDisplayableThumb` และ `hasDisplayableVideoContent`, และผูกเงื่อนไข render ของ `<section id="video">` กับ `hasDisplayableVideoContent` เพื่อให้ unmount section ทั้งหมดเมื่อไม่มีทั้งวิดีโอและ thumbnail ที่แสดงได้จริง |
| 3 | `src/services/api.ts` | KI-03 | เพิ่มและ export `isPublishedProduct(product)` เป็น Single Source of Truth predicate และบังคับใช้ทั้งใน `getPublishedProducts()` และ `getProductBySlug()` (ทั้ง mock, live fetch และ catch fallback) |
| 4 | `src/pages/ProductPage.tsx` | KI-03 | นำเข้า `isPublishedProduct` มาตรวจผลจาก `getProductBySlug(slug)` พร้อม `.catch()` ป้องกัน unhandled rejection เพื่อให้สินค้าที่ `status !== 'published'` แสดง Not Found screen เดิม |

---

## 4. Before / After Evidence

| Area | Before Remediation (`gate_c_results.json`) | After Remediation (`gate_c_remediation_results.json`) |
|---|---|---|
| **KI-01: CAR MATCH Console Network Failures** | `networkFailures: [{ errorText: "net::ERR_NAME_NOT_RESOLVED", type: "Media" }]` (`assets.onmatch.io/videos/carmatch-overview.mp4`) | `networkFailures: []` — ไม่มี Broken Video Network Error; CAR MATCH แสดง `video-thumbnail.png` (`hasThumbImg: true`, `hasVideoEl: false`, `hasPlayOverlay: false`) |
| **KI-02: Missing Video & Missing Thumbnail** | `hasVideoSection: true`, `wrapHeight: 552`, `decorativeDotsVisible: 4` (เหลือกล่องดำว่างสูง 552px) | `hasVideoSection: false`, `hasPlayerWrap: false`, `decorativeDotsVisible: 0` (`<section id="video">` ถูก unmount ออกจาก DOM ทั้งหมด) |
| **KI-02: Broken Video + Broken Thumbnail** | Not separately isolated (left empty box) | `hasVideoSection: false`, `hasPlayerWrap: false` (`<section id="video">` ถูก unmount ออกจาก DOM ทั้งหมด) |
| **KI-03: Draft / Archived Direct URL** | `draftReturnedBySlug: true`, `archivedReturnedBySlug: true`, `directDraftRenderedTemplate: true` | `draftReturnedBySlug: false`, `archivedReturnedBySlug: false`, `directDraftRenderedTemplate: false` (`"ไม่พบผลิตภัณฑ์ที่คุณต้องการ"`), `directArchivedRenderedTemplate: false` (`"ไม่พบผลิตภัณฑ์ที่คุณต้องการ"`) |
| **Visual Parity (1440×900, 100%)** | `gate_c_after_sec_hero.png`, `gate_c_after_sec_video.png` | `gate_c_remed_sec_hero.png` (874px), `gate_c_remed_sec_video.png` (875.86px) — Layout ตรงกันทุกพิกเซล ไม่เกิด Visual Regression |

*Evidence artifacts directory:* `C:\Users\Admin\.gemini\antigravity\brain\61cc5e9b-0f88-47c8-83a1-ffd63b2233cf\`

---

## 5. Regression & Re-verification Test Cases

| Test Case ID | Category | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| **REM-01** | Product Status | Published product (`/products/car-match`) via Direct URL | Renders all 8 sections (`hero..download`) with `BASELINE_MOCK` | All 8 sections rendered, H1 `"Matching with Digital Showroom ."`, `statSource: "BASELINE_MOCK"`, 11/11 local images loaded | **PASS** |
| **REM-02** | Product Status | Published product (`/products/car-match`) after Hard Reload (`ignoreCache: true`) | Renders all 8 sections without crash | All 8 sections rendered cleanly after hard reload | **PASS** |
| **REM-03** | Product Status | Draft product (`status: 'draft'`) via Direct URL (`ProductPage` + `getProductBySlug`) | Blocked; returns `null` and shows Not Found screen | `draftReturnedBySlug: false`, `directDraftRenderedTemplate: false`, heading `"ไม่พบผลิตภัณฑ์ที่คุณต้องการ"` | **PASS** |
| **REM-04** | Product Status | Archived product (`status: 'archived'`) via Direct URL (`ProductPage` + `getProductBySlug`) | Blocked; returns `null` and shows Not Found screen | `archivedReturnedBySlug: false`, `directArchivedRenderedTemplate: false`, heading `"ไม่พบผลิตภัณฑ์ที่คุณต้องการ"` | **PASS** |
| **REM-05** | Product Status | Navbar Dropdown & Footer with mixed `published`, `draft`, `archived` fixtures | Show only `published` products consistently | Both Navbar Dropdown & Footer rendered only `['CAR MATCH', 'FIXTURE PUB 2']` (`publishedSlugs` match 100%) | **PASS** |
| **REM-06** | Video | Valid Video + Valid Thumbnail (`hover.mp4` + `video-thumbnail.png`) | Renders `#video`, `<video>`, poster, and play overlay | `hasVideoSection: true`, `hasVideoEl: true`, `hasPlayOverlay: true` | **PASS** |
| **REM-07** | Video | No Video + Valid Thumbnail (both live CAR MATCH and fixture) | Renders `#video` with `<img>` thumbnail, no `<video>`, no play overlay | `hasVideoSection: true`, `hasVideoEl: false`, `hasThumbImg: true` (`naturalWidth: 1091`), `hasPlayOverlay: false` | **PASS** |
| **REM-08** | Video | Video Load Error + Valid Thumbnail (`/nonexistent/broken-video-404.mp4` + `video-thumbnail.png`) | `<video onError>` switches to `<img>` thumbnail fallback, hides play overlay | `hasVideoSection: true`, `hasVideoElAfterError: false`, `hasThumbImgAfterError: true` (`naturalWidth: 1091`), `hasPlayOverlayAfterError: false` | **PASS** |
| **REM-09** | Video | No Video + No Thumbnail (`videoUrl: undefined`, `videos: undefined`, `videoArtworkImage: undefined`, 404 default) | Hides entire `#video` section (unmounted from DOM) | `hasVideoSection: false`, `hasPlayerWrap: false`, `decorativeDotsVisible: 0` | **PASS** |
| **REM-10** | Video | Thumbnail Load Error + No Playable Video (`broken-video-404.mp4` + `broken-thumb-404.png`) | Hides entire `#video` section (unmounted from DOM) | `hasVideoSection: false`, `hasPlayerWrap: false` | **PASS** |
| **REM-11** | Video | Multi-video (`videos[]` with slide 0 valid + slide 1 broken) | Interactive dot buttons switch slides; slide 1 falls back to thumb; switching back restores slide 0 `<video>` | `interactiveDotCount: 2`, slide 1 `hasThumbImgAfterError: true`, back to slide 0 `backToSlide0HasVideo: true` | **PASS** |
| **REM-12** | Navigation | `IntersectionObserver` skips hidden sections (`guide.visible: false` / hidden `#video`) | Observer observes only rendered nav sections | After switching to `prod-b`, IO#2 observed only `['hero', 'features']` (skipped hidden `guide`) | **PASS** |
| **REM-13** | Navigation | Active section highlighting during Scroll Down & Scroll Up on `/products/car-match` | Updates cleanly `Product` ↔ `Features` ↔ `How it works` | Scroll Down: `Product` → `Features` → `How it works`; Scroll Up: `How it works` → `Features` → `Product` | **PASS** |
| **REM-14** | Navigation | Sticky Header Offset on Navbar clicks (`Features`, `How it works`, `Download`) | Header height (`94px`) does not obscure target sections | `Features` top `94px`, `Guide` top `94px`, `Download` top `309px` (`obscuredByHeader: false`) | **PASS** |
| **REM-15** | Navigation | `IntersectionObserver` cleanup on product switch, route leave (`/`), and unmount | `disconnect()` called on every transition | IO#1 `disconnectCount: 1` (switch), IO#2 `disconnectCount: 1` (leave `/`), IO#3 `disconnectCount: 1` (unmount) | **PASS** |
| **REM-16** | Existing | Shared Product Template 8 Sections, Role Guide (single/multi/legacy/none), Missing Assets, Store Placeholder + Analytics, `BASELINE_MOCK` | Zero regressions across all Phase 2 features | All checks `PASS` (`tc01`, `tc03`, `tc04`, `tc08a`, `tc08b`, 8-section screenshots) | **PASS** |
| **REM-17** | Console | Browser Console on `/products/car-match`, `/`, `/contact` | 0 JS/React errors, 0 broken video network errors | `pageExceptions: []`, `networkFailures: []`, 0 React warnings; only pre-existing `/favicon.ico` 404 | **PASS** |

---

## 6. TypeScript Check Result

* **Command:** `npx tsc --noEmit`
* **Exit Code:** `0`
* **Errors / Warnings:** `0`
* **Status:** **PASS**

---

## 7. Production Build Result (Temporary Output Directory)

* **Command:** `npx vite build --outDir "C:\Users\Admin\.gemini\antigravity\brain\61cc5e9b-0f88-47c8-83a1-ffd63b2233cf\scratch\tmp_vite_build" --emptyOutDir`
* **Exit Code:** `0` (Built in `425ms`, `30 modules transformed`)
* **Generated Artifacts Verified:**
  * `index.html` — `0.80 kB` (gzip `0.44 kB`)
  * `assets/index-8PShJITT.css` — `45.05 kB` (gzip `8.22 kB`)
  * `assets/index-Cdvd7dpb.js` — `298.67 kB` (gzip `86.37 kB`)
  * All `public/images/**` and `public/videos/**` assets copied cleanly
* **Repository Hygiene Verification:**
  * Tracked `dist/` in repository was **NOT** modified or overwritten
  * Temporary build directory deleted immediately after verification (`TMP_CLEANED=True`)
* **Status:** **PASS**

---

## 8. Browser Console Result

| Route | JS Exceptions | React Warnings | Network Failures (`Media` / DNS) | HTTP 4xx/5xx |
|---|---|---|---|---|
| `/products/car-match` | `0` | `0` | **`0`** *(fixed — `assets.onmatch.io` error eliminated)* | 1 pre-existing (`404` on `/favicon.ico`) |
| `/` | `0` | `0` | `0` | `0` |
| `/contact` | `0` | `0` | `0` | `0` |
| Gate C Fixture Harness | `0` | `0` | N/A (intentional 404 fixture tests) | N/A |

---

## 9. Regression Test Result Summary

* **Total Test Cases Executed:** `17` (`REM-01` – `REM-17`) + TypeScript Check + Temporary Production Build
* **PASS:** `17 / 17` (`100%`)
* **FAIL:** `0`
* **NOT TESTED:** `0`

---

## 10. Remaining Known Issues (Out of Phase 2 Remediation Scope)

1. **CAR MATCH Overview Video Asset Pending (Content / Asset Delivery):**  
   ยังไม่มี URL หรือไฟล์วิดีโอ overview จริงของ CAR MATCH จากเจ้าของคอนเทนต์ (โดเมนเดิม `assets.onmatch.io` ไม่ resolve และ `hover.mp4` เป็นคลิป hover ของ landing card จึงไม่นำมาใช้แทน) ปัจจุบัน `#video` แสดงภาพ local จริง `/images/products/car-match/video-thumbnail.png` อย่างปลอดภัยโดยไม่มี error และพร้อมรองรับการเติม `videoUrl` หรือ `videos[]` ทันทีเมื่อได้รับไฟล์จริง
2. **Missing `/favicon.ico` (Pre-existing):**  
   ไม่มีไฟล์ `public/favicon.ico` ทำให้เกิด `404` ใน Browser Console เมื่อเปิดหน้าเว็บครั้งแรก (อยู่นอกขอบเขต KI-01/02/03)
3. **Async API Timing Note for `Navbar` `IntersectionObserver` (Latent Future-API Risk):**  
   ในโหมดปัจจุบัน (`useMock: true`) ทำงานผ่าน 100%; เมื่อเชื่อมต่อ Live Backend API ที่มี network latency ในอนาคต ควรเพิ่ม DOM-readiness trigger เพื่อให้ `Navbar` attach observer หลัง `ProductPage` โหลดเสร็จ
4. **Pre-existing Desktop Overlap & Placeholder Artworks (Non-Phase-2):**  
   `overview-phone.png` ทับขอบขวา `#benefits` ที่ 1440px (มีอยู่เดิมตั้งแต่ `ba00afc`), ภาพ `guide/buyer/step-1.png` และ `video-thumbnail.png` ยังเป็นภาพ placeholder เดิม, และ `node_modules/` / `dist/` ยังคง tracked ใน Git (รอการอนุมัติแยกต่างหาก)

---

## 11. Git Diff Summary

การเปลี่ยนแปลงเฉพาะงาน Gate C Remediation จำกัดอยู่ใน 4 ไฟล์ source code + 1 ไฟล์รายงานฉบับนี้ (ไม่แก้ไข CSS, `src/types/product.ts`, `package.json`, dependencies หรือ `dist/`):

* `src/data/products.ts` — ลบ `videoUrl: 'https://assets.onmatch.io/videos/carmatch-overview.mp4'` (+2/-1 lines)
* `src/components/ProductTemplate.tsx` — เพิ่ม `failedVideoIds`, `failedThumbIds`, `hasDisplayableThumb`, `hasDisplayableVideoContent` และ conditional render ของ `<section id="video">` (+46/-16 lines)
* `src/services/api.ts` — เพิ่ม `isPublishedProduct()` Single Source of Truth และบังคับใช้ใน `getPublishedProducts()` กับ `getProductBySlug()` (+27/-13 lines)
* `src/pages/ProductPage.tsx` — ใช้ `isPublishedProduct()` ตรวจผลจาก `getProductBySlug()` พร้อม `.catch()` fallback (+16/-8 lines)
* `docs/reports/ONMATCH_Phase_2_Gate_C_Remediation_Report.md` — รายงาน Remediation & Re-verification ฉบับนี้ (New file)

*(หมายเหตุ: `git diff --stat` เทียบกับ `HEAD` `ba00afc` จะรวมการเปลี่ยนแปลงของ Phase 1 และ Phase 2 เดิมที่ยังไม่ได้ commit ด้วย และ tracked `dist/` ไม่มีการเปลี่ยนแปลงเพิ่มจากรอบ Remediation นี้)*

---

## 12. Final Recommendation

### **`GATE C PASSED`**

* Minor Issues ทั้ง 3 รายการ (`KI-01`, `KI-02`, `KI-03`) ได้รับการแก้ไขแบบ Targeted Remediation และทดสอบยืนยันผลจริงครบทุกเงื่อนไขแล้ว
* TypeScript (`tsc --noEmit`), Vite Production Build (temporary `outDir`), Browser Console (0 JS/React errors, 0 broken video network errors) และ Regression Tests ครบทั้ง 17 รายการผ่าน `100%`
* **หยุดงานที่ Phase 2 Gate C ตามข้อกำหนด** — รอการตรวจสอบ Remediation Report และคำอนุมัติปิด Phase 2 จากผู้ดูแลโปรเจกต์ก่อนเริ่ม Phase 3
