# ONMATCH Phase 4.2 — Requirements Draft (Dynamic Content & Admin CMS)

## 1. Document Metadata & Governance Status

- **Document ID:** `ONMATCH-PH4-REQUIREMENTS-DRAFT`
- **Version:** `0.5 (Approved Baseline)`
- **Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Date:** 2026-11-30
- **Approval Date:** 2026-11-30
- **Approver:** Project Owner
- **Author Role:** Senior Business Analyst, Software Architect & QA Lead
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Verified Baseline Commit:** `ae5f5071ed17c0d00ade6a9aff6727175bb6064d` (`main` — Phase 4.1 Technical Discovery completed; Phase 3 approved and closed)
- **Reference Baseline Documents:**
  - [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) (Phase 4.1 Discovery & Stack Alignment)
  - [ONMATCH-PH3-FINAL-GATE-REVIEW.md](../reports/ONMATCH-PH3-FINAL-GATE-REVIEW.md) (Phase 3 Closure Baseline)
  - [ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) (`ONMATCH-SYS-001` v1.3.0)
  - [ONMATCH_ANALYTICS_TRACKING_PLAN.md](../analytics/ONMATCH_ANALYTICS_TRACKING_PLAN.md) (`ONMATCH-TRK-001` v1.0.0)
  - [ONMATCH_DESIGN_TOKEN_SPEC.md](../design-system/ONMATCH_DESIGN_TOKEN_SPEC.md) (`ONMATCH-DTS-001` v1.1.0)
  - [ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.1.md](../architecture/ONMATCH_Phase_2_Shared_Product_Template_Refactoring_v2.1.md)

### Governance & Classification Invariants

To guarantee complete alignment across Requirements, Priority, Release Scope, Acceptance Criteria, and Traceability, this document enforces three mutually exclusive classification tiers:

| Tier | Status Tag | Allowed MoSCoW Priority | Release Bucket | Mapped AC Tier |
|---|---|---|---|---|
| **Core Confirmed** | **`[CONFIRMED]`** | **`Must`** | §11.1 Core Release 1 (Unconditional MVP) | §7.1 Core ACs (`AC-01`–`AC-03`, `AC-05`–`AC-08`, `AC-10`–`AC-12`) |
| **Proposed / Recommended** | **`[RECOMMENDED]`** | **`Should`** | §11.2 Recommended Additions (Pending Approval) | §7.2 Recommended ACs (`AC-17`, `AC-18`) |
| **Conditional / Unresolved** | **`[UNRESOLVED]`** | **`Should (Conditional — pending DEC-XX)`** or **`Could (Conditional — pending DEC-XX)`** | §11.3 Conditional Release 1 Candidates / §11.4 Release 2 | §7.3 Conditional ACs (`AC-04`, `AC-09`, `AC-13`–`AC-16`) |

- No `[RECOMMENDED]` or `[UNRESOLVED]` item is promoted to `[CONFIRMED]` or mandated through a Core AC.
- Where a `[CONFIRMED]` `Must` capability depends on an open policy or security gate (`DEC-02`, `DEC-03`, `DEC-04`, `DEC-07`, `DEC-11`, `DEC-12`, `DEC-15`), the confirmed capability resides in Core Release 1 while the pending decision acts as an explicit gate before provider-specific or policy-specific implementation begins.

---

## 2. Scope & Out-of-Scope

### 2.1 Mandatory Project Decisions — Fixed Baseline (`[CONFIRMED]`)

| Constraint Area | Confirmed Baseline (Do Not Change) |
|---|---|
| **Fixed Technology Stack** | Frontend: **React + Vite** (buildable as static assets); Runtime: **Node.js `24.x`**; Backend Framework: **Express 5**; API Architecture: **REST API**; Database: **MongoDB**; Authentication Mechanism: **JWT**. |
| **CMS Authoring Direction** | One shared Product Page Template across all products; employees edit content fields (text, images, videos) while keeping page structure and layout consistent; **Existing Template + Pre-filled Content + Click to Edit + Live Preview**; repeatable cards supported; **No Drag & Drop Widget Builder**. |
| **Admin UI/UX Delivery** | **Admin CMS UI/UX Specification and Direct In-Project UI Implementation** — no separate Figma deliverable. Admin UI is implemented directly inside the existing repository using the unchanged ONMATCH design system (`#20201e`, `#ffca24`, `Inter`, `Noto Sans Thai`) and must be **reviewed before backend integration**. |
| **Deployment & Handover Boundary** | **No Docker / Docker Compose requirement** and **no automatic production deployment**. Development team completes development, testing, production builds (static Frontend build + independently deployable Backend artifact), and deployment handover documentation so the outsourcing team can deploy **without modifying application source code**. **Outsourcing team** handles server setup, production deployment, domain, DNS, and HTTPS. |
| **Preserved Baselines** | Preserve Phase 2 Gate C Shared Product Template architecture (published-only visibility, dynamic product navigation links, placeholder store URL protection) and Phase 3 responsive parity (`1440px`–`375px`, `DD-01`–`DD-05`). |

### 2.2 Evaluated Business Capabilities (Core vs. Recommended vs. Conditional)

1. **Dynamic Corporate Landing Page (Core — `[CONFIRMED]`):** Replace hardcoded Landing Page content with CMS-managed content and dynamic published product listing.
2. **Product Catalog & Shared Product Detail Template (Core — `[CONFIRMED]`):** Manage products on the single shared Product Page Template with Click-to-Edit, Live Preview, and repeatable card editing (min/max bounds pending `DEC-07`).
3. **News / Posts Multimedia CMS (Core — `[CONFIRMED]`):** Implement the confirmed News capabilities: multiple images & videos per post, explicit media ordering, slideshow in saved order with hover pause & leave resume, click-to-open Fullscreen Lightbox dismissible via Close button & `Escape`, and Draft/Published separation. *(Additional slideshow/media UX enhancements are classified separately as `[RECOMMENDED]` in `FR-045`.)*
4. **JWT-Protected Admin Authentication (Core — `[CONFIRMED]` JWT):** Dedicated Admin area isolated from public chrome with JWT authentication protecting admin operations. Identity provider (`DEC-03`), RBAC (`DEC-04`), JWT security architecture (`DEC-12`), account provisioning (`DEC-13`), and password recovery (`DEC-14`) remain explicit implementation gates prior to backend auth implementation.
5. **Draft / Published Workflow & Live Preview (Core — `[CONFIRMED]` for Landing, Products, News):** Strict server-side Draft isolation and multi-viewport Live Preview for confirmed CMS content entities. Archive/delete/recovery (`DEC-15`) and concurrent edit handling (`DEC-16`) remain conditional.
6. **Media Upload & Storage Abstraction (Core — `[CONFIRMED]`):** Pluggable media storage abstraction with MIME/file-size validation and **no Base64 media storage in MongoDB** ([ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) §12.3); production storage target (`DEC-02`) and exact size/format limits (`DEC-11`) remain pending.
7. **Website Page-View & Public Interaction Tracking (Core — `[CONFIRMED]`):** Preserve client-side `page_view` and confirmed public interaction tracking with Zero-PII enforcement; Contact `form_submit` persistence tracking aligns conditionally with `FR-020` (`DEC-05`, `DEC-10`), and GA4/GTM container, PDPA Consent Banner, Admin GA4 dashboard, and automated Store Stats ingestion remain separate conditional decisions (`DEC-06`).
8. **Deployment Handover Readiness (Core — `[CONFIRMED]`):** Hosting-agnostic, non-Docker handover artifacts enabling outsourcing deployment with zero source code edits.
9. **Recommended Engineering, Security & UX Enhancements (Recommended — `[RECOMMENDED]`):** Empty-state handling, News slideshow/media UX extras (`FR-045`), icon/section picker, canonical guide-step storage, Media Picker library, session-expiry UX, public outage resilience (`NFR-023`), input/XSS/perimeter hardening, bundle splitting, indexed performance, automated CI tests, and sanitized logging — pending Project Owner approval.
10. **Site Settings — Contact & Footer CMS (Conditional — `[UNRESOLVED]` `DEC-08`):** Dynamic editing of corporate contact details, Footer brand text, and Footer legal links.
11. **Contact Form Persistence & Admin Inquiry Inbox (Conditional — `[UNRESOLVED]` `DEC-05`, `DEC-10`):** Storing public Contact submissions, inquiry inbox, email alerts, and PDPA retention/deletion rules.
12. **Audit Log (Conditional — `[UNRESOLVED]` `DEC-09`):** Recording and viewing CMS administrative actions subject to retention/export policy approval.
13. **SEO Metadata, Open Graph, Canonical URLs, Sitemap & Slug Rules (Conditional — `[UNRESOLVED]` `DEC-17`):** Dynamic SEO fields and slug-change redirect rules.

### 2.3 Explicitly Out-of-Scope (Phase 4)

- Drag & Drop page or widget builder (`[CONFIRMED]`).
- Separate Figma Admin CMS design deliverables (`[CONFIRMED]`).
- Docker, Docker Compose, or container orchestration as a deployment requirement (`[CONFIRMED]`).
- Automatic production deployment, server provisioning, domain registration, DNS setup, and HTTPS/TLS termination (outsourcing team responsibility) (`[CONFIRMED]`).
- Public consumer registration, consumer login, or transactional marketplace features.
- Full multi-language localization switcher across the site (unless approved as a separate change order).
- Fabricated or mock products/metrics presented as verified live data.

---

## 3. Stakeholders & User Roles

### 3.1 Stakeholders (`[CONFIRMED]`)

| Stakeholder | Role & Responsibility |
|---|---|
| **Project Owner** | Approves requirements, business policies (`DEC-01`–`DEC-17`), RBAC permissions, Security Architecture (`DEC-12`), pre-backend Admin UI review, and Phase 4 gate closure. |
| **Public Website Visitors** | Browse Corporate Landing Page, published Product Pages, News slideshow/lightbox, and Contact page across Desktop, Tablet, and Mobile. |
| **Internal ONMATCH Staff (CMS Users)** | Authenticate into Admin CMS, edit pre-filled content fields, manage repeatable cards and multimedia posts, preview live, and save/publish within approved permissions. |
| **Development & QA Team** | Completes requirements/architecture specification, direct in-project Admin UI, Backend REST API, database integration, testing, production builds, and outsourcing deployment handover package. |
| **Outsourcing Deployment Team** | Provisions target hosting environment, configures reverse proxy, domain, DNS, HTTPS, and environment variables, and deploys production artifacts without modifying application source code. |

### 3.2 Candidate CMS User Roles (`[UNRESOLVED]` — Pending `DEC-04`)

No roles or permission policies exist in the repository (`NOT FOUND`). Candidate models below are **non-binding proposals only**; exact roles and permissions must be decided by the Project Owner in `DEC-04`:

| Candidate Model | Summary of Proposed Permissions (`[UNRESOLVED]`) | Status |
|---|---|---|
| **Option A — Single `Admin` Role** | All authenticated staff share full CMS editing, media upload, publishing, settings, and account management permissions. | **`[UNRESOLVED]`** |
| **Option B — `Super Admin` + `Content Editor`** | `Super Admin` manages users/roles, settings, deletion/archiving, and audit logs; `Content Editor` edits Landing, Products, and News and uploads media (publish rights configurable). | **`[UNRESOLVED]`** |
| **Option C — 3-Tier (`Super Admin` / `Publisher` / `Editor`)** | Adds a mandatory Editor → Publisher review/approval step before drafts can be published live. | **`[UNRESOLVED]`** |

---

## 4. Functional Requirements (`FR-001` – `FR-045`)

> **Style Rule:** Functional requirements describe **observable system behavior** rather than internal filenames, TypeScript symbol names, database internals, or API route paths. Fixed technology-stack constraints are stated in Section 2.1, while non-binding engineering proposals live in **Section 12**.

### 4.1 Public Landing Page (`FR-001` – `FR-005`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-001** | The Public Landing Page Hero section shall render headline, tagline/eyebrow, subtitle, primary and secondary call-to-action labels/links, and hero imagery from published CMS data rather than hardcoded page copy. | **Must** | `[CONFIRMED]` |
| **FR-002** | The Public Landing Page About section shall render eyebrow, title, description, visual artwork, editorial narrative blocks, ecosystem highlight summary, statistics with data-source attribution, and commitment copy from published CMS data. | **Must** | `[CONFIRMED]` |
| **FR-003** | The Public Landing Page Mission section shall render eyebrow, title, description, and mission pillar items from published CMS data. | **Must** | `[CONFIRMED]` |
| **FR-004** | The Public Landing Page product showcase (product cards and Hero product tags) shall dynamically list published products in configured display order without relying on hardcoded fallback imagery from another product. | **Must** | `[CONFIRMED]` |
| **FR-005** | The Public Landing Page should render clean empty states without runtime errors when zero published products or zero published news posts exist, and format slide counters cleanly for `10` or more items. | **Should** | `[RECOMMENDED]` |

### 4.2 Product Listing & Shared Product Detail Template (`FR-006` – `FR-011`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-006** | All public Product Detail Pages shall render through the single shared Product Page Template using published CMS product content while preserving Phase 3 responsive behavior (`1440px`–`375px`), and published products shall be dynamically reflected in public product navigation surfaces (header product selector/drawer and global footer product list) preserved from Phase 2/3 baselines. | **Must** | `[CONFIRMED]` |
| **FR-007** | Authorized CMS users shall be able to create new products (initialized from pre-filled template defaults with a unique URL-safe slug), edit existing products, and reorder public product display order. *(Deletion, archive, and recovery policy is governed separately by `FR-043` / `DEC-15`.)* | **Must** | `[CONFIRMED]` |
| **FR-008** | Authorized CMS users shall be able to add, edit, remove, and reorder repeatable cards within a product (features, core benefits, role guide steps, audience benefit steps, and videos) while preserving consistent shared-template layout. *(Allowed min/max card bounds are pending `DEC-07`.)* | **Must** | `[CONFIRMED]` |
| **FR-009** | CMS product editing should provide a constrained icon selector backed by the approved ONMATCH product icon set and allow toggling approved product section visibility and navigation labels without altering template layout structure. | **Should** | `[RECOMMENDED]` |
| **FR-010** | Product content management should store role guide steps in a single canonical structure (eliminating legacy duplicate buyer/seller step data) while remaining backward-compatible with existing seed content. | **Should** | `[RECOMMENDED]` |
| **FR-011** | Public product pages shall preserve placeholder Store URL protection (unconfigured or placeholder store links render as non-navigable disabled "Coming Soon" badges and suppress store-click tracking) and preserve visible attribution whenever baseline mock statistics are displayed. *(Per-product theme color editability is pending `DEC-07`.)* | **Must** | `[CONFIRMED]` |

### 4.3 News / Posts CMS & Public Multimedia Experience (`FR-012` – `FR-017`, plus Recommended `FR-045`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-012** | The system shall replace the legacy single-media News representation with a multi-media News post capability storing title, category, summary, full content, ordered media items, slideshow behavior, draft/published status, display order, and publish/update timestamps. | **Must** | `[CONFIRMED]` |
| **FR-013** | Each News post shall support multiple images and videos with explicit media ordering, and the public News view shall display each post's media strictly in saved order. | **Must** | `[CONFIRMED]` |
| **FR-014** | The public News section shall present a post's ordered media as a slideshow that pauses on mouse hover and resumes when the mouse leaves. | **Must** | `[CONFIRMED]` |
| **FR-015** | Clicking any image or video in the public News slideshow shall open a Fullscreen Lightbox supporting image viewing and video playback, dismissible via a Close button and the `Escape` key. | **Must** | `[CONFIRMED]` |
| **FR-016** | The Public Website shall display only published News posts sorted by configured display order; draft posts shall never be returned by public APIs or rendered publicly. | **Must** | `[CONFIRMED]` |
| **FR-017** | Authorized CMS users shall be able to create and edit News posts, upload multiple supported images and videos per post, reorder media items within a post, reorder post display order, preview before publishing, save as Draft, and Publish/Unpublish News posts. *(Deletion/archive recovery is governed by `FR-043` / `DEC-15`; additional workflows such as scheduled publishing or editorial approval queues are pending `DEC-05`.)* | **Must** | `[CONFIRMED]` |

### 4.4 Contact Information, Footer Settings & Contact Form (`FR-018` – `FR-021`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-018** | *(Conditional — pending `DEC-08`)* If approved, corporate contact information and Footer details (Contact page intro, email, phone, business hours, address, privacy disclaimer, Footer brand description, and Footer legal links) shall be stored dynamically in Site Settings and rendered on the Contact page and global Footer. | **Should (Conditional — pending `DEC-08`)** | `[UNRESOLVED]` |
| **FR-019** | *(Conditional — pending `DEC-08`)* If approved, authorized CMS users shall be able to edit and publish Site Settings in the Admin CMS with preview verification across the Contact page and global Footer. | **Should (Conditional — pending `DEC-08`)** | `[UNRESOLVED]` |
| **FR-020** | *(Conditional — pending `DEC-05`, `DEC-10`)* If approved for live persistence, public Contact form submissions shall be validated and persisted by the Backend API with abuse protection, display clear Thai success/error feedback, dispatch the Zero-PII `form_submit` analytics event **only after confirmed backend persistence**, and comply with email-notification and PDPA retention/deletion rules decided in `DEC-10`. | **Should (Conditional — pending `DEC-05`, `DEC-10`)** | `[UNRESOLVED]` |
| **FR-021** | *(Conditional — pending `DEC-05`, `DEC-10`)* If included in the same release, an Admin Contact Inquiry Inbox shall allow authorized staff to view, filter, update status, and manage retention/deletion of submitted contact inquiries. | **Should (Conditional — pending `DEC-05`, `DEC-10`)** | `[UNRESOLVED]` |

### 4.5 Admin Authentication & Authorization (`FR-022` – `FR-025`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-022** | The application shall provide a dedicated Admin CMS interface visually and structurally separated from the public website navigation header and footer layout. | **Must** | `[CONFIRMED]` |
| **FR-023** | Administrative CMS access shall be authenticated using **JWT** to protect administrative operations. *(Implementation gates prior to backend auth work: Identity Provider in `DEC-03`; JWT token storage, expiration, refresh, revocation, CSRF, and XSS architecture in `DEC-12`; account provisioning in `DEC-13`; password recovery if local login in `DEC-14`.)* | **Must** | `[CONFIRMED]` |
| **FR-024** | All protected administrative API operations shall reject requests with a **missing, invalid, or expired JWT** by returning HTTP `401`. *(Multi-role `403` authorization rules remain gated by the Project Owner-approved RBAC matrix in `DEC-04`; JWT token storage, expiration policy, refresh, revocation, CSRF, and XSS decisions remain gated by `DEC-12`.)* | **Must** | `[CONFIRMED]` |
| **FR-025** | Unauthenticated navigation to protected Admin views should redirect cleanly to the Admin sign-in screen, and expired sessions should handle re-authentication gracefully without silent loss of unsaved editor input. | **Should** | `[RECOMMENDED]` |

### 4.6 Draft / Published Workflow & Live Preview (`FR-026` – `FR-029`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-026** | Confirmed Phase 4 CMS content entities (**Landing Page**, **Products**, and **News Posts**) shall maintain strict separation between **Draft** and **Published** states so in-progress edits never leak to public APIs or public pages until explicitly published. *(Site Settings is conditional scope pending `DEC-08` and has no mandated workflow until approved.)* | **Must** | `[CONFIRMED]` |
| **FR-027** | Authorized CMS users shall be able to Save as Draft and Publish changes for **Landing Page**, **Products**, and **News Posts**, as well as Unpublish eligible catalog/post records (**Products**, **News Posts**), tracking update and publish timestamps. *(Delete/archive/recovery rules are governed by `FR-043` / `DEC-15`; Discard Draft is proposed in Section 12.)* | **Must** | `[CONFIRMED]` |
| **FR-028** | Admin editors for Landing Page, Product Detail Pages, and News shall implement **Existing Template + Pre-filled Content + Click to Edit**: selecting an editable text, image, video, or repeatable card highlights the element and opens structured field controls without providing a Drag & Drop widget builder. | **Must** | `[CONFIRMED]` |
| **FR-029** | Admin editors shall provide **real-time Live Preview** rendering the actual public Landing Page and shared Product Page templates across Desktop (`1440px`), Tablet (`1024px`), and Mobile (`390px`) preview modes prior to publishing. | **Must** | `[CONFIRMED]` |

### 4.7 Media Upload & Management (`FR-030` – `FR-033`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-030** | Authenticated CMS users shall be able to upload supported image and video assets through an abstracted media storage layer that persists only canonical asset references and metadata rather than inline Base64 data in database records ([ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) §12.3). *(Production storage provider/target remains unresolved under `DEC-02`, without blocking hosting-agnostic interface design.)* | **Must** | `[CONFIRMED]` |
| **FR-031** | Media uploads shall validate file MIME type and file size before accepting files ([ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) §12.3) and reject disallowed files. *(Exact maximum file sizes and permitted format list remain unresolved under `DEC-11`; additional hardening such as magic-byte inspection and SVG blocking are proposed in Section 12.)* | **Must** | `[CONFIRMED]` |
| **FR-032** | CMS editors should provide a Media Picker enabling staff to upload new assets, reuse previously uploaded assets, and prevent accidental deletion of assets actively referenced by published content. | **Should** | `[RECOMMENDED]` |
| **FR-033** | Public pages shall degrade safely when any media asset fails to load without ever falling back to another product's imagery. | **Must** | `[CONFIRMED]` |

### 4.8 Audit Log (`FR-034` – `FR-035`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-034** | *(Conditional — pending `DEC-09`)* If approved, the backend shall record immutable audit log entries for administrative content mutations and authentication events, capturing timestamp, actor identity, action, entity type, entity ID, and sanitized summary (zero credentials/tokens). | **Should (Conditional — pending `DEC-09`)** | `[UNRESOLVED]` |
| **FR-035** | *(Conditional — pending `DEC-09`)* If approved, authorized admins shall be able to view and filter Audit Logs in the Admin CMS by entity, action, actor, and date range, adhering to approved retention and export policy (`DEC-09`). | **Should (Conditional — pending `DEC-09`)** | `[UNRESOLVED]` |

### 4.9 Analytics & Page-View Tracking (`FR-036` – `FR-038`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-036** | Website page-view tracking (`page_view`) and confirmed public interaction events (`product_view`, `product_cta_click`, `store_click`, `contact_click`) dispatched to the client analytics data layer shall remain operational across all public routes—including dynamically published CMS products—with strict Zero-PII enforcement. *(Contact `form_submit` event dispatch requires confirmed backend persistence and is therefore governed conditionally with `FR-020` under `DEC-05` and `DEC-10`; it shall not imply backend persistence when Contact persistence is not approved or implemented.)* | **Must** | `[CONFIRMED]` |
| **FR-037** | *(Conditional — pending `DEC-06`)* Activation of the live GTM container, GA4 Measurement ID, PDPA Cookie Consent Banner (Google Consent Mode v2), and Admin GA4 analytics dashboard shall be governed as a separate integration decision decoupled from Core Release 1 CMS editing. | **Could (Conditional — pending `DEC-06`)** | `[UNRESOLVED]` |
| **FR-038** | *(Conditional — pending `DEC-06`)* Automated App Store Connect & Google Play statistics ingestion shall be governed as a separate integration decision; whether employees may manually update product display stats (`downloads`, `rating`, `source`) in CMS during Phase 4 is pending `DEC-06`. | **Could (Conditional — pending `DEC-06`)** | `[UNRESOLVED]` |

### 4.10 Deployment Handover & Operational Readiness (`FR-039` – `FR-040`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-039** | The Backend service shall expose a lightweight health check capability verifying service availability and database connectivity without exposing secrets or internal stack traces, suitable for hosting-agnostic post-deployment checks. *(Candidate endpoint contract is proposed in Section 12.)* | **Must** | `[CONFIRMED]` |
| **FR-040** | The delivery package shall enable the outsourcing team to deploy the **static Frontend build** and the **independently deployable Backend artifact** **without modifying application source code** and **without requiring Docker/Docker Compose**, respecting clear configuration boundaries: **Frontend (React + Vite)** static assets use build-time configuration only, must never embed secrets, JWT signing keys, database credentials, or private API credentials, and may require rebuilding if build-time configuration changes; **Backend (Node.js `24.x` + Express 5)** receives sensitive configuration (database credentials, JWT signing secrets, media storage credentials) strictly at runtime via production environment variables (never embedded in source code or build artifacts), documented in a secret-free `.env.example`. Delivery includes hosting-agnostic handover documentation: documented Node.js `24.x` runtime, install/build/startup commands, `.env.example` & environment variable guide, database setup/migration/seed instructions, media storage configuration, SPA fallback & API routing requirements, health & post-deploy verification checks, backup/restore/troubleshooting/rollback procedures, and an outsourcing handover checklist. | **Must** | `[CONFIRMED]` |

### 4.11 Additional Conditional & Recommended Capabilities (`FR-041` – `FR-045`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **FR-041** | *(Conditional — pending `DEC-03`, `DEC-13`)* Admin account lifecycle management covering initial admin bootstrap, user provisioning/invitation, role assignment (`DEC-04`), and account deactivation/access revocation when staff leave. | **Should (Conditional — pending `DEC-03`, `DEC-13`)** | `[UNRESOLVED]` |
| **FR-042** | *(Conditional — pending `DEC-03`, `DEC-14`)* If Local Email + Password login is selected in `DEC-03`, a secure password reset and account recovery workflow shall be provided according to the approved policy in `DEC-14`. | **Should (Conditional — pending `DEC-03`, `DEC-14`)** | `[UNRESOLVED]` |
| **FR-043** | *(Conditional — pending `DEC-15`, `DEC-16`)* Content lifecycle safeguards governing soft-delete/archive/recovery rules (`DEC-15`) and concurrent edit conflict handling when two users edit the same draft (`DEC-16`). | **Should (Conditional — pending `DEC-15`, `DEC-16`)** | `[UNRESOLVED]` |
| **FR-044** | *(Conditional — pending `DEC-17`)* SEO management supporting editable page/product metadata (meta title, meta description, Open Graph tags), canonical URLs, dynamic sitemap generation, and safe slug-change/redirect rules. | **Could (Conditional — pending `DEC-17`)** | `[UNRESOLVED]` |
| **FR-045** | **Recommended News Slideshow & Media UX Enhancements:** Public News slideshows and authoring should additionally support configurable auto-play intervals, Previous/Next buttons, pagination indicators, dedicated touch controls on Mobile/Tablet viewports, required image/video alternative text fields, and optional video thumbnail configuration. | **Should** | `[RECOMMENDED]` |

---

## 5. Non-Functional Requirements (`NFR-001` – `NFR-023`)

> **Classification Rule:** Only confirmed baseline constraints carry `Must [CONFIRMED]` and enter Core Release 1. Proposed engineering controls carry `Should [RECOMMENDED]`, and decision-dependent security/policy controls carry `Should (Conditional) [UNRESOLVED]`. Implementation-specific libraries and structures live exclusively in **Section 12**.

### 5.1 Security (`NFR-001` – `NFR-007`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **NFR-001** | **JWT Secret Externalization & Security Sign-Off Gate:** All JWT signing secrets shall be loaded strictly from external environment configuration (never committed to source control). Token storage, expiration, refresh-token rotation/revocation, cookie strategy, CSRF, and XSS architecture remain gated on formal Phase 4.2 Security Architecture Sign-Off (`DEC-12`) prior to backend auth implementation. | **Must** | `[CONFIRMED]` |
| **NFR-002** | **Local Credential Hashing & Login Abuse Protection:** *(Conditional — pending `DEC-03`)* If Local Email + Password authentication is approved in `DEC-03`, passwords shall be stored using strong salted one-way password hashing (never plaintext or reversible encryption) and login endpoints shall enforce brute-force rate limiting. | **Should (Conditional — pending `DEC-03`)** | `[UNRESOLVED]` |
| **NFR-003** | **Input Validation & Injection Prevention:** All REST API inputs should undergo strict server-side schema validation rejecting malformed payloads and NoSQL query-operator injection prior to database execution. | **Should** | `[RECOMMENDED]` |
| **NFR-004** | **XSS & Safe URL Validation:** CMS text fields should be stored and rendered safely without raw HTML injection, and CMS-managed URLs should be restricted to safe URL schemes (`https://` or relative `/`), rejecting executable schemes (`javascript:`, `data:`). | **Should** | `[RECOMMENDED]` |
| **NFR-005** | **Media Upload Validation & Zero Base64 in Database:** Media uploads shall enforce server-side MIME type and file-size validation ([ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) §12.3; exact limits pending `DEC-11`) and store zero Base64 media blobs in database records. *(Additional upload hardening controls are proposed in Section 12.)* | **Must** | `[CONFIRMED]` |
| **NFR-006** | **API Perimeter Hardening:** The Backend service should apply standard HTTP security headers, environment-configured origin allowlists, request payload size caps, and rate limiting on authentication and public write endpoints. | **Should** | `[RECOMMENDED]` |
| **NFR-007** | **Analytics Zero-PII Protection:** Zero PII (name, email, phone, company, message) shall be transmitted into the client analytics data layer ([ONMATCH_SYSTEM_ARCHITECTURE.md](../architecture/ONMATCH_SYSTEM_ARCHITECTURE.md) §7.2). *(Contact inquiry PDPA storage retention & deletion rules are separately governed by `DEC-10` under `FR-020`.)* | **Must** | `[CONFIRMED]` |

### 5.2 Performance (`NFR-008` – `NFR-010`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **NFR-008** | **Public Bundle Isolation:** Admin CMS UI code and editor dependencies should be code-split from the public website bundle so public visitors do not download Admin CMS scripts. | **Should** | `[RECOMMENDED]` |
| **NFR-009** | **Public Content Responsiveness:** Public content read operations should use indexed database queries to sustain responsive page loads under normal corporate traffic. *(Candidate numeric SLA targets are proposed in Section 12.)* | **Should** | `[RECOMMENDED]` |
| **NFR-010** | **Media Delivery Efficiency:** Public image and video rendering should avoid eager full-video preloading on initial page load and preserve responsive layout stability without horizontal overflow. | **Should** | `[RECOMMENDED]` |

### 5.3 Usability & Design System Consistency (`NFR-011` – `NFR-013`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **NFR-011** | **ONMATCH Design System Consistency:** The in-project Admin CMS UI shall use the unchanged ONMATCH design system—Charcoal (`#20201e`), Brand Yellow (`#ffca24`), `Inter`, and `Noto Sans Thai`—with no separate Figma deliverable. | **Must** | `[CONFIRMED]` |
| **NFR-012** | **Pre-Backend Admin UI Reviewability:** The in-project Admin CMS UI prototype (backed by clearly labeled Mock data with zero dead buttons) shall be reviewed and approved by the Project Owner prior to backend integration. | **Must** | `[CONFIRMED]` |
| **NFR-013** | **Editor Safety & Validation Feedback:** Admin forms should provide clear validation feedback, unsaved-change warnings before navigation, and confirmation dialogs before live-publishing or destructive actions. | **Should** | `[RECOMMENDED]` |

### 5.4 Accessibility (`NFR-014` – `NFR-015`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **NFR-014** | **Public Accessibility Preservation:** All Phase 3 public accessibility behaviors (keyboard navigation, `Escape` dismissal for drawers and News Lightbox, ARIA states, `44×44px` mobile touch targets) shall be preserved without regression. | **Must** | `[CONFIRMED]` |
| **NFR-015** | **Admin UI Accessibility:** Admin forms, buttons, modals, and preview controls should support keyboard navigation, visible focus indicators, accessible labels, and readable color contrast. | **Should** | `[RECOMMENDED]` |

### 5.5 Reliability & Data Integrity (`NFR-016` – `NFR-018`, plus Appended `NFR-023`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **NFR-016** | **Database Integrity & Indexing:** Database collections should enforce uniqueness constraints (such as unique product slugs and user emails) and query indexes for deterministic public ordering. | **Should** | `[RECOMMENDED]` |
| **NFR-017** | **Server-Side Draft Isolation:** Public APIs shall enforce published-only visibility strictly on the server so draft or unpublished content can never be exposed publicly. | **Must** | `[CONFIRMED]` |
| **NFR-018** | **Hosting-Agnostic Backup, Restore & Rollback Documentation:** Documented database and media backup, restore, troubleshooting, and release rollback procedures shall be hosting-provider-agnostic and verified locally prior to outsourcing handover. | **Must** | `[CONFIRMED]` |
| **NFR-023** | **Public Outage Resilience & Graceful Degradation:** When the Backend service is temporarily unavailable, the public Frontend should degrade safely with a clear fallback/error state without crashing or exposing draft content. | **Should** | `[RECOMMENDED]` |

### 5.6 Maintainability & Operability (`NFR-019` – `NFR-022`)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| **NFR-019** | **Independent Frontend & Backend Artifacts:** The **static Frontend build** and the **independently deployable Backend artifact** shall build cleanly with isolated dependencies so backend database libraries are never bundled into browser assets. *(Specific directory layout and shared contract structure are proposed in Section 12.)* | **Must** | `[CONFIRMED]` |
| **NFR-020** | **Automated Backend Testing & CI Expansion:** Automated backend API tests (auth, access control, draft isolation, validation, upload rejection) should run alongside the frontend production build in GitHub Actions CI on Node.js `24.x`. | **Should** | `[RECOMMENDED]` |
| **NFR-021** | **Non-Container Hosting Portability:** Both the static Frontend build (using non-secret build-time configuration only) and the independently deployable Backend artifact (Node.js `24.x` / Express 5, reading sensitive configuration strictly at runtime via production environment variables) shall run without Docker/Docker Compose and without hardcoded hosting-provider assumptions. | **Must** | `[CONFIRMED]` |
| **NFR-022** | **Sanitized Operational Logging:** Backend logs should capture request outcomes and error diagnostics while strictly redacting passwords, JWTs, secrets, and contact-form PII. | **Should** | `[RECOMMENDED]` |

---

## 6. Business Workflows

### WF-01: Admin Authentication Flow (Core — Pending Policy Gates `DEC-03`, `DEC-04`, `DEC-12`)
1. Employee accesses the Admin CMS and initiates authentication via the identity-provider option selected by the Project Owner in `DEC-03`:
   - **If Local Email + Password is selected (`DEC-03`):** The Backend REST API verifies the submitted credentials against the approved local account authentication mechanism and issues **JWT** access per the signed-off Phase 4.2 Security Architecture (`DEC-12`).
   - **If Corporate SSO is selected (`DEC-03`):** Authentication is delegated to the approved Identity Provider; the Backend REST API validates the resulting authentication response/token according to the approved integration protocol and issues **JWT** access per `DEC-12`.
2. **JWT** remains the confirmed application authentication mechanism; the specific Identity Provider, integration protocol, claims mapping, token storage, expiration, refresh, revocation, CSRF, and XSS mechanics remain subject to `DEC-03` and `DEC-12`.
3. Protected administrative APIs reject requests with a **missing, invalid, or expired JWT** (`401`) and apply approved role-based permissions once confirmed under `DEC-04`.
4. Sign-out terminates administrative access per `DEC-12`.

### WF-02: Landing Page Click-to-Edit → Live Preview → Publish (Core)
1. Employee opens the Landing Page Editor, pre-filled with Draft content (or current Published content if no draft exists).
2. Employee previews across Desktop (`1440px`), Tablet (`1024px`), and Mobile (`390px`) and clicks editable slots (Hero, About, Mission, section headings) to update fields in the side inspector.
3. **Save Draft** persists Draft state without affecting the live Public Landing Page.
4. **Publish** promotes Draft state to live public visibility and records updated timestamps.

### WF-03: Shared Product Creation & Repeatable Card Management (Core)
1. Employee opens Product Manager listing all products, publication statuses, and display order.
2. Creating a product initializes a pre-filled shared template with a unique URL-safe slug in `draft` status.
3. Inside the Product Editor, the shared Product Page Template renders live; employee clicks sections to edit text, images, videos, Store URLs, or **Add / Edit / Remove / Reorder** repeatable cards (features, core benefits, role guide steps, audience benefit steps, videos — within bounds confirmed in `DEC-07`).
4. Employee previews across Desktop/Tablet/Mobile, saves as **Draft** (hidden from public pages), or **Publishes** (visible on the Product Detail Page, Landing Page product showcase, header product selector, and global footer product list).

### WF-04: Multimedia News Post Authoring & Public Slideshow/Lightbox (Core)
1. Employee opens News Manager, creates or edits a post (title, category, summary, full content), uploads multiple supported images and/or videos, orders media items within the post, and sets post display order. *(Recommended extras such as configurable interval, pagination indicators, touch controls, alt text, and video thumbnails apply if `FR-045` is approved.)*
2. Employee previews the post, saves as **Draft**, or **Publishes** / **Unpublishes** as needed.
3. Public visitors view only published posts sorted by display order; each post displays its media as a slideshow in saved order that pauses on mouse hover, resumes when the mouse leaves, and opens a Fullscreen Lightbox on click dismissible via a Close button or `Escape`.

### WF-05: Production Build & Outsourcing Deployment Handover (Core)
1. Development team completes development, testing, **static Frontend build** (non-secret build-time configuration only; zero embedded secrets), and **independently deployable Backend artifact** (sensitive configuration externalized to runtime environment variables) with zero Docker/Docker Compose requirement.
2. Development team delivers repository + secret-free `.env.example` + build-time vs. runtime configuration guide (noting Frontend rebuild requirement if build-time values change) + Node.js `24.x` runtime guide + DB setup/seed/backup/rollback runbook + outsourcing handover checklist.
3. Outsourcing team configures target server, MongoDB, domain, DNS, HTTPS, reverse proxy (API routing + SPA fallback), and Backend runtime environment variables, deploys artifacts without modifying application source code, and verifies the health check + post-deploy smoke checklist.

### WF-06: Conditional Workflows (Activated Only Upon Project Owner Approval)
- **WF-06A — Site Settings Update (`Conditional — pending DEC-08`):** Authorized user updates Contact page details, Footer text, and Footer legal links in Site Settings.
- **WF-06B — Contact Form Persistence & Inquiry Inbox (`Conditional — pending DEC-05, DEC-10`):** Public Contact form submission persists in the Backend with spam protection, fires Zero-PII `form_submit` only upon confirmed persistence, honors email notification & PDPA retention/deletion rules (`DEC-10`), and appears in the Admin Inquiry Inbox (if approved).
- **WF-06C — Admin Account Lifecycle & Password Reset (`Conditional — pending DEC-03, DEC-13, DEC-14`):** Provisioning/invitation, deactivation/revocation, and Local Login password reset.

---

## 7. Acceptance Criteria (`AC-01` – `AC-18`)

### 7.1 Core Release 1 Acceptance Criteria (Unconditional — Mapped Strictly to `[CONFIRMED]` `Must` Requirements)

| AC ID | Domain | Measurable Acceptance Criterion |
|---|---|---|
| **AC-01** | **Dynamic Landing Page** | Editing Hero, About, Mission, or product-showcase copy/imagery in CMS and publishing updates the live Public Landing Page with zero source code edits (`FR-001`–`FR-003`); Landing Page product showcase dynamically matches published products in configured order without hardcoded cross-product fallback imagery (`FR-004`). |
| **AC-02** | **Shared Product CMS** | Authorized CMS user can create a new product with a unique URL-safe slug, edit existing product fields, reorder products (`FR-007`), and add, edit, remove, and reorder repeatable cards across all confirmed repeatable card groups (features, core benefits, role guide steps, audience benefit steps, videos — within `DEC-07` bounds) (`FR-008`) while preserving shared template structure (`FR-006`); saving Draft keeps the product hidden publicly (`FR-026`, `FR-027`), while publishing exposes it on its public Product Detail Page, Landing Page showcase (`FR-004`), header product selector, and global footer (`FR-006`) across `1440px`, `1024px`, and `390px` with zero horizontal overflow; placeholder store URLs remain disabled and baseline mock statistics remain attributed (`FR-011`). |
| **AC-03** | **Multimedia News CMS** | Authorized CMS user can create and edit News posts (`FR-012`, `FR-017`), upload and order multiple images and videos within a post (`FR-013`, `FR-017`), preview before publishing, save Draft, Publish, Unpublish, and set public display order (`FR-017`); public APIs and UI return only published posts in display order and never expose Drafts (`FR-016`); public slideshow renders media in saved order, pauses on mouse hover, and resumes on mouse leave (`FR-014`); clicking media opens Fullscreen Lightbox dismissible via Close button and `Escape` (`FR-015`). |
| **AC-05** | **JWT Authentication Gate** | Protected administrative API operations reject requests with a **missing JWT**, **invalid JWT**, or **expired JWT** by returning HTTP `401` (`FR-024`); CMS authentication operates using **JWT** (`FR-023`) with signing secrets externalized in Backend runtime environment configuration (`NFR-001`), following the formally signed-off Phase 4.2 Security Architecture (`DEC-12`) and approved Identity Provider (`DEC-03`) without prematurely assuming Local Login or a specific RBAC model (`DEC-04`). |
| **AC-06** | **Draft Isolation & Live Preview** | Saving a Draft on Landing Page, Products, or News never alters public pages or public API responses (`FR-026`, `NFR-017`); Live Preview allows authorized users to inspect unsaved Draft content across `1440px`, `1024px`, and `390px` before publishing (`FR-029`); Publish makes the saved Draft content visible on public pages and public APIs and updates publish/update timestamps, and Unpublish removes eligible published records (Products, News Posts) from public visibility (`FR-027`). |
| **AC-07** | **Direct In-Project Admin UI Review Gate** | Admin CMS UI—isolated from public navigation header/footer (`FR-022`), styled with `#20201e`, `#ffca24`, `Inter`, and `Noto Sans Thai` (`NFR-011`), implementing Existing Template + Pre-filled Content + Click to Edit + Live Preview with zero Drag & Drop widget builder (`FR-028`, `FR-029`), clearly labeled Mock data, and zero dead buttons—is reviewed and signed off by the Project Owner **before** backend integration begins (`NFR-012`). |
| **AC-08** | **Media Upload Validation & Storage Safety** | Valid images and videos upload through the abstracted media storage layer and render via canonical references with zero Base64 stored in database records (`FR-030`, `NFR-005`); disallowed MIME types and oversized uploads (`DEC-11`) are rejected (`FR-031`, `NFR-005`); failed media loads degrade safely without displaying another product's imagery (`FR-033`). |
| **AC-10** | **Page-View Tracking, Zero-PII & Public Accessibility** | Public navigation across Landing, Product pages (including CMS-created products), and Contact dispatches `page_view` and confirmed public interaction events (`product_view`, `product_cta_click`, `store_click`, `contact_click`) with zero PII (`FR-036`, `NFR-007`) and zero `store_click` on placeholder store URLs (`FR-011`); Phase 3 public accessibility behaviors pass with zero regression (`NFR-014`). |
| **AC-11** | **Confirmed Core Security Baseline** | All JWT signing secrets are loaded exclusively from external environment configuration with zero committed secrets (`NFR-001`); database records contain zero Base64 media blobs (`NFR-005`); client analytics data layer payloads contain zero PII (`NFR-007`). |
| **AC-12** | **Hosting-Agnostic Non-Docker Handover Readiness** | The **static Frontend build** (React + Vite) contains zero secrets, JWT signing keys, database credentials, or private API credentials and documents build-time configuration (including rebuild requirements when build-time values change), while the **independently deployable Backend artifact** (Node.js `24.x` / Express 5) reads all sensitive configuration at runtime from production environment variables with zero secrets embedded in source code, build artifacts, or `.env.example` (`FR-040`, `NFR-021`); both build and run cleanly without Docker/Docker Compose and without source-code modifications by the outsourcing team, with zero backend database driver bundled into browser assets (`NFR-019`); the health check capability verifies service and database status without disclosing secrets (`FR-039`); hosting-agnostic handover documentation, backup/restore/rollback procedures, and outsourcing checklist (`FR-040`, `NFR-018`) are verified in a local dry-run. |

### 7.2 Recommended Acceptance Criteria (Applies Only Upon Project Owner Approval of `[RECOMMENDED]` Requirements)

| AC ID | Domain | Measurable Acceptance Criterion (If Approved) |
|---|---|---|
| **AC-17** | **Recommended Engineering, Security & CI Controls** | Server-side schema validation rejects malformed/NoSQL-injection payloads (`NFR-003`) and unsafe URL schemes/HTML (`NFR-004`); HTTP security headers, origin allowlist, and rate limiting are active (`NFR-006`); public frontend bundle excludes Admin CMS code (`NFR-008`); database uniqueness/ordering indexes support responsive reads (`NFR-009`, `NFR-016`); media avoids eager full-video preload (`NFR-010`); backend operational logs redact secrets/PII (`NFR-022`); automated backend API tests pass alongside frontend build in CI on Node.js `24.x` (`NFR-020`). |
| **AC-18** | **Recommended CMS Usability, Resilience & News UX Controls** | Landing Page renders clean empty states and `>= 10` counters (`FR-005`); public Frontend degrades cleanly during temporary Backend outage without crashing or exposing drafts (`NFR-023`); unauthenticated Admin views redirect to sign-in and expired sessions protect unsaved input (`FR-025`); Product Editor supports curated icon selector, section visibility toggles (`FR-009`), and canonical role-tab storage (`FR-010`); Media Picker supports reuse & reference-safe deletion (`FR-032`); News supports configurable interval, Prev/Next, pagination indicators, mobile touch controls, alt text, and video thumbnails (`FR-045`); Admin forms provide validation messages, unsaved-change warnings, confirmations (`NFR-013`), and keyboard/contrast accessibility (`NFR-015`). |

### 7.3 Conditional Acceptance Criteria (Applies Only If Corresponding `DEC-XX` Is Approved)

| AC ID | Governing Decision (`DEC`) | Measurable Conditional Acceptance Criterion |
|---|---|---|
| **AC-04** | **Conditional — `DEC-05`, `DEC-08`, `DEC-10`** | *(If `DEC-08` approved)* Editing Site Settings in CMS updates Contact page details and global Footer without code edits (`FR-018`, `FR-019`). *(If `DEC-05`/`DEC-10` approved)* Submitting the Contact form persists in Backend with abuse protection, fires Zero-PII `form_submit` only after confirmed persistence, honors notification & PDPA retention/deletion rules (`FR-020`), and *(if Inbox approved)* is manageable in the Admin Inquiry Inbox (`FR-021`). |
| **AC-09** | **Conditional — `DEC-09`** | *(If Audit Log approved)* CMS write operations and auth events create immutable audit log records (zero secrets/PII) filterable in the Admin Audit Log view (`FR-034`, `FR-035`), adhering to approved retention/export policy (`DEC-09`). |
| **AC-13** | **Conditional — `DEC-03`, `DEC-04`, `DEC-13`, `DEC-14`** | *(Per approved RBAC & IdP policy)* Unauthorized roles receive `403` per `DEC-04`; admins can provision/invite and deactivate CMS users per `DEC-13` (`FR-041`); if Local Login is selected (`DEC-03`), passwords use strong salted one-way hashing with brute-force rate limiting (`NFR-002`) and password reset/recovery works per `DEC-14` (`FR-042`). |
| **AC-14** | **Conditional — `DEC-15`, `DEC-16`** | *(Per approved lifecycle policy)* Content delete/archive/recovery behaves strictly per `DEC-15`, and simultaneous draft edits trigger the approved conflict-handling behavior (`DEC-16`) without silent overwrite (`FR-043`). |
| **AC-15** | **Conditional — `DEC-17`** | *(If SEO module approved)* CMS-managed meta title, description, Open Graph tags, canonical URLs, sitemap output, and slug-change redirects render accurately on public pages (`FR-044`). |
| **AC-16** | **Conditional — `DEC-06`** | *(If GA4/Store integrations approved)* GTM container + Consent Mode v2 banner enforce cookie consent before GA4 storage (`FR-037`), and any enabled Admin GA4 or Store Stats pipeline serves sanitized server-side metrics with source attribution (`FR-038`). |

---

## 8. Requirement-to-Test Traceability Matrix

| Requirement IDs | Status & Scope Tier | Mapped Acceptance Criteria | Verification Methods |
|---|---|---|---|
| `FR-001` – `FR-004` | `[CONFIRMED]` — Core Release 1 | `AC-01` *(Core)* | API Integration Test, E2E Browser Test (`1440/1024/390px`) |
| `FR-006` – `FR-008`, `FR-011` | `[CONFIRMED]` — Core Release 1 | `AC-02`, `AC-10` *(Core)* | API Integration Test (Product CRUD + ordering), E2E Browser Test (All repeatable card types + navigation surfaces + responsive parity), Placeholder Store URL Unit Test |
| `FR-012` – `FR-017` | `[CONFIRMED]` — Core Release 1 | `AC-03`, `AC-06` *(Core)* | API Integration Test (News CRUD + draft filter), E2E Browser Test (Media order, hover pause/resume slideshow, Lightbox Close + `Escape`) |
| `FR-022` – `FR-024` | `[CONFIRMED]` — Core Release 1 *(RBAC `403` gated by `DEC-04`)* | `AC-05`, `AC-07` *(Core)* *(+ `AC-13` Conditional for `403`)* | API Auth Test (`401` on missing/invalid/expired JWT, JWT flows per `DEC-03`/`DEC-12`), E2E Admin Layout Isolation Test |
| `FR-026` – `FR-029` | `[CONFIRMED]` — Core Release 1 | `AC-06`, `AC-07` *(Core)* | API Integration Test (Draft vs. Published isolation), E2E Live Preview Test (`1440/1024/390px`), Pre-Backend Admin UI Review Gate |
| `FR-030`, `FR-031`, `FR-033` | `[CONFIRMED]` — Core Release 1 | `AC-08` *(Core)* | Upload Validation API Test (MIME/size per `DEC-11`), DB Check (0 Base64), E2E Broken-Media Fallback Test |
| `FR-036` | `[CONFIRMED]` — Core Release 1 | `AC-10` *(Core)* | E2E Client Data Layer Audit (`page_view` + confirmed interaction events + Zero-PII) |
| `FR-039`, `FR-040` | `[CONFIRMED]` — Core Release 1 | `AC-12` *(Core)* | Health Check API Test, Clean Build & Hosting-Agnostic Handover Dry-Run (No Docker, Frontend build-time vs. Backend runtime env) |
| `NFR-001`, `NFR-005`, `NFR-007` | `[CONFIRMED]` — Core Release 1 | `AC-05`, `AC-08`, `AC-10`, `AC-11` *(Core)* | Secret Scan & Config Audit, Upload Validation + DB 0-Base64 Check, Data Layer Zero-PII Check |
| `NFR-011`, `NFR-012` | `[CONFIRMED]` — Core Release 1 | `AC-07` *(Core)* | Pre-Backend Admin UI Design System & Mock Review Gate |
| `NFR-014` | `[CONFIRMED]` — Core Release 1 | `AC-10` *(Core)* | Phase 3 Public Keyboard/ARIA/Touch Accessibility Regression |
| `NFR-017` | `[CONFIRMED]` — Core Release 1 | `AC-06` *(Core)* | Server-Side Draft Filter API Test |
| `NFR-018`, `NFR-019`, `NFR-021` | `[CONFIRMED]` — Core Release 1 | `AC-12` *(Core)* | Independent Build & Dependency Boundary Audit, Host-Agnostic Backup/Restore Dry-Run, Non-Docker Portability Check |
| `FR-005`, `FR-009`, `FR-010`, `FR-025`, `FR-032`, `FR-045` | `[RECOMMENDED]` — Pending Approval | `AC-18` *(Recommended)* | Empty-State Unit Test, E2E Product/Media/News-UX/Redirect Tests |
| `NFR-013`, `NFR-015`, `NFR-023` | `[RECOMMENDED]` — Pending Approval | `AC-18` *(Recommended)* | E2E Editor Guardrails Test, Admin Accessibility Audit, API Outage Fallback Simulation |
| `NFR-003`, `NFR-004`, `NFR-006`, `NFR-008` – `NFR-010`, `NFR-016`, `NFR-020`, `NFR-022` | `[RECOMMENDED]` — Pending Approval | `AC-17` *(Recommended)* | Automated Security/Validation Tests, Bundle Chunk Audit, Index & Preload Checks, CI Node `24.x` Run, Log Redaction Audit |
| `FR-018`, `FR-019` | `[UNRESOLVED]` — Conditional (`DEC-08`) | `AC-04` *(Conditional)* | API Integration Test (Site Settings), E2E Contact & Footer Test |
| `FR-020`, `FR-021` | `[UNRESOLVED]` — Conditional (`DEC-05`, `DEC-10`) | `AC-04` *(Conditional)* | Contact Persistence & Rate-Limit API Test, Inquiry Inbox E2E Test, Zero-PII `form_submit` Check |
| `FR-034`, `FR-035` | `[UNRESOLVED]` — Conditional (`DEC-09`) | `AC-09` *(Conditional)* | Audit Log Write & Filter Integration Tests, Redaction Audit |
| `FR-037`, `FR-038` | `[UNRESOLVED]` — Conditional (`DEC-06`) | `AC-16` *(Conditional)* | GTM/Consent Mode E2E Test, GA4/Store Backend Integration Tests |
| `FR-041`, `FR-042`, `NFR-002` | `[UNRESOLVED]` — Conditional (`DEC-03`, `DEC-13`, `DEC-14`) | `AC-13` *(Conditional)* | Password Hash & Brute-Force Test, Provisioning/Deactivation API Tests, Password Reset E2E Test |
| `FR-043` | `[UNRESOLVED]` — Conditional (`DEC-15`, `DEC-16`) | `AC-14` *(Conditional)* | Delete/Archive/Recovery API Tests, Concurrent Edit Conflict Integration Test |
| `FR-044` | `[UNRESOLVED]` — Conditional (`DEC-17`) | `AC-15` *(Conditional)* | Meta/OG DOM Inspection, Sitemap Test, Slug Redirect Test |

---

## 9. Assumptions (`ASM-01` – `ASM-08`)

Working assumptions below must be validated during Phase 4.2 review:

| ID | Assumption | Impact if Incorrect |
|---|---|---|
| **ASM-01** | Public corporate traffic is read-heavy and can be served by a single Express 5 + MongoDB deployment without mandatory caching middleware in Release 1. | High traffic spikes or heavy GA4 API proxying would require adding a caching tier to architecture and handover docs. |
| **ASM-02** | Internal CMS user count is small (est. `< 50` employees) with low simultaneous edit frequency. | High concurrent editing increases priority of locking/conflict UI in `DEC-16`. |
| **ASM-03** | Existing static assets in `public/images/` and `public/videos/` remain available as baseline assets during initial MongoDB seeding, while newly uploaded media flows through the media storage layer. | Migrating all legacy static files to external storage would require an additional asset migration script. |
| **ASM-04** | Website content remains Thai primary with English eyebrows/labels (matching Phase 2–3), without a full i18n language switcher in Release 1. | Multi-language fields (`{ th, en }`) would require schema redesign across all collections. |
| **ASM-05** | The outsourcing team's production host will provide Node.js `24.x`, a compatible MongoDB server, and reverse-proxy routing (API routing + SPA fallback) without requiring Docker. | Any runtime difference must be communicated before Backend build configuration. |
| **ASM-06** | Initial Admin bootstrap will use environment-driven CLI seeding rather than hardcoded default credentials in source code. | Exact onboarding flow depends on `DEC-03` and `DEC-13`. |
| **ASM-07** | Product pages remain governed by the Phase 2 Gate C 8-section structure. | Introducing new bespoke section types requires separate design and schema approval. |
| **ASM-08** | No external SIEM/log-shipping integration is required for operational or audit logs in Release 1. | External log shipping would add outsourcing infrastructure requirements. |

---

## 10. Open Questions / Decisions Required (`DEC-01` – `DEC-17`)

**No unresolved business policies, security defaults, or user permissions have been pre-decided in this draft.** Note that `DEC-01` and `DEC-02` do **not** block hosting-agnostic architecture design—only provider-specific production configuration and final handover values.

| Decision ID | Phase 4.1 Ref | Topic | Decision Required from Project Owner | Blocks (Design vs. Production Config) |
|---|---|---|---|---|
| **DEC-01** | `OQ-02` | **Production MongoDB Environment** | Managed cloud MongoDB vs. self-hosted MongoDB server? *(No hosting or DB provider is assumed.)* | **Can proceed now:** Hosting-agnostic database connection boundary, schemas, and index design. **Blocked until decided:** Provider-specific production URI/TLS/network guidance and managed vs. self-hosted backup steps in final handover docs. |
| **DEC-02** | `OQ-03` | **Production Media Storage Target** | External object storage vs. persistent local server disk volume? *(No provider is assumed; Base64 in MongoDB is prohibited.)* | **Can proceed now:** Hosting-agnostic `MediaStorage` interface contract, upload API design, and local dev adapter. **Blocked until decided:** Production storage adapter implementation, provider-specific `.env` keys, and production media backup/serving guide. |
| **DEC-03** | `OQ-04` | **Admin Identity Provider (JWT Confirmed)** | Local Email + Password accounts vs. corporate SSO? *(JWT is confirmed as the authentication mechanism.)* | **Implementation gate** before Backend authentication login/user-credential code and `NFR-002` / `FR-042`. |
| **DEC-04** | `OQ-04` | **RBAC Roles & Permission Matrix** | Select exact role model (Single `Admin` vs. `Super Admin` + `Editor` vs. 3-tier with Publisher approval) and confirm who can publish, delete, and manage users. | **Implementation gate** before Backend RBAC middleware and role-scoped Admin UI controls. |
| **DEC-05** | `OQ-05` | **News Extra Workflows & Contact Inquiry Scope** | (a) Are extra News workflows needed in Release 1 (scheduled publishing, category CRUD, multi-step approval)? (b) Include Contact form persistence + Admin Contact Inquiry Inbox in Release 1 or defer to a later release? | **Scope gate** for News extra-workflow schemas and `FR-020`/`FR-021` Release 1 inclusion. |
| **DEC-06** | `OQ-06` | **GA4 / Consent Banner & Automated Store Stats Timing** | Website `page_view` tracking stays in Release 1. Decide release timing for: (a) GTM container + GA4 + PDPA Cookie Consent Banner + Admin GA4 dashboard; (b) Automated App Store / Google Play stats ingestion vs. manual CMS editing of `downloads`/`rating`. | **Scope gate** for `FR-037` and `FR-038` integration phasing. |
| **DEC-07** | `OQ-07` | **Repeatable Card Bounds & Per-Product `themeColor`** | Confirm allowed min/max counts for repeatable cards (features, core benefits, mission pillars, role tabs, audience benefit steps) and whether `themeColor` is editable or locked to `#ffca24`. | **Design/validation gate** before finalizing Product schema limits and Product Editor UI constraints. |
| **DEC-08** | `OQ-08` | **Site Settings Scope (`ContactPage` & `Footer`)** | Confirm whether hardcoded Contact page details, Footer corporate text, and Footer legal links move to an editable Site Settings CMS module in Release 1 or later. | **Scope gate** for `FR-018` and `FR-019`. |
| **DEC-09** | *BA Review* | **Audit Log Scope, Retention & Export Policy** | Confirm whether Audit Log recording & Admin Audit Log viewer are in Release 1, retention duration (e.g., 90 days / 1 year / indefinite), and CSV export requirement. | **Scope/policy gate** for `FR-034` and `FR-035`. |
| **DEC-10** | *BA Review* | **Contact Inquiry Notification, PDPA Retention & Deletion** | If Contact persistence is approved (`DEC-05`), confirm: (a) whether email alerts are required on submission (requires mail env config); (b) PDPA data retention window and deletion/anonymization policy for stored inquiries. | **Policy gate** for `FR-020`, `FR-021`, and Contact handover `.env` settings. |
| **DEC-11** | *BA Review* | **Media Upload Size & Format Policy** | Confirm maximum allowed image and video file sizes and permitted formats. | **Implementation gate** before locking upload validation rules in Backend & UI (`FR-031`, `NFR-005`). |
| **DEC-12** | *BA Review* | **JWT Security Architecture Policy** | Formal Phase 4.2 Security Architecture Sign-Off required for JWT token storage, access/refresh expiration, refresh-token rotation & revocation, cookie strategy, CSRF, and XSS controls. *(No policy pre-locked in this draft.)* | **Mandatory Security Gate** before Backend JWT authentication implementation (`FR-023`, `NFR-001`). |
| **DEC-13** | *v0.2* | **Admin Account Provisioning, Invitation & Deactivation** | Confirm how employee CMS accounts are created (CLI seed only, Super Admin creation, or email invite link) and exact deactivation/access-revocation procedure when an employee leaves. | **Implementation gate** for `FR-041` user lifecycle backend & Admin UI. |
| **DEC-14** | *v0.2* | **Password Reset & Recovery Flow (If Local Login Chosen)** | If `DEC-03` selects Local Email + Password login, confirm reset mechanism: self-service email reset link (requires email provider) vs. Super Admin manual reset, plus lockout/recovery rules. | **Implementation gate** for `FR-042` if Local Login is selected. |
| **DEC-15** | *v0.2* | **Content Deletion, Archive & Recovery Policy** | Confirm soft-delete vs. hard-delete, archive restoration rules, retention window for deleted/archived items, and whether version rollback history is required across Landing Page, Products, and News. | **Implementation gate** for `FR-043` delete/archive endpoints and UI actions. |
| **DEC-16** | *v0.2* | **Concurrent Editing & Conflict Handling** | Define behavior when two editors modify the same draft concurrently: optimistic version check with stale-write warning/reload prompt, advisory lock, or last-write-wins. | **Design gate** for `FR-043` API concurrency contract and Editor UI. |
| **DEC-17** | *v0.2* | **SEO Metadata, Open Graph, Canonical URLs, Sitemap & Slug Rules** | Decide whether Phase 4 includes CMS-editable SEO metadata (meta title, description, Open Graph image), canonical URLs, dynamic sitemap output, and slug-immutability vs. redirect rules when a product slug changes. | **Scope gate** for `FR-044`. |

---

## 11. Release Priorities (MoSCoW)

Release buckets strictly follow the Section 1 Governance Invariants: **Core Release 1 contains exclusively `[CONFIRMED]` `Must` requirements.**

### 11.1 Core Release 1 — Unconditional MVP (`Must`, `[CONFIRMED]` Only — `37` Requirements)
- **Dynamic Public Landing Page & Product Showcase:** `FR-001`, `FR-002`, `FR-003`, `FR-004`
- **Shared Product Detail Template & Product CMS (with Repeatable Cards):** `FR-006`, `FR-007`, `FR-008`, `FR-011`
- **Multimedia News / Posts CMS & Public Slideshow/Lightbox:** `FR-012`, `FR-013`, `FR-014`, `FR-015`, `FR-016`, `FR-017`
- **Admin Shell & JWT Authentication Gate:** `FR-022`, `FR-023`, `FR-024`
- **Draft / Published Workflow & Click-to-Edit Live Preview (Landing, Products, News):** `FR-026`, `FR-027`, `FR-028`, `FR-029`
- **Media Upload Core (Pluggable Storage, Validation, Zero Base64):** `FR-030`, `FR-031`, `FR-033`
- **Website Page-View & Public Interaction Tracking (`dataLayer`):** `FR-036`
- **Health Check & Hosting-Agnostic Non-Docker Deployment Handover:** `FR-039`, `FR-040`
- **Confirmed Core NFRs:** `NFR-001`, `NFR-005`, `NFR-007`, `NFR-011`, `NFR-012`, `NFR-014`, `NFR-017`, `NFR-018`, `NFR-019`, `NFR-021`

### 11.2 Recommended Additions — Pending Project Owner Approval (`Should`, `[RECOMMENDED]` — `18` Requirements)
- **Frontend Resilience, CMS Ergonomics & News UX Enhancements:** `FR-005`, `FR-009`, `FR-010`, `FR-025`, `FR-032`, `FR-045`, `NFR-013`, `NFR-015`, `NFR-023`
- **Engineering, Security, Performance & CI Hardening:** `NFR-003`, `NFR-004`, `NFR-006`, `NFR-008`, `NFR-009`, `NFR-010`, `NFR-016`, `NFR-020`, `NFR-022`

### 11.3 Conditional Release 1 Candidates — Pending `DEC` Resolution (`Should (Conditional)`, `[UNRESOLVED]` — `10` Requirements)
- **Site Settings (`ContactPage` & `Footer` CMS):** `FR-018`, `FR-019` *(pending `DEC-08`)*
- **Contact Form Persistence & Admin Inquiry Inbox:** `FR-020`, `FR-021` *(pending `DEC-05`, `DEC-10`)*
- **Audit Log Recording & Admin Viewer:** `FR-034`, `FR-035` *(pending `DEC-09`)*
- **Local Login Password Hardening & Account Lifecycle:** `NFR-002`, `FR-041`, `FR-042` *(pending `DEC-03`, `DEC-13`, `DEC-14`)*
- **Content Archive/Recovery & Concurrent Edit Conflict Handling:** `FR-043` *(pending `DEC-15`, `DEC-16`)*

### 11.4 Release 2 / Separate Integration Modules (`Could (Conditional)`, `[UNRESOLVED]` — `3` Requirements)
- **GA4 / GTM Container, PDPA Cookie Consent Banner & Admin GA4 Data API Dashboard:** `FR-037` *(pending `DEC-06`)*
- **Automated App Store Connect & Google Play Statistics Ingestion:** `FR-038` *(pending `DEC-06`)*
- **SEO Metadata, Open Graph, Canonical URLs, Sitemap & Slug Redirects:** `FR-044` *(pending `DEC-17`)*
- **Advanced News Workflows (if requested):** Scheduled publishing, custom category management, multi-stage editorial approval *(pending `DEC-05`)*

---

## 12. Technical Recommendations & Architecture Inputs (`[RECOMMENDED]` — Non-Binding)

> [!NOTE]
> The items below are **non-binding engineering proposals** separated from Sections 4–5 so technical design choices are not mistaken for approved business requirements. Each item requires explicit confirmation during the Phase 4.2 Architecture & Security Specification Sign-Off.

| Area | Non-Binding Technical Recommendation (For Phase 4.2 Architecture Spec) |
|---|---|
| **Repository & Artifact Separation** | Keep Frontend source in `src/` building the static Frontend bundle to `dist/`; place Backend source in `server/src/` (with dedicated `server/package.json` and `server/tsconfig.json`, removing `mongodb` from frontend root `package.json`) producing an independently deployable Backend build artifact (`server/dist/`). Share TypeScript contracts via a clean shared types module (`shared/types/`) without importing backend dependencies into Vite browser builds. |
| **Data Model & Frontend Consolidation** | Derive Landing Page product showcase cards from published `ProductEntity` records (single source of truth), canonicalize `roleTabs[]` over legacy `buyerGuideSteps`/`sellerGuideSteps`, and adopt the `NewsPost` / `NewsMediaItem` / `NewsSlideshowSettings` schema from `ONMATCH_SYSTEM_ARCHITECTURE.md` §12.4 (`altText`, `thumbnailUrl`, `order`, `autoPlay`, `intervalMs`, `pauseOnHover`, `publishedAt`, `updatedAt`). Recommend optional Discard Draft action for drafts. |
| **API Validation & Perimeter Hardening** | Recommend `zod` for strict request schema validation, `helmet` for HTTP security headers, `cors` configured strictly from `.env` (`CORS_ORIGINS`), and `express-rate-limit` on auth and public submission endpoints. |
| **Password Hashing (If Local Login)** | Recommend `argon2id` (or `bcrypt` with cost `>= 12`) if `DEC-03` selects Local Email + Password authentication. |
| **JWT Security Design (`DEC-12`)** | Recommend evaluating short-lived access JWT + rotating refresh token stored in `HttpOnly`, `Secure`, `SameSite` cookie with CSRF protection and server-side refresh-token revocation list in MongoDB, plus explicit `/api/v1/auth/{login,logout,refresh,me}` endpoints. Final token storage, TTLs, rotation, and cookie/header rules remain **pending Phase 4.2 Security Architecture Sign-Off**. |
| **Media Upload Hardening** | Recommend `multer` (memory/temp stream) + magic-byte file-type inspection + blocking raw `.svg`/`.html` + random UUID filenames + `X-Content-Type-Options: nosniff`. Candidate limits for `DEC-11`: images `JPEG/PNG/WebP <= 5 MB`, videos `MP4/WebM <= 50 MB`. Define a hosting-agnostic `MediaStorage` interface immediately with a local dev adapter; defer production adapter credentials/config until `DEC-02` is confirmed. |
| **Health Check & Routing Contract** | Recommend `GET /api/v1/health` returning HTTP `200` (`{ status: "ok", db: "connected" }`) or HTTP `503` (`{ status: "degraded" }`) with zero secret/stack disclosure, and reverse-proxy routing `/api/v1/*` → Backend API with SPA fallback to Frontend `index.html`. |
| **Performance, Accessibility & Bundling** | Recommend `React.lazy()` + `Suspense` for `/admin/*`, `preload="metadata"` on videos, Lightbox backdrop click & focus restoration, MongoDB indexes on `slug`, `order`, `status`, `displayOrder`, and `timestamp`, and an illustrative target of `p95 <= 300ms` for public content reads (to be confirmed in Architecture Spec). |
| **Backup, Restore & Automated Testing** | Recommend hosting-agnostic MongoDB dump/restore CLI instructions (or managed snapshot guidance once `DEC-01` is confirmed), media backup/restore steps, and `Vitest` + `Supertest` automated backend tests wired into GitHub Actions CI on Node.js `24.x`. |
