# ONMATCH Ecosystem — System Architecture Specification
**Document ID:** `ONMATCH-SYS-001`  
**Status:** `Approved Baseline + Implementation Readiness`  
**Version:** `1.3.0`  
**Target:** ONMATCH Corporate Portal, CAR MATCH Master Template, Multi-Product Vertical Ecosystem  
**Author:** Senior Design System Architect, Solution Architect & Frontend Architect  
**Inspection / Effective Date:** 2026-11-17  
**Phased Implementation Target:** Core (Weeks 1–3) | Analytics & Store Integration (Weeks 4–6)  

---

## Revision History

| Version | Date | Author | Summary of Changes | Status |
| :--- | :--- | :--- | :--- | :--- |
| `1.0.0` | 2026-11-17 | Architecture Team | Initial Design Token Specification & Gap Analysis. | Superseded |
| `1.1.0` | 2026-11-17 | Architecture Team | Approved Baseline: Charcoal text (`#20201e`), unified yellow (`#ffca24`), CAR MATCH master template (`223:405`), and `[data-theme]` engine. | Approved |
| `1.2.0` | 2026-11-17 | Architecture Team | System Architecture Extension: Store Statistics Pipeline (Google Play & Apple App Store Connect), GA4 + GTM Analytics Tracking, Admin Dashboard, Privacy Boundaries. | Superseded |
| `1.3.0` | 2026-11-17 | Architecture Team | **Confirmed Product Data Schema & Navigation Architecture:**<br>1. Approved copy typo rectifications (`Download`, `Rating`, `LET'S find your world...`).<br>2. Formally locked baseline statistics (`1,000+ Downloads`, `4.4 ★ Rating`) as initial mock data.<br>3. Formulated extensible Product Data Model requiring real App Store & Google Play URLs (`storeUrls.appStore`, `storeUrls.googlePlay`) during product provisioning.<br>4. Approved Mobile Navigation Slide-over Drawer UX specification. | **Approved Baseline** |

---

## 1. System Overview & Core Foundations

The ONMATCH platform is a scalable multi-product digital ecosystem structured to operate corporate marketing, product deep-dives, app store synchronization, and granular behavioral analytics within a unified engineering boundary.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       ONMATCH ECOSYSTEM ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  Client Layer (Frontend Presentation)                                       │
│  • Corporate Landing Page (Desktop / Tablet / Mobile)                       │
│  • CAR MATCH Master Product Template (Adopted by JOB MATCH & Future HOME)   │
│  • Multi-Product Theming Layer ([data-theme] with Default Brand Yellow)     │
│  • Client Event Dispatcher (GTM / GA4 DataLayer + Cookie Consent Banner)    │
├─────────────────────────────────────────────────────────────────────────────┤
│  Backend & API Orchestration Layer (Node.js / Express / Next.js API)        │
│  • App Store Ingestion Cron Worker (Google Play & App Store Connect APIs)    │
│  • Store Data Normalization & Attribution Service                           │
│  • Contact Form & Ingestion Service (Encrypted DB storage)                  │
│  • Admin Analytics Proxy & Google Analytics Data API Ingestion Worker       │
├─────────────────────────────────────────────────────────────────────────────┤
│  Data & Credential Security Layer (Encrypted Storage / Secrets Vault)       │
│  • Store API Credentials (Service Account Keys & Apple Private JWT Key)     │
│  • MongoDB Cluster (Normalized Public & Official Stats, Contact Logs)       │
│  • Redis Cache (Store Stats TTL: 6h | Analytics Summary TTL: 1h)            │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Design System & Master Template Linkage

The architectural foundations approved in **Design Token Specification v1.1.0** and the **CAR MATCH Master Template** remain the strict visual and structural source of truth:

1. **Approved Design Tokens:**
   * Text Color: **Charcoal (`#20201e`)** exclusively across all products (no pure black `#000000`).
   * Brand Primary: **Yellow (`#ffca24`)** across corporate elements, navbar CTA buttons, and product highlights.
   * Dark Surface Cards: **`#30302c`** for all feature and process cards.
   * Full Pill Radii: **`9999px`** (`radius-full`) on all capsule buttons.
2. **CAR MATCH Master Template (`223:405`):**
   * Acts as the single architectural blueprint for **CAR MATCH**, **JOB MATCH**, **HOME MATCH**, and future product additions.
   * Standardizes the **2-column Feature Grid (`400 × 250 px` cards)**, Hero Banner with "Features ↗" CTA (`202 × 44 px`), 3-step Process Flow, and Dual-Audience Segmentation.
3. **Theming Engine:**
   * Uses CSS Custom Properties (`--color-brand-primary`) controlled via the `[data-theme]` root attribute.
   * Default theme: `#ffca24`. Fully pre-wired to support product-specific vertical accents in future phases without component markup changes.

---

## 3. App Store Statistics Integration Architecture

To replace the static mockups (`1,000 Donwload`, `4.4 ★ Ratting`) currently hardcoded in Figma, the system introduces an automated, asynchronous store data ingestion pipeline.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    STORE STATISTICS INGESTION PIPELINE                      │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. Scheduled Background Ingestion (Cron / Worker Every 6 Hours)             │
│    ├── Apple App Store Connect API (JWT with ES256 Private Key)             │
│    │   └── Downloads, Ratings, Reviews, Active Devices, Regional Breakdown  │
│    └── Google Play Developer Reporting API (Cloud Service Account Key)      │
│        └── Installs, Rating Distribution, Review Count, Trend Metrics       │
├─────────────────────────────────────────────────────────────────────────────┤
│ 2. Backend Normalization & Data Classification Service                      │
│    ├── Classify Data Mode: OFFICIAL_API_DATA vs. PUBLIC_STORE_DATA          │
│    ├── Enforce Fallback Strategy (Cache Stale-While-Revalidate)             │
│    └── Calculate 30-day Trend Trajectories (Growth % or Delta)              │
├─────────────────────────────────────────────────────────────────────────────┤
│ 3. Secure Internal Storage & Caching Layer                                  │
│    ├── Redis Cache (Key: `stats:product:[slug]`, TTL: 21,600s / 6 hours)    │
│    └── MongoDB Persistent History (`app_store_statistics_history`)         │
├─────────────────────────────────────────────────────────────────────────────┤
│ 4. Read-Only Public API (GET /api/v1/products/:slug/store-stats)            │
│    └── Serves sanitized public payload + Source Attribution Metadata        │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Targeted Metrics
For each product vertical (`job-match`, `car-match`, `home-match`):
1. **Downloads / Installs:** Total lifetime installs and 30-day active installs.
2. **Average Rating:** Weighted rating score formatted to 1 decimal place (e.g. `4.6`).
3. **Review Count:** Total verified customer review submissions.
4. **Download Trends:** 30-day growth trajectory (Percentage increase or velocity flag).

### 3.2 Data Classification & Strict Presentation Rules
* **OFFICIAL_API_DATA:** Retrieved authenticated directly from Google Play Developer API and Apple App Store Connect API.
* **PUBLIC_STORE_DATA:** Publicly scraped / store-front metadata (e.g., publicly visible ratings and rounded download bands such as "5,000+").
* **Strict Anti-Deception Policy:** **Mock, estimated, or fabricated numbers must NEVER be rendered as live data.**
  * If official API credentials are pending, the UI must display official public store badges with real rounded figures or gracefully omit the badge.
  * The frontend component must render a clear **Data Source Indicator & Timestamp** (e.g., *"Source: Apple App Store & Google Play Console · Updated daily"*).

### 3.3 Security & Secret Management
* **Zero Client-Side Exposure:** API keys, certificates, service account JSON files, and private JWT keys are stored strictly in the backend environment / secure secrets manager.
* **Never commit** `.p8` (Apple Private Key) or Google Service Account JSON to version control.
* Communication between Frontend and Backend uses a sanitized public endpoint (`GET /api/v1/products/:slug/store-stats`) that exposes only clean, formatted numbers without internal tokens.

---

## 4. Website Analytics & Visitor Tracking Architecture

The platform establishes an enterprise-grade analytics tracking architecture combining **Google Tag Manager (GTM)** for tag orchestration and **Google Analytics 4 (GA4)** for multi-stream event collection across the Corporate Portal and all Product Pages.

### 4.1 Scope of Measurement
* **Universal Cross-Page Tracking:** Complete visitor journey tracking starting from the Corporate Landing Page (`/`), navigating into Product Detail Pages (`/products/job-match`, `/products/car-match`, `/products/home-match`), and continuing through external conversion actions (App Store links, Contact submissions).
* **Core Business Metrics:**
  * Total Users & New Visitors (Unique client IDs)
  * Sessions & Engaged Sessions (Sessions lasting $>10\text{s}$ or with 2+ pageviews)
  * Page Views & Screen Views
  * Average Engagement Time per Page
  * Traffic Acquisition & Campaign Attribution (`utm_source`, `utm_medium`, `utm_campaign`)
  * Device Categories (Mobile, Desktop, Tablet) & Browser Viewports
  * Product-Level Conversion Velocity (Ratio of Product Views to App Store Clicks)

### 4.2 DataLayer Protocol
All page transitions and interactions dispatch standardized JSON payloads into `window.dataLayer`. This decouples the presentation components from third-party vendor libraries.

```javascript
// Standard Base DataLayer Object Structure
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({
  event: 'custom_event_name',
  ecommerce: null, // Reset ecommerce object
  page: {
    page_type: 'product_page',       // corporate_landing | product_page | legal_page
    product_slug: 'car-match',        // corporate | job-match | car-match | home-match
    page_title: document.title,
    page_location: window.location.href,
    page_path: window.location.pathname
  },
  user: {
    consent_status: 'granted'        // granted | denied
  }
});
```

---

## 5. Custom Event Tracking Schema

The system specifies 6 core business events. Every event is parameterized with contextual metadata (including `product_slug` and `page_type`) to allow granular filtering in GA4 and the Admin Dashboard.

| Event Name | Trigger Condition | Required Parameters | Purpose & Business Value |
| :--- | :--- | :--- | :--- |
| `page_view` | Initial page load and client-side route completion. | `page_type`, `product_slug`, `page_title`, `referrer` | Measures general traffic volume and page popularity. |
| `product_view` | When a user lands on or views an individual product section/page. | `product_slug`, `product_category`, `source_section` | Tracks product interest and traffic funnel from corporate. |
| `product_cta_click` | Clicking primary product actions (e.g. "Explore products", "Features ↗"). | `product_slug`, `cta_name`, `cta_location`, `button_text` | Measures CTA click-through rate (CTR) and user engagement. |
| `store_click` | Clicking download badges (App Store or Google Play Store). | `product_slug`, `store_platform`, `badge_location` | Key conversion metric: App Store download intent. |
| `contact_click` | Clicking "Contact us ." in Navbar, Footer, or page links. | `source_page`, `product_slug`, `link_location` | Measures business development and partner interest. |
| `form_submit` | Successfully submitting the inquiry form in Contact section. | `form_id`, `form_type`, `product_slug`, `status: success` | Hard business lead conversion. *(Zero PII included)*. |

*(Detailed parameter payload schemas, trigger matrices, and GTM setup are codified in `ONMATCH_ANALYTICS_TRACKING_PLAN.md`).*

---

## 6. Admin Analytics Dashboard Architecture

To empower administrative stakeholders, a dedicated **Analytics Menu** will be integrated into the Admin CMS during Weeks 4–6.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          ADMIN CMS ANALYTICS MODULE                         │
├──────────────────┬──────────────────────────────────────────────────────────┤
│ Navigation Menu  │ Dashboard View Content & Visualizations                  │
├──────────────────┼──────────────────────────────────────────────────────────┤
│ 1. Overview      │ Total Users, Sessions, Engagement, Bounce Rate, Devices │
│ 2. Landing Page  │ Funnel: Landing Page Views -> Product Clicks -> Leads    │
│ 3. Products      │ Head-to-Head: JOB MATCH vs CAR MATCH vs HOME MATCH Views │
│ 4. Traffic       │ Acquisition Channels: Organic, Direct, Social, Campaigns │
│ 5. Store Stats   │ Aggregated App Store & Google Play Installs & Ratings    │
└──────────────────┴──────────────────────────────────────────────────────────┘
```

### 6.1 Google Analytics Data API (v1beta) Integration
Instead of building a custom database for raw analytics logging, the Admin Dashboard connects directly to **Google Analytics Data API (v1beta)**:
1. **Google Cloud Service Account:** Configured with read-only access to the GA4 Property.
2. **Backend Aggregation Controller (`/api/admin/analytics`):**
   * Executes batch report queries for 7-day, 30-day, and 90-day timeframes.
   * Caches report responses in Redis with a 1-hour TTL (`stats:ga4:overview`) to prevent quota exhaustion and ensure instant dashboard loading.
3. **Store Stats Widget Integration:**
   * Fetches data from the internal Store Stats MongoDB collection (`app_store_statistics_history`) to display combined store download trends alongside web visits.

---

## 7. Privacy, Consent Management & Security

The platform enforces strict compliance with Thailand **PDPA** (Personal Data Protection Act) and international **GDPR** standards.

### 7.1 Cookie Consent & Google Consent Mode v2
1. **Consent Banner Component:**
   * Displayed on first visit across Corporate and Product pages.
   * Options: "Accept All", "Necessary Only", "Customize".
2. **Google Consent Mode v2 Integration:**
   * Default state: `analytics_storage: 'denied'`, `ad_storage: 'denied'`.
   * When accepted: Dispatches update event setting `analytics_storage: 'granted'`, enabling GA4 full tracking.
   * If denied: GA4 operates in cookieless ping mode without storing persistent cookies on the user's browser.

### 7.2 Zero-PII Policy in Analytics Payloads
* **Strict Rule:** **No Personally Identifiable Information (PII) may ever be sent to GTM, GA4, or third-party tracking scripts.**
* For the Contact Form:
  * Form field inputs (Name, Email, Company, Message) are posted strictly to the internal encrypted backend DB.
  * The `form_submit` analytics event carries **only** operational flags: `{ form_id: 'contact_form', product_slug: 'corporate', status: 'success' }`. Form input strings are strictly excluded from the DataLayer.

### 7.3 API Credential Isolation
* Store API keys and Google Cloud Service Account credentials are kept strictly server-side.
* Frontend network requests never contact Apple or Google APIs directly; all requests flow through internal authenticated endpoints.

---

## 8. Implementation Phasing & Roadmap

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    DEVELOPMENT PHASING (WEEKS 1 TO 6)                       │
├─────────────────────────────────────────────────────────────────────────────┤
│ WEEKS 1–3: Core Foundations & Page Assembly                                 │
│ • Design Tokens v1.1.0 Implementation (tokens.css, tailwind.config.js)      │
│ • Reusable Shell: Navbar (Desktop/Mobile Drawer), Footer, Utility Strip     │
│ • Corporate Landing Page & CAR MATCH Master Template Implementation         │
│ • Multi-Product Theming Layer ([data-theme] setup)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ WEEKS 4–6: Analytics, App Store Integrations & Admin Dashboard              │
│ • GTM Container & GA4 DataLayer Implementation (Custom Events Schema)       │
│ • Cookie Consent Banner & Consent Mode v2 Integration                       │
│ • Backend Store Ingestion Worker (Google Play & Apple App Store Connect)    │
│ • Admin CMS Analytics Menu & Google Analytics Data API Integration          │
└─────────────────────────────────────────────────────────────────────────────┘
```

> [!NOTE]
> All requirements defined in this specification are scheduled for execution in **Weeks 4–6** and do **not alter or invalidate** the Approved Design Token Baseline v1.1.0 or the CAR MATCH Master Template.

---

## 9. Product Master Data Model & Store URL Contracts (Approved Baseline)

To support the approved requirements:
1. *"ให้เตรียมพร้อมสำหรับ URL จริงในอนาคตได้เลย ก็คือให้ใส่ URL แอพจริงไปด้วยตอนสร้าง product ใหม่"*
2. *"ใช้ข้อมูลดาวโหลดนี้ไปก่อน"*

The frontend and API data layers implement a unified, strictly-typed data contract.

### 9.1 TypeScript Product Data Model Contract

```typescript
/**
 * Live Store Application Destination URLs.
 * Mandatory fields when provisioning any new product in the ONMATCH ecosystem.
 */
export interface ProductStoreUrls {
  /** Apple App Store canonical direct product URL */
  appStore: string;
  /** Google Play Store canonical direct product URL */
  googlePlay: string;
}

/**
 * Product Public Statistics Payload.
 * Baseline mock data is utilized initially until official ingestion pipelines are enabled.
 */
export interface ProductStatistics {
  /** Formatted download milestone string (e.g. "1,000+") */
  downloads: string;
  /** Numerical score out of 5.0 (e.g. 4.4) */
  rating: number;
  /** Total user reviews if available */
  reviewCount?: number;
  /** Attribution source indicator */
  source: 'BASELINE_MOCK' | 'PUBLIC_STORE' | 'OFFICIAL_API';
  /** ISO 8601 string of last data sync */
  updatedAt?: string;
}

export interface ProductFeature {
  id: string;
  title: string;
  description: string;
  iconName?: string;
}

export interface ProductProcessStep {
  step: string; // e.g. "01", "02", "03"
  title: string;
  description: string;
}

export interface AudienceBenefitGroup {
  targetAudience: string; // e.g. "สำหรับผู้ซื้อ (Buyer)" | "สำหรับผู้ขาย (Seller)"
  steps: Array<{
    title: string;
    description: string;
  }>;
}

/**
 * Comprehensive Product Entity Definition.
 * Implements the CAR MATCH Master Template Contract (Node: 223:405).
 */
export interface ProductEntity {
  id: string;
  slug: 'car-match' | 'job-match' | 'home-match' | string;
  name: string;
  tagline: string;
  headline: string;
  description: string;
  themeColor: string; // Default: '#FFCA24'
  platformBadges: Array<'IPHONE' | 'ANDROID' | string>;
  storeUrls: ProductStoreUrls;
  statistics: ProductStatistics;
  features: ProductFeature[];
  processSteps: ProductProcessStep[];
  audienceBenefits: AudienceBenefitGroup[];
}
```

### 9.2 Approved Baseline Products Seed Configuration

```typescript
export const INITIAL_PRODUCTS: Record<string, ProductEntity> = {
  'car-match': {
    id: 'prod-001',
    slug: 'car-match',
    name: 'CAR MATCH',
    tagline: 'Your Car Matching Experience',
    headline: 'Matching with Features.',
    description: 'แพลตฟอร์มค้นหาและจับคู่รถยนต์ที่ตอบโจทย์ไลฟ์สไตล์คุณอย่างแท้จริง สะดวก รวดเร็ว และปลอดภัย',
    themeColor: '#FFCA24',
    platformBadges: ['IPHONE', 'ANDROID'],
    storeUrls: {
      appStore: 'https://apps.apple.com/app/carmatch/id000000000', // Configurable Production URL
      googlePlay: 'https://play.google.com/store/apps/details?id=com.onmatch.carmatch', // Configurable Production URL
    },
    statistics: {
      downloads: '1,000+',
      rating: 4.4,
      source: 'BASELINE_MOCK',
    },
    features: [
      { id: 'f1', title: 'ค้นหารถที่ใช่ตามงบประมาณ', description: 'กรองและเปรียบเทียบรถยนต์หลากหลายรุ่นได้อย่างแม่นยำ' },
      { id: 'f2', title: 'ตรวจสอบประวัติโปร่งใส', description: 'ข้อมูลสภาพรถและประวัติการใช้งานที่ตรวจสอบได้จริง' },
      { id: 'f3', title: 'ระบบจับคู่ความต้องการ', description: 'AI วิเคราะห์ไลฟ์สไตล์เพื่อแนะนำรถยนต์ที่เหมาะสมที่สุด' },
      { id: 'f4', title: 'ติดต่อผู้ขายโดยตรง', description: 'สื่อสารและนัดหมายทดลองขับได้อย่างสะดวกรวดเร็ว' },
      { id: 'f5', title: 'คำนวณค่างวดเบื้องต้น', description: 'ประเมินแผนผ่อนชำระและดอกเบี้ยก่อนตัดสินใจ' },
      { id: 'f6', title: 'บริการช่วยเหลือครบวงจร', description: 'ดูแลตั้งแต่เริ่มค้นหาจนถึงขั้นตอนการส่งมอบรถ' }
    ],
    processSteps: [
      { step: '01', title: 'ค้นหาและเลือกดู', description: 'ระบุรุ่น งบประมาณ หรือฟีเจอร์ที่ต้องการ' },
      { step: '02', title: 'จับคู่ตรงใจ', description: 'รับคำแนะนำรถยนต์ที่ผ่านการคัดสรรมาเพื่อคุณ' },
      { step: '03', title: 'เชื่อมต่อโดยตรง', description: 'นัดหมายดูรถและพูดคุยกับผู้ขายได้ทันที' }
    ],
    audienceBenefits: [
      {
        targetAudience: 'สำหรับผู้ซื้อ (Buyer)',
        steps: [
          { title: 'ค้นหารถคุณภาพง่ายดาย', description: 'มีรถให้เลือกหลากหลาย พร้อมข้อมูลครบถ้วน' },
          { title: 'ปลอดภัยและน่าเชื่อถือ', description: 'ตรวจสอบสถานะและประวัติรถได้ก่อนตัดสินใจ' },
          { title: 'ประหยัดเวลาการค้นหา', description: 'ระบบกรองข้อมูลที่ตรงจุด ไม่ต้องเสียเวลาดูประกาศซ้ำซ้อน' }
        ]
      },
      {
        targetAudience: 'สำหรับผู้ขาย (Seller)',
        steps: [
          { title: 'ลงประกาศรวดเร็ว', description: 'กรอกข้อมูลรถยนต์และรูปภาพได้ง่ายในไม่กี่ขั้นตอน' },
          { title: 'เข้าถึงผู้ซื้อตัวจริง', description: 'ส่งตรงถึงกลุ่มเป้าหมายที่กำลังมองหารถประเภทนี้' },
          { title: 'จัดการประกาศได้ตลอดเวลา', description: 'อัปเดตราคา สถานะ หรือติดต่อผู้สนใจได้สะดวก' }
        ]
      }
    ]
  },
  'job-match': {
    id: 'prod-002',
    slug: 'job-match',
    name: 'JOB MATCH',
    tagline: 'Your Career Matching Journey',
    headline: 'Matching with Careers.',
    description: 'เชื่อมโยงผู้หางานและองค์กรชั้นนำด้วยระบบจับคู่ตำแหน่งงานอัจฉริยะ',
    themeColor: '#FFCA24',
    platformBadges: ['IPHONE', 'ANDROID'],
    storeUrls: {
      appStore: 'https://apps.apple.com/app/jobmatch/id000000001',
      googlePlay: 'https://play.google.com/store/apps/details?id=com.onmatch.jobmatch',
    },
    statistics: {
      downloads: '1,000+',
      rating: 4.4,
      source: 'BASELINE_MOCK',
    },
    features: [
      { id: 'jf1', title: 'คัดกรองงานตามทักษะ', description: 'ค้นหาตำแหน่งงานที่แมตช์กับประสบการณ์และเงินเดือนที่ต้องการ' },
      { id: 'jf2', title: 'สมัครงานง่ายในคลิกเดียว', description: 'ส่งประวัติย่อถึงฝ่ายบุคคลของบริษัทชั้นนำได้ทันที' },
      { id: 'jf3', title: 'ติดตามสถานะการสมัคร', description: 'ทราบผลและสเตตัสการพิจารณาใบสมัครแบบเรียลไทม์' },
      { id: 'jf4', title: 'แจ้งเตือนงานใหม่ตรงใจ', description: 'รับการแจ้งเตือนทันทีเมื่อมีตำแหน่งงานใหม่ที่ตรงเกณฑ์' },
      { id: 'jf5', title: 'เครื่องมือสร้างเรซูเม่', description: 'จัดทำโปรไฟล์มืออาชีพที่ดึงดูดผู้สรรหาบุคลากร' },
      { id: 'jf6', title: 'ชุมชนแลกเปลี่ยนข้อมูลสายอาชีพ', description: 'แชร์ประสบการณ์สัมภาษณ์และข้อมูลวัฒนธรรมองค์กร' }
    ],
    processSteps: [
      { step: '01', title: 'สร้างโปรไฟล์ของคุณ', description: 'กรอกประวัติ ทักษะ และเป้าหมายการทำงาน' },
      { step: '02', title: 'รับข้อเสนองานที่ตรงใจ', description: 'ระบบแนะนำตำแหน่งงานที่ตรงกับความสามารถ' },
      { step: '03', title: 'สัมภาษณ์และเริ่มต้นงาน', description: 'สื่อสารโดยตรงกับองค์กรและก้าวสู่โอกาสใหม่' }
    ],
    audienceBenefits: [
      {
        targetAudience: 'สำหรับผู้หางาน (Candidate)',
        steps: [
          { title: 'พบตำแหน่งงานตรงใจ', description: 'ลดเวลาหางานด้วยระบบแนะนำอัจฉริยะ' },
          { title: 'โปรไฟล์โดดเด่น', description: 'แสดงศักยภาพถึงผู้สรรหาบุคลากรชั้นนำ' },
          { title: 'ข้อมูลเงินเดือนโปร่งใส', description: 'ตัดสินใจได้อย่างมั่นใจพร้อมข้อมูลรอบด้าน' }
        ]
      },
      {
        targetAudience: 'สำหรับองค์กร (Employer)',
        steps: [
          { title: 'ค้นหาทาเลนต์คุณภาพ', description: 'เข้าถึงฐานข้อมูลผู้สมัครที่พร้อมเริ่มงาน' },
          { title: 'ลดระยะเวลาสรรหา', description: 'ระบบกรองผู้สมัครช่วยให้ได้คนที่ตรงคุณสมบัติเร็วขึ้น' },
          { title: 'จัดการใบสมัครคล่องตัว', description: 'เครื่องมือคัดกรองและนัดหมายในที่เดียว' }
        ]
      }
    ]
  }
};
```

---

## 10. Responsive Mobile Navigation: Slide-over Drawer Specification

Following stakeholder confirmation: *"ใช่ใช้ drawer"*, the mobile navigation experience is defined as a smooth, accessible Slide-over Drawer.

```
┌────────────────────────────────────────────────────────┐
│               MOBILE SLIDE-OVER DRAWER UX              │
├────────────────────────────────────────────────────────┤
│ Viewport: < 1024px (Mobile & Tablet breakpoints)       │
│                                                        │
│ [Navbar Header: h=72px]                                │
│ [ ONMATCH Logo ]                          [ Close ✕ ]  │
│ ────────────────────────────────────────────────────── │
│                                                        │
│ • Navigation Links (Inter / Noto 20px, Charcoal):      │
│   ├── About us                                         │
│   ├── Products (Collapsible accordion: Car / Job)      │
│   ├── News & Insights                                  │
│   └── Contact us                                       │
│                                                        │
│ • Primary Drawer Action Button:                        │
│   [ Contact us . (Pill #FFCA24, h=44px, w=100%) ]      │
│                                                        │
│ • Backdrop / Overlay:                                  │
│   Charcoal-900 with 60% opacity & blur backdrop        │
│   Clicking backdrop or pressing Escape dismisses.      │
│                                                        │
│ • Animation:                                           │
│   Slide-in from Right edge (transform: translateX)     │
│   Duration: 250ms ease-out                             │
└────────────────────────────────────────────────────────┘
```

### Component Rules:
1. **Trigger:** Hamburger icon button placed on the right of the mobile Navbar header (`h=72px`).
2. **Body Scroll Lock:** When open, `overflow: hidden` is applied to `document.body` to prevent background scrolling.
3. **Accessibility:** Focus trap inside the drawer, `aria-expanded` toggle state, and keyboard support (`Escape` to close).

---

## 11. Approved Content & Typo Rectification Reference

In accordance with stakeholder confirmation: *"แก้คำผิดเลย"*, all typos discovered in the initial Figma artboards are officially replaced with corrected copy across all frontend components and documentation:

| Original Figma Layer String | Discovered In Frame | Approved Corrected String | Usage Context |
| :--- | :--- | :--- | :--- |
| `1,000 Donwload` | `223:405` (Stats badge) | `1,000+ Downloads` | Floating product stat badge |
| `4.4 ★ Ratting` | `223:405` (Stats badge) | `4.4 ★ Rating` | Floating product stat badge |
| `LET’S find your worl...` | `223:405` (Hero H1) | `LET’S find your world...` | Product Hero Banner Headline |
| `Featues` / `Featue` | `223:405` (CTA button) | `Features ↗` | Product Hero Banner CTA Button |
| `Contac us .` | `2:2` (Navbar CTA button) | `Contact us .` | Global Navbar Contact Button |

---

## 12. News & Posts Management System Specification (Scoped — Pending Implementation)

> **Status:** `Approved Scope / Not Yet Implemented` (Added 2026-11-27)

### 12.1 Public News Section Requirements
1. **Multi-Media Support:** One post supports multiple images and videos (`media: NewsMediaItem[]`), rendered in `order`.
2. **Slideshow & Controls:**
   * Auto-advancing slideshow (`autoPlay`, `intervalMs`).
   * Pause on Mouse Hover; resume on Mouse Leave (`pauseOnHover`).
   * Previous / Next buttons and Pagination indicators.
   * Dedicated touch controls on Touch Devices (Mobile / Tablet) where hover is unavailable.
3. **Fullscreen Lightbox:** Clicking an image or video opens a Fullscreen Lightbox, dismissible via Close button or `Escape` key.
4. **Publishing Filter:** Public Website renders only posts with `status === 'published'` sorted by `displayOrder`.

### 12.2 Admin News Management Requirements
Follows the **Existing Template + Pre-filled Content + Click to Edit + Live Preview** CMS model (no Drag & Drop page/widget builder; Drag & Drop is permitted only for reordering media items within a post):
* Create / Edit / Delete posts.
* Multi-image upload and video upload per post.
* Reorder images and videos (`order`), set video `thumbnailUrl` and `altText`.
* Edit title, category, summary, and full content.
* Preview before publishing, Save as Draft, Publish / Unpublish.
* Track `publishedAt` and `updatedAt` timestamps.

### 12.3 Media Management & Storage Constraints
* Strictly separate `image` and `video` types with explicit `order` and optional video `thumbnailUrl`.
* Validate file MIME type and file size before upload.
* **No Base64 in Database:** Never store media files as Base64 strings in DB documents.
* Abstract storage behind a Media Storage interface; do not finalize or assume Local Storage or MongoDB GridFS/Cluster as Production media storage until legacy repository and server constraints are reviewed.
* Until backend/storage is ready, UI prototypes must use Mock Data clearly labeled as Mock with zero non-functional dead buttons.

### 12.4 `NewsPost` Data Schema
Separates Content, Media, Slideshow Settings, and Publishing Status:

```typescript
export interface NewsMediaItem {
  id: string;
  type: 'image' | 'video';
  order: number;
  url: string;
  thumbnailUrl?: string;
  altText: string;
}

export interface NewsSlideshowSettings {
  autoPlay: boolean;
  intervalMs: number;
  pauseOnHover: boolean;
}

export interface NewsPost {
  id: string;
  // Content
  title: string;
  category: string;
  summary: string;
  content: string;
  // Media
  media: NewsMediaItem[];
  // Slideshow Settings
  slideshow: NewsSlideshowSettings;
  // Publishing Status & Metadata
  status: 'draft' | 'published';
  displayOrder: number;
  publishedAt?: string;
  updatedAt: string;
}
```

### 12.5 Acceptance Criteria
* A single post supports multiple images and videos.
* Admin can reorder media items within a post.
* Slideshow renders in the saved `order`.
* Hover pauses slideshow; Mouse Leave resumes slideshow.
* Clicking media opens Fullscreen Lightbox (image & video) with Close button & `Escape` support.
* Mobile/Touch devices provide working slideshow controls.
* `draft` posts never appear on the Public Website; `published` posts appear in configured order.
* No dead buttons or mock functions masquerading as live backend operations.


