# ONMATCH Phase 4.3.1 — Solution Architecture Draft

## 1. Document Metadata and Governance

- **Document ID:** `ONMATCH-PH4-SOLUTION-ARCHITECTURE`
- **Version:** `0.1`
- **Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Date:** 2026-11-30
- **Approval Date:** 2026-11-30
- **Approver Role:** Project Owner
- **Technical Review Verdict:** `APPROVE WITH DOCUMENTED OBSERVATIONS` *(Acknowledged: `TR-OBS-01`, `TR-OBS-02`)*
- **Author Role:** Senior Software Architect & Technical Lead
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Inspected Repository Baseline:** Branch `main` @ `ae5f5071ed17c0d00ade6a9aff6727175bb6064d` (`docs: add Phase 4 technical discovery report`)
- **Authoritative Baseline Documents & References:**
  - [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) — **Phase 4.2 Requirements v0.5 (APPROVED by Project Owner — Authoritative Functional & Non-Functional Baseline)**
  - [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) — **Phase 4 Requirements Clarification 001 v0.1 (APPROVED by Project Owner on `2026-11-30`; supersedes outdated Phase 4.2 JWT/security references `CL-01`–`CL-04` without approving `DEC-12`)**
  - [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) — Phase 4.1 Technical Discovery & Stack Alignment (Verified Current-State Audit)
  - [ONMATCH-PH3-FINAL-GATE-REVIEW.md](../reports/ONMATCH-PH3-FINAL-GATE-REVIEW.md) — Phase 3 Closure & Responsive Parity Baseline
  - [ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.1.md](./ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.1.md) — Shared Product Page Template Baseline
  - [ONMATCH_DESIGN_TOKEN_SPEC.md](../design-system/ONMATCH_DESIGN_TOKEN_SPEC.md) — Design Token Specification (`ONMATCH-DTS-001` v1.1.0)
  - [ONMATCH_ANALYTICS_TRACKING_PLAN.md](../analytics/ONMATCH_ANALYTICS_TRACKING_PLAN.md) — Analytics Tracking Plan (`ONMATCH-TRK-001` v1.0.0)
  - [ONMATCH_SYSTEM_ARCHITECTURE.md](./ONMATCH_SYSTEM_ARCHITECTURE.md) — Legacy Ecosystem Reference (`ONMATCH-SYS-001` v1.3.0; see Reconciliation Note below)

### Governance & Scope Classification Rules

1. **Authoritative Precedence:** Where legacy ecosystem documentation ([ONMATCH_SYSTEM_ARCHITECTURE.md](./ONMATCH_SYSTEM_ARCHITECTURE.md) v1.3.0) mentions earlier options such as Next.js API routes, Redis caching, or Weeks 4–6 GA4/Store Stats workers, the formally approved **Phase 4.1 Stack Alignment** and **Phase 4.2 Requirements v0.5** take precedence (fixed stack: React + Vite, Node.js `24.x` + Express 5, MongoDB, REST API, JWT; single Express 5 + MongoDB runtime per `ASM-01`; GA4 & Store Stats decoupled under `DEC-06`).
2. **Current State vs. Proposed Architecture:** Throughout this document, verified current repository behavior is explicitly tagged **`[CURRENT STATE]`**, while Phase 4 target architecture is tagged **`[PROPOSED]`**.
3. **Requirement Tier Discipline:**
   - **Core Release 1 (`[CONFIRMED]` `Must`):** Mandatory architectural capabilities (`37` requirements in Requirements v0.5 §11.1).
   - **Recommended (`[RECOMMENDED]` `Should`):** Proposed engineering/UX controls (`18` requirements in §11.2) included as architectural design readiness, pending explicit approval.
   - **Conditional / Unresolved (`[UNRESOLVED]` / `TBD`):** Capabilities gated by `DEC-01`–`DEC-17` (`10` Conditional Release 1 + `3` Release 2 candidates in §11.3–§11.4). No unresolved decision is silently decided in this draft.
4. **Phase Boundary:** This document (`Phase 4.3.1`) defines the logical, runtime, security, media, and deployment architecture. Exact MongoDB collection schemas, indexes, and detailed REST request/response payload contracts are intentionally deferred to **Phase 4.3.2**.

---

## 2. Architecture Goals and Principles

### 2.1 Mandatory Fixed Technology Stack (Non-Negotiable)

| Architectural Layer | Locked Technology | Architectural Constraint |
|---|---|---|
| **Frontend Application** | **React + Vite** (`react ^19.3.1`, `vite ^8.3.8`, TypeScript) | Builds as static browser assets (`dist/`); zero server/database drivers bundled into browser output. |
| **Backend Runtime & Framework** | **Node.js `24.x` + Express 5** (TypeScript) | Independently deployable Backend REST API service (`server/`); runs directly on Node.js `24.x` without Docker. |
| **Database** | **MongoDB** (Official Node.js `mongodb` driver) | Sole persistent data store for CMS content, metadata, and auth state; production hosting model (`DEC-01`) remains `TBD`. |
| **API Style** | **REST API** (JSON over HTTP/HTTPS, versioned `/api/v1/*`) | Strict separation of public read-only routes vs. authenticated administrative routes. |
| **Authentication Mechanism** | **JWT** | Confirmed application auth mechanism; Identity Provider (`DEC-03`), RBAC (`DEC-04`), and token security design (`DEC-12`) remain explicit gates. |

### 2.2 Core Architectural Principles

1. **One Shared Product Page Template (`FR-006`, `FR-007`, `FR-008`):** Every product renders through the single shared `ProductTemplate` architecture preserved from Phase 2 Gate C and Phase 3 responsive QA (`1440px`–`375px`).
2. **Content-Not-Structure CMS (`FR-028`, `FR-029`):** Admin CMS implements **Existing Template + Pre-filled Content + Click to Edit + Live Preview** with structured repeatable-card editing and **no Drag & Drop page/widget builder**.
3. **Strict Server-Side Draft Isolation (`FR-026`, `FR-027`, `NFR-017`):** Public API endpoints enforce published-only filtering unconditionally on the server; unpublished drafts never leak to public pages or public responses.
4. **Direct In-Project Admin UI Review Before Backend Integration (`NFR-011`, `NFR-012`):** Admin CMS UI is designed and implemented directly inside the repository using unchanged ONMATCH tokens (`#20201e`, `#ffca24`, `Inter`, `Noto Sans Thai`) with no separate Figma deliverable, and must pass Project Owner review on clearly labeled mock data before backend API wiring.
5. **Independent Deployability & Outsourcing Handover (`FR-040`, `NFR-019`, `NFR-021`):** Frontend static assets and Backend Node.js `24.x` service build and deploy independently, **without Docker/Docker Compose**, **without automatic production deployment**, and **without requiring the outsourcing team to modify application source code**.
6. **Zero-Regression Public Experience (`NFR-014`, `FR-011`, `FR-036`):** Preserve Phase 3 responsive parity, keyboard/ARIA accessibility, placeholder Store URL protection, baseline mock statistics attribution, and Zero-PII client analytics tracking.
7. **Pluggable Infrastructure Boundaries (`DEC-01`, `DEC-02`, `DEC-03`):** Isolate database connectivity, media storage, and identity-provider verification behind clean internal interfaces so hosting-agnostic architecture and core development proceed cleanly without assuming an unconfirmed cloud vendor or server topology.

---

## 3. System Context

### 3.1 Actors and External Systems

| Actor / System | Role & Interaction with ONMATCH System | Scope Status |
|---|---|---|
| **Public Website Visitors** | Access Corporate Landing Page (`/`), published Product Detail Pages (`/products/:slug`), News slideshow & Fullscreen Lightbox, and Contact page (`/contact`) across Desktop, Tablet, and Mobile browsers. | Core (`[CONFIRMED]`) |
| **Internal ONMATCH Staff (Admin / CMS Users)** | Authenticate into isolated Admin CMS (`/admin/*`), edit pre-filled content fields, manage repeatable cards, upload/order News & product media, inspect multi-viewport Live Preview, save Drafts, and Publish/Unpublish content within approved permissions. | Core (`[CONFIRMED]`; roles `TBD — DEC-04`) |
| **Development & QA Team** | Builds Frontend, Backend REST API, MongoDB integration, tests, production builds, and outsourcing deployment handover documentation. | Core (`[CONFIRMED]`) |
| **Outsourcing Deployment Team** | Provisions hosting servers, MongoDB environment, reverse proxy, domain, DNS, HTTPS/TLS, and runtime environment variables; deploys production artifacts without modifying source code. | Core (`[CONFIRMED]`) |
| **Media Storage Target** | External object storage or persistent server storage volume accessed strictly through Backend `MediaStorage` abstraction. | Core interface (`[CONFIRMED]`); target **`TBD — DEC-02`** |
| **Client Analytics DataLayer (`window.dataLayer`)** | Receives Zero-PII `page_view` and confirmed public interaction events from public Frontend routes. | Core (`[CONFIRMED]`) |
| **Corporate Identity Provider (SSO)** | Optional enterprise IdP delegating employee authentication if Corporate SSO is chosen instead of Local Login. | Conditional (**`TBD — DEC-03`**) |
| **GTM / GA4 / Store APIs (Apple & Google)** | Optional tag container, PDPA Consent Mode v2, GA4 Data API, and App Store / Google Play stats ingestion. | Conditional (**`TBD — DEC-06`**) |
| **Email / Notification Service** | Optional SMTP/transactional mail provider if Contact inquiry alerts or self-service password reset emails are approved. | Conditional (**`TBD — DEC-10`, `DEC-14`**) |

### 3.2 System Context Diagram (`[PROPOSED]`)

```mermaid
flowchart LR
    Visitor["Public Website Visitor\n(Desktop / Tablet / Mobile Browser)"]
    Admin["Internal ONMATCH Staff\n(CMS User Browser)"]
    Outsource["Outsourcing Deployment Team\n(Infra, Proxy, Domain, DNS, HTTPS)"]

    subgraph Edge["Hosting-Agnostic Edge / Reverse Proxy (Managed by Outsourcing Team)"]
        Proxy["Reverse Proxy & Static Host\n• HTTPS / Domain / DNS\n• /api/* -> Backend\n• SPA Fallback -> Frontend"]
    end

    subgraph AppBoundary["ONMATCH Application (Delivered by Dev Team — No Docker)"]
        FE["Frontend SPA\n(React + Vite Static Build)\nPublic Site + Admin CMS (Separate Layout; Lazy Loading [RECOMMENDED])"]
        BE["Backend REST API\n(Node.js 24.x + Express 5)\nPublic, Auth (JWT) & Admin APIs"]
    end

    DB[("MongoDB\n(Target TBD: DEC-01)")]
    Media[("Media Storage\n(Target TBD: DEC-02)")]
    DataLayer["Browser window.dataLayer\n(Zero-PII Page-View & Events)"]
    SSO["Corporate SSO IdP\n(Conditional TBD: DEC-03)"]
    ExtAnalytics["GTM / GA4 / Store APIs\n(Conditional TBD: DEC-06)"]
    Mail["Email Service\n(Conditional TBD: DEC-10 / DEC-14)"]

    Visitor -->|"HTTPS"| Proxy
    Admin -->|"HTTPS"| Proxy
    Outsource -.->|"Configures & Deploys\n(Zero Source Edits)"| Edge
    Outsource -.->|"Runtime Env Vars"| BE

    Proxy -->|"Static Assets + index.html"| FE
    Proxy -->|"/api/v1/*"| BE
    FE -->|"REST JSON / Multipart\nvia /api/v1/*"| Proxy
    FE -->|"Zero-PII Events"| DataLayer

    BE -->|"Official MongoDB Driver"| DB
    BE -->|"MediaStorage Interface"| Media
    BE -.->|"If SSO Selected (DEC-03)"| SSO
    DataLayer -.->|"If GTM/GA4 Activated (DEC-06)"| ExtAnalytics
    BE -.->|"If Enabled (DEC-06)"| ExtAnalytics
    BE -.->|"If Approved (DEC-10 / DEC-14)"| Mail
```

---

## 4. High-Level System Architecture

### 4.1 Current State vs. Proposed State Summary

| Dimension | `[CURRENT STATE]` (Verified in Repository) | `[PROPOSED]` Phase 4 Architecture |
|---|---|---|
| **Runtime Topology** | Pure client-side React 19 + Vite 8 SPA (`src/`). No backend process, no HTTP server, no Vite `/api` proxy. | Independently deployable static Frontend build (`dist/`) + standalone Node.js `24.x` / Express 5 REST API (`server/dist/`) + MongoDB. |
| **Content Source** | Static TypeScript constants (`src/data/landing.ts`, `src/data/products.ts`) plus hardcoded JSX in `CorporateLandingPage.tsx`, `ContactPage.tsx`, and `Footer.tsx`. | Dynamic MongoDB-backed CMS content served through read-only Public REST APIs (`status === 'published'`), with static seed data retained strictly for initial DB seeding. |
| **Database Integration** | `mongodb ^7.9.0` sits unused in root `package.json`; local `mongod 8.2.0` is running; zero DB code or `.env` exists. | Move `mongodb` exclusively to `server/package.json`; Backend manages pooled `MongoClient` connection, indexes, and idempotent seed CLI. |
| **News Experience** | Legacy `NewsItem` (single `image?`/`videoUrl?`, no `media[]`, no `status`, text modal only). | Full multi-media `NewsPost` model (`media[]` with explicit `order`, slideshow hover pause/resume, Fullscreen Lightbox with Close & `Escape`, Draft/Published separation). |
| **Admin CMS & Auth** | `NOT FOUND` — no `/admin/*` routes, no login, no JWT, no RBAC, no upload pipeline. | Isolated `/admin/*` UI with a separate AdminLayout (direct in-project, mock-reviewable first); optional Lazy Loading is [RECOMMENDED] under NFR-008 connected to JWT-protected Express 5 Admin REST APIs & pluggable `MediaStorage`. |
| **Routing & Layout** | Manual `window.history.pushState` router in `src/App.tsx`; `<Navbar />` and `<Footer />` wrap every route unconditionally. | Separated `PublicLayout` vs. `AdminLayout`; lazy-loaded Admin bundle (`NFR-008` `[RECOMMENDED]`); reverse-proxy SPA fallback for `/products/:slug`, `/contact`, `/admin/*`. |

### 4.2 High-Level Logical Architecture Diagram (`[PROPOSED]`)

```text
┌───────────────────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND SPA (React 19 + Vite 8 + TS)                         │
│                    Static Build Artifact (dist/) — Build-Time Config                  │
├───────────────────────────────────────────┬───────────────────────────────────────────┤
│ Public Website Bundle                     │ Admin CMS Bundle (Code-Split / Lazy Loading [RECOMMENDED]*)     │
│ • PublicLayout (Navbar + Footer)          │ • AdminLayout (Isolated from Public UI)   │
│ • /                 CorporateLandingPage  │ • /admin/login        Auth Entry          │
│ • /products/:slug   ProductPage ->        │ • /admin              Dashboard / Home    │
│                     ProductTemplate       │ • /admin/landing      Click-to-Edit + LP  │
│ • /contact          ContactPage           │ • /admin/products     Catalog + Template  │
│ • News Slideshow & Fullscreen Lightbox    │ • /admin/news         Multi-Media CMS     │
│ • Zero-PII Analytics (src/analytics/gtm)  │ • /admin/media        Upload / Picker*    │
│                                           │ • Conditional Modules (DEC-05/08/09/13)   │
├───────────────────────────────────────────┴───────────────────────────────────────────┤
│           Frontend API Client Layer (Public API Client + Admin API Client)            │
└───────────────────┬───────────────────────────────────────────────┬───────────────────┘
                    │ HTTPS GET /api/v1/public/*                    │ HTTPS /api/v1/auth/* &
                    │ (plus conditional POST /public/contact)       │ /api/v1/admin/* (JWT)
                    ▼                                               ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│        BACKEND REST API SERVICE (Node.js 24.x + Express 5 + TypeScript, server/)      │
│      Independently Deployable Artifact (server/dist/) — Runtime Env Configuration     │
├───────────────────────────────────────────────────────────────────────────────────────┤
│ Cross-Cutting Middleware:                                                             │
│ • Security Headers*, CORS Allowlist*, Payload Size Cap*, Rate Limiter*                │
│ • Request Validation*, JWT Verification (401), RBAC Guard (403 — TBD DEC-04)          │
│ • Sanitized Operational Logging*, Centralized Error Handler                           │
├──────────────────────────┬───────────────────────────┬────────────────────────────────┤
│ Public API Module        │ Auth API Module           │ Admin CMS API Module           │
│ • GET /public/landing    │ • Login / Callback        │ • Landing Draft & Publish      │
│ • GET /public/products   │   (Local vs SSO: DEC-03)  │ • Products CRUD / Order / Pub  │
│ • GET /public/products/:s│ • Current User Lookup (Me)│ • News CRUD / Media / Pub      │
│ • GET /public/news       │ • Logout/Refresh/Revoke   │ • Media Upload & Metadata      │
│ • GET /public/news/:slug │   (Contract TBD — DEC-12) │ • Conditional Admin Endpoints  │
│ • GET /health            │                           │   (Settings/Inbox/Audit/Users) │
│ • Conditional: Contact   │                           │                                │
│   & Site Settings        │                           │                                │
├──────────────────────────┴───────────────────────────┴────────────────────────────────┤
│ Service & Domain Layer (Draft/Publish Rules, Validation, Media Orchestration, Auth)   │
├───────────────────────────────────────────┬───────────────────────────────────────────┤
│ MongoDB Repository Layer (Driver v7.x)    │ MediaStorage Interface (Pluggable)        │
└───────────────────┬───────────────────────┴───────────────────────┬───────────────────┘
                    ▼                                               ▼
┌───────────────────────────────────────┐       ┌───────────────────────────────────────┐
│           MongoDB Database            │       │        Media Storage Adapter          │
│  (Managed vs Self-Hosted: TBD DEC-01) │       │ • Local Dev Adapter                   │
│  • Landing, Products, News, Media,    │       │ • Production Adapter (TBD DEC-02)     │
│    Auth + Conditional Domains         │       │ • Zero Base64 stored in MongoDB       │
└───────────────────────────────────────┘       └───────────────────────────────────────┘
(* Denotes [RECOMMENDED] hardening/optimization pending explicit Project Owner sign-off)
```

---

## 5. Logical Component Architecture

Each logical subsystem below separates **Core Release 1 (`[CONFIRMED]`)**, **Recommended (`[RECOMMENDED]`)**, and **Conditional (`[UNRESOLVED]` / `TBD`)** responsibilities.

| Logical Component | Core Responsibilities (`[CONFIRMED]`) | Recommended / Conditional Extensions |
|---|---|---|
| **5.1 Public Website** |Renders the Landing Page (`/`), Shared Product Detail Pages (`/products/:slug`), and public Contact Page (`/contact`); Landing and Product content are sourced from published API responses, while Dynamic Contact/Footer Site Settings (`DEC-08`) and Contact Inquiry persistence (`DEC-05`/`DEC-10`) remain conditional; unifies Landing showcase, header selector, and footer product list around published products (`FR-001`–`FR-004`, `FR-006`); enforces placeholder Store URL protection & mock-stat attribution (`FR-011`); degrades safely on broken media (`FR-033`); preserves Phase 3 responsive & accessibility behavior (`NFR-014`). | `[RECOMMENDED]`: Clean empty states & `>=10` counter formatting (`FR-005`), graceful Backend outage fallback (`NFR-023`). `[UNRESOLVED]`: Dynamic Contact/Footer from Site Settings (`DEC-08`), SEO metadata (`DEC-17`). |
| **5.2 Admin CMS** | Dedicated `/admin/*` shell isolated from public chrome (`FR-022`), built directly in-project with ONMATCH tokens (`NFR-011`) and reviewable on mock data before backend wiring (`NFR-012`); implements **Existing Template + Pre-filled Content + Click to Edit + Live Preview** across Desktop (`1440px`), Tablet (`1024px`), and Mobile (`390px`) with zero Drag & Drop widget builder (`FR-028`, `FR-029`). | `[RECOMMENDED]`: Unsaved-change guardrails, validation messages, publish confirmations (`NFR-013`), Admin keyboard/contrast accessibility (`NFR-015`). `[UNRESOLVED]`: Site Settings UI (`DEC-08`), Inquiry Inbox UI (`DEC-05`/`DEC-10`), Audit Log Viewer (`DEC-09`), User Management UI (`DEC-13`). |
| **5.3 Authentication & Authorization** | JWT-based authentication protecting all administrative write/draft/media endpoints (`FR-023`); rejects missing, invalid, or expired JWTs with HTTP `401` (`FR-024`); externalizes JWT secrets strictly in Backend runtime config (`NFR-001`). | `[RECOMMENDED]`: Unauthenticated redirect + session-expiry protection for unsaved editor input (`FR-025`). `[UNRESOLVED]`: Identity Provider Local vs. SSO (`DEC-03`), Local password hashing & login rate-limiting (`NFR-002`), RBAC `403` role matrix (`DEC-04`), JWT storage/TTL/refresh/revocation/CSRF/XSS policy (`DEC-12`), provisioning/deactivation (`DEC-13`), password reset (`DEC-14`). |
| **5.4 Product Management** | CRUD for products on the single shared Product Page Template with pre-filled defaults, unique URL-safe slug, and display order (`FR-006`, `FR-007`); Add/Edit/Remove/Reorder repeatable cards (features, core benefits, role guide steps, audience benefit steps, videos) (`FR-008`); Draft/Publish/Unpublish lifecycle (`FR-026`, `FR-027`). | `[RECOMMENDED]`: Constrained ONMATCH icon picker + section visibility/nav-label toggles (`FR-009`), canonical `roleTabs` storage eliminating legacy duplicates (`FR-010`). `[UNRESOLVED]`: Min/max repeatable card bounds & `themeColor` editability (`DEC-07`), delete/archive/recovery (`DEC-15`), concurrent edit conflict handling (`DEC-16`). |
| **5.5 News Management** | Replaces legacy `NewsItem` with multi-media `NewsPost` (`FR-012`); supports multiple ordered images & videos per post (`FR-013`); public slideshow in saved order with hover pause & mouse-leave resume (`FR-014`); Fullscreen Lightbox supporting image/video playback dismissible via Close button & `Escape` (`FR-015`); published-only filtering & display ordering (`FR-016`); CMS create/edit/upload/reorder/preview/Draft/Publish/Unpublish (`FR-017`). | `[RECOMMENDED]`: Configurable auto-play interval, Prev/Next buttons, pagination indicators, mobile/tablet touch controls, required alt text, optional video thumbnails (`FR-045`). `[UNRESOLVED]`: Extra workflows like scheduled publish/category CRUD/editorial approval (`DEC-05`), archive/delete/recovery (`DEC-15`). |
| **5.6 Media Management** | Authenticated multipart upload for images & videos behind pluggable `MediaStorage` abstraction (`FR-030`); server-side MIME type & file-size validation (`FR-031`, `NFR-005`); stores canonical references and metadata only — **zero Base64 in MongoDB** (`FR-030`, `NFR-005`). | `[RECOMMENDED]`: Reusable Media Picker preventing deletion of assets referenced by published content (`FR-032`), magic-byte verification & SVG/HTML blocking (Requirements v0.5 §12). `[UNRESOLVED]`: Production storage target (`DEC-02`), exact size & format limits (`DEC-11`). |
| **5.7 Site Content Management** | Manages Corporate Landing Page sections (Hero, About, Mission, section headings) in Draft & Published states (`FR-001`–`FR-003`, `FR-026`–`FR-029`) while deriving Landing product showcase dynamically from published Products (`FR-004`). | `[UNRESOLVED]`: Site Settings for Contact page & Footer corporate/legal content (`FR-018`, `FR-019`, `DEC-08`); Contact Form backend persistence & Admin Inquiry Inbox (`FR-020`, `FR-021`, `DEC-05`, `DEC-10`); Audit Log recording & viewer (`FR-034`, `FR-035`, `DEC-09`); SEO/OG/canonical/sitemap/slug rules (`FR-044`, `DEC-17`). |
| **5.8 Analytics & Tracking** | Preserves client-side `page_view` tracking across **all** public routes (Landing, **Product Detail Pages** — fixing current gap — and Contact) plus confirmed public interaction events (`product_view`, `product_cta_click`, `store_click`, `contact_click`) in `window.dataLayer` with strict Zero-PII enforcement (`FR-036`, `NFR-007`) and suppression of `store_click` on placeholder Store URLs (`FR-011`). | `[UNRESOLVED]`: Contact `form_submit` event fired **only after confirmed backend persistence** (`FR-020`, `DEC-05`, `DEC-10`); GTM container, GA4 Measurement ID, PDPA Consent Banner (Consent Mode v2), Admin GA4 dashboard (`FR-037`, `DEC-06`); automated App Store/Google Play stats ingestion vs. manual CMS stats editing (`FR-038`, `DEC-06`). |

---

## 6. Frontend Architecture

### 6.1 Current State vs. Proposed React + Vite Application Structure

**`[CURRENT STATE]`:**
- `src/` contains flat public-only folders (`analytics/`, `components/`, `data/`, `pages/`, `services/`, `styles/`, `types/`, `utils/`).
- Root `package.json` includes `"mongodb": "^7.9.0"` (unused in `src/`), which must be relocated out of frontend dependencies (`NFR-019`).
- `vite.config.ts` has no `/api` dev proxy.

**`[PROPOSED]` Frontend Directory Layout (`src/`):**

```text
src/
├── main.tsx                     # Application bootstrap
├── App.tsx                      # Root router switching PublicLayout vs Lazy AdminLayout
├── shared/                      # (or repo-level shared/types/) Shared TypeScript DTO contracts
├── config/
│   └── env.ts                   # Build-time Vite env accessors (non-secret VITE_* only)
├── analytics/
│   └── gtm.ts                   # Zero-PII dataLayer dispatcher (add trackPageView to ProductPage)
├── services/
│   ├── httpClient.ts            # Base fetch wrapper (error normalization, auth header/cookie hook)
│   ├── publicApi.ts             # Public read-only endpoints (/api/v1/public/*)
│   ├── authApi.ts               # Auth lifecycle endpoints (/api/v1/auth/* — per DEC-03 / DEC-12)
│   └── adminApi.ts              # Protected CMS endpoints (/api/v1/admin/*) & media uploads
├── context/
│   ├── PublicDataContext.tsx    # Shared publishedProducts + landing/site state (single source of truth)
│   └── AuthContext.tsx          # Admin auth state, session check, expiry callback (Admin subtree only)
├── layouts/
│   ├── PublicLayout.tsx         # Preserved Navbar + <main> + Footer
│   └── AdminLayout.tsx          # Isolated Admin CMS shell (ONMATCH tokens, zero public header/footer)
├── components/                  # Existing public components + Click-to-Edit slot support
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── ProductTemplate.tsx      # Reused as both Public renderer & Admin Live Preview engine
│   ├── YellowUtilityStrip.tsx
│   ├── news/                    # [PROPOSED] Multi-media Slideshow + Fullscreen Lightbox
│   ├── cms/                     # [PROPOSED] EditableSlot wrapper (zero-overhead passthrough in public mode)
│   └── icons/ProductIcons.tsx
├── pages/
│   ├── CorporateLandingPage.tsx # Refactored to consume dynamic CMS data & publishedProducts
│   ├── ProductPage.tsx          # Fires trackPageView + renders ProductTemplate
│   └── ContactPage.tsx          # Preserves public UX; dynamic Site Settings & persistence gated on DEC-05/08/10
├── admin/                       # [PROPOSED] Lazy-loaded Admin CMS feature bundle (NFR-008)
│   ├── AdminRouter.tsx          # Protected route switcher inside /admin/*
│   ├── pages/                   # LoginPage, DashboardPage, LandingEditorPage, ProductManagerPage,
│   │                            # ProductEditorPage, NewsManagerPage, NewsEditorPage (+ conditional modules)
│   ├── components/              # LivePreviewFrame (1440/1024/390px), FieldInspector, RepeatableCardList,
│   │                            # MediaUploader / MediaPicker, DraftStatusBar, ConfirmDialog
│   └── mocks/                   # Clearly labeled Mock provider for Pre-Backend UI Review Gate (NFR-012)
├── data/                        # Preserved solely for reference/initial seed source & optional outage fallback
├── styles/                      # tokens.css (v1.1.0), global.css, components.css, admin.css
├── types/                       # product.ts, landing.ts, news.ts (NewsPost), analytics.ts, admin.ts
└── utils/                       # productAssets.ts, urlSafety.ts
```

### 6.2 Public and Admin Route Separation

- **`[CURRENT STATE]`:** `src/App.tsx` uses custom `window.history.pushState` routing and wraps all routes inside `<Navbar />` and `<Footer />`.
- **`[PROPOSED]` Routing Strategy:**
  - Preserve all existing public routes: `/`, `/products/:slug`, `/contact`, and hash navigation (`/#about`, `/#products`, `/#news`).
  - Isolate `/admin/*` (`/admin/login`, `/admin`, `/admin/landing`, `/admin/products`, `/admin/products/:id`, `/admin/news`, `/admin/news/:id`, plus conditional routes only if approved) behind `AdminLayout`, completely decoupled from public `<Navbar />` and `<Footer />` (`FR-022`).
  - Load the entire `/admin/*` subtree via `React.lazy()` + `<Suspense>` so public website visitors do not download Admin CMS editor code (`NFR-008` `[RECOMMENDED]`).
  - Whether to keep a lightweight custom router or adopt `react-router-dom` during implementation is an implementation detail, provided zero public navigation regressions occur (including hash scrolling and browser back/forward history).

### 6.3 Click-to-Edit + Live Preview Architecture (`FR-028`, `FR-029`)

- **Single Rendering Engine:** Both `<CorporateLandingPage />` and `<ProductTemplate />` accept an optional `editorMode` prop (defaulting to `false` on the public website).
- **`<EditableSlot>` Wrapper:** In public mode (`editorMode === false`), `<EditableSlot>` renders children directly with zero extra interactive chrome or visual alteration. In Admin preview mode (`editorMode === true`), clicking an editable text block, image, video, or repeatable card highlights the target slot and focuses the corresponding structured form control in the side inspector.
- **Multi-Viewport Live Preview:** Admin editors render the live component inside a viewport-switching container supporting **Desktop (`1440px`)**, **Tablet (`1024px`)**, and **Mobile (`390px`)** while reflecting unsaved Draft edits in real time before saving or publishing.
- **No Drag & Drop Widget Builder:** Drag/reorder controls are restricted strictly to **item ordering within approved repeatable lists** (product display order, repeatable card order, news post display order, and media item order within a news post).

### 6.4 API Communication Layer

- **Public Client (`publicApi.ts`):** Calls `GET /api/v1/public/landing`, `GET /api/v1/public/products`, `GET /api/v1/public/products/:slug`, `GET /api/v1/public/news`, and `GET /api/v1/public/news/:slug` (plus conditional `/api/v1/public/settings` and `POST /api/v1/public/contact` only if approved).
- **Admin Client (`adminApi.ts` & `authApi.ts`):** Calls `/api/v1/auth/*` and `/api/v1/admin/*`. Never falls back silently to static mock data on API errors.
- **Pre-Backend Review Mode (`NFR-012`):** During the Admin UI prototype review phase prior to backend integration, Admin screens run against an explicitly labeled in-memory Mock adapter with zero dead buttons and a visible *"MOCK PROTOTYPE MODE"* indicator, which swaps cleanly to `adminApi.ts` once approved.

### 6.5 State and Data Management

- **Public State (`PublicDataContext`):** Fetches `publishedProducts` once at app level and supplies the **single source of truth** to `<Navbar />`, `<Footer />`, and `<CorporateLandingPage />` product showcase — eliminating the verified dual-list drift between `landing.products.items` and `publishedProducts` (`FR-004`, `FR-006`).
- **Admin Editor State:** Local structured draft state per editor screen (`draftSnapshot`, `publishedSnapshot`, `selectedSlotPath`, `isDirty`, `saveState`), supporting real-time Live Preview updates, explicit **Save Draft**, **Publish**, and **Unpublish** actions without mutating public state until published.

### 6.6 Authentication State Handling

- `AuthContext` mounts only for the `/admin/*` subtree so public pages incur zero auth overhead.
- Unauthenticated navigation to protected `/admin/*` views redirects to `/admin/login` (`FR-025` `[RECOMMENDED]`) as a client-side UX guard only; it is not a security boundary. The Backend must independently enforce authentication and authorization on every protected API endpoint.
- On HTTP `401` during an active editing session, the API client surfaces an in-context re-authentication flow or preserves unsaved editor state in memory/prompt rather than silently discarding user input (`FR-025` `[RECOMMENDED]`).
- Exact client-side credential transport (e.g., `HttpOnly` cookie with `credentials: 'include'` + CSRF token vs. in-memory bearer token) remains **`TBD` pending `DEC-12`**.

### 6.7 Error and Loading Handling

- **Public Loading & 404:** Preserve clean Thai loading and 404 states (`ProductPage.tsx`, `App.tsx`).
- **Empty States (`FR-005` `[RECOMMENDED]`):** Render safe empty placeholders when zero published products or zero published news posts exist, and format multi-digit counters cleanly (`>= 10`).
- **Broken Media Degradation (`FR-033`):** Remove hardcoded cross-product `car-match` fallback URLs from `CorporateLandingPage.tsx`; broken images/videos degrade gracefully to neutral placeholders without borrowing another product's media.
- **Backend Outage Resilience (`NFR-023` `[RECOMMENDED]`):** Public pages handle temporary Backend unavailability with a clear fallback/error state without crashing or exposing draft content.

### 6.8 SPA Routing and Fallback Requirements

- Because the Frontend is a static SPA using History API paths (`/`, `/contact`, `/products/:slug`, `/admin/*`), the production web server / reverse proxy managed by the outsourcing team must rewrite non-file, non-`/api/*` requests to Frontend `index.html`.
- Requests matching `/api/*` must **never** fall back to `index.html`; they must be routed to the Express 5 Backend. Backend API errors must use JSON responses with appropriate HTTP status codes (`400`, `401`, `403`, `404`, `500`, etc.). If the Reverse Proxy cannot reach the Backend, it must return an appropriate upstream failure response (e.g., `502` or `503`) rather than the Frontend HTML.

---

## 7. Backend Architecture

### 7.1 Current State vs. Proposed Express 5 Service Structure

**`[CURRENT STATE]`:** Zero backend files, routes, middleware, or Express dependencies exist in the repository (`NOT FOUND`).

**`[PROPOSED]` Standalone Backend Layout (`server/`):**

```text
server/
├── package.json                 # Isolated backend dependencies (express@^5, mongodb, jwt, validator, etc.)
├── tsconfig.json                # Compiles server/src -> server/dist (Node.js 24.x ESM/CJS target)
├── .env.example                 # Secret-free documented runtime environment template
└── src/
    ├── index.ts                 # Process entrypoint (env validation, DB connect, HTTP listen, graceful shutdown)
    ├── app.ts                   # Express 5 app factory (middleware registration + route mounting; testable)
    ├── config/
    │   ├── env.ts               # Runtime environment loader & startup schema verification
    │   └── database.ts          # Official MongoDB driver connection lifecycle & ping helper
    ├── middleware/
    │   ├── authenticateJwt.ts   # Verifies JWT; rejects missing/invalid/expired tokens with HTTP 401
    │   ├── authorizeRole.ts     # Pluggable RBAC permission guard (403 — matrix TBD per DEC-04)
    │   ├── validateRequest.ts   # Request body/params/query schema validation & NoSQL-injection guard*
    │   ├── securityHeaders.ts   # Security headers, CORS allowlist, payload cap, rate limiting*
    │   ├── requestLogger.ts     # Structured request logger with secret/PII redaction*
    │   └── errorHandler.ts      # Centralized Express 5 error handler (consistent JSON error envelope)
    ├── modules/
    │   ├── health/              # GET /api/v1/health (service + MongoDB connectivity check)
    │   ├── auth/                # Auth routes, controller, service (IdP adapter per DEC-03; JWT per DEC-12)
    │   ├── landing/             # Public read + Admin Draft/Publish for Landing Page
    │   ├── products/            # Public published read + Admin CRUD/Reorder/Draft/Publish/Unpublish
    │   ├── news/                # Public published read + Admin NewsPost CRUD/Media Order/Publish/Unpublish
    │   ├── media/               # Upload route, MIME/size validator, MediaStorage interface & adapters
    │   └── conditional/         # Placeholder boundaries (implemented ONLY if approved):
    │                            #   settings (DEC-08), contact (DEC-05/10), audit (DEC-09),
    │                            #   users (DEC-13/14), seo (DEC-17), integrations (DEC-06)
    ├── storage/
    │   ├── MediaStorage.ts      # Pluggable storage interface
    │   └── localDevStorage.ts   # Local development storage adapter (production adapter TBD: DEC-02)
    └── scripts/
        └── seed.ts              # Idempotent baseline content seed (admin provisioning TBD per DEC-13; no hardcoded creds)
```

### 7.2 Layered Responsibilities

| Layer | Responsibility | Architectural Boundary |
|---|---|---|
| **Routes** | Declares versioned REST URL paths (`/api/v1/*`) and attaches auth, RBAC, upload, rate-limit, and validation middleware. | Zero business logic or database calls. |
| **Controllers** | Translates validated HTTP requests into service calls and formats standardized JSON responses and HTTP status codes. | Thin HTTP adapter; no direct MongoDB access. |
| **Services** | Implements domain rules: Draft vs. Published state transitions, slug uniqueness, display ordering, repeatable card bounds (`DEC-07`), placeholder URL checks, media validation/orchestration, and JWT/auth workflows. | Framework-agnostic domain logic; unit-testable. |
| **Repositories (Data Access)** | Encapsulates official MongoDB driver queries, projections, published-only filters, and atomic single-document updates. | Sole layer accessing MongoDB collections. |
| **Adapters** | Encapsulates external/infrastructure boundaries (`MediaStorage`, optional IdP verification `DEC-03`, optional email notifier `DEC-10`/`DEC-14`). | Swappable via runtime environment config without code edits. |
**Tracking Boundary (Core / Conditional):** Public `page_view` and approved public interaction events are emitted through the existing Frontend `dataLayer` dispatcher. Core Tracking does not require a dedicated Backend analytics ingestion API. GTM/GA4 integration, consent handling, store-stat integrations, and any server-side analytics ingestion remain subject to `DEC-06`.

### 7.3 Validation and Error Handling

- **Express 5 Native Async Error Propagation:** Express 5 forwards rejected `async` route/controller promises automatically to the centralized error handler.
- **Request Validation and Security Hardening (`NFR-003`, `NFR-004` `[RECOMMENDED]`):** When approved, write endpoints must validate payloads against strict schemas before entering services, strip unknown fields, reject MongoDB operator keys (`$`-prefixed keys) in untrusted inputs, restrict URLs to safe schemes (`https://` or relative `/`), and store CMS copy as structured plain text (zero raw HTML). Detailed request validation rules and error contracts are defined in Phase 4.3.2.
- **Consistent Error Envelope:** All errors return a sanitized JSON envelope (`{ error: { code, message, details? } }`) with appropriate HTTP codes (`400` validation, `401` auth failure, `403` forbidden per `DEC-04`, `404` not found, `409` duplicate slug/conflict, `413`/`415` upload limit/type rejection, `429` rate limit, `500`/`503` server/DB error) — never exposing internal stack traces, DB URIs, or secrets.

### 7.4 Authentication and Authorization Middleware

- **`authenticateJwt` (Core — `FR-023`, `FR-024`, `AC-05`):** Executes on every `/api/v1/admin/*` route (and protected `/api/v1/auth/*` routes). Once DEC-12 is formally approved, validates JWT signature, expiration, and required claims according to the approved JWT security policy; immediately rejects **missing JWT**, **invalid JWT**, or **expired JWT** with HTTP `401`. The authentication middleware implementation must not begin before both DEC-03 and DEC-12 approval gates are satisfied.
- **`authorizeRole` (Gated — `DEC-04`):** Evaluates authenticated user claims against the Project Owner-approved RBAC matrix, returning HTTP `403` for unauthorized actions once `DEC-04` is resolved.
- **CSRF / Cookie Guard (Gated — `DEC-12`):** Activated if `DEC-12` adopts cookie-based JWT/refresh transport.

### 7.5 Logging and Health Checks

- **Health Check (`FR-039`, `AC-12`):** `GET /api/v1/health` performs a lightweight server liveness check plus a bounded MongoDB `ping` command, returning HTTP `200` (`{ status: "ok", db: "connected" }`) or HTTP `503` (`{ status: "degraded", db: "disconnected" }`) without revealing credentials, hostnames, or stack traces.
- **Operational Logging (`NFR-022` `[RECOMMENDED]`):** Logs HTTP method, route, status code, latency, correlation ID, and sanitized error codes to stdout/stderr (hosting-agnostic), strictly redacting `Authorization` headers, cookies, JWTs, passwords, secrets, and contact-form PII.

---

## 8. Database Architecture Overview

> [!IMPORTANT]
> Per Phase 4.3.1 scope rules, this section defines **logical data domains, relationships, and ownership boundaries only**. Exact MongoDB collection schemas, field-level validation rules, and index specifications will be finalized in **Phase 4.3.2**.

**`[CURRENT STATE]`:** MongoDB Community Server `8.2.0` is installed locally and `mongodb ^7.9.0` is present in root `package.json`, but zero database connections, collections, schemas, migrations, or seed scripts exist in the repository (`NOT FOUND`).

### 8.1 Proposed Logical Data Domains

| Logical Domain | Scope Tier | Purpose & Key Logical Concepts (Schemas Deferred to Phase 4.3.2) |
|---|---|---|
| **Landing Page Content** | Core (`[CONFIRMED]`) | Singleton corporate landing document separating **Draft** and **Published** snapshots for Hero, About, Mission, and section headings (`FR-001`–`FR-003`, `FR-026`, `FR-027`). Does **not** duplicate product cards (derived from Products). |
| **Products** | Core (`[CONFIRMED]`) | Multi-product catalog documents powering the single shared Product Page Template, Landing showcase, header selector, and footer list (`FR-004`, `FR-006`–`FR-008`, `FR-011`). Stores unique slug, display order, Draft/Published separation, repeatable card groups, Store URLs, statistics attribution, and timestamps. |
| **News Posts** | Core (`[CONFIRMED]`) | Replaces legacy `NewsItem` with multi-media `NewsPost` documents containing content fields, ordered `image`/`video` media references, slideshow behavior, Draft/Published status, display order, and timestamps (`FR-012`–`FR-017`). |
| **Media Assets** | Core (`[CONFIRMED]`) | Stores media metadata (asset ID, media type, MIME type, byte size, canonical storage key/reference, uploader, timestamps, optional alt/thumbnail metadata) with **zero Base64 binary payloads** (`FR-030`, `FR-031`, `NFR-005`). |
| **Admin Identity & Auth State** | Core gate (`DEC-03`, `DEC-04`, `DEC-12`) | Provides the logical domain required for Core Admin Authentication. Identity attributes and credential representation (local credential hash or external SSO subject link) remain subject to `DEC-03`; role assignments to `DEC-04`; account provisioning and status to `DEC-13`; and any server-side refresh/revocation state to `DEC-12`. Exact fields and persistence requirements will be defined after the applicable decisions are approved in Phase 4.3.2. |
| **Site Settings** | Conditional (`[UNRESOLVED]` — `DEC-08`) | Singleton dynamic configuration for Contact page details, Footer corporate description, and Footer legal links (`FR-018`, `FR-019`). |
| **Contact Inquiries** | Conditional (`[UNRESOLVED]` — `DEC-05`, `DEC-10`) | Persisted public Contact form submissions, workflow status, and PDPA retention/deletion timestamps (`FR-020`, `FR-021`). |
| **Audit Logs** | Conditional (`[UNRESOLVED]` — `DEC-09`) | Append-only administrative mutation & authentication records (timestamp, actor, action, entity, sanitized summary — zero secrets/PII) (`FR-034`, `FR-035`). |
| **Store Stats History** | Conditional (`[UNRESOLVED]` — `DEC-06`) | Historical App Store / Google Play metrics and data-source attribution if automated ingestion is approved in Release 2 (`FR-038`). |

### 8.2 Logical Relationships and References

```mermaid
erDiagram
    ADMIN_IDENTITY ||--o{ MEDIA_ASSET : "uploads"
    ADMIN_IDENTITY ||--o{ AUDIT_LOG : "records (Conditional DEC-09)"
    LANDING_PAGE }o--o{ MEDIA_ASSET : "references canonical media"
    PRODUCT }o--o{ MEDIA_ASSET : "references canonical media"
    NEWS_POST }o--o{ MEDIA_ASSET : "orders multiple images & videos"
    PRODUCT ||--o{ STORE_STATS_HISTORY : "tracks (Conditional DEC-06)"
```

- **Single Source of Truth for Products:** Landing Page product cards, Header navigation dropdown/drawer, Footer product list, and `/products/:slug` pages all read from the **Products** domain (`status === 'published'`), eliminating legacy duplication.
- **Canonical Media Referencing:** Landing Page, Products, and News Posts reference stable Media Asset IDs rather than embedding binary data or relying on storage-specific URLs. The MediaStorage adapter resolves the appropriate delivery URL from the canonical asset reference, preserving storage portability and enabling reference-safe deletion checks (`FR-032` `[RECOMMENDED]`).

### 8.3 Data Ownership Boundaries

1. **Exclusive Backend Ownership:** Only the Express 5 Backend (`server/`) reads from or writes to MongoDB; the Frontend browser bundle has zero database drivers or credentials (`NFR-019`).
2. **Draft vs. Published Write Boundary:** Admin CMS edits write exclusively to Draft state until an explicit **Publish** command promotes validated Draft content to Published visibility (`FR-026`, `FR-027`, `NFR-017`).
3. **Production Database Target (`TBD — DEC-01`):** Managed cloud MongoDB vs. self-hosted MongoDB remains unresolved; the repository uses standard MongoDB connection strings injected via Backend runtime environment variables so both topologies work without source code edits.

---

## 9. Authentication and Security Architecture Overview

### 9.1 JWT-Based Authentication Flow (`FR-023`, `FR-024`, `DEC-03`, `DEC-12`)

**JWT is confirmed** as the application authentication mechanism. The identity-provider method (`DEC-03`) and token security mechanics (`DEC-12`) remain **`TBD`** and are explicitly decoupled at the Auth Service boundary:

1. **Branch A — If Local Email + Password Is Selected (`TBD — DEC-03`):**
   - Employee submits email and password from `/admin/login` over HTTPS to `/api/v1/auth/login`.
   - Backend verifies credentials using the local authentication mechanism and security controls approved for the selected identity model (`DEC-03`), including applicable `NFR-002` requirements, and verifies account active status (`DEC-13`).
   - Upon verification, Backend signs and issues JWT access tokens according to the JWT Security Policy to be formally approved under `DEC-12`.
2. **Branch B — If Corporate SSO Is Selected (`TBD — DEC-03`):**
   - `/admin/login` initiates sign-in by delegating authentication to the approved Corporate Identity Provider (e.g., OIDC/OAuth 2.0 protocol — exact provider/protocol `TBD`).
   - After IdP authentication, Backend validates the resulting IdP authentication response/token according to the approved integration protocol, maps the verified identity to an authorized ONMATCH admin account/role (`DEC-04`, `DEC-13`), and signs/issues application JWT access tokens according to the JWT Security Policy to be formally approved under `DEC-12`.
3. **Protected Request Verification (Both Branches — Core `FR-024`, `AC-05`):**
   - Once the applicable authentication decisions (`DEC-03` and `DEC-12`) are formally approved and Backend authentication implementation is authorized, every request to `/api/v1/admin/*` passes through `authenticateJwt`.
   - **Missing JWT**, **invalid JWT** (bad signature, malformed token, wrong claims), or **expired JWT** must be rejected with **HTTP `401`**, as required by Core (`FR-024`, `AC-05`). The exact verification policy and implementation remain gated by `DEC-12`.
   - Valid JWTs proceed to `authorizeRole` (`TBD — DEC-04`, returning **HTTP `403`** when role permissions deny the operation).
4. **Session Termination / Refresh (`TBD — DEC-12`):**
   - Exact JWT storage strategy (cookie vs. memory), access/refresh TTLs, refresh-token rotation/revocation, CSRF protection, and XSS mitigation require formal DEC-12 Security Architecture Approval before Backend authentication implementation begins.

### 9.2 Public vs. Protected API Boundaries

| API Namespace | Auth Required | Enforcement Boundary | Allowed Scope |
|---|---|---|---|
| `GET /api/v1/health` | Public (No JWT) | Read-only status only | Liveness + DB ping; zero secrets/stack traces (`FR-039`). |
| `GET /api/v1/public/*` | Public (No JWT) | Server-side `status === 'published'` filter (`NFR-017`) | Published Landing Page, Published Products (list & by slug), Published News Posts (+ Conditional Site Settings if `DEC-08`). Never returns Drafts. |
| `POST /api/v1/public/contact` | Public (No JWT) *(Conditional — `DEC-05`, `DEC-10`)* | Strict validation + rate limit + abuse protection | Implemented only if Contact persistence is approved (`FR-020`). |
| `/api/v1/auth/*` | Public login/callback; protected current-user lookup (`me`) | Rate-limited; protocol & token policy per `DEC-03` / `DEC-12` | Authentication initiation, verification, and current-user session lookup. Logout, token refresh, and revocation behavior and API contracts remain TBD pending DEC-12 approval. |
| `/api/v1/admin/*` | **Mandatory Valid JWT** (`401` on missing/invalid/expired) + RBAC (`403` per `DEC-04`) | Server-side Draft/Publish enforcement; additional strict schema validation and sanitization when approved (`NFR-003`, `NFR-004` [RECOMMENDED]) | Landing Draft/Publish, Product CRUD/Order/Publish, News CRUD/Media Order/Publish, Media Upload/Delete (+ Conditional Inbox/Settings/Audit/Users). |

### 9.3 Security Trust Boundaries

```text
[ Untrusted Zone: Public & Admin Browsers ]
   • Public bundle holds zero secrets (build-time non-secret config only)
   • Never trusted for draft filtering, role checks, or MIME validation
                    │  HTTPS (TLS terminated by Outsourcing Team)
                    ▼
[ Edge / Reverse Proxy Zone (Managed by Outsourcing Team) ]
   • Domain, DNS, HTTPS certificates, request forwarding (/api/* -> Backend)
   • Optional edge rate limiting / WAF
                    │  Internal HTTP/HTTPS
                    ▼
[ Backend API Trust Boundary (Node.js 24.x + Express 5) ]
   • Enforces approved input validation and URL validation controls when authorized (`NFR-003`, `NFR-004` [RECOMMENDED])
   • Enforces HTTP 401 on missing/invalid/expired JWT (FR-024) & RBAC 403 (DEC-04)
   • Enforces server-side published-only filtering (NFR-017)
   • Validates uploaded media MIME & size before storage (FR-031, NFR-005)
   • Loads secrets strictly from runtime environment variables (NFR-001)
                    │  Authenticated Connections
                    ▼
[ Protected Persistence Zone: MongoDB (DEC-01) & Media Storage (DEC-02) ]
   • Non-public network access; zero Base64 media in DB; redacted operational logs
```

### 9.4 Unresolved Security Decisions (`TBD`)

- **`DEC-03`:** Identity Provider — Local Email + Password vs. Corporate SSO (governs `NFR-002`, `FR-042`).
- **`DEC-04`:** RBAC Roles & Permission Matrix (governs `403` middleware & role-scoped UI controls).
- **`DEC-12`:** JWT Security Architecture Policy — token storage, access/refresh expiration, rotation/revocation, cookie flags, CSRF, and XSS controls (Formal DEC-12 Security Architecture Approval required before Backend authentication implementation).
- **`DEC-13`:** Admin Account Provisioning, Invitation & Deactivation (`FR-041`).
- **`DEC-14`:** Password Reset & Account Recovery if Local Login is selected (`FR-042`).

---

## 10. Media Architecture Overview

### 10.1 Upload Flow (`FR-030`, `FR-031`, `NFR-005`)

1. Authenticated CMS user selects one or more image/video files inside the Admin Editor (Landing, Product, News, or Media Picker).
2. Frontend submits `multipart/form-data` to the JWT-protected Backend upload endpoint (`POST /api/v1/admin/media`).
3. Backend validates JWT (`401`) and permissions (`DEC-04`), then validates file MIME type and byte size against policy limits (`DEC-11`) — plus recommended magic-byte inspection, UUID filename generation, and `.svg`/`.html` blocking (Requirements v0.5 §12).
4. Validated binary stream/buffer is written through the **`MediaStorage` abstraction interface** to the configured storage target.
5. Backend persists a lightweight **Media Asset metadata** record in MongoDB containing the canonical asset ID, storage key/reference, media type (`image` or `video`), MIME type, size, and timestamps — never storing Base64 media blobs or treating storage-specific delivery URLs as canonical identifiers.
6. Backend returns the canonical media descriptor so the Editor attaches it to the Draft content (including explicit `order` inside `NewsPost.media[]`) and renders it immediately in Live Preview.

### 10.2 Pluggable `MediaStorage` Abstraction (`DEC-02`)

```text
MediaService (Validation + Metadata + Reference Checks)
        │
        ▼
«interface» MediaStorage
  + upload(fileStream, metadata): Promise<StoredObjectRef>
  + delete(storageKey): Promise<void>
  + getPublicUrl(storageKey): string
        │
        ├── LocalDevMediaStorage     (Local development & dry-run verification)
        └── ProductionMediaStorage   (TBD — DEC-02: External Object Storage vs. Persistent Server Volume)
```

- **Storage Selection Boundary (`TBD — DEC-02`):** Switching between local server disk volume and S3-compatible/cloud object storage happens through runtime environment configuration and adapter binding — zero changes to Media controllers, CMS editors, or database documents.

### 10.3 Media Metadata & Reference Safety

- Metadata tracks canonical asset ID, storage key/reference, `type` (`image` / `video`), MIME type, file size, upload timestamp, and actor ID (plus optional `altText` / video `thumbnailUrl` per `FR-045` `[RECOMMENDED]`). Delivery URLs are resolved by the `MediaStorage` adapter and are not canonical asset identifiers.
- If `FR-032` (`[RECOMMENDED]`) is approved, deletion checks whether an asset is referenced by any Draft or Published Landing, Product, or News content before removing it from storage. An asset must not be physically deleted while any persisted content snapshot still references it.

### 10.4 Public Media Delivery

- Public pages load media using delivery URLs resolved by the Backend from canonical Media Asset IDs through the configured `MediaStorage` adapter (either external object storage/CDN or the persistent media directory depending on `DEC-02`).
- **Legacy Baseline Assets (`ASM-03`):** Existing static assets under `public/images/` and `public/videos/` remain available as baseline seeded asset URLs, while newly uploaded media uses the `MediaStorage` pipeline.
- **Delivery Resilience (`FR-033`, `NFR-010`):** Public components avoid eager full-video preloading (`preload="metadata"`), preserve responsive layout stability, and render clean fallbacks on load error without cross-product image leakage.
- **Unresolved Media Decisions (`TBD`):** Production storage target (`DEC-02`) and exact allowed file sizes & permitted image/video MIME formats (`DEC-11`).

---

## 11. Deployment and Runtime Architecture

### 11.1 Independent Build & Runtime Artifacts (`FR-040`, `NFR-019`, `NFR-021`)

No hosting provider, cloud vendor, server OS, or container runtime is assumed. **Docker / Docker Compose is explicitly excluded**, and **automatic production deployment is excluded**.

| Artifact | Source & Build Output | Runtime Requirement | Configuration Mechanism |
|---|---|---|---|
| **Frontend Static Build** | `src/` → `npm run build` → `dist/` (HTML, JS, CSS, static assets) | Any static web server / reverse proxy / CDN managed by outsourcing team | **Build-time configuration only** (non-secret `VITE_*` variables such as `VITE_API_BASE_URL`). Contains **zero secrets, JWT signing keys, DB credentials, or private API credentials**. Changing build-time values requires rebuilding `dist/`. |
| **Backend REST API Service** | `server/src/` → `npm run build` → `server/dist/` | Documented **Node.js `24.x`** runtime (process manager such as systemd / PM2 / host supervisor chosen by outsourcing team) | **Runtime environment variables only** (MongoDB URI, JWT signing/refresh secrets, port, CORS origin allowlist, media storage config, optional IdP/mail keys). Never embedded in source code, build artifacts, or secret-free `.env.example`. |

### 11.2 Hosting-Agnostic Routing & SPA Fallback Topology

```text
Incoming HTTPS Traffic (Domain / DNS / TLS configured by Outsourcing Team)
        │
        ▼
[ Reverse Proxy / Web Server (Provider & Software Chosen by Outsourcing Team) ]
   ├── Path matches `/api/*` (e.g., `/api/v1/*`)
   │     └── Proxy pass directly to Node.js 24.x + Express 5 Backend (`PORT`)
   │         (Preserve client IP / forwarded headers; NEVER rewrite to index.html)
   │
   ├── Path matches uploaded media route (ONLY if persistent server disk is chosen in DEC-02)
   │     └── Serve read-only uploaded media files with `X-Content-Type-Options: nosniff`
   │
   ├── Path matches static Frontend asset (`/assets/*`, `/images/*`, `/videos/*`)
   │     └── Serve directly from Frontend `dist/` (return 404 if missing)
   │
   └── All other application routes (`/`, `/contact`, `/products/:slug`, `/admin/*`)
         └── SPA fallback rewrite -> Frontend `dist/index.html` (HTTP 200)
```

### 11.3 Health Check & Operational Verification (`FR-039`, `AC-12`)

- **Endpoint:** `GET /api/v1/health`
- **Usage:** Outsourcing team verifies Backend startup and MongoDB connectivity immediately after deployment and during monitoring/rollback verification without needing database shell access or exposing internal secrets.

### 11.4 Deployment Handover Responsibility Boundary (`FR-040`, `NFR-018`)

| Responsibility Area | Development Team | Outsourcing Deployment Team |
|---|---|---|
| Application source code, tests, static Frontend build (`dist/`), Backend build (`server/dist/`) | **Owns** | Deploys **without modifying source code** |
| Secret-free `.env.example`, build-time vs. runtime configuration guide, Node.js `24.x` install/build/start commands | **Owns** | Supplies real production env values & runs documented startup |
| MongoDB database initialization, approved schema/index/migration/seed scripts & hosting-agnostic backup/restore/troubleshooting/rollback runbook | **Owns** (verified in local dry-run) | Provisions MongoDB host, executes setup/seed & schedules backups |
| Reverse-proxy routing specification (`/api/*` + SPA fallback) & post-deploy verification checklist | **Documents** | Configures server, reverse proxy, domain, DNS, HTTPS/TLS, and signs off checklist |
| Production server provisioning, OS hardening, domain registration, DNS records, HTTPS certificates, production deployment | Out of Scope | **Owns** |

---

## 12. Integration and Data Flow

### 12.1 Public Page Loading (Landing, Product Detail & News)

```mermaid
sequenceDiagram
    participant B as Public Browser (React SPA)
    participant P as Reverse Proxy / Static Host
    participant API as Express 5 Backend
    participant DB as MongoDB

    B->>P: GET / or /products/:slug
    P-->>B: Static dist/index.html + Public JS/CSS Bundle (Admin excluded*)
    B->>P: GET /api/v1/public/products & /api/v1/public/landing & /api/v1/public/news
    P->>API: Forward /api/v1/public/*
    API->>DB: Query strictly status === 'published' sorted by order/displayOrder
    DB-->>API: Published documents only (zero Drafts)
    API-->>B: 200 JSON (Published Landing, Products, NewsPosts)
    B->>B: Render PublicLayout + Shared ProductTemplate / Landing / News Slideshow
    B->>B: Push Zero-PII page_view (+ product_view on Product Detail) to window.dataLayer
```

### 12.2 Admin Login Flow (`DEC-03` & `DEC-12` Gated)

```mermaid
sequenceDiagram
    participant A as Admin Browser (/admin/login)
    participant API as Express 5 Auth Module
    participant IDP as Corporate SSO IdP (If DEC-03 = SSO)
    participant DB as MongoDB (Admin Identity)

    alt DEC-03 = Local Email + Password (TBD)
        A->>API: POST /api/v1/auth/login (email, password over HTTPS)
        API->>DB: Lookup active user & verify credentials using approved local authentication controls (DEC-03, applicable NFR-002 requirements)
        DB-->>API: Verified user + role (DEC-04)
    else DEC-03 = Corporate SSO (TBD)
        A->>IDP: Redirect / Authenticate via approved SSO protocol
        IDP-->>A: Return auth response/token
        A->>API: Submit IdP callback/token to /api/v1/auth/sso/callback
        API->>IDP: Validate response/token per approved protocol
        API->>DB: Resolve authorized ONMATCH user + role (DEC-04, DEC-13)
    end
    API-->>A: Issue JWT according to the Security Policy to be approved under DEC-12
    Note over A,API: Subsequent /api/v1/admin/* calls require valid JWT.<br/>Missing, invalid, or expired JWT -> HTTP 401 (FR-024).
```

### 12.3 Content Editing, Live Preview & Publishing Flow

1. **Load Draft:** Admin opens `/admin/landing`, `/admin/products/:id`, or `/admin/news/:id`; Frontend calls `GET /api/v1/admin/...` with JWT and loads current Draft (or Published baseline if no pending draft exists).
2. **Click-to-Edit & Live Preview:** Editor renders actual `<CorporateLandingPage />` or `<ProductTemplate />` in `editorMode` inside the viewport frame (`1440px` / `1024px` / `390px`). Clicking a field or repeatable card opens structured inspector controls and updates Live Preview instantaneously in browser memory.
3. **Save Draft:** Clicking **Save Draft** sends `PUT /api/v1/admin/.../draft` (JWT verified → applicable approved validation controls enforced → saved to Draft state with `updatedAt`). Public APIs continue serving the untouched Published version (`FR-026`, `NFR-017`).
4. **Publish / Unpublish:** Clicking **Publish** sends `POST /api/v1/admin/.../publish`, enforcing Core publish requirements and any additional approved validation controls before promoting Draft state to Published visibility with updated `publishedAt` and `updatedAt` timestamps (`FR-027`). Clicking **Unpublish** on a Product or News Post removes it from public API responses (`FR-027`).

### 12.4 Media Upload Flow

1. Admin triggers upload (`POST /api/v1/admin/media`, multipart) with JWT.
2. Express 5 middleware verifies JWT (`401`), enforces the authorization policy approved under `DEC-04`, and applies the approved file MIME-type and size limits under `DEC-11`, with server-side MIME-type and size validation required by Core (`FR-031`, `NFR-005`).
3. `MediaService` delegates binary persistence to the active `MediaStorage` adapter (`DEC-02`), stores metadata + canonical reference in MongoDB (**zero Base64**), and returns `{ id, type, url, mimeType, size }`.
4. Editor binds the returned canonical reference into the Draft content (e.g., `NewsPost.media[]` with explicit `order`) and saves/publishes via §12.3.

### 12.5 Analytics Event Flow (`FR-036`, `NFR-007`)

1. Public route navigation fires `trackPageView(...)` into `window.dataLayer` for **Landing Page (`/`)**, **Product Detail Pages (`/products/:slug`)**, and **Contact Page (`/contact`)** (remediating the current missing `trackPageView` on `ProductPage`/`ProductTemplate`).
2. User interactions fire confirmed Zero-PII events: `product_view`, `product_cta_click`, `store_click` (suppressed when `isPlaceholderStoreUrl(url)` is true per `FR-011`), and `contact_click`.
3. **Conditional Gate:** `form_submit` fires **only** after confirmed Backend persistence if `FR-020` (`DEC-05`, `DEC-10`) is approved. GTM container loading, PDPA Consent Mode v2 banner, Admin GA4 dashboard (`FR-037`), and automated Store Stats ingestion (`FR-038`) remain decoupled behind `DEC-06`.

---

## 13. Non-Functional Architecture Considerations

| Category | Core `[CONFIRMED]` Architectural Provisions | Recommended `[RECOMMENDED]` & Conditional `[UNRESOLVED]` Provisions |
|---|---|---|
| **Security** | Externalized Backend runtime JWT secrets (`NFR-001`); HTTP `401` on missing/invalid/expired JWT (`FR-024`); server-side MIME & size validation + zero Base64 in DB (`NFR-005`); Zero-PII analytics payloads (`NFR-007`); server-side published-only filtering (`NFR-017`). | `[RECOMMENDED]`: Schema validation & NoSQL injection prevention (`NFR-003`), XSS & safe URL scheme allowlisting (`NFR-004`), security headers/CORS/rate limiting/body caps (`NFR-006`). `[UNRESOLVED]`: Local password hashing & login rate limiting (`NFR-002`, `DEC-03`), RBAC (`DEC-04`), Formal DEC-12 Security Architecture Approval. |
| **Performance** | Shared template reuse avoids duplicate page components; static Frontend assets enable edge caching by outsourcing host. | `[RECOMMENDED]`: Lazy code-splitting of `/admin/*` away from public bundle (`NFR-008`), indexed MongoDB queries for deterministic public reads (`NFR-009`, `NFR-016`), non-eager video preloading (`NFR-010`). |
| **Reliability** | Strict server-side Draft isolation (`NFR-017`); broken-media graceful degradation without cross-product fallback (`FR-033`); hosting-agnostic backup/restore/rollback docs verified locally (`NFR-018`). | `[RECOMMENDED]`: Uniqueness & ordering DB indexes (`NFR-016`), graceful public Frontend degradation during temporary Backend outage without exposing drafts (`NFR-023`). `[UNRESOLVED]`: Soft-delete/archive recovery (`DEC-15`), concurrent edit conflict handling (`DEC-16`). |
| **Maintainability** | Isolated Frontend (`src/`) and Backend (`server/`) artifacts with zero DB drivers in browser builds (`NFR-019`); non-Docker hosting portability (`NFR-021`); direct in-project Admin UI using ONMATCH tokens (`NFR-011`) reviewed pre-backend (`NFR-012`); Phase 3 public accessibility preserved (`NFR-014`). | `[RECOMMENDED]`: Shared TypeScript DTO contracts; canonical `roleTabs` consolidation (`FR-010`); automated Backend API tests + Frontend build in GitHub Actions CI on Node.js `24.x` (`NFR-020`); Admin UI guardrails & accessibility (`NFR-013`, `NFR-015`). |
| **Scalability** | JWT-based API architecture with a single Express 5 + MongoDB runtime is designed to support corporate read-heavy traffic (`ASM-01`) and `< 50` internal CMS editors (`ASM-02`); exact session state and revocation behavior remain subject to `DEC-12`. | Pluggable `MediaStorage` (`DEC-02`) and externalized DB connection (`DEC-01`) allow horizontal Backend scaling or managed cloud storage/DB migration later without application refactoring; caching tier remains optional unless traffic/GA4 requirements change (`ASM-01`). |
| **Observability** | Lightweight `GET /api/v1/health` reporting service & MongoDB connectivity with zero secret disclosure (`FR-039`). | `[RECOMMENDED]`: Structured stdout/stderr operational logs redacting passwords, JWTs, secrets, and PII (`NFR-022`); no external SIEM required in Release 1 (`ASM-08`). `[UNRESOLVED]`: Audit Log module (`FR-034`, `FR-035`, `DEC-09`). |
| **Backup & Recovery** | Hosting-agnostic MongoDB and media backup, restore, troubleshooting, and release rollback runbooks delivered and locally dry-run verified prior to outsourcing handover (`FR-040`, `NFR-018`). | Exact provider-specific snapshot/backup commands finalize once `DEC-01` (DB target) and `DEC-02` (Media Storage target) are confirmed; content trash/version restore rules depend on `DEC-15`. |

---

## 14. Architecture Decisions and Open Questions

### 14.1 Confirmed Architectural Decisions (`[CONFIRMED]` — Locked Baseline)

| ID | Confirmed Decision | Architectural Enforcement |
|---|---|---|
| **AD-01** | Fixed stack: React + Vite, Node.js `24.x`, Express 5, MongoDB, REST API, JWT. | Locked across all layers; no alternative frameworks introduced. |
| **AD-02** | Independently deployable static Frontend build + standalone Backend service; **no Docker**; **no automatic production deployment**; zero source code edits by outsourcing team. | Separate `dist/` and `server/dist/` artifacts; Frontend build-time non-secret config vs. Backend runtime env vars. |
| **AD-03** | One shared Product Page Template; Existing Template + Pre-filled Content + Click to Edit + Live Preview; repeatable cards; no Drag & Drop widget builder. | `<ProductTemplate />` and `<CorporateLandingPage />` act as both public renderers and Admin Live Preview engine. |
| **AD-04** | Direct in-project Admin UI using ONMATCH tokens (`#20201e`, `#ffca24`, `Inter`, `Noto Sans Thai`), reviewed on mock data before backend integration; no separate Figma deliverable. | `/admin/*` built inside repo with isolated `AdminLayout` and mock review gate (`AC-07`, `NFR-012`). |
| **AD-05** | News CMS multi-media capabilities (multiple images & videos, explicit ordering, slideshow hover pause/resume, Fullscreen Lightbox Close/`Escape`, Draft/Published) are Core Release 1. | Replaces legacy `NewsItem` with `NewsPost` across Backend and Public/Admin Frontend. |
| **AD-06** | **Confirmed Core:** Zero Base64 media storage in MongoDB, pluggable `MediaStorage` abstraction, and Backend server-side media validation mechanisms (MIME type and file-size validation). **Unresolved (`DEC-11`):** Exact maximum upload size, exact permitted image MIME types, and exact permitted video MIME types remain `TBD`. | Enforced in Backend Media module (`FR-030`, `FR-031`, `NFR-005`); exact upload size limits and permitted image/video MIME allowlists remain gated by `DEC-11` (and production storage target by `DEC-02`) without assuming specific limits, allowlists, or additional restrictions. |
| **AD-07** | Website `page_view` and confirmed public interaction tracking remain Core with Zero-PII enforcement; GA4/Consent/Store Stats remain decoupled. | `src/analytics/gtm.ts` preserved and extended to fire `trackPageView` on Product Detail Pages. |

### 14.2 Unresolved Decisions Mapped from Approved Requirements v0.5 (`DEC-01` – `DEC-17`)

**None of the decisions below have been pre-decided in this draft.** Each item identifies the exact architecture details that depend on Project Owner or technical resolution.

| Decision ID | Topic | Status | Architecture Details Dependent on This Decision |
|---|---|---|---|
| **DEC-01** | **Production MongoDB Environment** (Managed cloud vs. self-hosted) | **`TBD` (`[UNRESOLVED]`)** | Does **not** block hosting-agnostic repository/driver design; determines production connection URI/TLS options, IP allowlisting, and managed vs. self-hosted backup/restore steps in handover docs. |
| **DEC-02** | **Production Media Storage Target** (External object storage vs. persistent local server volume) | **`TBD` (`[UNRESOLVED]`)** | Does **not** block `MediaStorage` interface or local dev adapter; determines production adapter implementation, runtime env keys, reverse-proxy media route vs. CDN URL, and media backup runbook. |
| **DEC-03** | **Admin Identity Provider** (Local Email + Password vs. Corporate SSO; JWT confirmed) | **`TBD` (`[UNRESOLVED]`)** | Determines the Auth Service identity verification path (local credential verification using secure password hashing vs. Corporate SSO Identity Provider authentication and token/assertion validation). When SSO is selected, the application must establish its own authenticated application session using the confirmed JWT architecture; SSO does not replace the application's JWT requirement. The selected identity provider, integration flow, account mapping, and Admin Login UI remain subject to DEC-03. Local-login password and recovery requirements (`NFR-002`, `FR-042`) apply only if Local Login is selected. Identity fields required in the Phase 4.3.2 user schema must support the selected identity model.|
| **DEC-04** | **RBAC Roles & Permission Matrix** (Single `Admin` vs. `Super Admin` + `Editor` vs. 3-tier) | **`TBD` (`[UNRESOLVED]`)** | Determines `authorizeRole` (`403`) middleware rules, publish/delete/user-management permission checks, and role-scoped visibility in Admin UI. |
| **DEC-05** | **News Extra Workflows & Contact Inquiry Release Scope** | **`TBD` (`[UNRESOLVED]`)** | Does **not** block Core News CMS, Slideshow, or Lightbox (`FR-012`–`FR-017`). Determines whether optional Advanced News Workflows (scheduled publish/category CRUD/approval states) enter News schema & UI, and whether `POST /api/v1/public/contact` persistence (`FR-020`) + Admin Inquiry Inbox (`FR-021`) enter Release 1. |
| **DEC-06** | **GA4 / Consent Banner & Automated Store Stats Timing** | **`TBD` (`[UNRESOLVED]`)** | Determines Release 2 phasing for GTM container, Consent Mode v2 banner, Admin GA4 proxy (`FR-037`), and automated Store Stats ingestion vs. manual CMS editing of `downloads`/`rating` (`FR-038`). |
| **DEC-07** | **Repeatable Card Bounds & Per-Product `themeColor`** | **`TBD` (`[UNRESOLVED]`)** | Does **not** block Core Shared Product Template, Product creation, Draft Save, or Core Publish. Determines future schema/UI min-max cardinality limits for repeatable cards (features, core benefits, mission pillars, role tabs, audience steps) and whether `themeColor` is editable or locked to `#ffca24`. |
| **DEC-08** | **Site Settings Scope (`ContactPage` & `Footer`)** | **`TBD` (`[UNRESOLVED]`)** | Determines whether Site Settings data domain, `GET /api/v1/public/settings`, `/api/v1/admin/settings`, and Admin Site Settings editor enter Release 1 (`FR-018`, `FR-019`). |
| **DEC-09** | **Audit Log Scope, Retention & Export Policy** | **`TBD` (`[UNRESOLVED]`)** | Determines whether Audit Log domain, write hooks on admin mutations/auth events, Admin Audit Log viewer, retention TTL/purge, and CSV export enter Release 1 (`FR-034`, `FR-035`). |
| **DEC-10** | **Contact Inquiry Notification, PDPA Retention & Deletion** | **`TBD` (`[UNRESOLVED]`)** | If Contact persistence (`DEC-05`) is approved, determines email notification adapter/env config, PDPA retention window, deletion/anonymization endpoints, and gating of `form_submit` dispatch (`FR-020`, `FR-021`). |
| **DEC-11** | **Media Upload Size & Format Policy** | **`TBD` (`[UNRESOLVED]`)** | Does **not** block Core Media Upload Architecture or its configurable validation boundary. Determines exact production max byte limits and permitted image/video MIME allowlist enforced in Backend upload middleware and Admin UI (`FR-031`, `NFR-005`). |
| **DEC-12** | **JWT Security Architecture Policy** | **`TBD` (`[UNRESOLVED]`)** | Formal DEC-12 Security Architecture Approval is mandatory before Backend authentication implementation begins (`FR-023`, `NFR-001`): token storage (`HttpOnly` cookie vs. memory), access/refresh TTLs, refresh-token rotation & revocation store, cookie flags, CSRF, and XSS controls. |
| **DEC-13** | **Admin Account Provisioning, Invitation & Deactivation** | **`TBD` (`[UNRESOLVED]`)** | Determines user creation flow (CLI seed vs. Super Admin creation vs. email invite) and immediate access-revocation mechanism when staff leave (`FR-041`). |
| **DEC-14** | **Password Reset & Recovery Flow (If Local Login Chosen)** | **`TBD` (`[UNRESOLVED]`)** | If `DEC-03` selects Local Login, determines self-service email reset (requiring mail provider) vs. Super Admin manual reset and lockout recovery rules (`FR-042`). |
| **DEC-15** | **Content Deletion, Archive & Recovery Policy** | **`TBD` (`[UNRESOLVED]`)** | Determines soft-delete/archive flags vs. hard-delete, recovery endpoints, retention window, and whether version rollback snapshots are included (`FR-043`). |
| **DEC-16** | **Concurrent Editing & Conflict Handling** | **`TBD` (`[UNRESOLVED]`)** | Determines optimistic version/ETag checks (`409 Conflict` + reload UI), advisory locks, or last-write-wins behavior on Draft saves (`FR-043`). |
| **DEC-17** | **SEO Metadata, Open Graph, Canonical URLs, Sitemap & Slug Rules** | **`TBD` (`[UNRESOLVED]`)** | Determines whether SEO fields, dynamic sitemap endpoint, and slug-immutability vs. redirect table enter Phase 4 (`FR-044`). |

### 14.3 Recommended Requirements Pending Scope Confirmation (`[RECOMMENDED]`)

The following `18` requirements from Requirements v0.5 §11.2 are architecturally supported by this design but remain **`[RECOMMENDED]` (not unconditional Core MVP)** until explicitly confirmed:
- **UX & Resilience (`9`):** `FR-005`, `FR-009`, `FR-010`, `FR-025`, `FR-032`, `FR-045`, `NFR-013`, `NFR-015`, `NFR-023`.
- **Engineering, Security, Performance & CI (`9`):** `NFR-003`, `NFR-004`, `NFR-006`, `NFR-008`, `NFR-009`, `NFR-010`, `NFR-016`, `NFR-020`, `NFR-022`.

---

## 15. Requirements Traceability

All identifiers below match **Requirements v0.5** verbatim (zero invented IDs).

| Architecture Component / Layer | Mapped FRs | Mapped NFRs | Mapped ACs | Governing DECs |
|---|---|---|---|---|
| **Public Website — Landing & Showcase** | `FR-001`–`FR-004` *(Core)*; `FR-005` *(Rec)* | `NFR-010` *(Rec)*, `NFR-014` *(Core)*, `NFR-017` *(Core)*, `NFR-023` *(Rec)* | `AC-01` *(Core)*, `AC-10` *(Core)*, `AC-18` *(Rec)* | — |
| **Public Website — Shared Product Template & Nav** | `FR-006`, `FR-011` *(Core)*; `FR-010` *(Rec)* | `NFR-014` *(Core)*, `NFR-017` *(Core)*, `NFR-023` *(Rec)* | `AC-02` *(Core)*, `AC-10` *(Core)*, `AC-18` *(Rec)* | — *(Core Template & Nav unblocked; future repeatable count bounds & `themeColor` editability/locking only: `DEC-07`)* |
| **Public Website — News Slideshow & Lightbox** | `FR-012`–`FR-016` *(Core)*; `FR-045` *(Rec)* | `NFR-010` *(Rec)*, `NFR-014` *(Core)*, `NFR-017` *(Core)* | `AC-03` *(Core)*, `AC-06` *(Core)*, `AC-18` *(Rec)* | — *(Core News CMS, Slideshow & Lightbox unconditional; optional Advanced News Workflows only: `DEC-05`)* |
| **Admin CMS Shell & Click-to-Edit Live Preview** | `FR-022`, `FR-026`–`FR-029` *(Core)*; `FR-025` *(Rec)* | `NFR-008` *(Rec)*, `NFR-011`, `NFR-012` *(Core)*; `NFR-013`, `NFR-015` *(Rec)* | `AC-06`, `AC-07` *(Core)*; `AC-17`, `AC-18` *(Rec)* | — |
| **Admin CMS — Product & News Management** | `FR-007`, `FR-008`, `FR-017` *(Core)*; `FR-009`, `FR-010`, `FR-045` *(Rec)*; `FR-043` *(Cond)* | `NFR-013` *(Rec)*, `NFR-016` *(Rec)*, `NFR-017` *(Core)* | `AC-02`, `AC-03`, `AC-06` *(Core)*; `AC-14` *(Cond)*; `AC-18` *(Rec)* | Optional Advanced News Workflows: `DEC-05`; future repeatable bounds/`themeColor` policy: `DEC-07`; conditional `FR-043` delete/archive/recovery: `DEC-15`; conditional `FR-043` Draft Save concurrency: `DEC-16` *(Core Product/News CMS & Core Draft/Publish/Unpublish unblocked)* |
| **Authentication & Authorization (JWT + RBAC)** | `FR-023`, `FR-024` *(Core)*; `FR-025` *(Rec)*; `FR-041`, `FR-042` *(Cond)* | `NFR-001` *(Core)*; `NFR-002` *(Cond)*; `NFR-006`, `NFR-022` *(Rec)* | `AC-05`, `AC-11` *(Core)*; `AC-13` *(Cond)*; `AC-17`, `AC-18` *(Rec)* | `DEC-03`, `DEC-04`, `DEC-12`, `DEC-13`, `DEC-14` |
| **Media Upload, Validation & Storage Abstraction** | `FR-030`, `FR-031`, `FR-033` *(Core)*; `FR-032` *(Rec)* | `NFR-005` *(Core)*; `NFR-010` *(Rec)* | `AC-08`, `AC-11` *(Core)*; `AC-17`, `AC-18` *(Rec)* | Core Media Architecture unblocked; prod storage target/config: `DEC-02`; exact prod upload limits & permitted formats: `DEC-11` *(conditional `FR-032` deletion: `DEC-15`)* |
| **Backend REST API Core, Validation & Health** | `FR-039` *(Core)* | `NFR-003`, `NFR-004`, `NFR-006`, `NFR-009`, `NFR-016`, `NFR-020`, `NFR-022` *(Rec)*; `NFR-017` *(Core)* | `AC-12` *(Core)*; `AC-17` *(Rec)* | Core API & Health Check unblocked; prod MongoDB environment config only: `DEC-01` |
| **Analytics & Page-View Tracking** | `FR-036` *(Core)*; `FR-037`, `FR-038` *(Cond)* | `NFR-007` *(Core)* | `AC-10`, `AC-11` *(Core)*; `AC-16` *(Cond)* | `DEC-06` |
| **Conditional Site Settings, Contact, Audit & SEO** | `FR-018`–`FR-021`, `FR-034`, `FR-035`, `FR-044` *(Cond)* | `NFR-003`, `NFR-004`, `NFR-006`, `NFR-022` *(Rec)* | `AC-04`, `AC-09`, `AC-15` *(Cond)* | `DEC-05`, `DEC-08`, `DEC-09`, `DEC-10`, `DEC-17` |
| **Deployment, Build Isolation & Handover** | `FR-039`, `FR-040` *(Core)* | `NFR-018`, `NFR-019`, `NFR-021` *(Core)*; `NFR-020` *(Rec)* | `AC-12` *(Core)*; `AC-17` *(Rec)* | Core Deployment Handover unblocked; prod DB/media provider config only: `DEC-01`, `DEC-02` |

---

## 16. Risks, Assumptions, and Constraints

### 16.1 Verified Conflicts Between Approved Requirements and Current Implementation

| Gap / Conflict ID | Verified `[CURRENT STATE]` Finding | Required Architectural Remediation |
|---|---|---|
| **GAP-01** | `ProductPage.tsx` and `ProductTemplate.tsx` do **not** call `trackPageView(...)` (only `trackProductView` is called in `ProductTemplate.tsx:80`). | Add `trackPageView('product_page', ..., product.slug)` on Product Detail Page load to satisfy `FR-036`, `AC-10`, and Design Constraint #7. |
| **GAP-02** | `ContactPage.tsx:37` fires `form_submit` to `window.dataLayer` after mock `console.log` success in `api.ts:89`. | Gate `form_submit` strictly on confirmed Backend persistence once `FR-020` (`DEC-05`, `DEC-10`) is approved; never fire fake persistence events. |
| **GAP-03** | `CorporateLandingPage.tsx` reads `content.products.items` (static `landing.ts`) instead of `publishedProducts` and falls back to hardcoded `/images/products/car-match/card.png` and `/videos/products/car-match/poster.png`. | Drive Landing showcase from `publishedProducts` (single source of truth) and remove cross-product fallback imagery (`FR-004`, `FR-033`). |
| **GAP-04** | `CorporateLandingPage.tsx` renders legacy `NewsItem` (single image/video, article text modal only, crashes on empty `news.items`, counter `0${n}` breaks at `>=10`) instead of `NewsPost`. | Implement the Core multi-media `NewsPost` slideshow (hover pause/resume) and Fullscreen Lightbox (Close & `Escape`) (`FR-012`–`FR-017`). Treat safe empty-state and counter handling enhancements associated with `FR-005` as `[RECOMMENDED]`, subject to explicit scope approval. |
| **GAP-05** | Hardcoded JSX copy & media in `CorporateLandingPage.tsx` (Hero background/CTA, About editorial blocks & hardcoded `10K+`/`98%`), `ContactPage.tsx` (100% hardcoded), and `Footer.tsx`. | Move Hero/About/Mission into dynamic Landing CMS data (`FR-001`–`FR-003`); move Contact/Footer into Site Settings if `DEC-08` is approved (`FR-018`–`FR-019`). |
| **GAP-06** | `src/App.tsx` unconditionally renders `<Navbar />` and `<Footer />` on every route and has no lazy code-splitting for Admin views. | Split `PublicLayout` vs. `AdminLayout` as required by the Admin route architecture (`FR-022`). Lazy-load `/admin/*` as a `[RECOMMENDED]` optimization, subject to explicit scope approval (`NFR-008`). |
| **GAP-07** | Root `package.json` includes `"mongodb": "^7.9.0"` alongside Frontend dependencies; `src/data/products.ts` duplicates `buyerGuideSteps`/`sellerGuideSteps` with `roleTabs`. | Isolate `mongodb` in `server/package.json` to preserve Frontend/Backend dependency separation (`NFR-019`). Canonicalize `roleTabs` as a `[RECOMMENDED]` data-consistency improvement, subject to explicit scope approval (`FR-010`). |
| **GAP-08** | Legacy `ONMATCH_SYSTEM_ARCHITECTURE.md` v1.3.0 references Next.js API, Redis, and Weeks 4–6 GA4/Store Stats workers. | Superseded for Phase 4 by approved Requirements v0.5 and this Solution Architecture (Express 5, MongoDB, no mandatory Redis in R1 per `ASM-01`, GA4/Store Stats conditional under `DEC-06`). |

### 16.2 Key Architectural Risks

| Risk ID | Risk Description | Architectural Mitigation |
|---|---|---|
| **ARCH-R1** | Starting Backend authentication implementation before formal `DEC-03`, `DEC-04`, and `DEC-12` approvals causes rework or security flaws. | Enforce hard architecture gates: complete Pre-Backend Admin UI Prototype (`NFR-012`) and Phase 4.3.2 design; block Backend authentication implementation until `DEC-03` and Formal `DEC-12` Security Architecture Approval are obtained; block role authorization implementation until `DEC-04` is approved. |
| **ARCH-R2** | Unbounded repeatable cards in Product Editor could break Phase 3 responsive grids (`3`-col benefits/advantages, `4`-col mission pillars). | Enforce safe card min/max bounds once confirmed under `DEC-07`, alongside responsive flex/grid wrapping guards. |
| **ARCH-R3** | Production deployment failure due to missing SPA fallback or misrouted `/api/*` proxy rules at outsourcing handoff. | Document exact reverse-proxy routing contract, build-time vs. runtime configuration guide, `GET /api/v1/health`, and local dry-run verification checklist (`FR-040`, `AC-12`). |
| **ARCH-R4** | Media storage mismatch between dev and production or oversized/malicious uploads (`DEC-02`, `DEC-11`). | Isolate storage behind `MediaStorage` interface, prohibit Base64 in MongoDB, and enforce strict server-side MIME/size validation before persistence. |

### 16.3 Baseline Assumptions (`ASM-01` – `ASM-08`)

This architecture aligns with baseline assumptions `ASM-01`–`ASM-08` from Requirements v0.5 §9 (with `ASM-06` clarified below to remain consistent with unresolved `DEC-13`):
- **`ASM-01`:** Single Express 5 + MongoDB deployment suffices for read-heavy corporate traffic without mandatory caching in Release 1.
- **`ASM-02`:** Small internal CMS user base (`< 50` staff) with low simultaneous edit frequency.
- **`ASM-03`:** Existing static files in `public/images/` and `public/videos/` remain baseline seeded assets while new uploads flow through `MediaStorage`.
- **`ASM-04`:** Content remains Thai primary with English eyebrows/labels; no full i18n language switcher in Release 1.
- **`ASM-05`:** Outsourcing production host provides Node.js `24.x`, compatible MongoDB, and reverse-proxy routing (`/api/*` + SPA fallback) without Docker.
- **`ASM-06`:** Initial Admin account provisioning must not rely on hardcoded credentials. The actual provisioning mechanism (environment-driven CLI seeding, Super Admin creation, or email invitation) remains subject to `DEC-13` and Project Owner confirmation.
- **`ASM-07`:** Product pages remain governed by the Phase 2 Gate C 8-section shared template structure.
- **`ASM-08`:** No external SIEM/log-shipping integration is required in Release 1.

### 16.4 Fixed Project Constraints

- React + Vite, Node.js `24.x`, Express 5, MongoDB, REST API, JWT — zero alternative technologies.
- No Docker / Docker Compose requirement; no automatic production deployment.
- Outsourcing team deploys without modifying application source code and owns server setup, domain, DNS, and HTTPS.
- Hosting provider and final server topology remain unconfirmed (`UNKNOWN`).
- Direct in-project Admin UI reviewed before backend integration; no separate Figma deliverable.
- One shared Product Page Template; Click-to-Edit + Live Preview; no Drag & Drop widget builder.

---

## 17. Architecture Review Checklist

Completed based on the Phase 4.3.1 Independent Technical Review (`APPROVE WITH DOCUMENTED OBSERVATIONS`) and Project Owner approval on `2026-11-30`:

- [x] **Stack & Constraints Alignment:** Confirmed React + Vite, Node.js `24.x` + Express 5, MongoDB, REST API, JWT, no Docker, no auto-deploy, and zero-source-edit outsourcing handover boundaries. *(Technical Review: `PASS`)*
- [x] **Current State vs. Target Separation:** Verified all 8 `GAP-01`–`GAP-08` findings accurately reflect the repository baseline (`main` @ `ae5f507`). *(Technical Review: `PASS`)*
- [x] **Frontend & Backend Decoupling:** Approved static `dist/` (non-secret build-time config) vs. standalone `server/dist/` (runtime env config) and relocation of `mongodb` out of root `package.json`. *(Technical Review: `PASS`)*
- [x] **Public vs. Admin Isolation:** Confirmed `PublicLayout` vs. `AdminLayout` separation and Click-to-Edit + Live Preview reuse of `<CorporateLandingPage />` and `<ProductTemplate />`. Treat lazy-loaded `/admin/*` as a `[RECOMMENDED]` optimization subject to explicit scope approval (`NFR-008`). *(Technical Review: `PASS`)*
- [x] **Security & Auth Gates:** Confirmed the Core requirement for JWT `401` enforcement (`missing`, `invalid`, `expired`); verified that Backend authentication implementation remains blocked until `DEC-03` (IdP) and `DEC-12` (JWT Security Architecture Policy) are formally approved, and that role authorization implementation remains gated by `DEC-04` (RBAC). *(Technical Review: `PASS`)*
- [x] **Media Abstraction:** Approved pluggable `MediaStorage` interface and zero-Base64 MongoDB rule while keeping `DEC-02` (storage target) and `DEC-11` (upload limits) open for confirmation. *(Technical Review: `PASS WITH OBSERVATION` — `TR-OBS-01`, `TR-OBS-02` acknowledged)*
- [x] **Scope Discipline:** Confirmed Conditional (`DEC-05`, `DEC-06`, `DEC-08`, `DEC-09`, `DEC-10`, `DEC-13`–`DEC-17`) and `[RECOMMENDED]` (`18` items) remain cleanly separated from unconditional Core Release 1. *(Technical Review: `PASS`)*
- [x] **Phase 4.3.2 Readiness:** Confirmed that the logical data domains (§8) and API boundaries (§9.2) provide a sufficient architectural baseline for Phase 4.3.2 to define concrete MongoDB collection schemas, indexes, and REST endpoint contracts. Detailed schemas and payloads remain subject to Phase 4.3.2 review and approval. *(Technical Review: `PASS`)*

---

## 18. Formal Approval Record

- **Document ID:** `ONMATCH-PH4-SOLUTION-ARCHITECTURE`
- **Approved Version:** `0.1`
- **Approval Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Approver Role:** Project Owner
- **Approval Date:** `2026-11-30`
- **Technical Review Verdict:** `APPROVE WITH DOCUMENTED OBSERVATIONS`
- **Acknowledged Non-Blocking Observations:**
  - **`TR-OBS-01` (Low):** §10.3 reference-safe media deletion aligns with `DEC-15` alongside `[RECOMMENDED]` `FR-032` (already reflected in §14.2 and §15).
  - **`TR-OBS-02` (Low):** §10.2 `MediaStorage.delete(storageKey)` remains dormant unless `FR-032` and `DEC-15` are formally approved; §12.4 `url` represents the adapter-resolved delivery URL rather than a canonical Media Asset ID.

### Governance Boundaries of This Approval

1. This approval applies **strictly** to `ONMATCH-PH4-SOLUTION-ARCHITECTURE` v0.1 as the Phase 4.3.1 Solution Architecture baseline.
2. This approval does **not** approve or resolve any unresolved decision in `DEC-01` through `DEC-17` (all remain `TBD` / `[UNRESOLVED]`).
3. This approval does **not** authorize application implementation.
4. This approval does **not** approve the separate Detailed Technical Design (`ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN` v0.1), which remains `DRAFT — PENDING TECHNICAL REVIEW`.
5. This approval does **not** alter the approved Requirements v0.5 (`ONMATCH-PH4-REQUIREMENTS-DRAFT`) or Clarification 001 v0.1 (`ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001`) baselines.