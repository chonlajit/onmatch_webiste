# ONMATCH — Phase 2: Shared Product Template Refactoring (v2.1)

**Document ID:** `ONMATCH-PH2-002-R1`  
**Version:** `2.1` (Final Gate A Revision)  
**Status:** `Planning Only / Pending Gate A Approval`  
**Supersedes:** `docs/architecture/ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.md` (v2.0)  
**Scope:** Frontend Architecture & Shared Product Template  
**References:**
- `docs/architecture/ONMATCH_SYSTEM_ARCHITECTURE.md` (v1.3.0)
- Approved Figma Product Template (`Node 223:405`), Product Navbar (`Node 223:554`), Product Card Motion (`Node 280:1644`)

> **IMPORTANT:** This is a **Planning & Documentation** artifact (`Gate A`). No source code, CSS, `package.json`, dependencies, or Git history has been modified.

---

## 1. Objective & Core Architecture Principle

ปรับโครงสร้าง Product Page ของเว็บไซต์ ONMATCH ให้ใช้ **Shared Product Template เพียงชุดเดียว** (`ProductTemplate.tsx`) ที่ทำงานแบบ Data-driven 100% เพื่อรองรับผลิตภัณฑ์ทั้งหมดใน ONMATCH Ecosystem (`CAR MATCH`, `JOB MATCH`, `HOME MATCH` และผลิตภัณฑ์ในอนาคต) โดยเพิ่มผลิตภัณฑ์ใหม่ได้ผ่าน **Product Data และ Assets** เท่านั้น

### Single Source of Truth Principle
* **Product Data (`ProductEntity` via `productService`) ต้องเป็น Single Source of Truth เพียงแหล่งเดียว** สำหรับข้อมูลเฉพาะของผลิตภัณฑ์ทั้งหมด
* `Navbar`, `Footer`, `ProductTemplate` และ Component ที่เกี่ยวข้องต้องบริโภคข้อมูลจากแหล่งเดียวกัน ห้ามคัดลอกหรือ Hardcode ชื่อสินค้า, Icons, Status, Store URLs, Role Labels หรือรายการ Sections แยกกันในแต่ละ Component

### Scope Exclusions (นอกขอบเขต Phase 2)
* News & Posts Management (ทั้ง Public Slideshow/Lightbox และ Admin CMS)
* Admin CMS (Click-to-Edit / Live Preview)
* Authentication & Authorization
* Backend API, Database และ Media Storage จริง
* Google Analytics 4 / GTM Container & Consent Banner Integration
* Production Deployment
* การแก้ไข `CorporateLandingPage.tsx` และ `ContactPage.tsx`

---

## 2. Current Architecture & Data Distribution

จากการตรวจสอบ Source Code ล่าสุดใน Workspace (`D:\onmatchweb`) โครงสร้างปัจจุบันและแผนการกระจายข้อมูลเป็นดังนี้:

* **Routing (`src/App.tsx`):**
  * จับ Path `/products/:slug` (L72–75) ด้วย `window.history.pushState` + `popstate` แล้ว Render `<ProductPage slug={slug} onNavigate={handleNavigate} />`
* **Application-Level Product Data Distribution (แผน v2.1):**
  * เรียก `productService.getPublishedProducts()` **เพียงครั้งเดียว** ใน `App.tsx` (`useEffect` ตอน Mount คู่กับ `landingService.getLandingContent()`) เพื่อหลีกเลี่ยงการยิงซ้ำซ้อนจากหลาย Component
  * เก็บ State ใน `App.tsx` (`publishedProducts`, `productsLoading`, `productsError`) — **ไม่สร้าง React Context** เนื่องจากโครงสร้างแอปปัจจุบันส่ง Props ตรงถึง `Navbar` และ `Footer` ได้โดยตรงและเรียบง่ายกว่า
  * ส่ง `products={publishedProducts}` และ `isLoading={productsLoading}` ไปยังทั้ง `Navbar` และ `Footer`
  * **Loading State:** ระหว่างโหลดใน `Navbar`/`Footer` ให้แสดง Placeholder/Fallback ที่ปลอดภัยโดยไม่พัง Layout (ไม่แสดง Dropdown ว่างที่กดแล้วค้าง)
  * **Empty / Error State:** หาก `getPublishedProducts()` ล้มเหลวหรือคืนค่า `[]` ให้จับ Error ใน `try/catch` (ไม่ปล่อย Unhandled Rejection) โดย Dropdown แสดงข้อความ `"ยังไม่มีผลิตภัณฑ์ที่เปิดเผยแพร่"` (หรือซ่อนลูกศร Dropdown ตามสถานะ) และ Footer คงข้อความเหมาะสมโดยไม่ Crash
  * **Product Identification from URL:** ระบุผลิตภัณฑ์ปัจจุบันจาก `currentPath` (`/products/${slug}`) เทียบกับ `product.slug`
* **Page-Level Loader (`src/pages/ProductPage.tsx`):**
  * **คงการทำงาน `productService.getProductBySlug(slug)` เดิมของ `ProductPage.tsx` ไว้** เพื่อรองรับ Direct URL, การ Refresh หน้า และการตรวจสอบ Draft/Not-Found แยกอิสระจากการโหลดรายชื่อใน `Navbar`
* **Service Layer (`src/services/api.ts`):**
  * ยืนยันว่า `productService.getPublishedProducts()` **มีอยู่แล้ว** (L26–42) โดยกรอง `status === 'published'` และเรียงตาม `order` (ใช้ `useMock: true` ตามระบบเดิม ไม่ใช่ Live Backend Publishing)
* **Data Source (`src/data/products.ts`):**
  * ปัจจุบัน `DEFAULT_PRODUCTS` มีเฉพาะ `'car-match'` (`status: 'published'`, `order: 1`)
  * `storeUrls.appStore` เป็น Placeholder (`https://apps.apple.com/app/carmatch/id000000000`) และ `statistics` มี `source: 'BASELINE_MOCK'`

---

## 3. Verified Hardcoded Findings

| ตำแหน่ง | บรรทัดอ้างอิง | สิ่งที่ Hardcode อยู่ | ปัญหาที่เกิดขึ้น |
|---|---|---|---|
| **Hero (`#hero`)** | `ProductTemplate.tsx` L86–96 | `Your Digital Showroom`, `Matching with Digital Showroom .`, คำบรรยายรถยนต์ | ไม่อ่าน `product.tagline`, `product.headline`, `product.description` |
| **About (`#about`)** | `ProductTemplate.tsx` L170–176 | `ABOUT CAR MATCH`, หัวข้อและคำบรรยายรถยนต์ | ไม่อ่าน `product.name`, `product.aboutTitle`, `product.aboutDescription` |
| **Benefits (`#benefits`)** | `ProductTemplate.tsx` L204–269 | Headline สีเหลือง และ 3 การ์ดรถยนต์ | ไม่มี Field ใน `ProductEntity` และเนื้อหา Hardcode |
| **Features (`#features`)** | `ProductTemplate.tsx` L288–326 | Array 6 ฟีเจอร์รถยนต์ + SVG icons ตายตัว | ไม่อ่าน `product.features` ที่มีอยู่แล้วใน `ProductEntity` |
| **How It Works (`#guide`)** | `ProductTemplate.tsx` L376, 384, 395 | State `'buyer' \| 'seller'` และป้าย `"ผู้ซื้อ"` / `"ผู้ขาย"` | ไม่รองรับ Role Key อื่นหรือจำนวน Role ที่ต่างกัน |
| **Advantages (`#advantages`)** | `ProductTemplate.tsx` L514–572 | `WHY CAR MATCH?`, `ทำไมต้อง CAR MATCH?`, Dual Panels Buyer/Seller 6 การ์ด | ไม่อ่าน `product.audienceBenefits` ที่มีอยู่แล้ว |
| **Download (`#download`)** | `ProductTemplate.tsx` L593–595 | `"ช่วยให้คุณค้นหารถที่ตรงใจ และเปิดโอกาสให้รถของคุณ..."` | คำว่า "รถ" ฝังใน JSX และยังไม่ป้องกัน Placeholder Store URL |
| **Product Navbar** | `Navbar.tsx` L87–101 | Dropdown `CAR MATCH` ตัวเดียว, Section IDs แยก Hardcode, ไม่มี `IntersectionObserver` | ไม่ Dynamic และไม่มี Active Section Highlight |
| **Footer** | `Footer.tsx` L59–68 | ลิงก์ `CAR MATCH` Hardcode เพียงรายการเดียว | ไม่สะท้อน Published Products จาก Service |
| **Asset Step Helper** | `productAssets.ts` L56–58 | `getStepImage(role: 'buyer' \| 'seller', index)` | จำกัด Type ของ Role Key |

---

## 4. Product Data Schema (`src/types/product.ts`)

### 4.1 หลักการออกแบบ
* คง Field เดิมใน `ProductEntity` ทั้งหมดไว้เพื่อ **Backward Compatibility**
* ใช้ **Strict Union Type** สำหรับ `ProductSectionId` (ไม่ใช้ `| string` เพื่อป้องกัน Typo และบังคับ Type Safety)
  * *Controlled Extension Strategy:* หากในอนาคตต้องเพิ่ม Section ใหม่ที่ผ่านการอนุมัติใน Figma ให้ขยาย `ProductSectionId` ที่จุดเดียวใน `src/types/product.ts` แบบ Explicit Union (หรือใช้ Versioned Schema Discriminator) แทนการเปิดรับ `string` อิสระ

### 4.2 Proposed TypeScript Additions

```typescript
export type ProductIconKey =
  | 'search'
  | 'matching'
  | 'chat'
  | 'car'
  | 'swipe'
  | 'filter'
  | 'shield'
  | 'play';

export type ProductSectionId =
  | 'hero'
  | 'about'
  | 'benefits'
  | 'features'
  | 'guide'
  | 'video'
  | 'advantages'
  | 'download';

export interface ProductSectionConfig {
  id: ProductSectionId;
  navLabel?: string;
  showInNav?: boolean;
  visible?: boolean;
  displayOrder?: number;
}

export interface ProductBenefitItem {
  id: string;
  iconName: ProductIconKey | string;
  title: string;
  description: string;
  isAccent?: boolean;
}

export interface ProductRoleTab {
  key: string;
  tabLabel: string;
  heading: string;
  steps: RoleGuideStep[];
}

export interface ProductVideoItem {
  id: string;
  title?: string;
  url?: string;
  thumbnail?: string;
}
```

### 4.3 Required / Optional Field Matrix

| Field ใน `ProductEntity` | สถานะ | Fallback / Default Behavior | Section ที่ใช้ |
|---|---|---|---|
| `id`, `slug`, `name`, `themeKey`, `themeColor`, `status`, `order` | **Required** | — | Global / Routing |
| `tagline`, `headline`, `description`, `platformBadges` | **Required** | — | Hero (`#hero`) |
| `heroHeadlineAccent`, `heroCtaText` | Optional | `''`, `'Features ↗'` | Hero (`#hero`) |
| `aboutTitle`, `aboutDescription` | **Required** | — | About (`#about`) |
| `aboutEyebrow` | Optional | `` `ABOUT ${product.name}` `` | About (`#about`) |
| `benefitsHeadline`, `coreBenefits` | Optional | หากไม่มี `coreBenefits` (ว่าง/undefined) → ไม่ Render Section `#benefits` | Benefits (`#benefits`) |
| `features` (`ProductFeature[]`) | **Required** | Unknown `iconName` → `<ProductIcon />` Fallback | Features (`#features`) |
| `featuresEyebrow`, `featuresTitle` | Optional | `'key features'`, `'ฟีเจอร์หลัก'` | Features (`#features`) |
| `roleTabs` (`ProductRoleTab[]`) | Optional | Fallback แปลงจาก `buyerGuideSteps` / `sellerGuideSteps` / `roleGuideSteps`; หากไม่มีเลย → ไม่ Render `#guide` | How It Works (`#guide`) |
| `roleGuideEyebrow`, `roleGuideTitle`, `roleGuideSelectorLabel` | Optional | `'HOW IT WORKS'`, `'เริ่มต้นง่าย ๆ เพียงไม่กี่ขั้นตอน'`, `'คุณเป็นใคร'` | How It Works (`#guide`) |
| `videoUrl`, `videos` | Optional | ไม่มี Video → แสดง `assets.videoArtwork` (Thumbnail); หากไม่มีทั้งคู่ → ไม่ Render `#video` | Video (`#video`) |
| `videoEyebrow`, `videoTitle` | Optional | `'Video'`, `'วีดีโอข้อมูลการใช้งานเพิ่มเติม'` | Video (`#video`) |
| `audienceBenefits` (`AudienceBenefitGroup[]`) | **Required** | หาก array ว่าง → ไม่ Render Panels | Advantages (`#advantages`) |
| `whyEyebrow`, `whyTitle`, `whyDescription` | Optional | `` `WHY ${product.name}?` ``, `` `ทำไมต้อง ${product.name}?` ``, `product.description` | Advantages (`#advantages`) |
| `storeUrls`, `statistics` | **Required** | คง `BASELINE_MOCK` attribution; Placeholder URL → สถานะ Coming soon / Disabled | About / Download |
| `downloadHeadlinePrefix` | Optional | `'เริ่มต้นใช้งานแพลตฟอร์มได้ง่ายยิ่งขึ้นด้วย'` | Download (`#download`) |
| `navIcon`, `sections` | Optional | `navIcon` fallback `'shield'`; `sections` default จาก `DEFAULT_PRODUCT_SECTIONS` กลาง | Navbar / Section Config |

### 4.4 Old Field → New Field Compatibility Mapping

| Field เดิม | การใช้งานใน v2.1 | หมายเหตุ |
|---|---|---|
| `headline` | ข้อความส่วนแรกของ Hero H1 | ใช้คู่กับ `heroHeadlineAccent` |
| `features` | แหล่งข้อมูลหลักของ `#features` | เติม `iconName` ให้ครบ |
| `processSteps` | คงไว้ใน `ProductEntity` | ไม่ลบออกเพื่อ Compatibility |
| `buyerGuideSteps` / `sellerGuideSteps` / `roleGuideSteps` | Fallback ของ `roleTabs` | ใช้เมื่อ `roleTabs` ไม่ได้ถูกกำหนด |
| `audienceBenefits` | แหล่งข้อมูลหลักของ `#advantages` | Render `targetAudience` & `steps` แบบ Dynamic |
| `videoUrl` | Single Video Fallback | ใช้เมื่อ `videos[]` ไม่ได้ถูกกำหนด |

---

## 5. Shared Template Refactoring (`src/components/ProductTemplate.tsx`)

คง Layout, `.prd-*` Class Names, Grid, Card Dimensions และ Hover Drawer Animations ตาม Figma `223:405` ทุกประการ:

1. **Section Configuration Helper (`resolveProductSections`):**
   * สร้าง Helper กลางที่ใช้ร่วมกันทั้ง `ProductTemplate` และ `Navbar` เพื่ออ่าน `product.sections` (หรือ `DEFAULT_PRODUCT_SECTIONS`) โดยกรอง `visible !== false` เพื่อไม่ให้ Hardcode รายการ Section แยกกันในหลาย Component
2. **Hero (`#hero`):** อ่าน `tagline`, `headline` + `heroHeadlineAccent`, `description`, `heroCtaText`, `platformBadges`, `assets.hero`
3. **About (`#about`):** อ่าน `aboutEyebrow`, `aboutTitle`, `aboutDescription`, `assets.logo`, `name`, `statistics` (คง `BASELINE_MOCK` attribution)
4. **Benefits (`#benefits`):** วนลูป `coreBenefits` พร้อม `<ProductIcon />` (Conditional render ตาม Section config และข้อมูลที่มี)
5. **Features (`#features`):** วนลูป `product.features` พร้อม `<ProductIcon name={feature.iconName} />`
6. **How It Works (`#guide`):**
   * แปลง `resolvedRoleTabs` แบบ Dynamic (`string` key), ซ่อน Role Switcher เมื่อ `resolvedRoleTabs.length <= 1`
   * Resolve รูปภาพด้วย `step.image || assets.getStepImage(activeRoleKey, idx)`
7. **Video (`#video`):** รองรับ `videos[]` (สลับคลิปผ่าน Pagination dots) และ `videoUrl` เดี่ยว พร้อม Fallback เป็น `assets.videoArtwork`
8. **Advantages (`#advantages`):** อ่าน `whyEyebrow`, `whyTitle`, `whyDescription`, `assets.advantagesPhone` และวนลูป `product.audienceBenefits`
9. **Download & Placeholder Store URL Protection (`#download`):**
   * สร้าง Helper `isPlaceholderStoreUrl(url?: string): boolean` ตรวจจับค่าว่าง, `'#'`, `id000000000`, `example.com`
   * **เมื่อเป็น Placeholder URL หรือไม่มี URL:**
     * **ห้าม** Render เป็น `<a href>` ที่กดเปิดลิงก์ปลอมได้
     * **ห้าม** นำทางไปหน้าอื่นเมื่อคลิก
     * **ห้าม** ยิง `trackStoreClick` (`store_click` analytics event)
     * แสดงสถานะที่ปลอดภัยตาม Design เช่นปุ่ม Disabled พร้อมข้อความ `"Coming Soon"` / `"เร็วๆ นี้"` บน Store Badge โดยคงรูปลักษณ์ `.prd-store-badge` ตาม Figma

---

## 6. Icon Resolver (`src/components/icons/ProductIcons.tsx`)

* สร้าง `PRODUCT_ICON_MAP` ครอบคลุม 8 Icons เดิม (`search`, `matching`, `chat`, `car`, `swipe`, `filter`, `shield`, `play`)
* สร้าง `<ProductIcon name={...} size={...} color={...} />` โดยแปลงเป็น lowercase ก่อน lookup และ Fallback เป็น `ShieldIcon` (หรือ `SearchIcon`) เมื่อไม่รู้จักชื่อ Icon เพื่อป้องกัน Runtime Error

---

## 7. Product Navbar and Footer

### 7.1 Product Navbar (`src/components/Navbar.tsx`)
* **รักษา Design เฉพาะของ Product Navbar:** คงโครงสร้างที่ต่างจาก Corporate Navbar (`Product ▾`, Section links, ปุ่ม `Download`) ตามที่อนุมัติ
* **Dynamic Product Dropdown:** อ่าน `products` (ที่โหลดจาก `productService.getPublishedProducts()` ใน `App.tsx`), แสดง `<ProductIcon name={p.navIcon} />` + `p.name` และ Highlight Product ปัจจุบันจาก `currentPath`
* **Dynamic Section Navigation & `IntersectionObserver`:**
  * อ่านรายการ Section Links จาก `resolveProductSections(currentProduct)` ที่ `visible !== false && showInNav !== false` (เช่น `Features`, `How it works`) — **ไม่ Hardcode Section IDs แยกใน Navbar**
  * ตรวจสอบเฉพาะ Element ที่มีอยู่จริงใน DOM (`document.getElementById(sec.id)` ไม่เป็น `null`) จึงค่อย Observe; ข้าม Section ที่ไม่มี/ไม่ถูก Render
  * รองรับการเลื่อนทั้ง **Scroll Down และ Scroll Up** และอัปเดต Active Section ทันทีเมื่อคลิก Navigation
  * **Cleanup:** เรียก `observer.disconnect()` ทุกครั้งใน `useEffect` cleanup เมื่อเปลี่ยน Product (`currentPath`/`slug`), เปลี่ยน Section config หรือ Unmount
* **Dynamic Sticky Header Offset (ไม่ Hardcode 94px ตายตัว):**
  * ใช้ CSS tokens: `scroll-margin-top: var(--navbar-height-desktop)` (`94px`) และปรับเป็น `var(--navbar-height-mobile)` (`72px`) ใน `@media (max-width: 768px)`
  * สำหรับการ Scroll ด้วย JavaScript (`handleScrollTo`) ให้อ่านความสูงจริงจาก `headerRef.current?.getBoundingClientRect().height` (หรือ CSS variable ที่คำนวณจริงใน Viewport นั้น) เพื่อคำนวณตำแหน่ง scroll ที่แม่นยำทุกขนาดหน้าจอ

### 7.2 Footer (`src/components/Footer.tsx`)
* รับ `products` จาก `App.tsx` (Single Source of Truth เดียวกับ `Navbar`) เพื่อ Render ลิงก์สินค้าเฉพาะที่ `status === 'published'` พร้อม Empty State ที่ปลอดภัย

---

## 8. Asset Mapping Verification (`src/utils/productAssets.ts`)

จากการตรวจสอบไฟล์จริงใน `d:\onmatchweb\public\images\products\car-match\` พบไฟล์ทั้งหมดดังนี้:
* **ระดับ Root ของ `car-match`:**
  * `hero.png`
  * `logo.png`
  * `card.png`
  * `overview-phone.png`
  * `video-thumbnail.png`
  * `advantages-showcase.png` *(หมายเหตุ: `productAssets.ts` L55 มี Default เป็น `advantages.png` แต่ `products.ts` L21 Override ด้วย `advantagesPhoneImage: '/images/products/car-match/advantages-showcase.png?v=2'`)*
* **ระดับ Role Guide (`guide/<roleKey>/`):**
  * `guide/buyer/step-1.png`, `step-2.png`, `step-3.png`, `step-3-screens.png`, `step-4.png`, `step-5.png`
  * `guide/seller/step-1.png`, `step-2.png`, `step-3.png`, `step-3-screens.png`, `step-4.png`, `step-5.png`
* **ระดับ Video (`public/videos/products/car-match/`):**
  * `hover.mp4`, `poster.png`

**กฎ Asset Mapping ใน Phase 2:**
1. **ห้ามเปลี่ยนชื่อไฟล์ที่มีอยู่เดิม** และคง Pattern `product.advantagesPhoneImage` / `step.image` Override ก่อน Default path เสมอ
2. ปรับ `getStepImage(roleKey: string, index: number)` เป็น `${basePath}/guide/${roleKey}/step-${index + 1}.png`
3. **ห้ามนำภาพของ CAR MATCH ไปเป็น Fallback ให้ Product อื่น:** หากภาพโหลดไม่สำเร็จ (`onError`) ให้ซ่อนรูปอย่างปลอดภัยหรือแสดง Empty placeholder container (ไม่ดึงไฟล์ `/car-match/*.png` มาแสดงข้ามสินค้า)

---

## 9. Product Data Migration (`src/data/products.ts`)

* ย้ายข้อความทั้งหมดของ CAR MATCH ที่ Hardcode ใน `ProductTemplate.tsx` เข้าสู่ `DEFAULT_PRODUCTS['car-match']` พร้อม `sections` config, `coreBenefits`, `features[].iconName`, `roleTabs` (`buyer`, `seller`) และ `downloadHeadlinePrefix`
* คง `statistics.source: 'BASELINE_MOCK'` และคง `storeUrls` เดิมไว้ (ให้ UI Guard จัดการ Placeholder `id000000000` ตามข้อ 5)
* **ห้ามสร้างข้อมูลสมมติของ `JOB MATCH` หรือ `HOME MATCH`**

---

## 10. Files to Modify (ขอบเขตไฟล์เมื่อได้รับอนุมัติ Gate B)

| ไฟล์ | การแก้ไข |
|---|---|
| `src/types/product.ts` | เพิ่ม `ProductSectionId` (Strict Union), `ProductSectionConfig`, `ProductIconKey`, `ProductBenefitItem`, `ProductRoleTab`, `ProductVideoItem` |
| `src/utils/productAssets.ts` | ปรับ `getStepImage(roleKey: string, index: number)` และเพิ่ม Helper `resolveProductSections` (หรือแยกใน `utils/`) |
| `src/components/icons/ProductIcons.tsx` | เพิ่ม `PRODUCT_ICON_MAP` และ `<ProductIcon />` Fallback |
| `src/data/products.ts` | เติมข้อมูล CAR MATCH ให้ครบ 8 Sections ตาม Schema ใหม่ |
| `src/components/ProductTemplate.tsx` | Refactor 8 Sections เป็น Data-driven, `onError` guard และ Placeholder Store URL Guard |
| `src/App.tsx` | โหลด `publishedProducts` ครั้งเดียวในระดับ App พร้อม Loading/Error/Empty handling ส่งให้ `Navbar` & `Footer` |
| `src/components/Navbar.tsx` | Dynamic Product Dropdown, Active Product, Dynamic `IntersectionObserver` + Cleanup, Dynamic Sticky Offset |
| `src/components/Footer.tsx` | Dynamic Published Product Links จาก `products` prop |
| `src/styles/components.css` | เพิ่มเฉพาะ `scroll-margin-top` (ใช้ CSS token ตาม viewport), Active Dropdown item style และ Disabled/Coming-soon Store badge state |

---

## 11. Risks, Dependencies & Unresolved Questions

### Dependencies ระหว่างขั้นตอน
* `Step 1 (Schema & Section Config)` → ต้องเสร็จก่อน `Step 2–4`
* `Step 2 (Icon Resolver & Asset Helper)` → ต้องเสร็จก่อน `Step 4 (Template)` และ `Step 5 (Navbar)`
* `Step 3 (CAR MATCH Data)` → ต้องเสร็จก่อน `Step 4–6`

### Risks & Unresolved Questions
1. **Placeholder Store URL Design (`id000000000`):** ควรแสดงข้อความกำกับบน Store Badge ว่า `"เร็วๆ นี้ (Coming Soon)"` หรือคงข้อความเดิมแต่ Disable การกด?
2. **Mobile Product Dropdown:** Figma Mobile Canvas (`89:396`) ยังว่างและยังไม่มี Mobile Drawer (กำหนดไว้ใน Phase 3) — ใน Phase 2 ให้คงขอบเขต Desktop/Existing Responsive Behavior โดยไม่สร้าง Mobile Design ใหม่เอง

---

## 12. Implementation Sequence

* **Step 0 — Baseline Capture:** ตรวจโค้ดล่าสุด + เก็บ Baseline Screenshot ของ `/products/car-match` และผล `npm run build`
* **Step 1 — Schema & Section Config:** แก้ `src/types/product.ts` และ `resolveProductSections`
* **Step 2 — Icon Resolver & Asset Mapping:** แก้ `src/components/icons/ProductIcons.tsx` และ `src/utils/productAssets.ts`
* **Step 3 — CAR MATCH Data Migration:** เติม `src/data/products.ts`
* **Step 4 — Template Refactoring:** แก้ `src/components/ProductTemplate.tsx` ครบทั้ง 8 Sections + Store URL Guard
* **Step 5 — App Distribution, Navbar & Footer:** แก้ `src/App.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/styles/components.css`
* **Step 6 — Verification & Regression:** รัน Tests ครบทุกหมวดตาม Section 14

---

## 13. Testing Strategy & Expanded Acceptance Criteria

Phase 2 จะผ่านเมื่อทดสอบและยืนยันครบทุกข้อต่อไปนี้ (การผ่าน `npm run build` เพียงอย่างเดียว **ไม่ถือว่าเสร็จสมบูรณ์**):

### Product Data
* [ ] Product ที่มีครบทั้ง 8 Sections แสดงผลครบถ้วนตรงตาม Data
* [ ] Product ที่ขาด Optional Sections (เช่นไม่มี `coreBenefits` หรือไม่มี `videos`) ซ่อน Section นั้นอย่างปลอดภัยไม่ Crash
* [ ] Product ที่ขาด Optional Fields ใช้ Default/Fallback ที่กำหนดได้ถูกต้อง
* [ ] Product ที่ `status !== 'published'` (`draft` / `archived`) ไม่ปรากฏใน Product Dropdown และ Footer

### Role Guide
* [ ] Product ที่มี 1 Role ซ่อน Role Switcher Pill และแสดง Steps ของ Role นั้นได้ถูกต้อง
* [ ] Product ที่มีหลาย Roles แสดง Tabs และสลับ Role ได้แบบ Dynamic (`activeRoleKey`)
* [ ] Role ที่ไม่มีภาพประกอบ (`step.image` ว่าง/โหลดไม่ได้) มี `onError` handling ปลอดภัย ไม่ดึงภาพ CAR MATCH มาใช้ข้ามสินค้า

### Media
* [ ] Product ที่ไม่มี Video แสดง Thumbnail หรือซ่อนตาม Fallback โดยไม่ Crash
* [ ] Product ที่ขาด Thumbnail / Image จัดการ Missing Asset ได้โดย Layout ไม่พัง
* [ ] Custom Image Path (`advantagesPhoneImage`, `step.image`) Override Default Path ได้ถูกต้อง

### Navigation
* [ ] รองรับ Multiple Published Products และ Empty State (`0` Published Products)
* [ ] Highlight Product ปัจจุบันใน Dropdown ถูกต้องตาม URL
* [ ] Active Section Highlighting อัปเดตถูกต้องทั้งการเลื่อนขึ้น (Scroll Up) และเลื่อนลง (Scroll Down)
* [ ] กดลิงก์ Section ใน Navbar แล้วเลื่อนตรงตำแหน่งโดยไม่ถูก Sticky Header บัง (ใช้ความสูงจริง/Token ตาม Viewport)
* [ ] Direct URL (`/products/car-match`) และ Page Refresh ทำงานถูกต้อง
* [ ] `IntersectionObserver` ถูก `disconnect()` เรียบร้อยเมื่อเปลี่ยน Product หรือ Unmount

### Store & Statistics
* [ ] Valid Store URL เปิดลิงก์และยิง `store_click` analytics ได้ปกติ
* [ ] Placeholder Store URL (`id000000000`) และ Missing URL ไม่สามารถกดนำทางได้, แสดงสถานะ Coming Soon / Unavailable และ **ไม่ยิง `store_click` event**
* [ ] สถิติ Mock ยังคง Attribution `BASELINE_MOCK` ไว้ตามเดิม

### Technical & Visual Regression
* [ ] `tsc` TypeScript checks ผ่าน 0 errors
* [ ] `npm run build` ผ่าน 0 errors
* [ ] Browser Console ไม่มี Error หรือ Warning จากการ Refactor
* [ ] เปรียบเทียบ Before/After Screenshot ของ CAR MATCH ตรงตาม Figma Design (`223:405`) และไม่มี Responsive Regression

---

## 14. Definition of Done

ต้องส่งมอบหลักฐานครบทั้ง 8 รายการ:
1. Updated Schema (`src/types/product.ts`)
2. Files Changed List
3. Before / After Screenshots Comparison (CAR MATCH)
4. TypeScript & `npm run build` Result
5. Functional & Edge-Case Test Results ตาม Expanded Acceptance Criteria
6. Compatibility Report (ยืนยัน Backward Compatibility ของ Field เดิม)
7. Known Issues & Unresolved Items
8. Completed Acceptance Criteria Checklist

---

## 15. Gate A Approval Statement

เอกสารฉบับนี้ (`ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.1.md`) เป็น **Gate A — Planning Only**  
**ห้ามเริ่มแก้ไข Source Code (Gate B) จนกว่าจะได้รับอนุมัติแผน v2.1 อย่างเป็นลายลักษณ์อักษรจากผู้ดูแลโปรเจกต์**
