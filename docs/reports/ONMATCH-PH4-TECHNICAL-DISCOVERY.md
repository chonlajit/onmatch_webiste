# ONMATCH Phase 4.1 — Technical Discovery & System Audit

- **Document ID:** `ONMATCH-PH4-TECHNICAL-DISCOVERY`
- **Audit Date:** 2026-11-30
- **Author Role:** Senior Software Architect & Technical Lead
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Audited Branch / Commit:** `main` @ `6c50762ad2c1c92cf856afc77ea4bca75a60911e` (`docs: add Phase 3 final gate review`)
- **Audit Mode:** Technical Discovery & Architecture Audit (zero application code, CSS, configuration, or dependency modifications)

**Evidence Status Legend:**
- **`VERIFIED`** — Directly confirmed from repository files, configuration, or local runtime inspection.
- **`NOT FOUND`** — Searched across the repository and not present.
- **`UNKNOWN`** — Cannot be confirmed from repository/read-only inspection alone.

---

## 1. Executive Summary

The ONMATCH repository (`main` @ `6c50762`) is currently a **pure client-side Single-Page Application (SPA)** built with **React `19.3.1`**, **TypeScript `7.0.2`**, and **Vite `8.3.8`** (`VERIFIED` in [package.json](../../package.json)).

Following Phase 2 (Shared Product Template) and Phase 3 (Responsive Implementation & CI), the **frontend presentation layer is mature and well-positioned for CMS integration**—particularly [ProductTemplate.tsx](../../src/components/ProductTemplate.tsx), which is qualitatively estimated from code inspection to be largely data-driven (~95% of its rendered fields come from `ProductEntity`; qualitative estimate, not a measured test result) (`VERIFIED`). However, **no backend server, REST API, database connection, authentication system, media upload pipeline, or admin UI exists yet** (`NOT FOUND`).

Key headline findings:
1. **MongoDB is installed but NOT integrated (`VERIFIED` / `NOT FOUND`):** `mongodb ^7.9.0` is listed in root [package.json](../../package.json) and MongoDB `8.2.0` (`MongoDB` Windows service `Running`) plus `mongosh 2.5.8` are installed locally (`VERIFIED`), but **zero source files import `mongodb`**, and no backend service, `.env` file, connection module, or schema scripts exist (`NOT FOUND`).
2. **API Service Abstraction Already Exists on Frontend (`VERIFIED`):** [src/services/api.ts](../../src/services/api.ts) defines a read-only public client (`productService`, `landingService`) currently hardcoded to `config.useMock = true`, with pre-wired `fetch` fallback paths for `/api/v1/products`, `/api/v1/content/landing`, and `POST /api/v1/contact`.
3. **Hardcoded Content Gaps Remain Outside `ProductTemplate` (`VERIFIED`):** Significant sections of [CorporateLandingPage.tsx](../../src/pages/CorporateLandingPage.tsx) (About editorial blocks, ecosystem stats, hero/about imagery), [ContactPage.tsx](../../src/pages/ContactPage.tsx) (100% hardcoded), and [Footer.tsx](../../src/components/Footer.tsx) (brand & contact info) are hardcoded in JSX rather than driven by dynamic content models.
4. **News Schema Gap (`VERIFIED` / `NOT FOUND`):** The landing page currently renders the legacy `NewsItem` type ([src/types/landing.ts](../../src/types/landing.ts), L60–70). The approved multimedia `NewsPost` schema documented in [ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) (§12) is **`NOT FOUND`** in `src/` TypeScript types, data flow, or UI rendering.
5. **Analytics Capability Split (`VERIFIED` / `NOT FOUND`):** Website page-view tracking remains a required system capability; [src/analytics/gtm.ts](../../src/analytics/gtm.ts) already dispatches `page_view` and custom events into `window.dataLayer` (`VERIFIED`), whereas the GTM container script, GA4/Admin Analytics Data API integration, PDPA Cookie Consent Banner, and automated App Store / Google Play stats ingestion are **`NOT FOUND`** in code and represent separate integration decisions.
6. **Zero Auth / Admin Infrastructure (`NOT FOUND`):** Authentication, RBAC, session/JWT handling, admin routes, and media storage pipelines must be designed and built from scratch in Phase 4.

---

## 2. Current System Architecture

### 2.1 Verified Stack & Environment

| Layer | Component | Evidence / Version | Status |
|---|---|---|---|
| **Runtime (Local)** | Node.js / npm | `Node v24.19.0`, `npm 11.8.0` | **`VERIFIED`** |
| **Frontend Framework** | React + ReactDOM | `react ^19.3.1`, `react-dom ^19.3.1` ([package.json](../../package.json)) | **`VERIFIED`** |
| **Language & Compiler** | TypeScript | `typescript ^7.0.2`, `strict: true`, `noEmit: true`, `jsx: react-jsx`, `include: ["src"]` ([tsconfig.json](../../tsconfig.json)) | **`VERIFIED`** |
| **Bundler / Dev Server** | Vite + React Plugin | `vite ^8.3.8`, `@vitejs/plugin-react ^6.3.0`; minimal config (`plugins: [react()]`, no `/api` proxy) ([vite.config.ts](../../vite.config.ts)) | **`VERIFIED`** |
| **Styling System** | Plain CSS + Design Tokens | [tokens.css](../../src/styles/tokens.css) (`v1.1.0`, `[data-theme]`), [global.css](../../src/styles/global.css), [components.css](../../src/styles/components.css) (`91.9 kB`, 4,435 lines). No Tailwind/CSS-in-JS. | **`VERIFIED`** |
| **Analytics Dispatch (Client)** | DataLayer Helper | [index.html](../../index.html) initializes `window.dataLayer = []`; [gtm.ts](../../src/analytics/gtm.ts) dispatches `page_view` & custom events; GTM container tag & Consent Banner absent | **`VERIFIED`** (dispatcher) / **`NOT FOUND`** (container & consent) |
| **CI Pipeline** | GitHub Actions | [.github/workflows/ci.yml](../../.github/workflows/ci.yml): Node `24`, `npm ci`, `npm run build` (`tsc && vite build`) | **`VERIFIED`** |
| **Backend Server** | Express / Fastify / Hono / API | No server folder, no backend framework in `package.json` / `package-lock.json` | **`NOT FOUND`** |
| **Database Driver** | MongoDB Node Driver | `mongodb ^7.9.0` in root `package.json` & `package-lock.json`, unused in code | **`VERIFIED`** (installed) / **`NOT FOUND`** (usage) |
| **Database Engine (Local)** | MongoDB Community Server | `mongod v8.2.0`, `mongosh 2.5.8`, Windows service `MongoDB: Running` | **`VERIFIED`** (local OS) |
| **Production Hosting / Infra** | Hosting, Reverse Proxy, CDN, Object Storage | Not defined in repository | **`UNKNOWN`** |

### 2.2 Repository Structure (`VERIFIED`)

```text
D:\onmatchweb\
├── .github/workflows/ci.yml       # Build-only CI (Node 24, npm ci, tsc && vite build)
├── docs/                          # Architecture specs, design tokens, Phase 2–3 reports + 37 QA PNGs
├── public/
│   ├── images/                    # Static corporate & CAR MATCH images (24 PNGs)
│   └── videos/products/car-match/ # hover.mp4 + poster.png (2 files)
├── src/
│   ├── main.tsx                   # React root mount
│   ├── App.tsx                    # Custom History API router + app-level data fetch
│   ├── analytics/gtm.ts           # window.dataLayer event dispatcher (page_view + custom events)
│   ├── components/                # Navbar, Footer, ProductTemplate, YellowUtilityStrip, icons/ProductIcons
│   ├── data/                      # Static embedded mock content (landing.ts, products.ts)
│   ├── pages/                     # CorporateLandingPage, ProductPage, ContactPage
│   ├── services/api.ts            # Mock-first API client abstraction (useMock: true)
│   ├── styles/                    # tokens.css, global.css, components.css
│   ├── types/                     # product.ts, landing.ts, analytics.ts
│   └── utils/productAssets.ts     # Asset conventions, DEFAULT_PRODUCT_SECTIONS, store URL guards
├── index.html                     # Static HTML entry (initializes window.dataLayer = [])
├── package.json / package-lock.json
├── tsconfig.json
└── vite.config.ts
```

---

## 3. Frontend Structure and Routing

### 3.1 Routing Mechanism (`VERIFIED`)
- **No external routing library** (`react-router-dom`, etc.) is installed (`NOT FOUND`).
- [src/App.tsx](../../src/App.tsx) (L14–113) implements lightweight manual routing via `window.history.pushState`, `window.addEventListener('popstate', ...)`, and `currentPath` React state.
- **Active Routes (`VERIFIED`):**
  1. `/` (or `""`) → `<CorporateLandingPage content={landingContent} onNavigate={handleNavigate} />`
  2. `/products/:slug` → `<ProductPage slug={slug} onNavigate={handleNavigate} />` (only `/products/car-match` resolves to a published product today)
  3. `/contact` → `<ContactPage onNavigate={handleNavigate} />`
  4. Fallback (`*`) → Inline `404 — ไม่พบหน้าที่ต้องการ` screen
  5. Hash navigation (`/#about`, `/#products`, `/#news`) handled via `setTimeout(..., 100)` + `scrollIntoView`.
- **Layout Coupling (`VERIFIED`):** [App.tsx](../../src/App.tsx) (L115–132) unconditionally renders `<Navbar />`, `<main>`, and `<Footer />` around every route. Introducing `/admin/*` will require layout separation so the public Navbar/Footer do not wrap the Admin CMS shell.
- **Admin Routes (`/admin`, `/admin/login`, etc.):** **`NOT FOUND`**.

### 3.2 Data Flow (`VERIFIED`)
- On mount, [App.tsx](../../src/App.tsx) (L30–47) fetches `landingService.getLandingContent()` and `productService.getPublishedProducts()` once and passes `publishedProducts` down to `<Navbar />` and `<Footer />` via props (no React Context or state library).
- [ProductPage.tsx](../../src/pages/ProductPage.tsx) (L19–33) independently calls `productService.getProductBySlug(slug)` and enforces `isPublishedProduct(data)` before rendering `<ProductTemplate />`.
- **Gap (`VERIFIED`):** `CorporateLandingPage` receives `landingContent`, whose `products.items` array comes from `DEFAULT_LANDING_CONTENT` ([landing.ts](../../src/data/landing.ts), L54–70) rather than `publishedProducts`—creating **two disconnected product lists** that will drift once products are managed in a CMS.

---

## 4. Existing Content Management Approach

### 4.1 Static Data Files (`VERIFIED`)
All dynamic-intended content is currently embedded as TypeScript constants:
- [src/data/products.ts](../../src/data/products.ts) (`DEFAULT_PRODUCTS`): Contains **1 product** (`car-match`, `status: 'published'`, `order: 1`). Contains duplicated step arrays (`buyerGuideSteps`/`sellerGuideSteps` L72–137 **and** identical `roleTabs` L160–237). `storeUrls.appStore` is placeholder `id000000000`; `statistics.source` is `'BASELINE_MOCK'`.
- [src/data/landing.ts](../../src/data/landing.ts) (`DEFAULT_LANDING_CONTENT`): Contains Hero, About, Mission (4 pillars), Products teaser (1 item: `car-match` with minor Thai typos at L63: `ด้วยรับจับคู่` / `ได้ทีนที`), News (3 static `NewsItem` records, where item `n3` references unpublished `JOB MATCH`), and Contact metadata.

### 4.2 Legacy `NewsItem` vs. Documented `NewsPost` Schema (`VERIFIED` / `NOT FOUND`)
- **Currently Implemented (`VERIFIED`):** [src/types/landing.ts](../../src/types/landing.ts) (L60–70) declares only the legacy `NewsItem` interface (`id`, `title`, `date`, `category`, `summary`, `link`, single `image?`, single `videoUrl?`, `videoPoster?`), which is what [CorporateLandingPage.tsx](../../src/pages/CorporateLandingPage.tsx) (L456–578) actually renders today.
- **Not Yet Implemented in Code (`NOT FOUND`):** The approved `NewsPost` schema documented in [ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) (§12.4: `media: NewsMediaItem[]`, `slideshow: NewsSlideshowSettings`, `content`, `status: 'draft' | 'published'`, `displayOrder`, `publishedAt`, `updatedAt`) does **not** exist in `src/types/`, `src/data/`, `src/services/api.ts`, or `CorporateLandingPage.tsx`. `NewsPost` is therefore **not** integrated into the current rendering or data flow.

### 4.3 Hardcoded Content Inventory (Needs Dynamicization for CMS)

| Location | Hardcoded Content (`VERIFIED`) | Current CMS Readiness |
|---|---|---|
| [CorporateLandingPage.tsx](../../src/pages/CorporateLandingPage.tsx) (L219–229) | Hero background (`/images/landingpage/hero__background-image.png`), contrast overlay, `Learn more →` button text, `YellowUtilityStrip` default copy | **Hardcoded in JSX** — not in `LandingPageContent` |
| [CorporateLandingPage.tsx](../../src/pages/CorporateLandingPage.tsx) (L311–382) | About artwork image, Narrative Block 1 (`ONMATCH CORPORATION`), Narrative Block 2 (`VISION & COMMITMENT`), Ecosystem Highlight card (`ONMATCH ECOSYSTEM`, title, desc, hardcoded `10K+` & `98%` ignoring `content.about.statistics`), Commitment card | **Hardcoded in JSX** — bypasses `LandingPageContent.about` |
| [CorporateLandingPage.tsx](../../src/pages/CorporateLandingPage.tsx) (L53–65) | `ProductCardItem` fallback image & video poster hardcode `car-match` paths; `landing-hero__quick-products` & product cards read `landing.products.items` instead of `publishedProducts` | **Partially dynamic / cross-product leak risk** |
| [CorporateLandingPage.tsx](../../src/pages/CorporateLandingPage.tsx) (L456–578) | Renders legacy `NewsItem` only (single image/video, no `media[]`, no `status`, no full `content`, no `slideshow` config; `NewsPost` is `NOT FOUND` in code); empty `news.items` would throw (`activeNews` undefined); counter `0${n}` breaks at `>=10` | **Legacy `NewsItem` only — requires `NewsPost` implementation** |
| [ContactPage.tsx](../../src/pages/ContactPage.tsx) (L58–158) | Entire page copy, email (`contact@onmatch.io`), phone (`+66 (0) 2 123 4567`), business hours, form labels, PDPA disclaimer; `App.tsx` does not pass `landingContent.contact` | **100% hardcoded in JSX** |
| [Footer.tsx](../../src/components/Footer.tsx) (L21–117) | Brand description, email, phone, address, legal footer text (`Privacy Policy · Terms of Service · Cookie Preferences` rendered as non-clickable `<span>`) | **Products dynamic; corporate/contact/legal hardcoded** |
| [ProductTemplate.tsx](../../src/components/ProductTemplate.tsx) (L283–756) | Hero yellow strip copy (L284–285), stat labels (`Downloads`/`Rating`), `BASELINE_MOCK` note, tap hint (`แตะการ์ดเพื่อดูรายละเอียด`), drawer label (`รายละเอียด`) | **Largely dynamic** *(qualitative code-inspection estimate: ~95% `ProductEntity`-driven; not a measured test result)* |
| [Navbar.tsx](../../src/components/Navbar.tsx) (L186–192) | Brand logo path, brand text (`ONMATCH`), corporate menu labels, CTA labels | **Products & Product Sections dynamic; chrome hardcoded** |

---

## 5. Backend and API Status

| Item | Audit Finding | Status |
|---|---|---|
| **Backend Application / Server Code** | No `server/`, `backend/`, `api/`, or Node HTTP entrypoint exists anywhere in `D:\onmatchweb`. | **`NOT FOUND`** |
| **Backend Framework / Middleware** | No `express`, `fastify`, `koa`, `hono`, `nestjs`, `cors`, `helmet`, `multer`, or validation library (`zod`/`joi`) in `package.json` or `package-lock.json`. | **`NOT FOUND`** |
| **Frontend API Client Scaffold** | [src/services/api.ts](../../src/services/api.ts) exists with `useMock: true` (L18) and `VITE_API_BASE_URL` (default `'/api/v1'`, L19). Pre-defined endpoints: `GET /products?status=published`, `GET /products/:slug`, `POST /contact`, `GET /content/landing`. | **`VERIFIED`** (mock-only; falls back to static data) |
| **Admin CRUD & Publishing APIs** | No endpoints or client methods for creating/updating/deleting products, landing content, news posts, drafts, revisions, or publishing workflows. | **`NOT FOUND`** |
| **Media Upload & Asset Management API** | No upload endpoint, MIME/size validator, or storage adapter. | **`NOT FOUND`** |
| **Contact Form Persistence** | `productService.submitContactInquiry` logs to `console.log` and returns a mock success message (`api.ts` L88–90). | **`VERIFIED`** (mock only; no persistence) |
| **Vite Dev API Proxy** | [vite.config.ts](../../vite.config.ts) contains only `plugins: [react()]` — no `server.proxy` rule for `/api`. | **`NOT FOUND`** |
| **Website Page-View Tracking & External Analytics / Store APIs** | Client `window.dataLayer` `page_view` & custom event helpers exist in [src/analytics/gtm.ts](../../src/analytics/gtm.ts) (`VERIFIED`). However, GTM container script, GA4 Data API proxy (`/api/admin/analytics`), and automated App Store / Google Play ingestion workers documented in [ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) (§3 & §6) are not implemented (`NOT FOUND`). | **`VERIFIED`** (client dispatcher) / **`NOT FOUND`** (GA4 & Store APIs) |

---

## 6. Database Status

| Aspect | Audit Finding | Status |
|---|---|---|
| **Local MongoDB Installation** | `mongod` v8.2.0 and `mongosh` v2.5.8 are installed on the machine; Windows service `MongoDB` is `Running`. | **`VERIFIED`** |
| **Node Driver Dependency** | `"mongodb": "^7.9.0"` is listed in root [package.json](../../package.json) (L16) and resolved in `package-lock.json`. | **`VERIFIED`** |
| **Application MongoDB Integration** | Zero imports of `mongodb` or `mongoose` anywhere in `src/` or project scripts; no `MongoClient`, connection pool, or repository layer. | **`NOT FOUND`** |
| **Environment / Connection Config** | No `.env`, `.env.example`, or `MONGODB_URI` variable exists (`.gitignore` already ignores `.env*`). | **`NOT FOUND`** |
| **Existing Collections / Data / Indexes** | No schema definitions, migration scripts, or seed scripts exist in the repo. Whether a database or collections have been created manually inside the local `MongoDB` instance cannot be determined from repository files alone. | **`UNKNOWN`** |
| **Production MongoDB Target** | Whether production will use MongoDB Atlas or a self-hosted MongoDB server is not specified in repository config. | **`UNKNOWN`** |

---

## 7. Authentication and Authorization Status

| Security Control | Audit Finding | Status |
|---|---|---|
| **Admin Login UI & Routes** | No login page, session context, or route guards in `src/`. | **`NOT FOUND`** |
| **Auth Backend (JWT)** | No JWT auth endpoints, token signing/verification, refresh handling, or password hashing (`argon2`/`bcrypt`) exist yet. | **`NOT FOUND`** |
| **RBAC / Roles & Permissions** | No user model or role definitions (e.g., `super_admin`, `editor`, `reviewer`). | **`NOT FOUND`** |
| **Audit Logging** | No tracking of who edited/published content or when. | **`NOT FOUND`** |
| **Security Middleware** | No CORS allowlist, Helmet headers, CSRF protection, or rate limiting (critical for both `/api/v1/admin/*` and public `POST /api/v1/contact`). | **`NOT FOUND`** |
| **Identity Provider / SSO Requirement** | Whether employees authenticate via local email+password accounts or corporate SSO (Google Workspace / Microsoft Entra ID) is undocumented. | **`UNKNOWN`** |

---

## 8. CMS Integration Opportunities

The existing Phase 2 + Phase 3 codebase provides a strong foundation for the approved **"Existing Template + Pre-filled Content + Click to Edit + Live Preview"** CMS model:

1. **`ProductTemplate.tsx` as Live Preview Engine (`VERIFIED`):**
   - [ProductTemplate.tsx](../../src/components/ProductTemplate.tsx) is a props-driven renderer (`product: ProductEntity`). In the Admin CMS, the **exact same component** can render Live Preview in real time (either split-pane or inside a viewport-switcher frame for Desktop `1440px` / Tablet `1024px` / Mobile `390px`) while employees click highlighted editable regions to edit fields in a side inspector—maintaining visual parity with production and zero Drag & Drop layout drift.
2. **Pre-Built Section & Icon Abstractions (`VERIFIED`):**
   - `resolveProductSections()` ([productAssets.ts](../../src/utils/productAssets.ts), L57–72) already supports toggling `visible`, customizing `navLabel`/`showInNav`, and ordering via `displayOrder` across the strict 8-section union (`ProductSectionId`).
   - `<ProductIcon />` ([ProductIcons.tsx](../../src/components/icons/ProductIcons.tsx), L205–232) provides a safe 8-icon registry (`search`, `matching`, `chat`, `car`, `swipe`, `filter`, `shield`, `play`) ready for a constrained CMS icon picker (preventing arbitrary SVG injection).
   - `isPlaceholderStoreUrl()` ([productAssets.ts](../../src/utils/productAssets.ts), L77–85) and `isPublishedProduct()` ([api.ts](../../src/services/api.ts), L27–29) already enforce draft isolation and placeholder URL safety.
3. **Repeatable Card Support (`VERIFIED` with CSS guard note):**
   - `ProductEntity.features[]`, `coreBenefits[]`, `roleTabs[]` + `steps[]`, `videos[]`, `audienceBenefits[]` + `steps[]`, `LandingPageContent.mission.pillars[]`, and news items are already array-rendered via `.map()`. Adding/removing/reordering cards maps directly to structured array mutations in the CMS editor.
   - *Layout Guard Note:* Fixed-column grids like `.prd-advantages__step-cards` (`repeat(3, 1fr)`), `.prd-benefits__cards` (`3`-col), and `.landing-mission__pillars-grid` (`4`-col) should define safe min/max card bounds (e.g., `features`: 2–8, `coreBenefits`: 3, `advantages steps`: 3, `pillars`: 4) or gracefully wrap when editors add/remove cards so Figma proportions remain intact.
4. **Corporate Landing Page as Live Preview Engine (`VERIFIED` — refactor needed):**
   - Once the hardcoded About blocks, Hero media paths, Ecosystem stats, and Contact/Footer details are promoted into `LandingPageContent` + `SiteSettings`, and the News section is migrated from legacy `NewsItem` to `NewsPost`, `<CorporateLandingPage />` can power the exact same Click-to-Edit + Live Preview workflow as `<ProductTemplate />`.
5. **Single Source of Truth Convergence:**
   - Deriving Landing Page product cards (`#products` and Hero quick tags) directly from published `ProductEntity` records (plus optional landing-teaser override fields on `ProductEntity`) eliminates manual dual-entry between Landing Page and Product Pages.

---

## 9. Technical Risks and Security Considerations

| Risk ID | Category | Finding (`VERIFIED` / `NOT FOUND`) | Impact | Mitigation |
|---|---|---|---|---|
| **RISK-01** | **Architecture / Build** | `mongodb ^7.9.0` is currently in the frontend root `package.json` `dependencies` (`VERIFIED`). | Importing it in `src/` will break Vite browser builds; bloats frontend CI installs. | Move backend dependencies (`mongodb`, HTTP server, auth, validation) into a dedicated `server/` package (or npm workspace) strictly isolated from frontend `src/`. |
| **RISK-02** | **Security / Auth** | Zero authentication or RBAC exists (`NOT FOUND`). | Unauthenticated access to CMS write APIs would allow total site defacement. | Implement **JWT-based authentication** (approved mechanism) with `argon2`/`bcrypt` password hashing, RBAC middleware, and login rate limiting before exposing any write endpoint; finalize token storage, expiration, refresh-token rotation, cookie strategy, CSRF, and XSS protections in Phase 4.2 security design. |
| **RISK-03** | **Security / XSS & Injection** | CMS will store employee-edited text, URLs (`storeUrls`, `ctaLink`, `news.link`), and media URLs. | Unvalidated `javascript:` URLs or raw HTML could enable stored XSS; unvalidated query bodies could enable NoSQL operator injection (`$ne`, `$gt`). | Enforce strict schema validation (`zod`) on all API payloads, allowlist `https://` / relative `/` URLs only, reject raw HTML (plain text / structured fields only), and sanitize/type-check all MongoDB queries. |
| **RISK-04** | **Media Storage / DB Bloat** | No media upload pipeline exists (`NOT FOUND`); `ONMATCH_SYSTEM_ARCHITECTURE.md` §12.3 forbids Base64 in MongoDB (`VERIFIED`). | Storing images/videos in MongoDB documents causes 16 MB BSON limit failures and severe latency; unvalidated uploads risk malware/SVG XSS. | Enforce server-side MIME + magic-byte validation, file size caps (e.g., images `≤5 MB`, videos `≤50 MB`), block raw `.svg` uploads, and abstract storage behind a `MediaStorage` interface (S3/R2/Cloudinary or server disk). |
| **RISK-05** | **Data Drift / Legacy Duplication** | `products.ts` duplicates `buyerGuideSteps`/`sellerGuideSteps` and `roleTabs` (`VERIFIED`); `landing.ts` duplicates product teaser metadata separate from `ProductEntity` (`VERIFIED`); `landing.ts` uses legacy `NewsItem` rather than `NewsPost` (`VERIFIED`). | Employees editing one copy will see stale data elsewhere; News multimedia features cannot function on `NewsItem`. | Canonicalize `roleTabs` in MongoDB, derive Landing Page product cards from published `ProductEntity` records, and implement `NewsPost` cleanly across backend and frontend. |
| **RISK-06** | **SPA Routing & Deployment** | Manual `window.history.pushState` routing (`VERIFIED`) without server fallback config or lazy code-splitting. | Direct visits to `/admin/*` or `/products/:slug` return 404 on static hosts without SPA rewrite rules; bundling Admin UI into the main bundle bloats public visitors' JS payload. | Use `React.lazy()` + `Suspense` to code-split `/admin/*` cleanly from public pages, and configure backend/reverse-proxy SPA fallback + `/api/v1/*` routing. |
| **RISK-07** | **Public Form Abuse & PDPA** | Public `POST /api/v1/contact` currently has no backend, rate limiting, spam protection, or PDPA consent banner (`NOT FOUND`). | Spam flooding and PDPA non-compliance when live contact storage is enabled. | Add rate limiting + honeypot/Turnstile validation, store inquiries securely with retention policy, and keep PII strictly excluded from `dataLayer` (`VERIFIED` in `ContactPage.tsx`). |
| **RISK-08** | **Draft Leakage & Publishing Safety** | Public APIs must never expose `draft` or `archived` content; editing live records directly risks breaking production mid-edit. | Premature exposure of unfinished products/news or accidental overwrites. | Enforce `status: 'published'` server-side on all public endpoints (never trust query params alone), support draft/published separation (`draftData` vs `publishedData` or versioned snapshots), and record audit history with rollback. |
| **RISK-09** | **No Automated Tests** | Zero unit, integration, or API test runner exists in `package.json` (`NOT FOUND`). | Regressions in auth, RBAC, publishing visibility, or schema validation could slip through CI. | Add automated API/unit tests (e.g., Vitest + Supertest) into `.github/workflows/ci.yml` alongside `tsc` and `vite build`. |

---

## 10. Recommended Phase 4 Architecture

The Project Owner has formally approved and fixed the Phase 4 technology stack (these are locked architectural decisions, not open choices):

- **Frontend:** React + Vite (static production build)
- **Runtime:** Node.js `24.x`
- **Backend Framework:** Express 5
- **API Architecture:** REST API
- **Database:** MongoDB
- **Authentication:** JWT

To keep the codebase clean, maintainable, and aligned with the approved **Template + Pre-filled Content + Click to Edit + Live Preview** direction (no Drag & Drop widget builder):

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                         CLIENT (React 19 + Vite 8)                         │
├──────────────────────────────────────┬─────────────────────────────────────┤
│  Public Website Bundle               │  Admin CMS Bundle (React.lazy)      │
│  • /  /products/:slug  /contact      │  • /admin/login                     │
│  • Shared ProductTemplate & Landing  │  • /admin/landing  (Click-to-Edit)  │
│  • Page-View Tracking (dataLayer)    │  • /admin/products (Click-to-Edit)  │
│  • Reads GET /api/v1/public/*        │  • /admin/news     (NewsPost CMS)   │
│  • Strictly status === 'published'   │  • /admin/settings & inquiries (TBD)│
│                                      │  • Live Preview (Desktop/Tab/Mob)   │
└──────────────────┬───────────────────┴──────────────────┬──────────────────┘
                   │ HTTPS (Public REST Read + Contact)   │ HTTPS (JWT Auth — Token/Cookie/CSRF in Ph 4.2)
                   ▼                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│       BACKEND REST API SERVICE (Node.js 24.x + Express 5 + TS, /server)    │
│  • Express 5 REST API + JWT Auth + Zod Validation + Helmet + Rate Limiter  │
│  • Public Routes:  GET /api/v1/public/{site,landing,products,news}         │
│                    POST /api/v1/public/contact                             │
│  • Auth Routes:    POST /api/v1/auth/{login,logout,refresh,me}             │
│  • Admin Routes:   CRUD + Draft/Publish + Reorder on /api/v1/admin/*       │
│  • Media Service:  POST /api/v1/admin/media (Pluggable MediaStorage)       │
└──────────────────┬──────────────────────────────────────┬──────────────────┘
                   │ Official MongoDB Driver (v7.x)       │ MediaStorage Adapter
                   ▼                                      ▼
┌─────────────────────────────────────┐  ┌───────────────────────────────────┐
│        MongoDB 8.x Database         │  │   Media Storage (TBD in Ph 4.2)   │
│  • users          (auth + RBAC)     │  │   • Dev: Local uploads volume     │
│  • site_settings  (nav/footer/info) │  │   • Prod: S3 / Cloudflare R2 /    │
│  • landing_page   (draft+published) │  │     Cloudinary / Managed Disk     │
│  • products       (ProductEntity)   │  └───────────────────────────────────┘
│  • news_posts     (NewsPost schema) │
│  • contact_inquiries (if in scope)  │
│  • audit_logs     (who/when/diff)   │
└─────────────────────────────────────┘
```

### 10.1 Key Architectural Principles
1. **Clean Frontend / Backend Separation:** Keep the React + Vite frontend SPA in `src/` (buildable as static assets) and place the independently deployable **Express 5 REST API** backend in `server/` (running on **Node.js `24.x`** with **MongoDB**) with its own `package.json` and `tsconfig.json` (moving `mongodb` out of frontend root dependencies). Configure Vite dev proxy (`/api` → `http://localhost:4000`) for seamless local development.
2. **JWT Authentication & Phase 4.2 Security Design:** **JWT** is the approved authentication mechanism across all protected Admin REST API routes. Specific security mechanics—token storage, access/refresh expiration, refresh-token rotation, cookie strategy, CSRF protection, and XSS mitigation—will be formally specified in Phase 4.2.
3. **Shared TypeScript Contracts (`shared/types/`):** Share `ProductEntity`, `LandingPageContent`, `NewsPost`, and `SiteSettings` types + Zod validation schemas between frontend and backend to prevent drift.
4. **Admin CMS UI/UX Specification and Direct In-Project UI Implementation:**
   - No separate Figma deliverable is required for the Admin CMS.
   - Antigravity builds the actual Admin CMS UI directly inside the existing repository at the appropriate implementation phase using the approved ONMATCH design system: **Charcoal `#20201e`**, **Brand Yellow `#ffca24`**, **`Inter`**, and **`Noto Sans Thai`**.
   - The Admin UI must be **reviewable before backend integration**, preserving the approved **Existing Template + Pre-filled Content + Click to Edit + Live Preview** approach (no Drag & Drop Widget Builder).
   - Editable slots in `CorporateLandingPage` and `ProductTemplate` use a lightweight `<EditableSlot fieldPath="..." />` wrapper that is a zero-overhead passthrough in public mode and renders a subtle highlight ring + click handler in Admin Preview mode to edit text, images, videos, or repeatable cards in a side inspector before saving as **Draft** or clicking **Publish**.
5. **Strict Draft vs. Published Isolation:**
   - Every editable document (`landing_page`, `products`, `news_posts`) stores `status` (`draft | published | archived`) or explicit `draftData` / `publishedData` snapshots so employees can edit and preview safely without ever altering the live public website until they explicitly **Publish**.
6. **Analytics & Tracking Continuity:**
   - Preserve client-side website page-view tracking (`trackPageView` & custom `dataLayer` events in [gtm.ts](../../src/analytics/gtm.ts)) across all public routes, while keeping GA4 Data API dashboarding and automated App Store / Google Play stats ingestion decoupled as separate integration modules.
7. **Safe Fallback Behavior:** Keep static seed data (`DEFAULT_LANDING_CONTENT`, `DEFAULT_PRODUCTS`) strictly for initial DB seeding (`npm run seed`) and emergency read-only fallback—never silently falling back to fake data inside Admin CMS write views.

### 10.2 Deployment Handover Requirements (Outsourcing Team Delivery)

Per Project Owner confirmation, **the development team completes development, testing, production build, and deployment handover documentation prior to delivery**, while **the outsourcing team handles server setup, production deployment, domain, DNS, and HTTPS configuration**. The repository and documentation must allow the outsourcing team to deploy **without modifying application source code**, and **container-based deployment must NOT be required**.

Before delivery, the repository and handover package must provide:
1. **Static Frontend Production Build:** Clean, reproducible React + Vite static asset build (`dist/`) via documented npm script.
2. **Independently Deployable Backend REST API:** Standalone `server/` (**Express 5 REST API** on **Node.js `24.x`**) build and runtime entrypoint deployable on a standard Node.js host without container orchestration requirements.
3. **Documented Node.js Runtime & Version:** Explicit Node.js `24.x` runtime baseline and supported version (aligned with verified project/CI environment).
4. **Installation, Build, and Startup Commands:** Complete step-by-step commands for dependency installation (`npm ci`), production compilation, and process startup.
5. **`.env.example` & Environment Variable Documentation:** Complete variable template and reference table (MongoDB URI, API port, allowed origins, JWT signing/refresh secrets and cookie/security settings, media storage config) so all environment configuration is externalized outside source code.
6. **Database Setup, Migration, and Seed Instructions:** Documented MongoDB provisioning prerequisites, index creation / migration commands, and idempotent seed instructions.
7. **Media Storage Configuration:** Configuration guide for the abstracted `MediaStorage` adapter covering local development and whichever production storage target is confirmed during Phase 4.2 / outsourcing alignment.
8. **SPA Fallback & API Routing Requirements:** Clear web-server / reverse-proxy routing specification (`/api/v1/*` forwarded to the Express 5 REST API; non-API routes rewritten to Frontend `index.html` for `/products/:slug`, `/contact`, and `/admin/*`).
9. **Health Checks & Post-Deployment Verification:** Backend health endpoint specification (e.g., `GET /api/v1/health`), smoke-test commands, and post-deployment verification checklist.
10. **Backup, Restore, Troubleshooting, and Rollback Instructions:** Documented MongoDB/media backup & restore procedures, common failure diagnostics, and safe release rollback steps.
11. **Deployment Handover Checklist for the Outsourcing Team:** Sign-off checklist covering prerequisites, environment variables, routing, HTTPS/domain/DNS verification, and go-live validation.

---

## 11. Proposed Implementation Sequence

| Phase | Milestone | Scope & Gate |
|---|---|---|
| **Phase 4.2** | **CMS Requirements & Architecture Approval** | Resolve remaining Open Questions (§12), lock MongoDB schemas, **Express 5 REST API** contracts, **JWT security design** (token storage, expiration, refresh rotation, cookie/CSRF/XSS protections) & RBAC spec, Media Storage choice, **Admin CMS UI/UX Specification and Direct In-Project UI Implementation** plan (no separate Figma deliverable), and deployment handover specification. *(Gate: Architecture Sign-Off)* |
| **Phase 4.3** | **Direct In-Project Admin CMS UI Prototype (Reviewable Pre-Backend)** | Build the lazy-loaded `/admin/*` UI shell and **Click-to-Edit + Live Preview** interface directly in the repository using the ONMATCH design system (`#20201e`, `#ffca24`, `Inter`, `Noto Sans Thai`) backed by clearly labeled mock state so Project Owner can review and approve the real Admin UI before backend integration. *(Gate: Admin UI Review Sign-Off)* |
| **Phase 4.4** | **Backend Foundation: Express 5 REST API, MongoDB & JWT Auth** | Scaffold independently deployable `server/` using **Express 5 REST API** on **Node.js `24.x`** + TypeScript (no container requirement), connect **MongoDB** with indexes & idempotent seed script from `src/data/`, implement **JWT** authentication + RBAC + Zod validation + security middleware + health check + API integration tests. |
| **Phase 4.5** | **Public Content Wiring, Hardcoded Cleanup & Media Pipeline** | Promote hardcoded `CorporateLandingPage`, `ContactPage`, and `Footer` fields into `LandingPageContent` / `SiteSettings`, unify Landing Page product teasers with `ProductEntity`, implement `NewsPost` schema + public slideshow/lightbox, implement `MediaStorage` upload pipeline, switch `src/services/api.ts` to live Express 5 REST APIs, and preserve website page-view tracking. |
| **Phase 4.6** | **Admin CMS Backend Integration** | Connect the reviewed `/admin/*` UI (Login, Dashboard, Landing Page Editor, Product Manager + Repeatable Card Editor, News CMS with multi-media ordering & preview, Site Settings, and Contact Inquiry Inbox if approved) to live JWT-protected Admin CRUD, Draft/Publish, Media Upload, and Audit Log REST APIs. |
| **Phase 4.7** | **Security, QA, CI Expansion & Deployment Handover Package** | Security checklist (JWT auth, RBAC, XSS, CSRF, upload, NoSQL injection), full responsive & CMS E2E regression, static Frontend & independent Express 5 Backend production builds, CI expansion (backend tests + frontend build), complete **Outsourcing Deployment Handover Documentation & Checklist** (§10.2), and formal Phase 4 Gate Review. |

---

## 12. Open Questions Requiring Project Owner Decisions

| # | Decision Topic | Status / Options to Decide | Architectural & Schedule Impact |
|---|---|---|---|
| **OQ-01** | **Deployment & Handover Responsibility Model** | **CONFIRMED DIRECTION:** Development team delivers complete application (React + Vite Frontend static build, independently deployable Node.js `24.x` + Express 5 REST API Backend, MongoDB integration, production build, testing, and deployment handover package) so the outsourcing team can deploy **without modifying application source code** and **without requiring container-based deployment**. **Outsourcing team** is responsible for server setup, production deployment, domain, DNS, and HTTPS configuration. *(Actual hosting provider and server environment remain `UNKNOWN` until confirmed by the outsourcing team.)* | **Direction locked for Phase 4.2–4.7.** Final hosting-specific environment parameters (exact server OS, reverse-proxy software, and HTTPS domain) will be documented as externalized `.env` / proxy settings once confirmed by the outsourcing team. |
| **OQ-02** | **Production MongoDB Environment** | MongoDB Atlas (managed cloud) vs. self-hosted MongoDB server? *(Not yet confirmed; must not be assumed.)* | Determines connection string format (`mongodb+srv://` vs. `mongodb://`), TLS requirements, backups, and IP allowlisting in handover documentation. |
| **OQ-03** | **Media Storage Strategy (Images & Videos)** | Cloud Object Storage (e.g., S3-compatible / object storage) vs. persistent local server disk volume? *(Not yet confirmed; Base64 in DB is forbidden per `ONMATCH_SYSTEM_ARCHITECTURE.md` §12.3.)* | Required before finalizing the production `MediaStorage` adapter and upload handover configuration. |
| **OQ-04** | **Admin Identity Provider & RBAC Roles (JWT Confirmed)** | **JWT is confirmed as the approved authentication mechanism** (JWT vs. Sessions vs. OAuth is closed; token storage, expiration, refresh-token rotation, cookie strategy, CSRF, and XSS protections will be specified in Phase 4.2 security design). **Remaining open decisions:** (a) Identity provider: Local Email + Password accounts vs. corporate SSO (Google Workspace / Microsoft Entra ID); (b) RBAC roles & permissions: single `Admin` role vs. `Super Admin` + `Editor` (Draft-only vs. Publisher). | Determines user provisioning/login flow (local credentials vs. SSO) and RBAC permission boundaries for Draft/Publish workflows. |
| **OQ-05** | **News CMS Workflow Details & Contact Inquiry Inbox Inclusion** | **News CMS and its previously approved multimedia features** (multi-image & video uploads, media reordering, slideshow settings, fullscreen lightbox, draft/published lifecycle) **remain in the intended CMS scope.** Open decisions: (a) Are additional News workflow features needed in Phase 4 (e.g., scheduled publish dates, category management, multi-step editor→approver review)? (b) Should the **Contact Inquiry Inbox** (persisting and reviewing `POST /api/v1/contact` submissions inside Admin CMS) be delivered in the same Phase 4 release or deferred to a follow-up release? | Defines final News workflow fields/states and whether `contact_inquiries` collection + Admin inbox UI enter Phase 4 sprint scope. |
| **OQ-06** | **Analytics & Store Stats Integration Decisions** | **Website page-view tracking remains a required system capability** (preserving `dataLayer` `page_view` tracking across public routes). Separate integration decisions to confirm: (a) When to activate the **GA4 / GTM container, PDPA Cookie Consent Banner, and Admin GA4 Data API dashboard**; (b) When to build **automated App Store / Google Play statistics ingestion** vs. allowing employees to manually update display stats (`downloads`, `rating`, `source`) in CMS during Phase 4. | Decouples core CMS delivery from external Google/Apple API credentials while keeping website page-view tracking intact. |
| **OQ-07** | **Repeatable Card Bounds & Product Theme Customization** | Should employees be allowed to customize `themeColor` per product, or remain locked to `#FFCA24`? Confirm min/max card counts (e.g., Features: 2–8; Core Benefits: 3; Mission Pillars: 4; Advantages Steps: 3 per audience). | Protects Phase 3 responsive layout integrity when editors add or remove cards. |
| **OQ-08** | **Content Editing Scope for `ContactPage` & `Footer`** | Confirm that Contact page details (email, phone, hours, intro copy) and Footer corporate details/legal links should be editable via a `Site Settings` screen in CMS. | Confirms which hardcoded fields to migrate in Phase 4.5. |

---

## Recommended Next Steps for Phase 4.2 — CMS Requirements & Architecture Approval

1. **Resolve Remaining Open Questions `OQ-02` through `OQ-08`** with the Project Owner in a confirmed Phase 4 decision log (noting the core stack—React + Vite, Node.js `24.x`, Express 5 REST API, MongoDB, JWT—and `OQ-01` deployment/handover responsibilities are confirmed, while actual hosting provider/server environment remain `UNKNOWN` pending outsourcing team confirmation).
2. **Author `ONMATCH-PH4-ARCH-SPEC` (Phase 4.2 Deliverable)** locking MongoDB collection schemas (`users`, `site_settings`, `landing_page`, `products`, `news_posts`, `audit_logs`, and `contact_inquiries` if approved), **Express 5 REST API** contracts, **JWT security design & RBAC model** (token storage, expiration, refresh rotation, cookie/CSRF/XSS protections), `MediaStorage` interface contract, **Admin CMS UI/UX Specification and Direct In-Project UI Implementation** plan (no separate Figma deliverable), and the Outsourcing Deployment Handover specification.
3. **Define Phase 4 Acceptance, Review & Security Gate Criteria** (including pre-backend Admin UI review gate, automated API tests, draft isolation checks, upload security checks, responsive preview parity, and deployment handover checklist).
4. **Obtain Formal Phase 4.2 Architecture Gate Sign-Off** before starting direct in-project Admin UI implementation (Phase 4.3) or Express 5 + MongoDB + JWT backend setup (Phase 4.4).
## 13. Post-Discovery Status and Roadmap Supersession

### 13.1 Purpose and Historical Record Preservation

This section records the approved status and updated Phase 4 delivery sequence following completion of the original Technical Discovery.

Sections 10–12 remain preserved as the historical discovery record, including the original proposed implementation sequence, open questions, and recommendations as documented at the time of the audit.

Where earlier sections refer to the former Phase 4.2–4.7 sequence, those references are historical planning proposals and are superseded by the current Phase 4 roadmap defined below. They must not be interpreted as the current approved delivery sequence or as evidence that unresolved decisions have been approved.

### 13.2 Current Phase 4 Governance Status

As of 2026-11-30:

| Phase | Deliverable | Current Status |
|---|---|---|
| Phase 4.1 | Technical Discovery Report (`ONMATCH-PH4-TECHNICAL-DISCOVERY`) | Completed |
| Phase 4.2 | Requirements Draft v0.5 (`ONMATCH-PH4-REQUIREMENTS-DRAFT`) | APPROVED — PROJECT OWNER APPROVED on 2026-11-30 (68 requirements: 37 Core, 18 Recommended, 10 Conditional Release 1, 3 Release 2) |
| Phase 4.2 (Companion) | Requirements Clarification 001 v0.1 (`ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001`) | APPROVED — PROJECT OWNER APPROVED on 2026-11-30 (CL-01 through CL-04 recorded; does not approve DEC-12 or any unresolved DEC) |
| Phase 4.3.1 | Solution Architecture v0.1 (`ONMATCH-PH4-SOLUTION-ARCHITECTURE`) | APPROVED — PROJECT OWNER APPROVED on 2026-11-30 (TR-OBS-01 and TR-OBS-02 acknowledged; applies strictly to Architecture v0.1) |
| Phase 4.3.2 | Detailed Technical Design v0.1 (`ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN`) | APPROVED — PROJECT OWNER APPROVED on 2026-11-30 (Formal Technical Review: APPROVE FOR PROJECT OWNER REVIEW; 0 remaining findings after TR-DTD-01–TR-DTD-06; Approval Checklist 9/9; Traceability 68/68; applies strictly to DTD v0.1) |

The approved Requirements v0.5 is the authoritative business and functional scope baseline for subsequent Phase 4 architecture and implementation planning.

Approval of Requirements v0.5, Clarification 001 v0.1, Solution Architecture v0.1, and Detailed Technical Design v0.1 does not automatically approve or resolve any unresolved DEC-01 through DEC-17 item, non-binding technical recommendation, or conditional release scope, and does not authorize implementation.

### 13.3 Current Decision Governance

The former discovery-level Open Questions OQ-02 through OQ-08 have been reorganized and expanded into the decision register contained in the approved Requirements v0.5, covering DEC-01 through DEC-17.

The current decision register is authoritative. Each decision remains unresolved unless separately confirmed through the applicable Project Owner or technical approval process.

OQ-01's deployment and handover responsibility direction remains confirmed: the development team prepares the application, production build, tests, and deployment handover documentation; the outsourcing team handles server setup, production deployment, domain, DNS, and HTTPS configuration.

The actual hosting provider and server environment remain unknown pending outsourcing-team confirmation.

### 13.4 Authentication and Security Status

JWT is the confirmed application authentication mechanism for protected Admin API access.

This confirmation does not constitute approval of the detailed JWT security or session policy. Token storage, access and refresh expiration, refresh-token rotation, revocation, cookie strategy, CSRF, and XSS controls remain subject to DEC-12 and the applicable security approval gate.

The identity provider and role/permission model remain subject to DEC-03 and DEC-04 respectively.

### 13.5 Current Architecture and Implementation Sequence

The current delivery sequence is:

1. Requirements v0.5, Requirements Clarification 001 v0.1, Solution Architecture v0.1, and Detailed Technical Design v0.1 are formally approved as the Phase 4 requirements and technical design baselines.
2. The next activity is a controlled Decision Resolution process for DEC-01 through DEC-17 (all of which remain TBD / [UNRESOLVED]).
3. Prioritize decisions that are hard gates or block production readiness, including:
   - DEC-03: Admin Identity Provider.
   - DEC-04: RBAC Roles and Permission Matrix.
   - DEC-12: JWT Security Architecture Policy.
   - DEC-02: Production Media Storage Target.
   - DEC-11: Production Media Upload Policy.
4. Record each resolved decision with its owner, options, impact, formal approval evidence, and affected requirements/design sections.
5. After relevant decisions are formally resolved, prepare an Implementation Plan and formal implementation authorization gate.
6. Actual implementation must not begin until the required decisions and implementation authorization have been formally approved.

Detailed database collection schemas, indexes, migration requirements, and REST request/response contracts belong to Phase 4.3.2 rather than being treated as approved implementation contracts in the original discovery report.

### 13.6 Supersession and Change Control

This addendum supersedes the former proposed Phase 4 roadmap and next-step sequencing in Sections 11–12, together with earlier Phase 4.2 planning references concerning architecture, JWT security, media storage, and upload policy.

Production media storage decisions are governed by DEC-02, while permitted media MIME types and upload size limits are governed by DEC-11. Neither decision is approved by this addendum.

It does not rewrite or invalidate the original technical findings, verified baseline observations, or confirmed project constraints documented in this report.

Any change to the approved Requirements v0.5 baseline must follow the applicable document revision and approval process. Unresolved decisions must not be silently converted into approved requirements or implementation commitments.