# ONMATCH — Phase 2: Shared Product Template Refactoring (v2)

**Document ID:** `ONMATCH-PH2-002`  
**Version:** `2.0`  
**Status:** `Planning Only / Pending Gate A Approval`  
**Scope:** Frontend Architecture & Shared Product Template  
**References:**
- `docs/architecture/ONMATCH_SYSTEM_ARCHITECTURE.md` (v1.3.0)
- Approved Figma Product Template (`Node 223:405`), Product Navbar (`Node 223:554`), Product Card Motion (`Node 280:1644`)

> **IMPORTANT:** This is a **Planning & Documentation** artifact. No source code, CSS, `package.json`, or Git history has been modified.

---

## 1. Objective

ปรับโครงสร้าง Product Page ของเว็บไซต์ ONMATCH ให้ใช้ **Shared Product Template เพียงชุดเดียว** (`ProductTemplate.tsx`) ที่ทำงานแบบ Data-driven 100% เพื่อรองรับทุกผลิตภัณฑ์ใน ONMATCH Ecosystem (`CAR MATCH`, `JOB MATCH`, `HOME MATCH` และผลิตภัณฑ์ในอนาคต)

เป้าหมายหลักคือ เมื่อเพิ่มหรือแก้ไขผลิตภัณฑ์ในอนาคต ทีมงานสามารถจัดการผ่าน **Product Data และ Assets** ได้โดยไม่ต้องสร้าง Layout แยกและไม่ต้องแก้ไข JSX ภายใน `ProductTemplate.tsx`

### Scope Exclusions (นอกขอบเขต Phase 2)
* News & Posts Management (ทั้ง Public Slideshow/Lightbox และ Admin CMS)
* Admin CMS (Click-to-Edit / Live Preview)
* Authentication & Authorization
* Backend API, Database และ Media Storage จริง
* Google Analytics 4 / GTM Container & Consent Banner Integration
* Production Deployment
* การแก้ไข `CorporateLandingPage.tsx` และ `ContactPage.tsx`

---

## 2. Current Architecture

จากการตรวจสอบ Source Code ล่าสุดใน Workspace (`D:\onmatchweb`) โครงสร้างปัจจุบันทำงานดังนี้:

* **Routing (`src/App.tsx`):**
  * จับ Path `/products/:slug` (L72–75) ด้วย `window.history.pushState` + `popstate` แล้ว Render `<ProductPage slug={slug} onNavigate={handleNavigate} />`
  * ส่ง `onNavigate` ไปยัง `Navbar` และ `Footer`
* **Page Loader (`src/pages/ProductPage.tsx`):**
  * เรียก `productService.getProductBySlug(slug)` ใน `useEffect` (L19)
  * แสดง Loading state, 404 Product Not Found fallback, หรือ `<ProductTemplate product={product} onNavigate={onNavigate} />`
* **Service Layer (`src/services/api.ts`):**
  * `config.useMock = true` (L18)
  * **`productService.getPublishedProducts()` มีอยู่แล้ว (L26–42):** กรอง `Object.values(DEFAULT_PRODUCTS)` ที่ `status === 'published'` และเรียงตาม `order` (รองรับ API fallback เมื่อ `useMock: false`)
  * `productService.getProductBySlug(slug)` (L47–62): คืนค่า `DEFAULT_PRODUCTS[slug]`
* **Data Source (`src/data/products.ts`):**
  * ปัจจุบัน `DEFAULT_PRODUCTS` มีข้อมูลเฉพาะ `'car-match'` (`status: 'published'`, `order: 1`)
  * `storeUrls.appStore` เป็น Placeholder URL (`https://apps.apple.com/app/carmatch/id000000000`)
  * `statistics` ระบุ `source: 'BASELINE_MOCK'` (`downloads: '1,000+'`, `rating: 4.4`)
* **Assets & Icons:**
  * `src/utils/productAssets.ts`: `getProductAssets(product)` resolve path ภายใต้ `/images/products/${slug}/...` แต่ `getStepImage` จำกัด Parameter `role: 'buyer' | 'seller'` (L56)
  * `src/components/icons/ProductIcons.tsx`: มี SVG Icons 8 ตัว (`SearchIcon`, `MatchingIcon`, `ChatIcon`, `CarIcon`, `SwipeIcon`, `FilterIcon`, `ShieldIcon`, `PlayIcon`) แต่ยังไม่มี Icon Resolver Map
* **Sticky Header & Styling (`src/styles/components.css`):**
  * `.site-header` ใช้ `position: sticky; top: 0; height: var(--navbar-height-desktop);` (`94px`)
  * ยังไม่มี `scroll-margin-top` บน Section anchors ของหน้า Product

---

## 3. Verified Hardcoded Findings

ตรวจสอบจาก `src/components/ProductTemplate.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx` และ `src/utils/productAssets.ts` พบจุด Hardcode เฉพาะของ `CAR MATCH` ดังนี้:

| ตำแหน่ง | บรรทัดอ้างอิง | สิ่งที่ Hardcode อยู่ | ปัญหาที่เกิดขึ้น |
|---|---|---|---|
| **Section 1: Hero** | `ProductTemplate.tsx` L86–96 | `Your Digital Showroom`, `Matching with Digital Showroom .`, คำบรรยายรถยนต์ | ไม่อ่าน `product.tagline`, `product.headline`, `product.description` |
| **Section 2a: About** | `ProductTemplate.tsx` L170–176 | `ABOUT CAR MATCH`, หัวข้อและคำบรรยายโชว์รูมรถยนต์ | ไม่อ่าน `product.name`, `product.aboutTitle`, `product.aboutDescription` |
| **Section 2b: Benefits** | `ProductTemplate.tsx` L204–269 | Headline สีเหลือง และ 3 การ์ด (`ค้นหารถที่ใช่`, `จับคู่ตรงใจ`, `เชื่อมต่อโดยตรง`) | ไม่มีข้อมูลใน `ProductEntity` และเนื้อหาเป็นรถยนต์ทั้งหมด |
| **Section 2c: Features** | `ProductTemplate.tsx` L288–326 | Array 6 ฟีเจอร์รถยนต์ + SVG icons ตายตัว | ไม่อ่าน `product.features` ที่มีอยู่แล้วใน `ProductEntity` |
| **Section 3: How It Works** | `ProductTemplate.tsx` L376, 384, 395 | State `'buyer' \| 'seller'` และป้าย Tab/หัวข้อ `"ผู้ซื้อ"` / `"ผู้ขาย"` | ไม่รองรับ Role อื่น (เช่น Candidate/Employer) หรือจำนวน Role ที่ต่างกัน |
| **Section 5: Advantages** | `ProductTemplate.tsx` L514–572 | `WHY CAR MATCH?`, `ทำไมต้อง CAR MATCH?`, Dual Panels Buyer/Seller 6 การ์ด | ไม่อ่าน `product.audienceBenefits` ที่มีอยู่แล้วใน `ProductEntity` |
| **Section 6: Download** | `ProductTemplate.tsx` L593–595 | ข้อความ `"ช่วยให้คุณค้นหารถที่ตรงใจ และเปิดโอกาสให้รถของคุณ..."` | คำว่า "รถ" ฝังอยู่ใน JSX |
| **Product Navbar** | `Navbar.tsx` L87–101 | Dropdown ใต้ `Product ▾` Hardcode `<CarIcon /> CAR MATCH` เพียงตัวเดียว และไม่มี `IntersectionObserver` | เพิ่มสินค้าใหม่แล้วไม่ปรากฏใน Dropdown และไม่มี Active Section Highlight |
| **Footer** | `Footer.tsx` L59–68 | ลิงก์ `CAR MATCH` Hardcode เพียงรายการเดียว | เพิ่มสินค้าใหม่แล้วไม่ปรากฏใน Footer |
| **Asset Step Helper** | `productAssets.ts` L56–58 | `getStepImage(role: 'buyer' \| 'seller', index)` | จำกัด Type ของ Role Key |

---

## 4. Product Data Schema

### 4.1 หลักการออกแบบ Schema
* ตรวจสอบ `src/types/product.ts` แล้วพบ Field เดิมที่ใช้งานได้ครบเกือบทุกส่วน จึง **ห้ามสร้าง Field ซ้ำซ้อน** (เช่น ใช้ `features`, `audienceBenefits`, `tagline`, `headline`, `description`, `aboutTitle`, `aboutDescription`, `videoUrl`, `storeUrls`, `statistics` เดิม)
* เพิ่มเฉพาะ Field ที่ขาดสำหรับ 8 Sections แบบ **Optional** เพื่อรักษา **Backward Compatibility** กับข้อมูลเดิม 100%

### 4.2 Proposed TypeScript Additions (`src/types/product.ts`)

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

export interface ProductBenefitItem {
  id: string;
  iconName: ProductIconKey | string;
  title: string;
  description: string;
  isAccent?: boolean;
}

export interface ProductRoleTab {
  key: string;       // เช่น 'buyer' | 'seller' | 'candidate' | 'employer'
  tabLabel: string;  // เช่น 'ผู้ซื้อ'
  heading: string;   // เช่น 'สำหรับผู้ซื้อ'
  steps: RoleGuideStep[];
}

export interface ProductVideoItem {
  id: string;
  title?: string;
  url?: string;
  thumbnail?: string;
}

export interface ProductSectionConfig {
  id: 'hero' | 'about' | 'benefits' | 'features' | 'guide' | 'video' | 'advantages' | 'download' | string;
  navLabel?: string;
  showInNav?: boolean;
  visible?: boolean;
  displayOrder?: number; // ใช้เมื่อได้รับอนุมัติเปลี่ยนลำดับเท่านั้น
}
```

### 4.3 Required / Optional Field Matrix

| Field ใน `ProductEntity` | สถานะ | Fallback / Default Behavior | Section ที่ใช้งาน |
|---|---|---|---|
| `id`, `slug`, `name`, `themeKey`, `themeColor`, `status`, `order` | **Required** | — | Global / Theme / Routing |
| `tagline`, `headline`, `description`, `platformBadges` | **Required** | — | Hero (`#hero`) |
| `heroHeadlineAccent`, `heroCtaText` | Optional | `heroHeadlineAccent`: `''`, `heroCtaText`: `'Features ↗'` | Hero (`#hero`) |
| `aboutTitle`, `aboutDescription` | **Required** | — | About (`#about`) |
| `aboutEyebrow` | Optional | `` `ABOUT ${product.name}` `` | About (`#about`) |
| `benefitsHeadline`, `coreBenefits` | Optional | ถ้าไม่มี `coreBenefits` ว่าง → ซ่อนหรือใช้ fallback ว่างอย่างปลอดภัย | Benefits (`#benefits`) |
| `features` (`ProductFeature[]` + `iconName`) | **Required** | `iconName` unknown → Fallback icon | Features (`#features`) |
| `featuresEyebrow`, `featuresTitle` | Optional | `'key features'`, `'ฟีเจอร์หลัก'` | Features (`#features`) |
| `roleTabs` (`ProductRoleTab[]`) | Optional | Fallback จาก `buyerGuideSteps` / `sellerGuideSteps` / `roleGuideSteps` | How It Works (`#guide`) |
| `roleGuideEyebrow`, `roleGuideTitle`, `roleGuideSelectorLabel` | Optional | `'HOW IT WORKS'`, `'เริ่มต้นง่าย ๆ เพียงไม่กี่ขั้นตอน'`, `'คุณเป็นใคร'` | How It Works (`#guide`) |
| `videoUrl`, `videos` | Optional | ถ้าไม่มี Video → แสดง `assets.videoArtwork` (Thumbnail) | Video (`#video`) |
| `videoEyebrow`, `videoTitle` | Optional | `'Video'`, `'วีดีโอข้อมูลการใช้งานเพิ่มเติม'` | Video (`#video`) |
| `audienceBenefits` (`AudienceBenefitGroup[]`) | **Required** | — | Advantages (`#advantages`) |
| `whyEyebrow`, `whyTitle`, `whyDescription` | Optional | `` `WHY ${product.name}?` ``, `` `ทำไมต้อง ${product.name}?` ``, `product.description` | Advantages (`#advantages`) |
| `storeUrls`, `statistics` | **Required** | คง `source: 'BASELINE_MOCK'` attribution; ตรวจ Placeholder URL | About / Download (`#download`) |
| `downloadHeadlinePrefix` | Optional | `` `เริ่มต้นใช้งานแพลตฟอร์มได้ง่ายยิ่งขึ้นด้วย` `` | Download (`#download`) |
| `navIcon`, `sections` | Optional | `navIcon` fallback `'car'`/`'search'`; `sections` default ตาม Figma | Navbar / Section Config |

### 4.4 Old Field → New Field Compatibility Mapping

| Field เดิมใน `ProductEntity` | การจัดการใน Schema v2 | หมายเหตุ |
|---|---|---|
| `headline` | คงไว้เป็นข้อความส่วนแรกของ Hero H1 | จับคู่กับ `heroHeadlineAccent` (Optional) |
| `features` | คงไว้เป็นแหล่งข้อมูลหลักของ Section 2c | เติม `iconName` ให้ครบแต่ละ Item |
| `processSteps` | คงไว้ใน Type เพื่อ Compatibility | ไม่ลบออกเพื่อไม่ให้กระทบ Consumer เดิม |
| `buyerGuideSteps` / `sellerGuideSteps` / `roleGuideSteps` | คงไว้เป็น Fallback ของ `roleTabs` | หากมี `roleTabs` ใช้ `roleTabs` ก่อน; หากไม่มีให้แปลงจาก Field เดิมอัตโนมัติ |
| `audienceBenefits` | คงไว้เป็นแหล่งข้อมูลหลักของ Section 5 | Render `panel.targetAudience` และ `panel.steps` แบบ Dynamic |
| `videoUrl` | คงไว้เป็น Single Video Fallback | หากมี `videos[]` ใช้ `videos[]` ก่อน |

---

## 5. Shared Template Refactoring (`src/components/ProductTemplate.tsx`)

คง Structure, `.prd-*` Class Names, Grid, Card Dimensions และ Hover Drawer Animations ตาม Figma `223:405` ทุกประการ โดย Refactor ทั้ง 8 Sections ให้ Data-driven ดังนี้:

1. **Hero (`#hero`):** อ่าน `product.tagline`, `product.headline` + `product.heroHeadlineAccent`, `product.description`, `product.heroCtaText`, `product.platformBadges` และ `assets.hero`
2. **About (`#about`):** อ่าน `product.aboutEyebrow` (default `ABOUT ${product.name}`), `product.aboutTitle`, `product.aboutDescription`, `assets.logo`, `product.name` และ `product.statistics` (คงการแสดงข้อมูลตาม `source` ของสถิติ)
3. **Benefits (`#benefits`):** อ่าน `product.benefitsHeadline` และ `product.coreBenefits.map(...)` พร้อม Render Icon ผ่าน `ProductIcon`
4. **Features (`#features`):** อ่าน `product.featuresEyebrow`, `product.featuresTitle` และ `product.features.map(...)` พร้อม Render Icon จาก `feature.iconName`
5. **How It Works / Role Guide (`#guide`):**
   * คำนวณ `resolvedRoleTabs` จาก `product.roleTabs` (หรือแปลงจาก `buyerGuideSteps` / `sellerGuideSteps` / `roleGuideSteps`)
   * เปลี่ยน State `activeRole` เป็น `string` (default = `resolvedRoleTabs[0]?.key || ''`)
   * รองรับ 1 Role หรือหลาย Roles (ซ่อน `.prd-guide__role-selector` เมื่อ `resolvedRoleTabs.length <= 1`)
   * Render Tab label, Heading และ Step images (`step.image || assets.getStepImage(activeRoleKey, idx)`) แบบ Dynamic
6. **Video (`#video`):**
   * รองรับ `product.videos` (กด Dots สลับคลิปได้) และ fallback เป็น `product.videoUrl` เดี่ยว + `assets.videoArtwork`
   * หากไม่มี Video หรือโหลด Error ให้แสดง Thumbnail อย่างปลอดภัย
7. **Advantages (`#advantages`):**
   * อ่าน `product.whyEyebrow`, `product.whyTitle`, `product.whyDescription`, `assets.advantagesPhone`
   * วนลูป `product.audienceBenefits` (`targetAudience`, `steps`) โดยไม่จำกัดแค่ Buyer / Seller
8. **Download (`#download`):**
   * อ่าน `product.downloadHeadlinePrefix` + `product.name`
   * ตรวจสอบ `product.storeUrls` หากเป็น Placeholder URL (เช่นมี `id000000000`) ให้แสดงสถานะที่ปลอดภัย ไม่นำไปใช้งานเสมือนลิงก์ Production จริง

---

## 6. Icon Resolver (`src/components/icons/ProductIcons.tsx`)

* สร้าง `PRODUCT_ICON_MAP: Record<ProductIconKey, React.FC<IconProps>>` ครอบคลุมทั้ง 8 Icons เดิม (`search`, `matching`, `chat`, `car`, `swipe`, `filter`, `shield`, `play`)
* สร้าง Component `<ProductIcon name={...} size={...} color={...} />` ที่:
  * แปลง `name` แบบ Case-insensitive
  * มี **Safe Fallback** (เช่น `SearchIcon` หรือ `ShieldIcon`) เมื่อ `name` เป็น `undefined` หรือไม่รู้จัก เพื่อป้องกัน Runtime Error
  * ไม่แก้ Vector Paths หรือสัดส่วนของ Icon เดิม

---

## 7. Product Navbar and Footer

### 7.1 Product Navbar (`src/components/Navbar.tsx`)
* **รักษา Design ของ Product Navbar ตามที่อนุมัติ:** ไม่รวมเข้ากับ Corporate Navbar (`Home`, `About us`, `Products`, `News`, `Contact us .`) แต่คงโครงสร้างของ Product Navbar (`Product ▾`, `Features`, `How it works` + ปุ่ม `Download`)
* **Dynamic Product Dropdown:**
  * รับ `products: ProductEntity[]` (Published products จาก `productService.getPublishedProducts()`)
  * วนลูปสร้างรายการใน Dropdown พร้อม `<ProductIcon name={p.navIcon} />` และไฮไลต์รายการที่ตรงกับ `currentPath` (`active`)
  * รองรับการปิด Dropdown เมื่อคลิกนอกเมนู / เลือกสินค้า / กด `Escape`
* **Active Section Highlighting & Sticky Offset:**
  * ใช้ `IntersectionObserver` สังเกต Section Anchors ในหน้า Product (`#hero`, `#features`, `#guide` หรือตาม `product.sections` ที่ `showInNav !== false`)
  * อัปเดต Active State ทั้งขณะ Scroll Down และ Scroll Up
  * เพิ่ม `scroll-margin-top: var(--navbar-height-desktop)` (`94px`) บน Sections ที่มี Anchor เพื่อไม่ให้ Sticky Header บังหัวข้อเมื่อคลิกเลื่อนหน้า
* **Direct URL & Refresh:** เมื่อโหลด `/products/car-match` โดยตรง หรือกด Refresh เบราว์เซอร์, `Navbar` จะตรวจจับ `currentPath` และ Highlight สินค้าปัจจุบันถูกต้องทันที

### 7.2 Footer (`src/components/Footer.tsx`)
* รับ `products: ProductEntity[]` จาก `App.tsx` (แหล่งเดียวกับ Navbar)
* Render ลิงก์สินค้าที่ `status === 'published'` แบบ Dynamic แทนการ Hardcode `CAR MATCH`

### 7.3 Service Verification (`src/services/api.ts`)
* ยืนยันว่า `productService.getPublishedProducts()` **มีอยู่แล้ว** ใน `src/services/api.ts` (L26–42) ไม่ต้องสร้าง Service ซ้ำ
* ใช้ `useMock: true` ตามเดิม (ข้อมูล Published Status ยังเป็น Mock Data ในขั้นตอนนี้ ไม่ใช่ Live Backend Publishing)

---

## 8. Asset Mapping (`src/utils/productAssets.ts`)

* คง Standard Path Convention `/images/products/${slug}/...` (`hero.png`, `logo.png`, `card.png`, `overview-phone.png`, `video-thumbnail.png`, `advantages.png`)
* ลำดับการ Resolve Asset: **Custom path บน `ProductEntity` ก่อน → Standard Convention Path**
* ปรับ `getStepImage(roleKey: string, index: number)`:
  * รองรับ `roleKey` แบบ Dynamic (`/images/products/${slug}/guide/${roleKey}/step-${index + 1}.png`)
  * ใน `ProductTemplate.tsx` ใช้ `step.image || assets.getStepImage(activeRoleKey, idx)`
* **Missing Asset Handling:** เพิ่ม `onError` handler ที่ซ่อนหรือแสดง Fallback แบบไม่ทำ Layout พัง และ **ห้าม** ดึง Asset ของ CAR MATCH ไปใส่แทน Product อื่นโดยไม่ได้รับอนุมัติ

---

## 9. Product Data Migration (`src/data/products.ts`)

* **CAR MATCH Reference Seed:** ย้ายข้อความ, Core Benefits (3 การ์ด), Features `iconName` (6 การ์ด), Role Tabs (`buyer` / `seller`), Why CAR MATCH และ Download prefix จาก `ProductTemplate.tsx` เข้ามาเก็บใน `DEFAULT_PRODUCTS['car-match']` โดยคงเนื้อหาภาษาไทย/อังกฤษเดิมทุกคำ
* **Zero Fake Data:** ไม่สร้าง Mock Data ของ `JOB MATCH` หรือ `HOME MATCH` เพิ่มขึ้นมาเอง
* **Attribution & URLs:** คง `statistics.source: 'BASELINE_MOCK'` และตรวจจับ Placeholder `storeUrls`

---

## 10. Files to Modify (ขอบเขตไฟล์ที่จะแก้ไขหลัง Gate B Approval)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `src/types/product.ts` | เพิ่ม Optional Interfaces & Fields ใน `ProductEntity` (Backward-compatible) |
| `src/utils/productAssets.ts` | ปรับ `getStepImage(roleKey: string, index: number)` |
| `src/components/icons/ProductIcons.tsx` | เพิ่ม `PRODUCT_ICON_MAP` และ `<ProductIcon />` Fallback |
| `src/data/products.ts` | เติมข้อมูล CAR MATCH ให้ครบ 8 Sections ตาม Schema ใหม่ |
| `src/components/ProductTemplate.tsx` | Refactor ทั้ง 8 Sections เป็น Data-driven 100% + `onError` asset guard |
| `src/App.tsx` | โหลด `publishedProducts` ผ่าน `productService.getPublishedProducts()` ส่งให้ `Navbar` & `Footer` |
| `src/components/Navbar.tsx` | Dynamic Product Dropdown + Active Product + `IntersectionObserver` Active Section |
| `src/components/Footer.tsx` | Dynamic Published Product Links |
| `src/styles/components.css` | เพิ่มเฉพาะ `scroll-margin-top` และ Active state style สำหรับ Dropdown item |

---

## 11. Risks, Dependencies & Unresolved Questions

### Risks & Mitigation
| ความเสี่ยง | แนวทางลดผลกระทบ |
|---|---|
| `ProductEntity` Field ซ้ำกับของเดิม | ตรวจสอบ Type เดิมแล้ว — ใช้ Field เดิมเป็นหลักและต่อขยายเฉพาะส่วนที่ขาด |
| Regression หน้าตา CAR MATCH | ถ่าย Before/After Screenshot เทียบทุก Section หลังแก้ |
| Sticky Navbar (`94px`) บังหัวข้อเมื่อกด Anchor | เพิ่ม `scroll-margin-top: var(--navbar-height-desktop)` |
| Placeholder Store URL (`id000000000`) | ตรวจจับและป้องกันการเปิดลิงก์เสมือน Production จริง |
| Unknown Icon / Missing Image | Fallback Icon + `onError` safe handling ไม่ให้ Crash |

### Unresolved Questions (ประเด็นที่ยังรอการยืนยัน)
1. **Placeholder Store URLs (`products.ts` L23–24):** `id000000000` เมื่อกดในหน้า Download ควรให้แสดง Tooltip/Alert แจ้งว่ายังไม่เปิดให้บริการ หรือ disable ปุ่มไว้ก่อน?
2. **Product Mobile Navigation:** ปัจจุบันยังไม่มี Mobile Figma (`89:396` ว่าง) และยังไม่มี Mobile Drawer — การทำ Mobile Dropdown ของ Product Navbar จะรอออกแบบพร้อม Phase 3 หรือให้รองรับเบื้องต้นบนความกว้างปัจจุบัน?

---

## 12. Implementation Sequence

1. **Step 0 — Baseline Capture:** ตรวจโค้ดล่าสุด + เก็บ Baseline Screenshot ของ `/products/car-match` และผล `npm run build`
2. **Step 1 — Schema & Asset Helper:** แก้ `src/types/product.ts` และ `src/utils/productAssets.ts` *(Dependency: ไม่มี)*
3. **Step 2 — Icon Resolver:** เพิ่ม `<ProductIcon />` ใน `src/components/icons/ProductIcons.tsx` *(Dependency: Step 1)*
4. **Step 3 — CAR MATCH Data Migration:** เติม `src/data/products.ts` *(Dependency: Step 1–2)*
5. **Step 4 — Template Refactoring:** Refactor `src/components/ProductTemplate.tsx` ทีละ Section เทียบ Baseline *(Dependency: Step 1–3)*
6. **Step 5 — Navbar & Footer Integration:** แก้ `src/App.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx` และเพิ่ม `scroll-margin-top` ใน `src/styles/components.css` *(Dependency: Step 2–4)*
7. **Step 6 — Verification & Regression:** รัน Tests, `npm run build`, Browser Console & Visual Comparison *(Dependency: Step 5)*

---

## 13. Testing Strategy

1. **Schema Compatibility Check:** ทดสอบ Type-check (`tsc`) ทั้งกรณีมีข้อมูลครบทุก Optional Field และกรณีมีเฉพาะ Required + Legacy Fields (`buyerGuideSteps`/`sellerGuideSteps`)
2. **8 Sections Rendering:** ตรวจครบ `#hero`, `#about`, `#benefits`, `#features`, `#guide`, `#video`, `#advantages`, `#download`
3. **Resilience Edge Cases:** ทดสอบส่ง Unknown `iconName`, Missing `coreBenefits`/`videos`, และ Missing Image Path → ต้องไม่เกิด Console Error หรือ White Screen
4. **Navigation & Scroll Tests:** ทดสอบ Product Dropdown, Active Product highlight, Active Section highlight (Scroll Down & Scroll Up), Sticky Offset, Footer Links, Direct URL `/products/car-match` และ Browser Refresh
5. **Visual & Responsive Regression:** เปรียบเทียบ Before/After Screenshot ของ CAR MATCH (Desktop 1440px) และตรวจ Responsive behavior ไม่ให้เกิด Regression เพิ่มจาก Phase 1

---

## 14. Acceptance Criteria

1. `ProductTemplate.tsx` ไม่มีข้อความ, ชื่อสินค้า, หรือ Condition ที่ผูกกับ `CAR MATCH` โดยตรง
2. ทั้ง 8 Sections อ่านข้อมูลจาก `ProductEntity`
3. `ProductEntity` รองรับทุก Section โดยไม่สร้าง Field ซ้ำซ้อนและรักษา Compatibility กับ Field เดิม
4. ข้อมูล CAR MATCH เดิมไม่สูญหาย และคงหน้าตา/Animation ตรงตาม Figma
5. Product Navbar แสดง Product Dropdown แบบ Dynamic จาก `productService.getPublishedProducts()` และแสดง Active Product ถูกต้อง
6. Active Section Highlighting ทำงานทั้ง Scroll Up และ Scroll Down พร้อม Sticky Header Offset
7. Footer แสดง Product Links แบบ Dynamic จากแหล่งข้อมูลเดียวกับ Navbar
8. Optional Fields ว่าง, Unknown Icon และ Missing Asset ไม่ทำให้เกิด Runtime Error
9. Direct URL (`/products/car-match`) และ Refresh ทำงานได้ถูกต้อง
10. `npm run build` (`tsc && vite build`) ผ่าน 0 errors และ Browser Console ไม่มี Error จากการ Refactor
11. ไม่มีการสร้างข้อมูลสมมติของ JOB MATCH / HOME MATCH หรืออ้างว่าพร้อมใช้งานจริง

---

## 15. Definition of Done

การส่งมอบ Phase 2 จะสมบูรณ์เมื่อมีหลักฐานครบดังนี้:
- [ ] Revised Product Schema (`src/types/product.ts`)
- [ ] Files Changed List
- [ ] Before / After Screenshots Comparison
- [ ] `npm run build` Result
- [ ] Functional & Edge-case Test Results (Dropdown, Scroll Highlight, Refresh, Fallback)
- [ ] Compatibility Report & Known Issues
- [ ] Acceptance Criteria Checklist (ผ่านครบ 11 ข้อ)

---

## 16. Approval Gates

* **Gate A — Planning Approval (สถานะปัจจุบัน):** ตรวจสอบเอกสารฉบับนี้ (`ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.md`) — **ห้ามแก้ไข Source Code** จนกว่าจะได้รับอนุมัติ
* **Gate B — Implementation Approval:** เริ่มดำเนินการ Step 0–6 ได้เมื่อได้รับการอนุมัติ Gate A อย่างชัดเจนจากผู้ดูแลโปรเจกต์
