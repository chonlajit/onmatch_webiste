# ONMATCH Phase 4.3.2 — Detailed Technical Design

## 1. Document Governance

- **Document ID:** `ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN`
- **Version:** `0.1`
- **Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Date:** `2026-11-30`
- **Approval Date:** `2026-11-30`
- **Approver Role:** `Project Owner`
- **Technical Review Verdict:** `APPROVE FOR PROJECT OWNER REVIEW` *(Post-Remediation Re-Audit: `0` remaining findings after `TR-DTD-01`–`TR-DTD-06`)*
- **Author Role:** Senior Software Architect, Senior Backend Engineer, Database Architect & Technical Documentation Lead
- **Repository:** `chonlajit/onmatch_webiste`
- **Workspace:** `D:\onmatchweb`
- **Inspected Baseline Commit:** `ae5f5071ed17c0d00ade6a9aff6727175bb6064d` (`main`)

### 1.1 Authoritative & Related References

| Document | Path | Governance Status in This Design |
|---|---|---|
| **Requirements Baseline (v0.5)** | [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) | **APPROVED — PROJECT OWNER APPROVED (`2026-11-30`)**. Authoritative functional, non-functional, AC, and DEC baseline. |
| **Solution Architecture (v0.1)** | [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](./ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) | **APPROVED — PROJECT OWNER APPROVED (`2026-11-30`, Technical Review Verdict: `APPROVE WITH DOCUMENTED OBSERVATIONS`, acknowledging `TR-OBS-01` & `TR-OBS-02`).** Authoritative Phase 4.3.1 architecture baseline; this DTD must conform to it. Approval of Solution Architecture does **not** automatically approve this DTD. |
| **Technical Discovery (Phase 4.1)** | [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) | Completed Phase 4.1 current-state audit & locked technology stack baseline. |
| **Requirements Clarification 001** | [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) | **APPROVED — PROJECT OWNER APPROVED (`2026-11-30`, Version `0.1`, §5 Approval Record).** Companion governance clarification (`CL-01`–`CL-04`) confirming `DEC-12` remains pending formal DEC-12 Security Architecture Approval without modifying Requirements v0.5. |

> [!NOTE]
> **Clarification 001 Governance Verification (IR-31):** Direct inspection of [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) confirms that its metadata (L7), §5 Approval Record (L78–81: `Approval Decision: APPROVED`, `Approval Date: 2026-11-30`, `Approved Version: 0.1`), and §6 Change Control (L87) consistently record Project Owner approval. Per Clarification 001 §4, this approval applies strictly to reference/governance wording (`CL-01`–`CL-04`) and does **not** approve `DEC-12` or any other unresolved `DEC` item.

### 1.2 Scope, Fixed Technology Constraints & Limitations

> [!NOTE]
> **Chronology Notice — Early Working Draft (`IR-43`, `TR-DTD-01`):** Per [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) §13.2 and §13.5, Phase 4.3.2 formally follows Phase 4.3.1 Solution Architecture approval. This Detailed Technical Design was initially authored early as a working draft prior to Phase 4.3.1 Solution Architecture approval. [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](./ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) (`v0.1`) was subsequently **`APPROVED — PROJECT OWNER APPROVED`** on `2026-11-30` (with acknowledged observations `TR-OBS-01` and `TR-OBS-02`), and this DTD was reconciled to conform to that approved baseline. Following Independent Formal Technical Review, remediation (`TR-DTD-01`–`TR-DTD-06`), and Focused Independent Re-Audit (`APPROVE FOR PROJECT OWNER REVIEW`), this DTD (`v0.1`) was formally **`APPROVED — PROJECT OWNER APPROVED`** on `2026-11-30` (see §17). This approval applies strictly to the DTD baseline, does **not** resolve `DEC-01`–`DEC-17`, and does **not** authorize implementation.

- **Documentation & Design Only:** This phase defines implementable MongoDB collection designs, indexes, REST API contracts, validation rules, sequence flows, and security boundaries. **No application code, package changes, database instances, migrations, or deployments are performed.**
- **Fixed Technology Stack (Non-Negotiable):**
  - Frontend: **React + Vite** (static production build `dist/`, build-time non-secret config only)
  - Runtime: **Node.js `24.x`**
  - Backend: **Express 5** (independently deployable artifact `server/dist/`, runtime env config only)
  - Database: **MongoDB** (Official Node.js `mongodb` driver, isolated in `server/`)
  - API: **REST API** under `/api/v1/*`
  - Authentication: **JWT** (subject to formal `DEC-03` and `DEC-12` approval gates)
- **Fixed Delivery & Design Constraints:**
  - **No Docker / Docker Compose** and **no automatic production deployment**.
  - Outsourcing team handles server setup, production deployment, domain, DNS, and HTTPS **without modifying application source code**.
  - **No separate Figma deliverable** for Admin CMS; Admin UI is built directly in-project using ONMATCH design tokens (`#20201e`, `#ffca24`, `Inter`, `Noto Sans Thai`) and reviewed before backend integration (`NFR-011`, `NFR-012`).
  - Existing public website behavior (`/` , `/products/:slug`, `/contact`, Phase 3 responsive parity `1440px`–`375px`, accessibility `NFR-014`) must not regress.
- **Requirement Priority Preservation:** Exact counts from approved Requirements v0.5 are preserved without upgrading any Recommended or Conditional item to Core: **Core (`[CONFIRMED]` `Must`): `37`** | **Recommended (`[RECOMMENDED]` `Should`): `18`** | **Conditional Release 1 (`[UNRESOLVED]` `Should (Conditional)`): `10`** | **Release 2 (`[UNRESOLVED]` `Could (Conditional)`): `3`**.

### 1.3 Revision History

| Version | Date | Author | Summary | Status |
|---|---|---|---|---|
| `0.1` | `2026-11-30` | Architecture & Backend Design Team | Initial Phase 4.3.2 Detailed Technical Design (MongoDB schemas, indexes, REST API contracts, validation, flows, security boundaries, traceability). | `DRAFT — PENDING TECHNICAL REVIEW` |
| `0.1` | `2026-11-30` | Architecture & Backend Design Team | Technical Review Remediation (`IR-25`–`IR-31`): decoupled Core News CMS from `DEC-05`; separated Core Product Guide content from `[RECOMMENDED]` `FR-010` canonical `roleTabs`; expanded media reference integrity across Draft & Published content and removed unapproved Core soft-delete status; disabled/omitted `[RECOMMENDED]` `FR-045` News autoplay in Core defaults/examples; added Document/Draft/Publish Validation Matrix; separated Core Media Upload Architecture from pending `DEC-02`/`DEC-11` production decisions; verified Clarification 001 approval record from source file. | `DRAFT — PENDING TECHNICAL REVIEW` |
| `0.1` | `2026-11-30` | Architecture & Backend Design Team | Technical Review Remediation (`IR-27` residual, `IR-29`, `IR-32`–`IR-35`): clarified `FR-032`/`DEC-15` conditional applicability for media deletion/deactivation (`IR-27`) and aligned `409 CONFLICT` catalog for Draft or Published references (`IR-33`); separated structural schema presence from Publish completeness and decoupled Core Product publishing from unresolved `DEC-07` repeatable count bounds (`IR-29`, `IR-35`); replaced realistic-looking Product example store URLs with `example.invalid` placeholders (`IR-32`); removed unsupported Benefits/Features media reference claims and reconciled media reference surfaces to 8 defined surfaces (`IR-34`). | `DRAFT — PENDING TECHNICAL REVIEW` |
| `0.1` | `2026-11-30` | Architecture & Backend Design Team | Technical Review Remediation (`IR-36`–`IR-38`): added proposed Backend-owned, system-managed `referencedMediaIds` top-level field to `landing_pages`, `products`, and `news_posts` gated on `FR-032`/`DEC-15` (`IR-36`); decoupled Core Draft/Publish/Unpublish lifecycle from conditional media reference-index synchronization, Archive/Restore, and optional reconciliation tooling (`IR-37`); removed unnecessary `DEC-07` blocking dependencies from Public product reads, Product creation, Draft Save, and Core Publish APIs (`IR-38`). | `DRAFT — PENDING TECHNICAL REVIEW` |
| `0.1` | `2026-11-30` | Architecture & Backend Design Team | Cross-Document Audit Remediation (`IR-39`–`IR-43`): removed unauthorized `expectedVersion` and `DEC-16` from all three Publish endpoints (`IR-42-A`); marked Draft Save `expectedVersion`/`409` as disabled/uncommitted pending `DEC-16` (`IR-42-B`); clarified passive schema `version` counter vs. unselected concurrency policy (`IR-42-C`); qualified Core rows in §9.1 (`GET /health`) and §14.2 traceability and linked `FR-032` to `DEC-15` (`IR-41-A`–`C`); added Early Working Draft Chronology Notice (`IR-43`); standardized `Pending Formal Decision Approval` wording (`IR-39-B`). | `DRAFT — PENDING TECHNICAL REVIEW` |
| `0.1` | `2026-11-30` | Architecture & Backend Design Team | Controlled Technical Review Remediation (`TR-DTD-01`–`TR-DTD-06`): updated Solution Architecture v0.1 governance status to `APPROVED — PROJECT OWNER APPROVED (2026-11-30)` with preserved early-draft chronology and `TR-OBS-01`/`TR-OBS-02` references (§1.1, §1.2, §15.2); reconciled §3.2 (`LandingSnapshot`) and §5.2 (`NewsSnapshot`) Draft vs. Publish validation semantics with §4.2 and §11.1–§11.2 (`TR-DTD-02`); added HTTP `429` and `503` to §10.2 Error Catalog (`TR-DTD-03`); documented best-effort `MediaStorage.delete(storageKey)` failure compensation in §12.5 (`TR-DTD-04`); aligned `news_posts` query filter (`published: { $ne: null }`) and sort (`{ displayOrder: 1, publishedAt: -1 }`) in §12.1 and §12.6 (`TR-DTD-05`); clarified §6.3 Surface #7 wording to match `NewsSnapshot` (`TR-DTD-06`). | `DRAFT — PENDING TECHNICAL REVIEW` |
| `0.1` | `2026-11-30` | Project Owner (Recorded by Document Controller) | Formal Project Owner approval recorded following Focused Independent Post-Remediation Re-Audit (`APPROVE FOR PROJECT OWNER REVIEW`, `0` remaining findings). Added §17 Formal Approval Record and completed §16 review/approval checklist. `DEC-01`–`DEC-17` remain unresolved; implementation not authorized. | **`APPROVED — PROJECT OWNER APPROVED`** |

---

## 2. Database Design Overview

### 2.1 MongoDB Modeling Conventions (`[PROPOSED]`)

1. **Identifiers & References:** Primary keys use BSON `ObjectId` (`_id`). Cross-collection document references (e.g., `mediaAssetId`, `updatedBy`, `uploadedBy`) use BSON `ObjectId`. Public URLs are **never** used as canonical media identifiers.
2. **Timestamps:** All timestamps are stored as BSON `Date` (UTC) and serialized over REST JSON as **ISO 8601 UTC** strings (`YYYY-MM-DDTHH:mm:ss.sssZ`).
3. **Draft vs. Published Separation (`FR-026`, `FR-027`, `NFR-017`):**
   - Core CMS collections (`landing_pages`, `products`, `news_posts`) store an embedded `draft` snapshot and an embedded `published` snapshot (`null` when never published or unpublished) inside the same document, paired with top-level `status` (`'draft'` or `'published'`; `'archived'` gated by `DEC-15`) and `hasUnpublishedChanges` (`Boolean`).
   - **Design Rationale:** Single-document snapshot separation lets editors save Draft changes repeatedly without altering live `published` fields, guarantees public queries (`{ status: 'published', published: { $ne: null } }`) can project `published` exclusively with zero Draft leakage, and avoids multi-document transaction requirements across separate draft/live collections.
4. **Legacy Static Asset Compatibility (`ASM-03`):** Seeded baseline assets under `/images/...` and `/videos/...` may be referenced via `legacyStaticPath` alongside optional `mediaAssetId` during transition; all newly uploaded CMS media must reference a valid `media_assets._id`.
5. **Zero Base64 Binary Storage (`FR-030`, `NFR-005`):** Binary image and video payloads are strictly prohibited in MongoDB documents.

### 2.2 Collection Inventory (Core vs. Conditional)

| Collection Name | Tier | Scope Status | Governing Baseline / DEC |
|---|---|---|---|
| `landing_pages` | **Core** | Core Release 1 (`[CONFIRMED]`) | `FR-001`–`FR-004`, `FR-026`–`FR-029` |
| `products` | **Core** | Core Release 1 (`[CONFIRMED]`) | `FR-004`, `FR-006`–`FR-008`, `FR-011`, `FR-026`–`FR-029` *(bounds/theme: `DEC-07`; SEO: `DEC-17`)* |
| `news_posts` | **Core** | Core Release 1 (`[CONFIRMED]`) | `FR-012`–`FR-017`, `FR-026`–`FR-029` *(Core News CMS is independent of `DEC-05`; optional Advanced News Workflows only under `DEC-05`)* |
| `media_assets` | **Core** | Core Release 1 (`[CONFIRMED]`) | `FR-030`, `FR-031`, `FR-033`, `NFR-005` *(Core architecture unblocked; prod storage target: `DEC-02`; prod upload policy: `DEC-11`)* |
| `admin_users` | **Core (Auth Gate)** | Core Auth Mechanism (`JWT`); schema fields gated | `FR-023`, `FR-024`, `NFR-001` *(IdP: `DEC-03`; RBAC: `DEC-04`; JWT: `DEC-12`; lifecycle: `DEC-13`, `DEC-14`)* |
| `site_settings` | **Conditional** | **NOT APPROVED SCOPE (`[UNRESOLVED]`)** | `FR-018`, `FR-019` — Gated by **`DEC-08`** |
| `audit_logs` | **Conditional** | **NOT APPROVED SCOPE (`[UNRESOLVED]`)** | `FR-034`, `FR-035` — Gated by **`DEC-09`** |
| `contact_inquiries` | **Conditional** | **NOT APPROVED SCOPE (`[UNRESOLVED]`)** | `FR-020`, `FR-021` — Gated by **`DEC-05`**, **`DEC-10`** |
| `store_stats` | **Conditional** | **NOT APPROVED SCOPE (`[UNRESOLVED]`)** | `FR-038` — Gated by **`DEC-06`** (Release 2 candidate) |

### 2.3 Conditional Collections Specification (`NOT APPROVED IMPLEMENTATION SCOPE`)

> [!IMPORTANT]
> The four collections below are documented strictly for architectural completeness and traceability. **Do not create or implement these collections unless their governing `DEC` is formally approved by the Project Owner.**

#### 2.3.1 `site_settings` *(Conditional — Gated by `DEC-08`)*
- **Purpose:** Singleton dynamic storage for Contact page details, Footer corporate text, and Footer legal links (`FR-018`, `FR-019`).
- **Fields:**

| Field Name | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Auto-generated | — |
| `key` | `String` | Required | Enum: `'global-site-settings'` (unique singleton) | `'global-site-settings'` |
| `status` | `String` | Required | `'draft'` or `'published'` | `'draft'` |
| `draft` | `Object` | Required | `{ contact: { eyebrow, title, description, email, phone, businessHours, address, pdpaDisclaimer }, footer: { brandDescription, legalLinks: [{ label, href }] } }`; safe URLs (`https://` or `/`) | — |
| `published` | `Object` or `Null` | Optional | Same shape as `draft`; `null` until published | `null` |
| `updatedAt` | `Date` | Required | UTC timestamp | Current UTC |
| `publishedAt` | `Date` or `Null` | Optional | UTC timestamp | `null` |
| `updatedBy` | `ObjectId` or `Null` | Optional | Ref `admin_users._id` | `null` |

- **Example JSON:**
```json
{
  "_id": { "$oid": "674b10000000000000000101" },
  "key": "global-site-settings",
  "status": "published",
  "draft": {
    "contact": {
      "eyebrow": "CONTACT US",
      "title": "เริ่มต้นการเติบโตและสร้างโอกาสใหม่ไปกับ ONMATCH",
      "description": "ติดต่อทีมงาน ONMATCH เพื่อสอบถามข้อมูลเพิ่มเติม",
      "email": "contact@onmatch.io",
      "phone": "+66 (0) 2 123 4567",
      "businessHours": "จันทร์ - ศุกร์ 09:00 - 18:00 น. (UTC+7)",
      "address": "ONMATCH Corporation, Bangkok, Thailand",
      "pdpaDisclaimer": "ข้อมูลของคุณจะได้รับการปกป้องตามนโยบายความเป็นส่วนตัว (PDPA) ของ ONMATCH"
    },
    "footer": {
      "brandDescription": "ONMATCH digital platform ecosystem.",
      "legalLinks": [
        { "label": "Privacy Policy", "href": "/privacy" }
      ]
    }
  },
  "published": {
    "contact": {
      "eyebrow": "CONTACT US",
      "title": "เริ่มต้นการเติบโตและสร้างโอกาสใหม่ไปกับ ONMATCH",
      "description": "ติดต่อทีมงาน ONMATCH เพื่อสอบถามข้อมูลเพิ่มเติม",
      "email": "contact@onmatch.io",
      "phone": "+66 (0) 2 123 4567",
      "businessHours": "จันทร์ - ศุกร์ 09:00 - 18:00 น. (UTC+7)",
      "address": "ONMATCH Corporation, Bangkok, Thailand",
      "pdpaDisclaimer": "ข้อมูลของคุณจะได้รับการปกป้องตามนโยบายความเป็นส่วนตัว (PDPA) ของ ONMATCH"
    },
    "footer": {
      "brandDescription": "ONMATCH digital platform ecosystem.",
      "legalLinks": [
        { "label": "Privacy Policy", "href": "/privacy" }
      ]
    }
  },
  "updatedAt": "2026-11-30T08:00:00.000Z",
  "publishedAt": "2026-11-30T08:00:00.000Z",
  "updatedBy": { "$oid": "674b00000000000000000001" }
}
```
- **Indexes & Unique Constraints:** `{ key: 1 }` (`unique: true`).
- **Relationships & Lifecycle:** References `admin_users._id` via `updatedBy`. Singleton document updated in-place; never hard-deleted.

#### 2.3.2 `audit_logs` *(Conditional — Gated by `DEC-09`)*
- **Purpose:** Append-only administrative mutation and authentication audit trail (`FR-034`, `FR-035`).
- **Fields:**

| Field Name | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Auto-generated | — |
| `timestamp` | `Date` | Required | Immutable UTC timestamp | Current UTC |
| `actorId` | `ObjectId` or `Null` | Optional | Ref `admin_users._id` (`null` for failed anonymous login) | `null` |
| `actorEmail` | `String` or `Null` | Optional | Sanitized email snapshot for historical audit readability | `null` |
| `action` | `String` | Required | Enum e.g. `'auth.login'`, `'content.draft_save'`, `'content.publish'`, `'content.unpublish'`, `'media.upload'` | — |
| `entityType` | `String` | Required | `'landing_page'`, `'product'`, `'news_post'`, `'media_asset'`, `'admin_user'`, `'site_settings'`, `'contact_inquiry'` | — |
| `entityId` | `String` or `Null` | Optional | Target document `_id` string or slug | `null` |
| `summary` | `String` | Required | Sanitized plain-text summary (max 500 chars; **zero passwords, JWTs, secrets, or contact PII**) | — |
| `requestId` | `String` | Optional | Correlation ID | — |

- **Example JSON:**
```json
{
  "_id": { "$oid": "674b20000000000000000201" },
  "timestamp": "2026-11-30T08:15:00.000Z",
  "actorId": { "$oid": "674b00000000000000000001" },
  "actorEmail": "admin@onmatch.io",
  "action": "content.publish",
  "entityType": "product",
  "entityId": "674b02000000000000000001",
  "summary": "Published product car-match",
  "requestId": "req-8f2a9c10"
}
```
- **Indexes & Unique Constraints:** `{ timestamp: -1 }`, `{ entityType: 1, timestamp: -1 }`, `{ actorId: 1, timestamp: -1 }`, `{ action: 1, timestamp: -1 }`. Optional TTL index on `timestamp` **TBD per `DEC-09` retention policy**.
- **Relationships & Lifecycle:** References `admin_users._id`. Strictly append-only; no update endpoints; retention/export governed by `DEC-09`.

#### 2.3.3 `contact_inquiries` *(Conditional — Gated by `DEC-05` & `DEC-10`)*
- **Purpose:** Persists public Contact form submissions for Admin Inquiry Inbox review (`FR-020`, `FR-021`).
- **Fields:**

| Field Name | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Auto-generated | — |
| `name` | `String` | Required | Trimmed plain text, 1–120 chars | — |
| `email` | `String` | Required | Valid email format, max 254 chars | — |
| `company` | `String` | Optional | Trimmed plain text, max 160 chars | `""` |
| `message` | `String` | Required | Trimmed plain text, 1–4000 chars | — |
| `productSlug` | `String` or `Null` | Optional | URL-safe slug if submitted in product context | `null` |
| `inquiryStatus` | `String` | Required | `'new'`, `'in_progress'`, `'resolved'`, `'archived'` | `'new'` |
| `submittedAt` | `Date` | Required | UTC timestamp | Current UTC |
| `retentionExpiresAt` | `Date` or `Null` | Optional | **TBD — `DEC-10`** PDPA retention expiry | `null` |
| `updatedBy` | `ObjectId` or `Null` | Optional | Ref `admin_users._id` | `null` |

- **Example JSON:**
```json
{
  "_id": { "$oid": "674b30000000000000000301" },
  "name": "Somchai Jaidee",
  "email": "somchai@example.com",
  "company": "Bangkok Motors Co.",
  "message": "Interested in dealership partnership with CAR MATCH.",
  "productSlug": "car-match",
  "inquiryStatus": "new",
  "submittedAt": "2026-11-30T09:00:00.000Z",
  "retentionExpiresAt": null,
  "updatedBy": null
}
```
- **Indexes & Unique Constraints:** `{ inquiryStatus: 1, submittedAt: -1 }`, `{ submittedAt: -1 }`. Optional TTL/deletion schedule on `retentionExpiresAt` **TBD per `DEC-10`**.
- **Relationships & Lifecycle:** Contains PDPA personal data (never sent to `window.dataLayer` per `NFR-007`). Retention, anonymization, deletion, and email alerting governed strictly by `DEC-10`.

#### 2.3.4 `store_stats` *(Conditional — Gated by `DEC-06`, Release 2 Candidate)*
- **Purpose:** Stores normalized App Store Connect and Google Play metrics history if automated store ingestion is approved (`FR-038`).
- **Fields:**

| Field Name | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Auto-generated | — |
| `productId` | `ObjectId` | Required | Ref `products._id` | — |
| `productSlug` | `String` | Required | Denormalized slug for fast public lookup | — |
| `downloadsDisplay` | `String` | Required | Formatted display string (e.g., `"5,000+"`) | — |
| `rating` | `Double` | Required | `0.0`–`5.0` | — |
| `reviewCount` | `Int32` or `Null` | Optional | `>= 0` | `null` |
| `source` | `String` | Required | `'OFFICIAL_API'` or `'PUBLIC_STORE'` | — |
| `syncedAt` | `Date` | Required | UTC timestamp | Current UTC |

- **Example JSON:**
```json
{
  "_id": { "$oid": "674b40000000000000000401" },
  "productId": { "$oid": "674b02000000000000000001" },
  "productSlug": "car-match",
  "downloadsDisplay": "5,000+",
  "rating": 4.6,
  "reviewCount": 312,
  "source": "OFFICIAL_API",
  "syncedAt": "2026-11-30T06:00:00.000Z"
}
```
- **Indexes & Unique Constraints:** `{ productId: 1, syncedAt: -1 }`, `{ productSlug: 1, syncedAt: -1 }`.
- **Relationships & Lifecycle:** References `products._id`. Append-only snapshot history; ingestion schedule and activation governed by `DEC-06`.

---

## 3. Landing Page Schema (`landing_pages`) — Core Collection

- **Purpose:** Stores editable dynamic content for the Corporate Landing Page (`/`) without altering public page structure or introducing a page builder (`FR-001`–`FR-004`, `FR-026`–`FR-029`).
- **Single Source of Truth Rule (`FR-004`):** Product showcase cards and Hero product tags are **not** stored inside `landing_pages`. Only the section header metadata (`productsSection: { eyebrow, title, description, bottomTagline }`) lives in `landing_pages`, while the product list itself is queried dynamically from published `products` documents.
- **Section Visibility Rule:** Landing page sections (Hero, About, Mission, Products Showcase, News) follow the fixed corporate layout; no arbitrary block reordering or drag-and-drop widget array is included.

### 3.1 Field Definitions

| Field Name | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Auto-generated | — |
| `pageKey` | `String` | Required | Exact constant `'corporate-landing'` (unique singleton) | `'corporate-landing'` |
| `status` | `String` | Required | `'draft'` or `'published'` | `'draft'` |
| `hasUnpublishedChanges` | `Boolean` | Required | `true` when `draft` diverges from `published` | `false` |
| `version` | `Int32` | Required | Passive monotonic document counter (`>= 1`) for observability; does **not** enforce or pre-select any concurrency policy (optimistic locking, advisory locks, and last-write-wins all remain unselected and disabled pending `DEC-16`) | `1` |
| `draft` | `Object` (`LandingSnapshot`) | Required | Validated `LandingSnapshot` subdocument (see §3.2) | Seeded defaults |
| `published` | `Object` (`LandingSnapshot`) or `Null` | Optional | Promoted immutable copy served by public API; `null` if never published | `null` |
| `publishedAt` | `Date` or `Null` | Optional | UTC timestamp of last publish (`FR-027`) | `null` |
| `createdAt` | `Date` | Required | UTC timestamp | Current UTC |
| `updatedAt` | `Date` | Required | UTC timestamp (`FR-027`) | Current UTC |
| `updatedBy` | `ObjectId` or `Null` | Optional | Ref `admin_users._id` | `null` |
| `referencedMediaIds` *(Proposed System Field — Conditional on `FR-032` & `DEC-15`)* | `Array<ObjectId>` | Optional (System-Managed) | **Proposed Backend-owned, system-managed field (NOT an editable CMS field).** Client requests must not set, overwrite, or modify it. Backend derives deduplicated `mediaAssetId`s strictly from defined Landing Page media-reference paths in `draft` and `published` (§6.3). Operational synchronization & reference-safe deletion activate **only if** `[RECOMMENDED]` `FR-032` and `DEC-15` are formally approved. | `[]` *(inactive unless approved)* |

### 3.2 `LandingSnapshot` Subdocument Structure

> **Schema Requirement Semantics (`IR-29`, `TR-DTD-02`):**
> - **`Required (Structural)`** indicates parent keys/containers or structural fields required to preserve valid document shape and data integrity (e.g., `narrativeBlocks: []`, `statistics: []`, `pillars: []`), while allowing empty arrays or partial strings during Draft Save.
> - **`Required (Publish)`** indicates non-empty Core content enforced at `POST /api/v1/admin/landing/publish` per approved Core requirements (`FR-001`–`FR-003`, `AC-01`); Draft Save permits partial or empty strings.
> - **`Optional (Draft)`** / **`Optional`** indicates fields that may remain empty or incomplete during Draft Save (`PUT /api/v1/admin/landing/draft`). Proposed array cardinality targets marked `[PROPOSED DESIGN RULE]` do **not** block Draft Save unless already required by an approved baseline; `mission.pillars[]` min/max bounds remain **`TBD` (`[UNRESOLVED]`) under `DEC-07`** and are not enforced during Core Publish.

| Path inside `draft` / `published` | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `hero.tagline` | `String` | Required (Structural) / Optional (Draft) | Plain text, max 120 chars (`FR-001`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft | `""` |
| `hero.title` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 200 chars (`FR-001`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft, non-empty at Publish | `""` |
| `hero.subtitle` | `String` | Required (Structural) / Optional (Draft) | Plain text, max 500 chars (`FR-001`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft | `""` |
| `hero.primaryCta.label` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 60 chars (`FR-001`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft, non-empty at Publish | `""` |
| `hero.primaryCta.href` | `String` | Required (Publish) / Optional (Draft) | Safe URL (`https://`, `/`, or `#anchor`); empty permitted in Draft (validated if non-empty), non-empty safe URL at Publish (`FR-001`) | `""` |
| `hero.secondaryCta.label` | `String` | Optional | Plain text, 0–60 chars (`FR-001`) | `""` |
| `hero.secondaryCta.href` | `String` | Optional | Safe URL (`https://`, `/`, or `#anchor`) | `""` |
| `hero.backgroundMedia` | `Object` (`MediaRef`) | Optional | `{ mediaAssetId: ObjectId or null, legacyStaticPath: String or null, altText: String }` | `null` |
| `hero.utilityStripText` | `String` | Optional | Plain text, max 200 chars | `""` |
| `about.eyebrow` | `String` | Required (Structural) / Optional (Draft) | Plain text, max 80 chars (`FR-002`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft | `""` |
| `about.title` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 200 chars (`FR-002`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft, non-empty at Publish | `""` |
| `about.description` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 1000 chars (`FR-002`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft, non-empty at Publish | `""` |
| `about.artworkMedia` | `Object` (`MediaRef`) | Optional | Canonical `mediaAssetId` ref (or legacy static path) | `null` |
| `about.narrativeBlocks[]` | `Array<Object>` | Required (Structural) | `{ id: String, eyebrow: String, title: String, body: String }`; empty array `[]` permitted in Draft; item structure validated when present; proposed cardinality target `1–4` (`[PROPOSED DESIGN RULE]` — does not block Draft Save) | `[]` |
| `about.ecosystemHighlight` | `Object` | Required (Structural) | `{ eyebrow: String, title: String, description: String }` (partial strings permitted in Draft) | `{ eyebrow: "", title: "", description: "" }` |
| `about.statistics[]` | `Array<Object>` | Required (Structural) | `{ id: String, value: String, label: String, sourceNote?: String }`; empty array `[]` permitted in Draft; `sourceNote` attribution preserved when stats exist (`FR-002`); proposed cardinality target `1–6` (`[PROPOSED DESIGN RULE]` — does not block Draft Save) | `[]` |
| `about.commitment` | `Object` | Required (Structural) | `{ title: String, body: String }` (partial strings permitted in Draft) | `{ title: "", body: "" }` |
| `mission.eyebrow` | `String` | Required (Structural) / Optional (Draft) | Plain text, max 80 chars (`FR-003`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft | `""` |
| `mission.title` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 200 chars (`FR-003`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft, non-empty at Publish | `""` |
| `mission.description` | `String` | Required (Structural) / Optional (Draft) | Plain text, max 600 chars (`FR-003`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft | `""` |
| `mission.pillars[]` | `Array<Object>` | Required (Structural) | `{ id: String, number: String, title: String, description: String, order: Int32 }`; empty array `[]` permitted in Draft; item structure validated when present; min/max bounds **`TBD — DEC-07`**, not enforced on Core Publish | `[]` |
| `productsSection` | `Object` | Required (Structural) | `{ eyebrow: String, title: String, description: String, bottomTagline?: String }` (`FR-004` header only; partial strings permitted in Draft) | `{ eyebrow: "", title: "", description: "" }` |
| `newsSection` | `Object` | Required (Structural) | `{ eyebrow: String, title: String }` (items queried from `news_posts`; partial strings permitted in Draft) | `{ eyebrow: "", title: "" }` |
| `seo` *(Conditional — `DEC-17`)* | `Object` or `Null` | Optional | **TBD — `DEC-17`**: `{ metaTitle, metaDescription, ogImageMediaAssetId, canonicalUrl }` | `null` |

### 3.3 Example JSON Document (`landing_pages`)

```json
{
  "_id": { "$oid": "674b01000000000000000001" },
  "pageKey": "corporate-landing",
  "status": "published",
  "hasUnpublishedChanges": false,
  "version": 1,
  "draft": {
    "hero": {
      "tagline": "MATCHING THE FUTURE",
      "title": "Connecting Possibilities Through Digital Innovation",
      "subtitle": "ONMATCH เป็นผู้นำในการสร้างสรรค์ระบบนิเวศดิจิทัลแพลตฟอร์มที่เชื่อมโยงผู้คน โอกาส และอนาคตเข้าไว้ด้วยกันอย่างชาญฉลาด",
      "primaryCta": { "label": "Explore Products", "href": "#products" },
      "secondaryCta": { "label": "Learn more →", "href": "#about" },
      "backgroundMedia": {
        "mediaAssetId": { "$oid": "674b04000000000000000001" },
        "legacyStaticPath": "/images/landingpage/hero__background-image.png",
        "altText": "ONMATCH corporate hero banner"
      },
      "utilityStripText": "ONMATCH DIGITAL PLATFORM ECOSYSTEM"
    },
    "about": {
      "eyebrow": "ABOUT ONMATCH",
      "title": "ขับเคลื่อนนวัตกรรมเพื่อการเชื่อมต่อที่ไร้รอยต่อ",
      "description": "เราพัฒนาแพลตฟอร์มที่ตอบสนองความต้องการในชีวิตประจำวัน",
      "artworkMedia": {
        "mediaAssetId": { "$oid": "674b04000000000000000002" },
        "legacyStaticPath": "/images/landingpage/aboutus/about__image.png",
        "altText": "About ONMATCH artwork"
      },
      "narrativeBlocks": [
        { "id": "nb-1", "eyebrow": "ONMATCH CORPORATION", "title": "Who We Are", "body": "ผู้พัฒนาแพลตฟอร์มดิจิทัลครบวงจร" }
      ],
      "ecosystemHighlight": {
        "eyebrow": "ONMATCH ECOSYSTEM",
        "title": "Connected Platforms",
        "description": "เชื่อมโยงทุกความต้องการในระบบนิเวศเดียว"
      },
      "statistics": [
        { "id": "stat-1", "value": "1", "label": "Digital Product", "sourceNote": "Internal baseline" },
        { "id": "stat-2", "value": "10K+", "label": "Active Users", "sourceNote": "Baseline estimate" }
      ],
      "commitment": { "title": "VISION & COMMITMENT", "body": "มุ่งมั่นสร้างคุณค่าที่ยั่งยืนให้ผู้ใช้งาน" }
    },
    "mission": {
      "eyebrow": "OUR MISSION & VALUES",
      "title": "พันธกิจ 4 เสาหลักของ ONMATCH",
      "description": "หลักการทำงานที่เรายึดมั่นเพื่อส่งมอบคุณค่า",
      "pillars": [
        { "id": "p-1", "number": "01", "title": "User-Centric Innovation", "description": "ออกแบบโดยเริ่มต้นจากผู้ใช้งานเสมอ", "order": 1 }
      ]
    },
    "productsSection": {
      "eyebrow": "OUR PRODUCTS",
      "title": "ผลิตภัณฑ์ดิจิทัลของเรา",
      "description": "จับคู่ทุกความต้องการ กับโอกาสที่ใช่",
      "bottomTagline": "หนึ่งแพลตฟอร์มแห่งความเป็นไปได้ · เชื่อมต่อโอกาสใหม่ไปกับ ONMATCH"
    },
    "newsSection": {
      "eyebrow": "NEWS & INSIGHTS",
      "title": "ข่าวสารและบทความล่าสุดจาก ONMATCH"
    },
    "seo": null
  },
  "published": {
    "hero": {
      "tagline": "MATCHING THE FUTURE",
      "title": "Connecting Possibilities Through Digital Innovation",
      "subtitle": "ONMATCH เป็นผู้นำในการสร้างสรรค์ระบบนิเวศดิจิทัลแพลตฟอร์มที่เชื่อมโยงผู้คน โอกาส และอนาคตเข้าไว้ด้วยกันอย่างชาญฉลาด",
      "primaryCta": { "label": "Explore Products", "href": "#products" },
      "secondaryCta": { "label": "Learn more →", "href": "#about" },
      "backgroundMedia": {
        "mediaAssetId": { "$oid": "674b04000000000000000001" },
        "legacyStaticPath": "/images/landingpage/hero__background-image.png",
        "altText": "ONMATCH corporate hero banner"
      },
      "utilityStripText": "ONMATCH DIGITAL PLATFORM ECOSYSTEM"
    },
    "about": {
      "eyebrow": "ABOUT ONMATCH",
      "title": "ขับเคลื่อนนวัตกรรมเพื่อการเชื่อมต่อที่ไร้รอยต่อ",
      "description": "เราพัฒนาแพลตฟอร์มที่ตอบสนองความต้องการในชีวิตประจำวัน",
      "artworkMedia": {
        "mediaAssetId": { "$oid": "674b04000000000000000002" },
        "legacyStaticPath": "/images/landingpage/aboutus/about__image.png",
        "altText": "About ONMATCH artwork"
      },
      "narrativeBlocks": [
        { "id": "nb-1", "eyebrow": "ONMATCH CORPORATION", "title": "Who We Are", "body": "ผู้พัฒนาแพลตฟอร์มดิจิทัลครบวงจร" }
      ],
      "ecosystemHighlight": {
        "eyebrow": "ONMATCH ECOSYSTEM",
        "title": "Connected Platforms",
        "description": "เชื่อมโยงทุกความต้องการในระบบนิเวศเดียว"
      },
      "statistics": [
        { "id": "stat-1", "value": "1", "label": "Digital Product", "sourceNote": "Internal baseline" },
        { "id": "stat-2", "value": "10K+", "label": "Active Users", "sourceNote": "Baseline estimate" }
      ],
      "commitment": { "title": "VISION & COMMITMENT", "body": "มุ่งมั่นสร้างคุณค่าที่ยั่งยืนให้ผู้ใช้งาน" }
    },
    "mission": {
      "eyebrow": "OUR MISSION & VALUES",
      "title": "พันธกิจ 4 เสาหลักของ ONMATCH",
      "description": "หลักการทำงานที่เรายึดมั่นเพื่อส่งมอบคุณค่า",
      "pillars": [
        { "id": "p-1", "number": "01", "title": "User-Centric Innovation", "description": "ออกแบบโดยเริ่มต้นจากผู้ใช้งานเสมอ", "order": 1 }
      ]
    },
    "productsSection": {
      "eyebrow": "OUR PRODUCTS",
      "title": "ผลิตภัณฑ์ดิจิทัลของเรา",
      "description": "จับคู่ทุกความต้องการ กับโอกาสที่ใช่",
      "bottomTagline": "หนึ่งแพลตฟอร์มแห่งความเป็นไปได้ · เชื่อมต่อโอกาสใหม่ไปกับ ONMATCH"
    },
    "newsSection": {
      "eyebrow": "NEWS & INSIGHTS",
      "title": "ข่าวสารและบทความล่าสุดจาก ONMATCH"
    },
    "seo": null
  },
  "publishedAt": "2026-11-30T08:00:00.000Z",
  "createdAt": "2026-11-30T08:00:00.000Z",
  "updatedAt": "2026-11-30T08:00:00.000Z",
  "updatedBy": { "$oid": "674b00000000000000000001" }
}
```

- **Indexes & Unique Constraints:** See Section 8 (`{ pageKey: 1 }` unique).
- **Relationships:** `backgroundMedia.mediaAssetId`, `artworkMedia.mediaAssetId` → `media_assets._id`; `updatedBy` → `admin_users._id`.
- **Lifecycle:** Singleton document created by idempotent seed; supports Save Draft and Publish (no delete or unpublish — Landing Page is always live once published).

---

## 4. Product Schema (`products`) — Core Collection

- **Purpose:** Single unified collection powering **all** products rendered through the **one shared Product Page Template** (`ProductTemplate.tsx`), plus the Landing Page product showcase, header product selector, and global footer product list (`FR-004`, `FR-006`–`FR-008`, `FR-011`).
- **Template Integrity Rule:** No per-product collections or custom layout schemas are permitted. Editors modify structured copy, media references, and repeatable card items while the 8-section template structure remains fixed (`ASM-07`). Repeatable card min/max count bounds and per-product `themeColor` editability remain **`TBD` (`[UNRESOLVED]`) under `DEC-07`** and do not block Core Product publishing.

### 4.1 Top-Level Field Definitions

| Field Name | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Auto-generated | — |
| `slug` | `String` | Required | Lowercase URL-safe `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 2–80 chars, **unique** (`FR-007`) | — |
| `status` | `String` | Required | `'draft'` or `'published'` *(optional `'archived'` gated by `DEC-15`)* | `'draft'` |
| `order` | `Int32` | Required | Public display order `>= 0` (`FR-004`, `FR-007`) | `0` |
| `hasUnpublishedChanges` | `Boolean` | Required | `true` when `draft` differs from `published` | `true` |
| `version` | `Int32` | Required | Passive monotonic document counter (`>= 1`) for observability; does **not** enforce or pre-select any concurrency policy (optimistic locking, advisory locks, and last-write-wins all remain unselected and disabled pending `DEC-16`) | `1` |
| `draft` | `Object` (`ProductSnapshot`) | Required | Validated `ProductSnapshot` (see §4.2) | Pre-filled template defaults |
| `published` | `Object` (`ProductSnapshot`) or `Null` | Optional | Live public snapshot; `null` while Draft/Unpublished (`FR-026`, `NFR-017`) | `null` |
| `publishedAt` | `Date` or `Null` | Optional | UTC timestamp of last publish (`FR-027`) | `null` |
| `archivedAt` *(Conditional — `DEC-15`)* | `Date` or `Null` | Optional | **TBD — `DEC-15`** soft-delete/archive timestamp | `null` |
| `createdAt` | `Date` | Required | UTC timestamp | Current UTC |
| `updatedAt` | `Date` | Required | UTC timestamp | Current UTC |
| `updatedBy` | `ObjectId` or `Null` | Optional | Ref `admin_users._id` | `null` |
| `referencedMediaIds` *(Proposed System Field — Conditional on `FR-032` & `DEC-15`)* | `Array<ObjectId>` | Optional (System-Managed) | **Proposed Backend-owned, system-managed field (NOT an editable CMS field).** Client requests must not set, overwrite, or modify it. Backend derives deduplicated `mediaAssetId`s strictly from defined Product media-reference paths in `draft` and `published` (§6.3). Operational synchronization & reference-safe deletion activate **only if** `[RECOMMENDED]` `FR-032` and `DEC-15` are formally approved. | `[]` *(inactive unless approved)* |

### 4.2 `ProductSnapshot` Subdocument Structure (Shared 8-Section Template)

> **Schema Requirement Semantics (`IR-29`):**
> - **`Required (Structural)`** indicates the parent key/container exists on the snapshot object (e.g., `benefits: { items: [] }`) so Draft Save remains permissive for incomplete content and empty repeatable arrays.
> - **`Required (Publish)`** indicates non-empty Core content enforced at `POST .../publish` per approved Core requirements (`FR-006`–`FR-008`, `FR-011`, `AC-02`); Draft Save permits partial/work-in-progress strings.
> - **`Optional`** / **`[RECOMMENDED]`** / **`[UNRESOLVED]`** fields are never required for Draft Save or Core Publish. Repeatable card min/max count bounds and `themeColor` editability remain **`TBD` (`[UNRESOLVED]`) under `DEC-07`** and are **not** enforced during Core Publish unless `DEC-07` is formally approved.

| Path inside `draft` / `published` | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `name` | `String` | Required (Create & Publish) | Plain text, 1–80 chars (`[PROPOSED DESIGN RULE]`, e.g., `"CAR MATCH"`) | — |
| `tagline` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 160 chars; non-empty at Publish | `""` |
| `headline` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 160 chars; non-empty at Publish | `""` |
| `heroHeadlineAccent` | `String` | Optional | Plain text, max 120 chars | `""` |
| `heroCtaText` | `String` | Optional | Plain text, max 60 chars | `"Features ↗"` |
| `description` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 800 chars; non-empty at Publish | `""` |
| `themeColor` | `String` | Required (Structural) | Hex color `#RRGGBB` — **editability vs. locked `#ffca24` remains `TBD` (`[UNRESOLVED]`) under `DEC-07`** | `"#ffca24"` |
| `navIcon` *(Recommended — `FR-009`)* | `String` | Optional | Enum of approved ONMATCH icon keys: `'search'`, `'matching'`, `'chat'`, `'car'`, `'swipe'`, `'filter'`, `'shield'`, `'play'` | `'car'` |
| `platformBadges[]` | `Array<String>` | Required (Structural) | String badges (e.g., `["IPHONE", "ANDROID"]`); empty array permitted in Draft | `["IPHONE", "ANDROID"]` |
| `landingTeaser` | `Object` | Optional | `{ category?: String, badge?: String, stepLabel?: String, hoverDescription?: String, cardMedia?: MediaRef, hoverVideoMedia?: MediaRef, hoverPosterMedia?: MediaRef }` (powers Landing showcase without dual entry, `FR-004`) | `{}` |
| `media` | `Object` | Required (Structural) | `{ hero?: MediaRef, logo?: MediaRef, overviewPhone?: MediaRef, videoArtwork?: MediaRef, advantagesPhone?: MediaRef }` (all canonical `mediaAssetId` refs; individual slots optional in Draft) | `{}` |
| `about` | `Object` | Required (Structural); `title`/`description` Required (Publish) | `{ eyebrow?: String, title: String, description: String }` (Overview section; partial strings permitted in Draft) | `{ title: "", description: "" }` |
| `benefits` | `Object` | Required (Structural) | `{ headline?: String, items: Array<{ id, iconName?, title, description, isAccent?, order }> }` (empty `items: []` allowed in Draft; item structure validated when present; min/max count bounds **`TBD — DEC-07`**, not enforced on Core Publish) | `{ items: [] }` |
| `features` | `Object` | Required (Structural) | `{ eyebrow?: String, title?: String, items: Array<{ id, iconName?, title, description, order }> }` (empty `items: []` allowed in Draft; item structure validated when present; min/max count bounds **`TBD — DEC-07`**, not enforced on Core Publish) | `{ items: [] }` |
| `guide` | `Object` | Required (Structural) / Optional content in Draft | **Core Guide Content (`FR-006`, `FR-008` — `[CONFIRMED]` `Must`):** `{ eyebrow?: String, title?: String, selectorLabel?: String, buyerGuideSteps?: RoleGuideStep[], sellerGuideSteps?: RoleGuideStep[], roleGuideSteps?: RoleGuideStep[] }` where `RoleGuideStep` = `{ id, step, title, description, imageMedia: MediaRef, screenshotsMedia?: MediaRef, order }`. **Recommended Canonical Structure (`FR-010` — `[RECOMMENDED]` `Should`, NOT mandatory for Core):** optional `roleTabs?: Array<{ key, tabLabel, heading, order, steps: RoleGuideStep[] }>` replacing legacy buyer/seller arrays only if `FR-010` is approved. Core Product CMS remains fully implementable without `FR-010`. | `{}` |
| `videoSection` | `Object` | Required (Structural) | `{ eyebrow?: String, title?: String, items: Array<{ id, title?, videoMedia?: MediaRef, thumbnailMedia?: MediaRef, order }> }` (empty `items: []` allowed in Draft) | `{ items: [] }` |
| `advantages` | `Object` | Required (Structural) | `{ eyebrow?: String, title?: String, description?: String, audienceGroups: Array<{ id, targetAudience, order, steps: Array<{ id, title, description, order }> }> }` (empty `audienceGroups: []` allowed in Draft; item structure validated when present; min/max count bounds **`TBD — DEC-07`**, not enforced on Core Publish) | `{ audienceGroups: [] }` |
| `download` | `Object` | Required (Structural) | `{ headlinePrefix?: String, storeUrls: { appStore: String, googlePlay: String } }` (safe URLs; placeholder URL protection enforced per `FR-011`) | `{ storeUrls: { appStore: "", googlePlay: "" } }` |
| `statistics` | `Object` | Required (Structural) | `{ downloads: String, rating: Double, reviewCount?: Int32, source: 'BASELINE_MOCK' or 'PUBLIC_STORE' or 'OFFICIAL_API', updatedAt?: Date }` (attribution preserved per `FR-011`; manual vs. automated update per `DEC-06`) | `{ downloads: "", rating: 0, source: "BASELINE_MOCK" }` |
| `sections[]` *(Recommended — `FR-009`)* | `Array<Object>` | Optional | Fixed union of 8 `ProductSectionId` values (`hero`, `about`, `benefits`, `features`, `guide`, `video`, `advantages`, `download`) with `{ id, navLabel?, showInNav?, visible?, displayOrder? }` | `DEFAULT_PRODUCT_SECTIONS` |
| `seo` *(Conditional — `DEC-17`)* | `Object` or `Null` | Optional | **TBD — `DEC-17`**: `{ metaTitle, metaDescription, ogImageMediaAssetId, canonicalUrl }` | `null` |

### 4.3 Example JSON Document (`products`)

```json
{
  "_id": { "$oid": "674b02000000000000000001" },
  "slug": "car-match",
  "status": "published",
  "order": 1,
  "hasUnpublishedChanges": false,
  "version": 1,
  "draft": {
    "name": "CAR MATCH",
    "tagline": "Your Digital Showroom",
    "headline": "Matching with ",
    "heroHeadlineAccent": "Digital Showroom .",
    "heroCtaText": "Features ↗",
    "description": "เปลี่ยนรถทุกคันให้เป็นโชว์รูมดิจิทัลของตัวเอง",
    "themeColor": "#ffca24",
    "navIcon": "car",
    "platformBadges": ["IPHONE", "ANDROID"],
    "landingTeaser": {
      "category": "หารถ / หาลูกค้า",
      "badge": "Official Release",
      "stepLabel": "01 / รถที่ใช่ ลูกค้าที่ตรงใจ",
      "cardMedia": {
        "mediaAssetId": { "$oid": "674b04000000000000000010" },
        "legacyStaticPath": "/images/products/car-match/card.png",
        "altText": "CAR MATCH product card"
      }
    },
    "media": {
      "hero": { "mediaAssetId": { "$oid": "674b04000000000000000011" }, "legacyStaticPath": "/images/products/car-match/hero.png", "altText": "CAR MATCH hero" },
      "logo": { "mediaAssetId": { "$oid": "674b04000000000000000012" }, "legacyStaticPath": "/images/products/car-match/logo.png", "altText": "CAR MATCH logo" },
      "overviewPhone": { "mediaAssetId": null, "legacyStaticPath": "/images/products/car-match/overview-phone.png", "altText": "Overview phone" },
      "videoArtwork": { "mediaAssetId": null, "legacyStaticPath": "/images/products/car-match/video-thumbnail.png", "altText": "Video artwork" },
      "advantagesPhone": { "mediaAssetId": null, "legacyStaticPath": "/images/products/car-match/advantages-showcase.png", "altText": "Advantages phone" }
    },
    "about": {
      "eyebrow": "ABOUT CAR MATCH",
      "title": "เปลี่ยนการซื้อขายรถยนต์ ให้เป็นเรื่องง่ายด้วย Digital Showroom",
      "description": "แพลตฟอร์มดิจิทัลที่ช่วยให้การซื้อขายรถยนต์เป็นเรื่องง่าย"
    },
    "benefits": {
      "headline": "ค้นหารถที่ใช่ พบรถที่ตรงใจ",
      "items": [
        { "id": "b-1", "iconName": "search", "title": "ค้นหารถที่ใช่", "description": "ค้นหารถยนต์ที่ตรงกับความต้องการ", "isAccent": false, "order": 1 }
      ]
    },
    "features": {
      "eyebrow": "key features",
      "title": "ฟีเจอร์หลัก",
      "items": [
        { "id": "f-1", "iconName": "swipe", "title": "Swipe Matching", "description": "เชื่อมต่อผู้ซื้อและผู้ขายผ่านระบบ Matching", "order": 1 }
      ]
    },
    "guide": {
      "eyebrow": "HOW IT WORKS",
      "title": "เริ่มต้นใช้งานง่ายๆ",
      "selectorLabel": "เลือกบทบาทของคุณ",
      "buyerGuideSteps": [
        {
          "id": "gs-b1",
          "step": "01",
          "title": "ระบุเงื่อนไขและค้นหารถที่ใช่",
          "description": "เลือกยี่ห้อ รุ่น งบประมาณที่ต้องการ",
          "imageMedia": { "mediaAssetId": null, "legacyStaticPath": "/images/products/car-match/guide/buyer/step-1.png", "altText": "Step 1" },
          "order": 1
        }
      ],
      "sellerGuideSteps": []
    },
    "videoSection": {
      "eyebrow": "VIDEO SHOWCASE",
      "title": "ชมการทำงานของ CAR MATCH",
      "items": [
        {
          "id": "v-1",
          "title": "CAR MATCH Overview",
          "videoMedia": { "mediaAssetId": { "$oid": "674b04000000000000000013" }, "legacyStaticPath": "/videos/products/car-match/hover.mp4", "altText": "CAR MATCH video" },
          "thumbnailMedia": { "mediaAssetId": null, "legacyStaticPath": "/videos/products/car-match/poster.png", "altText": "CAR MATCH video poster" },
          "order": 1
        }
      ]
    },
    "advantages": {
      "eyebrow": "WHY CAR MATCH",
      "title": "ข้อดีของ CAR MATCH",
      "description": "ออกแบบมาเพื่อทั้งผู้ซื้อและผู้ขาย",
      "audienceGroups": [
        {
          "id": "ag-1",
          "targetAudience": "สำหรับผู้ซื้อ (Buyer)",
          "order": 1,
          "steps": [
            { "id": "as-1", "title": "ค้นหารถคุณภาพง่ายดาย", "description": "มีรถให้เลือกหลากหลายพร้อมข้อมูลครบถ้วน", "order": 1 }
          ]
        }
      ]
    },
    "download": {
      "headlinePrefix": "ดาวน์โหลด",
      "storeUrls": {
        "appStore": "https://example.invalid/app-store-placeholder",
        "googlePlay": "https://example.invalid/google-play-placeholder"
      }
    },
    "statistics": {
      "downloads": "1,000+",
      "rating": 4.4,
      "source": "BASELINE_MOCK",
      "updatedAt": "2026-11-30T08:00:00.000Z"
    },
    "sections": [
      { "id": "hero", "navLabel": "Product", "showInNav": true, "visible": true, "displayOrder": 1 }
    ],
    "seo": null
  },
  "published": { "name": "CAR MATCH", "tagline": "Your Digital Showroom" },
  "publishedAt": "2026-11-30T08:00:00.000Z",
  "archivedAt": null,
  "createdAt": "2026-11-30T08:00:00.000Z",
  "updatedAt": "2026-11-30T08:00:00.000Z",
  "updatedBy": { "$oid": "674b00000000000000000001" }
}
```
*(Notes: In actual storage, `published` holds the full validated `ProductSnapshot` promoted from `draft`, abbreviated above for readability. The `https://example.invalid/*` values in `download.storeUrls` are non-routable illustrative placeholders only and must not be published or treated as actual store destinations; approved `FR-011` placeholder Store URL protection remains unchanged.)*

- **Indexes & Unique Constraints:** See Section 8 (`slug` unique; `{ status: 1, order: 1 }`).
- **Relationships:** All `mediaAssetId` fields → `media_assets._id`; `updatedBy` → `admin_users._id`.
- **Lifecycle:** Created in `'draft'` with pre-filled template defaults → Save Draft → Live Preview → Publish (`status: 'published'`, `published = draft`) → Unpublish (`status: 'draft'`, `published = null`). Delete/archive/recovery governed by `DEC-15`.

---

## 5. News Post Schema (`news_posts`) — Core Collection

- **Purpose (Core News CMS — Unconditional, Independent of `DEC-05`):** Replaces the legacy single-media `NewsItem` structure with the approved Core multi-media News CMS (`FR-012`–`FR-017`), supporting multiple ordered images and videos, slideshow with pause-on-hover and resume-on-leave, Fullscreen Lightbox (Close button & `Escape`), Draft/Published workflow, and public detail page retrieval. **Core News CMS is NOT gated by `DEC-05`.**
- **Note on `slug`:** Adding `slug` extends the legacy §12.4 `NewsPost` draft so each post supports a clean public detail endpoint (`GET /api/v1/public/news/:slug`) alongside Landing Page news cards without altering core News behavior.
- **Optional Advanced News Workflows Dependent on `DEC-05` (NOT Approved Core Scope):** Scheduled publish dates (`scheduledPublishAt`), managed category CRUD collection, and multi-stage editorial approval states remain **`TBD — DEC-05`** and are strictly separate from Core News CMS.

### 5.1 Field Definitions

| Field Name | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Auto-generated | — |
| `slug` | `String` | Required | Lowercase URL-safe `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 2–120 chars, **unique** | — |
| `status` | `String` | Required | `'draft'` or `'published'` *(optional `'archived'` gated by `DEC-15`; editorial states gated by `DEC-05`)* | `'draft'` |
| `displayOrder` | `Int32` | Required | Public sort order `>= 0` (`FR-016`, `FR-017`) | `0` |
| `hasUnpublishedChanges` | `Boolean` | Required | `true` when `draft` differs from `published` | `true` |
| `version` | `Int32` | Required | Passive monotonic document counter (`>= 1`) for observability; does **not** enforce or pre-select any concurrency policy (optimistic locking, advisory locks, and last-write-wins all remain unselected and disabled pending `DEC-16`) | `1` |
| `draft` | `Object` (`NewsSnapshot`) | Required | Validated `NewsSnapshot` (see §5.2) | — |
| `published` | `Object` (`NewsSnapshot`) or `Null` | Optional | Live public snapshot; `null` while Draft/Unpublished (`FR-016`, `NFR-017`) | `null` |
| `publishedAt` | `Date` or `Null` | Optional | UTC timestamp of last publish (`FR-012`, `FR-027`) | `null` |
| `scheduledPublishAt` *(Conditional — `DEC-05`)* | `Date` or `Null` | Optional | **TBD — `DEC-05`**; unused unless scheduled publishing is approved | `null` |
| `archivedAt` *(Conditional — `DEC-15`)* | `Date` or `Null` | Optional | **TBD — `DEC-15`** | `null` |
| `createdAt` | `Date` | Required | UTC timestamp | Current UTC |
| `updatedAt` | `Date` | Required | UTC timestamp (`FR-012`) | Current UTC |
| `updatedBy` | `ObjectId` or `Null` | Optional | Ref `admin_users._id` | `null` |
| `referencedMediaIds` *(Proposed System Field — Conditional on `FR-032` & `DEC-15`)* | `Array<ObjectId>` | Optional (System-Managed) | **Proposed Backend-owned, system-managed field (NOT an editable CMS field).** Client requests must not set, overwrite, or modify it. Backend derives deduplicated `mediaAssetId`s strictly from defined News Post & Slideshow media-reference paths in `draft` and `published` (§6.3). Operational synchronization & reference-safe deletion activate **only if** `[RECOMMENDED]` `FR-032` and `DEC-15` are formally approved. | `[]` *(inactive unless approved)* |

### 5.2 `NewsSnapshot` Subdocument Structure

> **Schema Requirement Semantics (`IR-29`, `TR-DTD-02`):**
> - **`Required (Structural)`** indicates fields/containers required to preserve valid document shape and data integrity (e.g., `media: []`, `slideshow.pauseOnHover`).
> - **`Required (Publish)`** indicates non-empty Core content enforced at `POST /api/v1/admin/news/:id/publish` per approved Core requirements (`FR-012`, `FR-017`, `AC-03`).
> - **`Optional (Draft)`** / **`Optional`** indicates fields that may remain partial or empty during Draft Save (`PUT /api/v1/admin/news/:id/draft`) per §11.2. `[RECOMMENDED]` (`FR-045`) and `[UNRESOLVED]` (`DEC-17`) fields are never required for Draft Save or Core Publish.

| Path inside `draft` / `published` | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `title` | `String` | Required (Create & Publish) | Plain text, 1–200 chars (`FR-012`, `[PROPOSED DESIGN RULE]`) | — |
| `category` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 60 chars (`FR-012`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft, non-empty at Publish | `""` |
| `summary` | `String` | Required (Publish) / Optional (Draft) | Plain text, max 600 chars (`FR-012`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft, non-empty at Publish | `""` |
| `content` | `String` | Required (Publish) / Optional (Draft) | Structured plain text / paragraphs (no raw HTML per `NFR-004` `[RECOMMENDED]`), max 20000 chars (`FR-012`, `[PROPOSED DESIGN RULE]`); partial/empty string permitted in Draft, non-empty at Publish | `""` |
| `media[]` | `Array<Object>` | Required (Structural) | Ordered list of `NewsMediaItem` (`FR-013`): `{ id: String, mediaAssetId: ObjectId or null, legacyStaticPath?: String, type: 'image' or 'video', order: Int32 (>= 0, unique within array), altText?: String (required if FR-045 approved), thumbnailMediaAssetId?: ObjectId or null (if FR-045 approved) }` | `[]` |
| `slideshow.pauseOnHover` | `Boolean` | Required (Structural & Core) | Core slideshow pause-on-hover / resume-on-leave behavior (`FR-014`); does not require autoplay | `true` |
| `slideshow.autoPlay` *(Recommended — `FR-045`)* | `Boolean` | Optional | Auto-advance flag (`FR-045` `[RECOMMENDED]`); **disabled (`false`) or omitted by default** and NOT required for Core News functionality | `false` *(or omitted)* |
| `slideshow.intervalMs` *(Recommended — `FR-045`)* | `Int32` or `Null` | Optional | Configurable auto-advance interval `2000`–`30000` ms (`FR-045` `[RECOMMENDED]`); **omitted / `null` by default** unless `FR-045` is approved and `autoPlay: true` | `null` *(or omitted)* |
| `seo` *(Conditional — `DEC-17`)* | `Object` or `Null` | Optional | **TBD — `DEC-17`** | `null` |

### 5.3 Example JSON Document (`news_posts`)

```json
{
  "_id": { "$oid": "674b03000000000000000001" },
  "slug": "onmatch-launches-car-match-milestone",
  "status": "published",
  "displayOrder": 1,
  "hasUnpublishedChanges": false,
  "version": 1,
  "draft": {
    "title": "CAR MATCH ฉลองยอดดาวน์โหลดทะลุเป้าหมายในไตรมาสที่ 4",
    "category": "Product Milestone",
    "summary": "ผู้ใช้งานให้ความไว้วางใจในการค้นหาและจับคู่รถยนต์อย่างล้นหลาม",
    "content": "CAR MATCH เติบโตอย่างต่อเนื่องตลอดไตรมาสที่ 4 ด้วยประสบการณ์การค้นหาและจับคู่รถยนต์ที่โปร่งใสและรวดเร็ว",
    "media": [
      {
        "id": "nm-1",
        "mediaAssetId": { "$oid": "674b04000000000000000021" },
        "type": "image",
        "order": 1,
        "altText": "CAR MATCH Q4 milestone banner",
        "thumbnailMediaAssetId": null
      },
      {
        "id": "nm-2",
        "mediaAssetId": { "$oid": "674b04000000000000000022" },
        "type": "video",
        "order": 2,
        "altText": "CAR MATCH feature highlight video",
        "thumbnailMediaAssetId": { "$oid": "674b04000000000000000023" }
      }
    ],
    "slideshow": {
      "pauseOnHover": true
    },
    "seo": null
  },
  "published": {
    "title": "CAR MATCH ฉลองยอดดาวน์โหลดทะลุเป้าหมายในไตรมาสที่ 4",
    "category": "Product Milestone",
    "summary": "ผู้ใช้งานให้ความไว้วางใจในการค้นหาและจับคู่รถยนต์อย่างล้นหลาม",
    "content": "CAR MATCH เติบโตอย่างต่อเนื่องตลอดไตรมาสที่ 4 ด้วยประสบการณ์การค้นหาและจับคู่รถยนต์ที่โปร่งใสและรวดเร็ว",
    "media": [
      {
        "id": "nm-1",
        "mediaAssetId": { "$oid": "674b04000000000000000021" },
        "type": "image",
        "order": 1,
        "altText": "CAR MATCH Q4 milestone banner",
        "thumbnailMediaAssetId": null
      },
      {
        "id": "nm-2",
        "mediaAssetId": { "$oid": "674b04000000000000000022" },
        "type": "video",
        "order": 2,
        "altText": "CAR MATCH feature highlight video",
        "thumbnailMediaAssetId": { "$oid": "674b04000000000000000023" }
      }
    ],
    "slideshow": {
      "pauseOnHover": true
    },
    "seo": null
  },
  "publishedAt": "2026-11-30T08:30:00.000Z",
  "scheduledPublishAt": null,
  "archivedAt": null,
  "createdAt": "2026-11-30T08:20:00.000Z",
  "updatedAt": "2026-11-30T08:30:00.000Z",
  "updatedBy": { "$oid": "674b00000000000000000001" }
}
```

- **Indexes & Unique Constraints:** See Section 8 (`slug` unique; `{ status: 1, displayOrder: 1, publishedAt: -1 }`; media reference multikey index).
- **Relationships:** `media[].mediaAssetId`, `media[].thumbnailMediaAssetId` → `media_assets._id`; `updatedBy` → `admin_users._id`.
- **Lifecycle:** Created as `'draft'` → media uploaded & ordered → Preview → Publish (`status: 'published'`, `published = draft`, `publishedAt` set) → Unpublish (`status: 'draft'`, `published = null`). Delete/archive governed by `DEC-15`.

---

## 6. Media Asset Schema (`media_assets`) — Core Collection

- **Purpose:** Stores canonical metadata for all uploaded image and video assets while delegating binary storage to the pluggable `MediaStorage` adapter (`FR-030`, `FR-031`, `NFR-005`).
- **Core Media Architecture vs. Pending Production Decisions (`IR-30`):**
  - **Designable & Implementable Core Architecture (NOT blocked by `DEC-02` / `DEC-11`):** Pluggable `MediaStorage` adapter interface (plus local dev adapter), multipart upload request flow, configurable Backend MIME/size validation boundary, MongoDB metadata persistence (`media_assets`, zero Base64), stable `ObjectId` Media Asset ID, opaque `storageKey` abstraction, public media retrieval flow, and media reference relationships.
  - **Pending Decisions Required Before Production Use:** **`DEC-02`** (production media storage target & production adapter config) and **`DEC-11`** (approved production permitted image/video MIME allowlists and maximum file-size limits). Neither production storage provider nor approved MIME/size limits are selected or invented in this draft.
- **Mandatory Rules:**
  - **Zero Base64 binary data** in MongoDB (`FR-030`, `NFR-005`).
  - **Canonical identifier is `_id` (`ObjectId`)** — never a public URL (public delivery URL is resolved dynamically from `storageProvider` + `storageKey`).

### 6.1 Field Definitions

| Field Name | BSON Type | Req / Opt | Validation Rules | Default |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Stable canonical Media Asset ID | — |
| `originalFilename` | `String` | Required | Sanitized display filename, 1–255 chars (path segments stripped) | — |
| `storageKey` | `String` | Required | Unique opaque storage key / generated filename (e.g., `2026/11/<uuid>.<ext>`), **unique** | — |
| `mimeType` | `String` | Required | Server-validated MIME type against configurable allowlist (production policy **`TBD — DEC-11`**) | — |
| `fileSizeBytes` | `Int64` | Required | `> 0`, bounded by configurable max size per media type (production policy **`TBD — DEC-11`**) | — |
| `mediaType` | `String` | Required | Strictly `'image'` or `'video'` | — |
| `storageProvider` | `String` | Required | Pluggable adapter identifier (e.g., `'local-dev'` in dev; production adapter **`TBD — DEC-02`**) | — |
| `uploadedAt` | `Date` | Required | UTC timestamp | Current UTC |
| `uploadedBy` | `ObjectId` | Required | Ref `admin_users._id` | — |
| `metadata` | `Object` | Optional | `{ width?: Int32, height?: Int32, durationSeconds?: Double, defaultAltText?: String }` | `{}` |
| `lifecycleStatus` *(Proposed Option — `DEC-15`)* | `String` | Optional | **Proposed design option only (`TBD — DEC-15`)**: `'active'` by default; soft-delete / `'archived'` / `'deleted'` states are **NOT an approved Core capability** and remain gated by `DEC-15` | `'active'` |

### 6.2 Example JSON Document (`media_assets`)

```json
{
  "_id": { "$oid": "674b04000000000000000021" },
  "originalFilename": "car-match-q4-banner.webp",
  "storageKey": "2026/11/9c7e41a2-5b11-4d8e-9b1f-7f4e2a8c3d10.webp",
  "mimeType": "image/webp",
  "fileSizeBytes": 248320,
  "mediaType": "image",
  "storageProvider": "local-dev",
  "uploadedAt": "2026-11-30T08:18:00.000Z",
  "uploadedBy": { "$oid": "674b00000000000000000001" },
  "metadata": {
    "width": 1600,
    "height": 900,
    "durationSeconds": null,
    "defaultAltText": "CAR MATCH Q4 milestone banner"
  }
}
```

### 6.3 Proposed Media Reference Integrity Design (`[PROPOSED DESIGN — Not Yet Approved]`, `IR-27`, `IR-34`)

- **Applicability Gate (NOT a Core Requirement):** Media deletion/deactivation and reference-safe deletion checks are **NOT unconditional Core requirements**. This design applies **only if** `[RECOMMENDED]` **`FR-032`** (Media Picker & reference-safe deletion) and governing decision **`DEC-15`** (content/asset deletion, soft-delete, archive, and recovery policy) are formally approved and implemented. No hard-delete, soft-delete, archive, or recovery behavior is approved here.
- **Complete Reference Coverage Across Defined Schema Surfaces (Draft AND Published):** When reference-safe deletion/deactivation is implemented, checks must cover **both `draft` and `published` snapshots** across all `8` media reference surfaces actually defined in the schemas (note: `benefits.items[]` and `features.items[]` in §4.2 do not define media reference fields and are therefore not included):
  1. **Landing Page (`landing_pages`):** `hero.backgroundMedia`, `about.artworkMedia` *(+ conditional `seo.ogImageMediaAssetId` only when `DEC-17` is approved)*.
  2. **Product Hero (`products`):** `media.hero`, `media.logo`, `landingTeaser.cardMedia`, `landingTeaser.hoverVideoMedia`, `landingTeaser.hoverPosterMedia`.
  3. **Product Overview (`products`):** `media.overviewPhone`.
  4. **Product Guide (`products`):** `imageMedia` and `screenshotsMedia` across `guide.buyerGuideSteps[]`, `guide.sellerGuideSteps[]`, `guide.roleGuideSteps[]` (and `guide.roleTabs[].steps[]` if `FR-010` `[RECOMMENDED]` is approved).
  5. **Product Video (`products`):** `media.videoArtwork`, `videoSection.items[].videoMedia`, `videoSection.items[].thumbnailMedia`.
  6. **Product Advantages (`products`):** `media.advantagesPhone`.
  7. **News Post SEO Metadata (`news_posts` — Conditional `DEC-17` only):** `seo.ogImageMediaAssetId` only when `DEC-17` is formally approved (no other post-level media fields exist outside `media[]`).
  8. **News Post Media & Slideshow (`news_posts` — Core Media Surface):** `media[].mediaAssetId` (Core) and optional `media[].thumbnailMediaAssetId` (`FR-045` `[RECOMMENDED]`).
- **Proposed Materialized Reference Index (`referencedMediaIds: ObjectId[]`) — Conditional & Non-Binding (`IR-36`, `IR-37`):** Because defined media references span deeply nested objects and arrays across multiple sections, a single nested path index cannot cover all references. This design proposes an optional, Backend-owned top-level field `referencedMediaIds: ObjectId[]` on `landing_pages`, `products`, and `news_posts` (defined in §3.1, §4.1, §5.1), holding the deduplicated union of every `mediaAssetId` extracted from the `8` defined surfaces in either `draft` or `published` of that document, backed by a sparse multikey index `{ referencedMediaIds: 1 }`:
  - **Model vs. Operational Gate:** The schema field definition is a proposed technical design mechanism only; **operational synchronization, index enforcement, and reference-safe deletion are NOT mandatory Core dependencies** for ordinary Create, Save Draft, Publish, Unpublish, or public content retrieval, and activate **only if** `[RECOMMENDED]` `FR-032` and `DEC-15` are formally approved.
  - **Purpose (When Activated):** Enables O(log N) reference-integrity verification across all `8` defined media surfaces in both Draft and Published states before deleting/deactivating any asset.
  - **Ownership:** Owned exclusively by the Backend CMS Service layer; client write payloads cannot set, overwrite, or directly modify `referencedMediaIds`.
  - **Conditional Synchronization Lifecycle (When `FR-032` & `DEC-15` Approved):** Deterministically recomputed inside the Backend write path strictly on approved content mutations (`Create`, `Save Draft`, `Publish`, `Unpublish`, and — only if `FR-043`/`DEC-15` are also approved — `Archive` and `Restore`), reading only fields defined in the schemas. Archive and Restore are **not** Core requirements.
  - **Consistency Risks:** Direct manual MongoDB edits outside the Backend API or a future schema extension adding a new media field without updating the extractor could cause drift between nested snapshots and `referencedMediaIds`.
  - **Optional Rebuild / Reconciliation Strategy (Not Required in Core):** If `FR-032` and `DEC-15` are approved, an optional idempotent Backend CLI reconciliation utility may be provided to scan `landing_pages`, `products`, and `news_posts` and deterministically recompute `referencedMediaIds` from defined `draft` and `published` fields. No reconciliation CLI or background job is required in Core Release 1.
- **Deletion / Archive / Recovery Policy Gate:** Whether asset deletion is permanent hard-delete, soft-delete, or archived with recovery remains **`TBD` (`[UNRESOLVED]`) under `DEC-15`** (and Media Picker reuse/reference-safe deletion UX remains **`FR-032` `[RECOMMENDED]`**).

- **Indexes & Unique Constraints:** See Section 8 (`storageKey` unique; `{ mediaType: 1, uploadedAt: -1 }`; `{ uploadedBy: 1 }`).
- **Relationships:** Referenced by `landing_pages`, `products`, and `news_posts` via `mediaAssetId` (`ObjectId`); references `admin_users._id` via `uploadedBy`.

---

## 7. Admin User Schema (`admin_users`) — Core Collection (Auth-Gated)

- **Purpose:** Stores internal ONMATCH CMS user identity records in a provider-neutral structure that supports **JWT** authentication (`FR-023`, `FR-024`) without prematurely deciding `DEC-03`, `DEC-04`, `DEC-12`, `DEC-13`, or `DEC-14`.
- **Strict Non-Decision Rule:** This schema does **not** select Local Login vs. Corporate SSO (`DEC-03`), does **not** approve an RBAC role matrix (`DEC-04`), does **not** approve a password hashing algorithm (`NFR-002` / `DEC-03`), and does **not** approve JWT TTL, refresh-token storage, cookie flags, CSRF, or XSS policies (`DEC-12`).

### 7.1 Field Definitions

| Field Name | BSON Type | Req / Opt | Validation Rules | Default / Gate |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Auto-generated | — |
| `email` | `String` | Required | Lowercased, trimmed valid email, max 254 chars, **unique** | — |
| `displayName` | `String` | Required | Plain text, 1–120 chars | — |
| `authProvider` | `String` | Required | **`TBD — DEC-03`**: `'local'` or `'sso'` (only the approved mode(s) enabled) | **Gated: `DEC-03`** |
| `localAuth` | `Object` or `Null` | Conditional | **`TBD — DEC-03` & `NFR-002`**: `{ credentialHash: String, passwordUpdatedAt: Date }` — hashing algorithm not locked here; `null` if SSO-only | `null` (**Gated: `DEC-03`**) |
| `ssoIdentity` | `Object` or `Null` | Conditional | **`TBD — DEC-03`**: `{ issuer: String, subject: String }` — protocol/claims mapping pending `DEC-03`; `null` if Local-only | `null` (**Gated: `DEC-03`**) |
| `role` | `String` | Required | **`TBD — DEC-04`**: exact role enum pending Project Owner RBAC matrix approval | **Gated: `DEC-04`** |
| `accountStatus` | `String` | Required | **`TBD — DEC-13`**: `'active'`, `'invited'`, or `'deactivated'` | **Gated: `DEC-13`** |
| `provisioningMethod` | `String` | Optional | **`TBD — DEC-13`**: `'cli_seed'`, `'admin_created'`, or `'email_invite'` (never hardcoded credentials) | **Gated: `DEC-13`** |
| `recoveryState` | `Object` or `Null` | Conditional | **`TBD — DEC-14`**: password reset / lockout metadata only if Local Login selected in `DEC-03` | `null` (**Gated: `DEC-14`**) |
| `tokenVersion` | `Int32` | Optional | **`TBD — DEC-12`**: optional server-side revocation counter if adopted under Formal `DEC-12` Security Architecture Approval | `1` (**Gated: `DEC-12`**) |
| `lastLoginAt` | `Date` or `Null` | Optional | UTC timestamp | `null` |
| `createdAt` | `Date` | Required | UTC timestamp | Current UTC |
| `updatedAt` | `Date` | Required | UTC timestamp | Current UTC |

### 7.2 Example JSON Document (`admin_users` — Provider-Neutral Illustration)

```json
{
  "_id": { "$oid": "674b00000000000000000001" },
  "email": "editor@onmatch.io",
  "displayName": "ONMATCH Content Staff",
  "authProvider": "TBD_PER_DEC_03",
  "localAuth": null,
  "ssoIdentity": null,
  "role": "TBD_PER_DEC_04",
  "accountStatus": "active",
  "provisioningMethod": "TBD_PER_DEC_13",
  "recoveryState": null,
  "tokenVersion": 1,
  "lastLoginAt": "2026-11-30T07:55:00.000Z",
  "createdAt": "2026-11-30T07:00:00.000Z",
  "updatedAt": "2026-11-30T07:55:00.000Z"
}
```

- **Indexes & Unique Constraints:** See Section 8 (`email` unique; conditional unique partial index on `ssoIdentity` if `DEC-03` selects SSO).
- **Relationships:** Referenced by `updatedBy` across CMS collections and `uploadedBy` in `media_assets`.
- **Lifecycle:** Provisioning and deactivation rules remain gated on `DEC-13`; password reset gated on `DEC-14`; session/token revocation gated on `DEC-12`. Never returned with `localAuth` or sensitive token fields in API responses.

---

## 8. Index Design (Core Collections)

Every proposed index below maps to a concrete query pattern or uniqueness invariant (`NFR-009`, `NFR-016` `[RECOMMENDED]`).

| Collection | Index Name | Key Specification | Options | Query Pattern / Purpose | Decision Dependency |
|---|---|---|---|---|---|
| `landing_pages` | `ux_landing_page_key` | `{ pageKey: 1 }` | `unique: true` | Guarantees singleton `'corporate-landing'` document and O(1) lookup for `GET /public/landing` and Admin editor. | None (Core) |
| `landing_pages` | `ix_landing_referenced_media` *(Proposed Design)* | `{ referencedMediaIds: 1 }` | `sparse: true` | Multikey index on materialized Draft+Published media refs (§6.3) for reference-safe media deletion checks across Landing Page. | **`FR-032` `[RECOMMENDED]`**, **`DEC-15`** |
| `products` | `ux_products_slug` | `{ slug: 1 }` | `unique: true` | Enforces unique URL-safe product slugs (`FR-007`) and O(1) lookup for `GET /public/products/:slug`. | None (Core) |
| `products` | `ix_products_status_order` | `{ status: 1, order: 1 }` | — | Powers `GET /public/products` (`status: 'published'` sorted by `order`) and Admin catalog list without in-memory sort. | None (Core) |
| `products` | `ix_products_referenced_media` *(Proposed Design)* | `{ referencedMediaIds: 1 }` | `sparse: true` | Multikey index on materialized Draft+Published media refs (§6.3) covering defined Product media surfaces (Hero, Overview, Guide, Video, and Advantages). | **`FR-032` `[RECOMMENDED]`**, **`DEC-15`** |
| `products` | `ix_products_archived_at` | `{ archivedAt: 1 }` | `partialFilterExpression: { archivedAt: { $type: "date" } }` | Filters archived/soft-deleted products if soft-delete is approved. | **`DEC-15`** |
| `news_posts` | `ux_news_slug` | `{ slug: 1 }` | `unique: true` | Enforces unique news post slugs and O(1) lookup for `GET /public/news/:slug`. | None (Core) |
| `news_posts` | `ix_news_status_order_pub` | `{ status: 1, displayOrder: 1, publishedAt: -1 }` | — | Powers `GET /public/news` (`status: 'published'` sorted by `displayOrder` then newest `publishedAt`, `FR-016`). | None (Core) |
| `news_posts` | `ix_news_referenced_media` *(Proposed Design)* | `{ referencedMediaIds: 1 }` | `sparse: true` | Multikey index on materialized Draft+Published media refs (§6.3) covering all News Post & Slideshow images/videos/thumbnails. | **`FR-032` `[RECOMMENDED]`**, **`DEC-15`** |
| `news_posts` | `ix_news_scheduled` | `{ status: 1, scheduledPublishAt: 1 }` | `partialFilterExpression: { scheduledPublishAt: { $type: "date" } }` | Supports optional scheduled publish lookup **only** if Advanced News Workflows are approved (not needed for Core News CMS). | **`DEC-05`** *(Optional)* |
| `media_assets` | `ux_media_storage_key` | `{ storageKey: 1 }` | `unique: true` | Prevents duplicate storage key collisions across adapter writes. | None (Core) |
| `media_assets` | `ix_media_type_uploaded` | `{ mediaType: 1, uploadedAt: -1 }` | — | Powers Admin Media Picker filtering by `'image'` / `'video'` sorted by newest uploads (`FR-032`). | **`FR-032` `[RECOMMENDED]`** |
| `media_assets` | `ix_media_uploaded_by` | `{ uploadedBy: 1, uploadedAt: -1 }` | — | Supports querying uploads per staff member for operational troubleshooting / audit correlation. | None (Core) |
| `admin_users` | `ux_admin_users_email` | `{ email: 1 }` | `unique: true` | Guarantees unique staff email identity and O(1) lookup during authentication (`FR-023`). | None (Core) |
| `admin_users` | `ux_admin_users_sso_sub` | `{ "ssoIdentity.issuer": 1, "ssoIdentity.subject": 1 }` | `unique: true, partialFilterExpression: { "ssoIdentity.subject": { $type: "string" } }` | Guarantees unique external IdP subject mapping if Corporate SSO is selected. | **`DEC-03`** |
| `admin_users` | `ix_admin_users_role_status` | `{ role: 1, accountStatus: 1 }` | — | Supports Admin user listing & active-role filtering if multi-user management is approved. | **`DEC-04`, `DEC-13`** |

---

## 9. REST API Specification (`/api/v1/*`)

All endpoints are served under `/api/v1/*` by the standalone **Node.js `24.x` + Express 5** Backend. Public endpoints unconditionally enforce `status === 'published'` and `published !== null` on the server (`FR-026`, `NFR-017`) and **never** expose Draft content.

### 9.1 Public API (No Authentication — Published-Only)

| # | Method & Path | Purpose | Auth / Authz | Request Params / Body | Success Response | Error Responses | Validation Rules | FR / AC | DEC |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `GET /api/v1/health` | Service liveness & MongoDB ping check | Public / None | None | `200` `{ data: { status: "ok", db: "connected", timestamp } }` | `503` `{ error: { code: "SERVICE_UNAVAILABLE", message } }` (zero secrets/stack) | None | `FR-039`, `AC-12` | — *(Core; prod DB environment config only: `DEC-01`)* |
| 2 | `GET /api/v1/public/landing` | Retrieve published Corporate Landing Page content (Hero, About, Mission, section headers) | Public / None | None | `200` `{ data: { pageKey, publishedAt, updatedAt, content: LandingSnapshot (resolved media URLs) } }` | `404` (not published), `500` | Server enforces `status === 'published'`, projects `published` only | `FR-001`–`FR-003`, `FR-026`, `AC-01`, `AC-06` | — |
| 3 | `GET /api/v1/public/products` | List all published products sorted by `order` ascending (powers Landing showcase, Header & Footer) | Public / None | Query: none *(status query param ignored; server hardcodes `published`)* | `200` `{ data: ProductPublicSummary[], meta: { total } }` | `500` | Server hardcodes `status === 'published'`; returns `[]` cleanly when zero published (`FR-005` Rec) | `FR-004`, `FR-006`, `FR-011`, `AC-01`, `AC-02` | — *(Core; not blocked by `DEC-07`)* |
| 4 | `GET /api/v1/public/products/:slug` | Retrieve published Product Detail data for the shared Product Page Template | Public / None | Path: `slug` (URL-safe) | `200` `{ data: ProductPublicDetail (resolved media URLs) }` | `400` (invalid slug format), `404` (missing or Draft), `500` | `slug` matches `^[a-z0-9]+(?:-[a-z0-9]+)*$`; server enforces `status === 'published'` | `FR-006`, `FR-011`, `FR-026`, `AC-02`, `AC-06` | — *(Core; optional SEO only: `DEC-17`)* |
| 5 | `GET /api/v1/public/news` | List published News posts sorted by `displayOrder` asc, `publishedAt` desc with ordered `media[]` | Public / None | Query: optional `page` (`>=1`), `limit` (`1..50`) | `200` `{ data: NewsPublicItem[], meta: { page, limit, total } }` | `400` (invalid pagination), `500` | Server hardcodes `status === 'published'`; `media[]` returned sorted by `order` asc | `FR-012`–`FR-016`, `AC-03`, `AC-06` | — *(Core; independent of `DEC-05`)* |
| 6 | `GET /api/v1/public/news/:slug` | Retrieve published News post detail with ordered images/videos & slideshow settings | Public / None | Path: `slug` (URL-safe) | `200` `{ data: NewsPublicDetail (ordered media[] + resolved URLs) }` | `400` (invalid slug), `404` (missing or Draft), `500` | `slug` regex; server enforces `status === 'published'`; never leaks Drafts | `FR-012`–`FR-016`, `AC-03`, `AC-06` | — *(Core; independent of `DEC-05`)* |

### 9.2 Authentication API (`GATED — Do Not Implement Until DEC-03 & DEC-12 Are Satisfied`)

> [!CAUTION]
> **Hard Implementation Gate:** Authentication endpoints below define the architectural contract boundary only. **Do not implement** login, SSO callback, refresh, or session endpoints until **`DEC-03`** (Local vs. SSO) and **`DEC-12`** (JWT Security Architecture Approval) are formally approved.

| # | Method & Path | Purpose | Auth / Authz | Request Params / Body | Success Response | Error Responses | Validation Rules | FR / AC | DEC |
|---|---|---|---|---|---|---|---|---|---|
| 7 | `POST /api/v1/auth/login` *(Local Option Only)* | Authenticate staff via Local Email + Password and issue JWT | Public (rate-limited per `NFR-002`) | Body: `{ email, password }` | `200` `{ data: { user: SafeAdminUser, authMode: "TBD_DEC_12" } }` *(token delivery per `DEC-12`)* | `400`, `401` (invalid creds / inactive), `429` (`NFR-002`), `500` | Valid email & non-empty password; enabled **only** if `DEC-03` selects Local Login | `FR-023`, `NFR-001`, `NFR-002`, `AC-05`, `AC-13` | **`DEC-03`**, **`DEC-12`** |
| 8 | `GET /api/v1/auth/sso/start` *(SSO Option Only)* | Initiate Corporate SSO redirect/handshake | Public | Query: optional `returnTo` (relative `/admin/*` only) | `302` Redirect to approved IdP (or `200` `{ data: { redirectUrl } }`) | `400`, `500` | Allowlist relative `/admin/*` `returnTo` only; enabled **only** if `DEC-03` selects SSO | `FR-023`, `AC-05` | **`DEC-03`**, **`DEC-12`** |
| 9 | `POST /api/v1/auth/sso/callback` *(SSO Option Only)* | Validate IdP auth response/token and issue application JWT | Public (IdP-verified) | Body: IdP callback/token payload per approved protocol | `200` `{ data: { user: SafeAdminUser } }` *(JWT issued per `DEC-12`)* | `400`, `401` (invalid IdP assertion / unauthorized account), `500` | Validate IdP signature/claims per `DEC-03` protocol; verify active ONMATCH user | `FR-023`, `NFR-001`, `AC-05` | **`DEC-03`**, **`DEC-04`**, **`DEC-12`**, **`DEC-13`** |
| 10 | `POST /api/v1/auth/refresh` | Renew JWT access per approved refresh/rotation policy | Refresh credential (`DEC-12`) | Per `DEC-12` (cookie or body `TBD`) | `200` `{ data: { refreshed: true } }` *(per `DEC-12`)* | `401` (missing/invalid/expired/revoked), `500` | Exact rotation, revocation & CSRF rules governed by `DEC-12` | `FR-023`, `FR-024`, `AC-05` | **`DEC-12`** |
| 11 | `POST /api/v1/auth/logout` | Terminate administrative session / revoke token per `DEC-12` | Valid JWT (`401` if missing/invalid/expired) | None (CSRF check if cookie mode per `DEC-12`) | `200` `{ data: { loggedOut: true } }` | `401`, `500` | Revocation behavior governed by `DEC-12` | `FR-023`, `FR-024`, `AC-05` | **`DEC-12`** |
| 12 | `GET /api/v1/auth/me` | Return authenticated admin profile & role claims | Valid JWT (`401` on missing/invalid/expired) | None | `200` `{ data: { id, email, displayName, role } }` | `401`, `500` | Strips all credential/secret fields | `FR-023`, `FR-024`, `AC-05` | **`DEC-04`**, **`DEC-12`** |

### 9.3 Admin Content Management API (JWT Required; RBAC `403` Gated by `DEC-04`)

All endpoints below require a **valid JWT** (rejecting missing, invalid, or expired JWTs with HTTP `401` per `FR-024` / `AC-05`). Fine-grained role checks returning HTTP `403` remain **gated by `DEC-04`** (do not implement role authorization rules until `DEC-04` is approved).

| # | Method & Path | Purpose | Auth / Authz | Request Params / Body | Success Response | Error Responses | Validation Rules | FR / AC | DEC |
|---|---|---|---|---|---|---|---|---|---|
| 13 | `GET /api/v1/admin/landing` | Retrieve Landing Page Draft, Published summary, status & timestamps | Valid JWT / RBAC `TBD (DEC-04)` | None | `200` `{ data: LandingAdminDocument }` | `401`, `403` (`DEC-04`), `404`, `500` | None | `FR-001`–`FR-003`, `FR-026`, `AC-01`, `AC-06` | `DEC-04` |
| 14 | `PUT /api/v1/admin/landing/draft` | Save edits to Landing Page `draft` without altering live `published` | Valid JWT / RBAC `TBD (DEC-04)` | Body: `{ draft: LandingSnapshot }` *(future optional `expectedVersion?: Int32` disabled/uncommitted unless `DEC-16` selects optimistic concurrency)* | `200` `{ data: LandingAdminDocument }` | `400`, `401`, `403`, `500` *(409 version conflict disabled unless `DEC-16` selects optimistic locking)* | Structural schema validation, safe URLs, valid `mediaAssetId`s, pillar item structure (not blocked by unresolved `DEC-07` or `DEC-16`) | `FR-001`–`FR-003`, `FR-026`, `FR-027`, `AC-01`, `AC-06` | `DEC-04` *(Core Draft Save unblocked; optional concurrency only: `DEC-16`)* |
| 15 | `GET /api/v1/admin/landing/preview` | Return resolved Landing Draft + published Products/News for Admin Live Preview | Valid JWT / RBAC `TBD (DEC-04)` | None | `200` `{ data: { landing: LandingSnapshot, products: ProductPublicSummary[], news: NewsPublicItem[] } }` | `401`, `403`, `404`, `500` | Authenticated Admin only; never publicly accessible | `FR-028`, `FR-029`, `AC-06`, `AC-07` | `DEC-04` |
| 16 | `POST /api/v1/admin/landing/publish` | Promote validated Landing `draft` to `published` & update `publishedAt` | Valid JWT / RBAC `TBD (DEC-04)` | None | `200` `{ data: LandingAdminDocument }` | `400` (missing required publish fields), `401`, `403`, `500` | Enforces all required publish fields before promotion | `FR-001`–`FR-003`, `FR-027`, `AC-01`, `AC-06` | `DEC-04` *(Core; independent of `DEC-16`)* |
| 17 | `GET /api/v1/admin/products` | List all products (Draft & Published) sorted by `order` | Valid JWT / RBAC `TBD (DEC-04)` | Query: optional `status` (`draft`/`published`) | `200` `{ data: ProductAdminSummary[], meta: { total } }` | `400`, `401`, `403`, `500` | Validates optional `status` enum | `FR-007`, `FR-026`, `AC-02` | `DEC-04` *(optional archive filter: `DEC-15`)* |
| 18 | `POST /api/v1/admin/products` | Create new product in `'draft'` with unique `slug` & pre-filled shared template defaults | Valid JWT / RBAC `TBD (DEC-04)` | Body: `{ slug, name, draft?: Partial<ProductSnapshot> }` | `201` `{ data: ProductAdminDocument }` | `400`, `401`, `403`, `409` (duplicate `slug`), `500` | URL-safe unique `slug`; initializes pre-filled shared template (not blocked by `DEC-07`) | `FR-006`, `FR-007`, `FR-008`, `AC-02` | `DEC-04` *(Core; not blocked by `DEC-07`)* |
| 19 | `GET /api/v1/admin/products/:id` | Retrieve single product (Draft + Published) by `_id` | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` (`ObjectId`) | `200` `{ data: ProductAdminDocument }` | `400` (invalid `ObjectId`), `401`, `403`, `404`, `500` | Valid 24-hex `ObjectId` | `FR-007`, `FR-026`, `AC-02` | `DEC-04` |
| 20 | `PUT /api/v1/admin/products/:id/draft` | Save edits to product `draft` (text, media, repeatable cards) without altering live `published` | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id`; Body: `{ slug?, draft: ProductSnapshot }` *(future optional `expectedVersion?: Int32` disabled/uncommitted unless `DEC-16` selects optimistic concurrency)* | `200` `{ data: ProductAdminDocument }` | `400`, `401`, `403`, `404`, `409` (duplicate `slug`; *version-conflict 409 disabled unless `DEC-16` selects optimistic locking*), `500` | Validates repeatable item structure (empty arrays allowed in Draft; not blocked by unresolved `DEC-07` or `DEC-16`), safe URLs, valid `mediaAssetId`s, icon keys (`FR-009` Rec) | `FR-007`, `FR-008`, `FR-026`, `FR-027`, `AC-02`, `AC-06` | `DEC-04` *(Core Draft Save unblocked; optional concurrency: `DEC-16`; optional SEO: `DEC-17`)* |
| 21 | `GET /api/v1/admin/products/:id/preview` | Return resolved Product Draft payload for Live Preview (`1440`/`1024`/`390px`) | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` (`ObjectId`) | `200` `{ data: ProductPreviewPayload }` | `400`, `401`, `403`, `404`, `500` | Authenticated Admin only | `FR-028`, `FR-029`, `AC-02`, `AC-06` | `DEC-04` |
| 22 | `POST /api/v1/admin/products/:id/publish` | Validate and promote product `draft` to `published` (`status: 'published'`) | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` | `200` `{ data: ProductAdminDocument }` | `400`, `401`, `403`, `404`, `500` | Enforces Core Publish completeness & repeatable item field integrity (§11.2); does **not** enforce unresolved `DEC-07` count bounds | `FR-006`, `FR-027`, `AC-02`, `AC-06` | `DEC-04` *(Core; independent of `DEC-07` & `DEC-16`)* |
| 23 | `POST /api/v1/admin/products/:id/unpublish` | Remove product from public visibility (`status: 'draft'`, `published: null`) | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` | `200` `{ data: ProductAdminDocument }` | `400`, `401`, `403`, `404`, `500` | Preserves `draft` intact while hiding from public APIs | `FR-027`, `AC-06` | `DEC-04` |
| 24 | `PATCH /api/v1/admin/products/reorder` | Update public `order` across products | Valid JWT / RBAC `TBD (DEC-04)` | Body: `{ items: [{ id, order }] }` | `200` `{ data: { updatedCount } }` | `400`, `401`, `403`, `500` | Unique valid `ObjectId`s, non-negative integer `order` | `FR-004`, `FR-007`, `AC-01`, `AC-02` | `DEC-04` |
| 25 | `GET /api/v1/admin/news` | List all News posts (Draft & Published) sorted by `displayOrder` | Valid JWT / RBAC `TBD (DEC-04)` | Query: optional `status`, `page`, `limit` | `200` `{ data: NewsAdminSummary[], meta: { page, limit, total } }` | `400`, `401`, `403`, `500` | Validates query params | `FR-012`, `FR-017`, `AC-03` | `DEC-04` *(Core; independent of `DEC-05`)* |
| 26 | `POST /api/v1/admin/news` | Create new News post in `'draft'` with unique `slug` & ordered `media[]` | Valid JWT / RBAC `TBD (DEC-04)` | Body: `{ slug, draft: NewsSnapshot }` | `201` `{ data: NewsAdminDocument }` | `400`, `401`, `403`, `409` (duplicate `slug`), `500` | Valid unique `slug`, valid `mediaAssetId`s, unique `media[].order` | `FR-012`, `FR-013`, `FR-017`, `AC-03` | `DEC-04` *(Core; independent of `DEC-05`)* |
| 27 | `GET /api/v1/admin/news/:id` | Retrieve single News post (Draft + Published) by `_id` | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` (`ObjectId`) | `200` `{ data: NewsAdminDocument }` | `400`, `401`, `403`, `404`, `500` | Valid `ObjectId` | `FR-017`, `FR-026`, `AC-03` | `DEC-04` |
| 28 | `PUT /api/v1/admin/news/:id/draft` | Save edits to News post `draft` including media list & media ordering | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id`; Body: `{ slug?, draft: NewsSnapshot }` *(future optional `expectedVersion?: Int32` disabled/uncommitted unless `DEC-16` selects optimistic concurrency)* | `200` `{ data: NewsAdminDocument }` | `400`, `401`, `403`, `404`, `409` (duplicate `slug`; *version-conflict 409 disabled unless `DEC-16` selects optimistic locking*), `500` | Validates `media[]` refs & explicit `order`, `slideshow.pauseOnHover` (not blocked by `DEC-05` or `DEC-16`) | `FR-012`–`FR-014`, `FR-017`, `FR-026`, `AC-03`, `AC-06` | `DEC-04` *(Core Draft Save unblocked; optional concurrency only: `DEC-16`)* |
| 29 | `GET /api/v1/admin/news/:id/preview` | Return resolved News Draft payload for Admin Preview (slideshow + lightbox) | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` (`ObjectId`) | `200` `{ data: NewsPreviewPayload }` | `400`, `401`, `403`, `404`, `500` | Authenticated Admin only | `FR-017`, `FR-029`, `AC-03`, `AC-06` | `DEC-04` |
| 30 | `POST /api/v1/admin/news/:id/publish` | Validate and promote News `draft` to `published` (`status: 'published'`) | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` | `200` `{ data: NewsAdminDocument }` | `400`, `401`, `403`, `404`, `500` | Enforces required publish fields & valid media references | `FR-016`, `FR-017`, `FR-027`, `AC-03`, `AC-06` | `DEC-04` *(Core; independent of `DEC-05` & `DEC-16`)* |
| 31 | `POST /api/v1/admin/news/:id/unpublish` | Remove News post from public visibility (`status: 'draft'`, `published: null`) | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` | `200` `{ data: NewsAdminDocument }` | `400`, `401`, `403`, `404`, `500` | Preserves `draft` intact | `FR-017`, `FR-027`, `AC-03`, `AC-06` | `DEC-04` |
| 32 | `PATCH /api/v1/admin/news/reorder` | Update public `displayOrder` across News posts | Valid JWT / RBAC `TBD (DEC-04)` | Body: `{ items: [{ id, displayOrder }] }` | `200` `{ data: { updatedCount } }` | `400`, `401`, `403`, `500` | Unique valid `ObjectId`s, non-negative integer `displayOrder` | `FR-016`, `FR-017`, `AC-03` | `DEC-04` |

### 9.4 Media API (Core Architecture Unblocked; Production Target & Policy Pending `DEC-02` / `DEC-11`)

> [!NOTE]
> **Implementation Boundary (`IR-30`):** The Core Media Upload Architecture (pluggable `MediaStorage` adapter interface, multipart upload flow, configurable MIME/size validation middleware, `media_assets` metadata persistence, canonical `ObjectId` retrieval, and reference checks) is designable and implementable with a local dev adapter without being blocked by `DEC-02` or `DEC-11`. Production deployment requires formal approval of **`DEC-02`** (production storage target) and **`DEC-11`** (approved production MIME allowlists and max file-size limits).

| # | Method & Path | Purpose | Auth / Authz | Request Params / Body | Success Response | Error Responses | Validation Rules | FR / AC | DEC |
|---|---|---|---|---|---|---|---|---|---|
| 33 | `POST /api/v1/admin/media` | Upload an image or video asset via `MediaStorage` adapter & persist metadata in `media_assets` | Valid JWT / RBAC `TBD (DEC-04)` | `multipart/form-data`: `file`, optional `altText` | `201` `{ data: { id, originalFilename, mediaType, mimeType, fileSizeBytes, url, uploadedAt } }` | `400`, `401`, `403`, `413` (exceeds configured max size; prod policy `DEC-11`), `415` (disallowed MIME; prod policy `DEC-11`), `500` | Configurable server-side MIME & size boundary (`NFR-005`); zero Base64 in MongoDB | `FR-030`, `FR-031`, `NFR-005`, `AC-08`, `AC-11` | `DEC-04`; prod config: `DEC-02`, `DEC-11` |
| 34 | `GET /api/v1/admin/media` | List uploaded media assets for Media Picker (`FR-032` `[RECOMMENDED]`) | Valid JWT / RBAC `TBD (DEC-04)` | Query: optional `mediaType` (`image`/`video`), `page`, `limit` | `200` `{ data: MediaAssetSummary[], meta: { page, limit, total } }` | `400`, `401`, `403`, `500` | Validates filter & pagination params | `FR-032` *(Rec)*, `AC-18` | `DEC-04` |
| 35 | `GET /api/v1/admin/media/:id` | Retrieve single media asset metadata & resolved delivery URL | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` (`ObjectId`) | `200` `{ data: MediaAssetDetail }` | `400`, `401`, `403`, `404`, `500` | Valid `ObjectId` | `FR-030`, `FR-032` *(Rec)*, `AC-08` | `DEC-04` |
| 36 | `DELETE /api/v1/admin/media/:id` *(Conditional / Recommended)* | Delete or deactivate an unreferenced media asset (**applicable only if `FR-032` `[RECOMMENDED]` and `DEC-15` are approved**) | Valid JWT / RBAC `TBD (DEC-04)` | Path: `id` (`ObjectId`) | `200` `{ data: { deleted: true, id } }` | `400`, `401`, `403`, `404`, `409` (referenced by Draft or Published content), `500` | Checks `referencedMediaIds` across **both Draft and Published** `landing_pages`, `products`, and `news_posts` (all `8` defined surfaces, §6.3); hard-delete vs. soft-delete/archive/recovery remains **`TBD — DEC-15`** | `FR-032` *(Rec)*, `AC-18` | `DEC-04`, **`DEC-15`** |
| 37 | `GET /api/v1/public/media/:id` *(Delivery Option)* | Resolve/redirect or stream active public media by canonical `_id` without exposing internal storage keys/paths | Public / None | Path: `id` (`ObjectId`) | `302` Redirect to canonical CDN/storage URL OR `200` streamed asset with `X-Content-Type-Options: nosniff` *(prod mode per `DEC-02`)* | `400`, `404`, `500` | Never exposes raw server filesystem path | `FR-030`, `FR-033`, `AC-08` | Prod mode: `DEC-02` |

### 9.5 Conditional APIs (`NOT APPROVED SCOPE` — Implement ONLY If Governing `DEC` Is Approved)

| Conditional Module | Proposed Endpoint Boundary | Auth / Authz | Related FR / AC | Governing DEC |
|---|---|---|---|---|
| **Site Settings** | `GET /api/v1/public/settings`; `GET /api/v1/admin/settings`; `PUT /api/v1/admin/settings/draft`; `POST /api/v1/admin/settings/publish` | Public read; Admin JWT + RBAC (`DEC-04`) | `FR-018`, `FR-019`, `AC-04` | **`DEC-08`** |
| **Contact Submission & Inbox** | `POST /api/v1/public/contact` (rate-limited + abuse guard); `GET /api/v1/admin/inquiries`; `PATCH /api/v1/admin/inquiries/:id`; `DELETE /api/v1/admin/inquiries/:id` | Public write (rate-limited); Admin JWT + RBAC (`DEC-04`) | `FR-020`, `FR-021`, `AC-04` | **`DEC-05`**, **`DEC-10`** |
| **Audit Logs** | `GET /api/v1/admin/audit-logs` (filter by `entityType`, `action`, `actorId`, `from`, `to`; optional export per `DEC-09`) | Admin JWT + RBAC (`DEC-04`) | `FR-034`, `FR-035`, `AC-09` | **`DEC-09`** |
| **Admin User Lifecycle & Recovery** | `GET/POST/PATCH /api/v1/admin/users`, `POST /api/v1/admin/users/:id/deactivate` (`DEC-13`); `POST /api/v1/auth/password-reset/*` (`DEC-14` if Local Login) | Admin JWT + RBAC (`DEC-04`); public reset token flow (`DEC-14`) | `FR-041`, `FR-042`, `AC-13` | **`DEC-03`**, **`DEC-04`**, **`DEC-13`**, **`DEC-14`** |
| **Content Archive / Restore** | `POST /api/v1/admin/{products,news}/:id/archive`; `POST /api/v1/admin/{products,news}/:id/restore` | Admin JWT + RBAC (`DEC-04`) | `FR-043`, `AC-14` | **`DEC-15`** |
| **SEO / Sitemap / Redirects** | `GET /api/v1/public/sitemap.xml` (or JSON feed); slug redirect lookup | Public read | `FR-044`, `AC-15` | **`DEC-17`** |
| **Analytics & Store Stats** | `GET /api/v1/admin/analytics/*`; `GET /api/v1/public/products/:slug/store-stats` | Admin JWT / Public read | `FR-037`, `FR-038`, `AC-16` | **`DEC-06`** |

---

## 10. API Response and Error Standards

### 10.1 Standard Envelopes

- **Success Envelope (`200 OK` / `201 Created`):**
```json
{
  "data": {},
  "meta": {
    "requestId": "req-91a4c2d0"
  }
}
```
- **Collection / Paginated Success Envelope:**
```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "requestId": "req-91a4c2d1"
  }
}
```
- **Standard Error Envelope (All `4xx` / `5xx` Responses):**
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable safe error message",
    "details": [],
    "requestId": "req-91a4c2d2"
  }
}
```

### 10.2 Standardized HTTP Status & Error Catalog

| HTTP Status | Standard `error.code` | Trigger Condition | Example Payload / Security Rule |
|---|---|---|---|
| `200` / `201` | *(Success)* | Request succeeded / resource created | Returns `{ data, meta? }` with zero internal DB/secret fields. |
| `400` / `422` | `VALIDATION_ERROR` | Schema, type, URL scheme, repeatable bound, or publish-readiness validation failure | `{ error: { code: "VALIDATION_ERROR", message: "Validation failed", details: [{ field: "slug", reason: "Invalid URL-safe format" }] } }` |
| `401` | `UNAUTHORIZED` | **Missing JWT**, **invalid JWT**, or **expired JWT** on protected route (`FR-024`, `AC-05`), or invalid login credentials | `{ error: { code: "UNAUTHORIZED", message: "Authentication required" } }` — never reveals whether an email exists or why signature failed. |
| `403` | `FORBIDDEN` | Authenticated user lacks required role permission (**gated by `DEC-04`**) | `{ error: { code: "FORBIDDEN", message: "Insufficient permissions" } }` |
| `404` | `NOT_FOUND` | Missing resource, unknown `/api/v1/*` route, or Draft resource requested on public endpoint | `{ error: { code: "NOT_FOUND", message: "Resource not found" } }` — Draft records return `404` (identical to non-existent) on public endpoints to prevent Draft enumeration. |
| `409` | `CONFLICT` | Duplicate unique `slug`/`email`, attempting to delete/deactivate a media asset referenced by either **Draft** or **Published** content *(applicable only if `FR-032` `[RECOMMENDED]` and `DEC-15` are approved)*, or stale `expectedVersion` if `DEC-16` selects optimistic concurrency | `{ error: { code: "CONFLICT", message: "Resource conflict" } }` |
| `413` | `PAYLOAD_TOO_LARGE` | Uploaded media exceeds approved **`DEC-11`** size limit or JSON request body exceeds cap (`NFR-006`) | `{ error: { code: "PAYLOAD_TOO_LARGE", message: "File exceeds maximum allowed size" } }` |
| `415` | `UNSUPPORTED_MEDIA_TYPE` | Uploaded file MIME type is not in the approved **`DEC-11`** allowlist | `{ error: { code: "UNSUPPORTED_MEDIA_TYPE", message: "Unsupported file format" } }` |
| `429` | `TOO_MANY_REQUESTS` *(or `RATE_LIMITED`)* | Request exceeds configured rate limit on login (`NFR-002` / `DEC-03`), public contact submission (`DEC-05`/`DEC-10`), or protected API perimeter (`NFR-006` `[RECOMMENDED]`) | `{ error: { code: "TOO_MANY_REQUESTS", message: "Too many requests; please try again later", requestId: "..." } }` |
| `500` | `INTERNAL_SERVER_ERROR` | Unhandled server error | `{ error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred", requestId: "..." } }` — **zero stack traces, DB URIs, or environment values**. |
| `503` | `SERVICE_UNAVAILABLE` | Service degraded or MongoDB connectivity check failed (`GET /api/v1/health`, `FR-039`, `AC-12`) | `{ error: { code: "SERVICE_UNAVAILABLE", message: "Service temporarily unavailable", requestId: "..." } }` — **zero stack traces, DB URIs, credentials, or internal hostnames**. |

### 10.3 Non-SPA-Fallback Rule for `/api/*`

- Express 5 registers a catch-all JSON `404` handler at the end of `/api/v1/*`.
- Reverse-proxy routing configuration (outsourcing handover per `FR-040`) must route all `/api/*` requests exclusively to the Express 5 Backend and **must never** rewrite unmatched `/api/*` paths to Frontend `dist/index.html`.

---

## 11. Validation and Business Rules

### 11.1 Core Business & Integrity Rules

1. **Slug Uniqueness & Normalization (`FR-007`):**
   - Slugs on `products` and `news_posts` are trimmed, lowercased, and validated against `^[a-z0-9]+(?:-[a-z0-9]+)*$` (`[PROPOSED DESIGN RULE]` max 80 chars for products, 120 for news).
   - Uniqueness is enforced both by pre-check in service logic and by MongoDB unique indexes (`ux_products_slug`, `ux_news_slug`), returning HTTP `409 CONFLICT` on collision.
   - Behavior when changing a published product's slug (immutable vs. redirect) remains **`TBD — DEC-17`**.
2. **Staged Validation — Document Creation vs. Draft Save vs. Publish (`FR-026`, `FR-027`, `IR-29`):**
   - **Document Creation:** Requires only structural identifiers (`pageKey` / unique `slug` / `status` / timestamps / initialized `draft` object) so editors can create work-in-progress items immediately.
   - **Draft Save (`PUT .../draft`):** Validates structural BSON types, safe URL schemes (`https://`, `/`, `#anchor` if `NFR-004` adopted), valid `mediaAssetId` references, and non-duplicate item `order` values — does **not** force every optional or incomplete section to be populated while editing.
   - **Publish (`POST .../publish`):** Enforces completeness strictly aligned with Core requirements and Acceptance Criteria (see Validation Matrix §11.2), without assuming optional sections must be populated merely because the schema supports them.
3. **Draft / Published / Unpublished State Transitions (`FR-026`, `FR-027`, `NFR-017`, `IR-37`):**
   - `Create` → `status: 'draft'`, `published: null`, `hasUnpublishedChanges: true`.
   - `Save Draft` → mutates `draft` only; sets `hasUnpublishedChanges: true`, updates `updatedAt` and `version`; leaves `published` and `status` untouched.
   - `Publish` → validates `draft` against Publish rules (§11.2), deep-copies `draft` into `published`, sets `status: 'published'`, `hasUnpublishedChanges: false`, updates `publishedAt` and `updatedAt`.
   - `Unpublish` *(Products & News Posts only)* → sets `status: 'draft'`, sets `published: null`, sets `hasUnpublishedChanges: true`, updates `updatedAt`; retains `draft` for future re-publishing.
   - *Conditional Media Reference Index Synchronization (Not Core):* Ordinary Create, Save Draft, Publish, Unpublish, and public content retrieval do **not** depend on `referencedMediaIds` maintenance. Only if `[RECOMMENDED]` `FR-032` and `DEC-15` are formally approved does the Backend write path recompute `referencedMediaIds` (§6.3) on approved mutations (and on Archive/Restore only if `FR-043`/`DEC-15` are also approved).
4. **Published-Only Public Queries (`FR-016`, `FR-026`, `NFR-017`):**
   - Every `/api/v1/public/*` repository query hardcodes `{ status: 'published', published: { $ne: null } }` and projects only `published` + public metadata (`slug`, `order`/`displayOrder`, `publishedAt`, `updatedAt`). Client query parameters can never override `status`.
5. **Media Reference Validation (`FR-030`, `FR-031`):**
   - Any non-null `mediaAssetId` submitted in a Draft or Publish request must resolve to an existing active document in `media_assets` whose `mediaType` (`'image'` or `'video'`) matches the target slot (e.g., video slot requires `'video'`, thumbnail/image slot requires `'image'`).
6. **Media Ordering (`FR-013`, `FR-014`):**
   - Inside `news_posts.draft.media[]`, every item must carry a non-negative integer `order` with no duplicate `order` values in the same post; Backend normalizes/sorts `media[]` by `order` ascending before persisting and serving so the public slideshow strictly honors saved order.
7. **Repeatable Content & Guide Validation (`FR-008`, `FR-010`, `DEC-07`, `IR-35`):**
   - Every repeatable item present in `features.items`, `benefits.items`, Core guide steps (or optional `roleTabs` if `FR-010` `[RECOMMENDED]` is approved), `videoSection.items`, `advantages.audienceGroups`, and `mission.pillars` must satisfy structural and field integrity (stable `id`, integer `order`, valid item fields).
   - Exact minimum and maximum item count bounds per repeatable group and `themeColor` editability/locking remain **`TBD` (`[UNRESOLVED]`) under `DEC-07`**. Core Publish validation does **not** enforce unapproved min/max item counts and does **not** block Core Product publishing on `DEC-07`.
8. **Invalid or Missing Media Behavior (`FR-033`):**
   - If a referenced media asset fails to load or is missing, public API serialization omits broken internal paths and the Frontend renders a neutral fallback placeholder — **never** substituting another product's imagery (remediating the current `car-match` hardcoded fallback in `CorporateLandingPage.tsx`).
9. **Referential Integrity Considerations Across Draft & Published (`FR-032` `[RECOMMENDED]`, `DEC-15`, `IR-27`, `IR-34`):**
   - **Not a Core Requirement:** Reference-safe media deletion/deactivation applies **only if** `[RECOMMENDED]` `FR-032` and governing decision `DEC-15` (hard-delete vs. soft-delete/archive/recovery) are formally approved and implemented.
   - When approved and implemented, because MongoDB does not enforce foreign-key constraints natively, `MediaService.deleteAsset(id)` queries `{ referencedMediaIds: id }` across `landing_pages`, `products`, and `news_posts` (covering all `8` defined media reference surfaces across **both `draft` and `published` snapshots** per §6.3). If any Draft or Published document references the asset, deletion/deactivation is rejected with HTTP `409 CONFLICT` so neither live pages nor active editor drafts break silently.
10. **Concurrent Editing Considerations (`TBD — DEC-16`, NOT Approved Scope, `IR-42`):**
    - Core schemas include a passive monotonic `version` integer counter for observability only; it does **not** enforce or pre-select optimistic locking, advisory locking, or last-write-wins.
    - Core Draft Save and Core Publish operate without `DEC-16`. Per approved Requirements v0.5 (`FR-043`, `AC-14`, `DEC-16`), `DEC-16` applies strictly to concurrent editing on **Draft Save** (not Publish). Any future `expectedVersion` / HTTP `409` optimistic concurrency check on Draft Save remains **disabled and uncommitted** until `DEC-16` is formally approved.

### 11.2 Document, Draft, and Publish Validation Matrix (`IR-29`)

| Collection / Content Type | Field or Rule | Document Validation (Create) | Draft Validation (`PUT .../draft`) | Publish Validation (`POST .../publish`) | Related FR / AC | Related DEC |
|---|---|---|---|---|---|---|
| `landing_pages` | `pageKey`, `status`, timestamps | Required (`'corporate-landing'`, unique) | Immutable `pageKey` | Required | `FR-026`, `FR-027`, `AC-06` | — |
| `landing_pages` | Hero (`tagline`, `title`, `subtitle`, `primaryCta`) | Seeded default object | Optional/partial strings; valid safe URLs if provided | Non-empty `title` & `primaryCta` (`[PROPOSED DESIGN RULE]` for exact min/max lengths) | `FR-001`, `AC-01` | — |
| `landing_pages` | About (`eyebrow`, `title`, `description`, `narrativeBlocks[]`, `statistics[]`) | Seeded default structural object (`narrativeBlocks: []`, `statistics: []` allowed) | Valid structural types; partial/empty strings and empty arrays allowed; valid `mediaAssetId` if set; proposed cardinality targets (`1–4` / `1–6`) do not block Draft Save | Non-empty `title`/`description`; item structure valid for present items; `statistics[]` attribution preserved when stats exist | `FR-002`, `AC-01` | — |
| `landing_pages` | Mission (`eyebrow`, `title`, `description`, `pillars[]`) | Seeded default structural object (`pillars: []` allowed) | Valid item `id`/`order` if items present; empty array allowed | Non-empty `title`; item field integrity for present `pillars[]` (min/max count bounds **`TBD — DEC-07`**, not enforced on Core Publish) | `FR-003`, `AC-01` | `DEC-07` |
| `landing_pages` | `hero.secondaryCta`, `backgroundMedia`, `artworkMedia`, `seo` | Optional / `null` | Valid URL / `mediaAssetId` if present | Optional (not forced for Publish) | `FR-001`, `FR-002`, `FR-044` | `DEC-17` |
| `products` | `slug`, `status`, `order` | Required unique URL-safe `slug`; `status: 'draft'` | Unique `slug` if changed; `order >= 0` | Unique valid `slug`; `order >= 0` | `FR-007`, `AC-02` | `DEC-17` |
| `products` | Core Identity (`name`, `tagline`, `headline`, `description`, `about.title`, `about.description`) | `name` required; structural containers pre-filled (`""` allowed in Draft) | Valid string types (partial/incomplete strings allowed in Draft) | Non-empty Core identity & overview copy per `FR-006`/`FR-007`/`AC-02` (`[PROPOSED DESIGN RULE]` exact char limits) | `FR-006`, `FR-007`, `AC-02` | — |
| `products` | Repeatable Cards (`benefits`, `features`, Core guide steps, `videoSection`, `advantages`) | Required structural containers (`items: []` / `audienceGroups: []` allowed) | Empty arrays & partial sections allowed; valid item `id`, `order`, and `mediaAssetId` if items present; `roleTabs` optional (`FR-010` `[RECOMMENDED]`) | Item structural & field integrity for present items (`FR-008`, `AC-02`); **min/max count bounds remain `TBD — DEC-07` and are NOT enforced during Core Publish** | `FR-008`, `FR-010` *(Rec)*, `AC-02` | `DEC-07` |
| `products` | `download.storeUrls` & `statistics` | Required structural containers with defaults | Safe URL format if non-empty; valid `source` enum | Placeholder store URLs permitted (rendered disabled per `FR-011`); `statistics.source` attribution preserved | `FR-011`, `AC-02`, `AC-10` | `DEC-06` |
| `products` | `themeColor`, `navIcon`, `sections[]`, `seo` | Structural default (`#ffca24`) / optional | Valid hex / approved icon enum (`FR-009` Rec) if set | `themeColor` editability/locking remains **`TBD — DEC-07`**; `navIcon`/`sections[]` optional (`FR-009` Rec); `seo` optional (`DEC-17`) | `FR-009` *(Rec)*, `FR-044` | `DEC-07`, `DEC-17` |
| `news_posts` | `slug`, `status`, `displayOrder` | Required unique URL-safe `slug`; `status: 'draft'` | Unique `slug` if changed; `displayOrder >= 0` | Unique valid `slug`; `displayOrder >= 0` | `FR-016`, `FR-017`, `AC-03` | — |
| `news_posts` | Core Content (`title`, `category`, `summary`, `content`) | `title` required (`[PROPOSED DESIGN RULE]`); `category`/`summary`/`content` initialized (`""` allowed) | Partial/empty work-in-progress strings allowed for `category`, `summary`, `content` | Non-empty `title`, `category`, `summary`, `content` | `FR-012`, `FR-017`, `AC-03` | — |
| `news_posts` | `media[]` & `slideshow` | `media: []`, `pauseOnHover: true` | Valid `mediaAssetId`, `type` (`image`/`video`), unique `order` | Valid `media[]` refs & unique `order`; `pauseOnHover` boolean; `autoPlay`/`intervalMs`/`altText`/`thumbnailMediaAssetId` optional unless `FR-045` `[RECOMMENDED]` approved | `FR-013`–`FR-015`, `FR-045` *(Rec)*, `AC-03` | — |
| `media_assets` | `originalFilename`, `storageKey`, `mimeType`, `fileSizeBytes`, `mediaType`, `storageProvider`, `uploadedBy` | All required at upload (`POST /admin/media`); zero Base64 | Immutable asset metadata (except optional `metadata.defaultAltText`) | N/A (immediately usable upon validated upload; prod MIME/size caps per `DEC-11`) | `FR-030`, `FR-031`, `NFR-005`, `AC-08` | `DEC-02`, `DEC-11` |
| `media_assets` | `metadata` (`width`, `height`, `durationSeconds`) & `lifecycleStatus` | Optional | Optional | Optional (`lifecycleStatus` soft-delete/archive gated by `DEC-15`) | `FR-030`, `FR-032` *(Rec)* | `DEC-15` |
| `admin_users` | `email`, `displayName`, `authProvider`, `localAuth`/`ssoIdentity`, `role`, `accountStatus` | Unique `email` & `displayName`; auth/role/provisioning fields gated | N/A | N/A (all IdP, credential hashing, RBAC, JWT & recovery rules strictly gated) | `FR-023`, `FR-024`, `FR-041`, `FR-042`, `NFR-001`, `NFR-002` | `DEC-03`, `DEC-04`, `DEC-12`, `DEC-13`, `DEC-14` |

---

## 12. Data Flow and Sequence Diagrams (`[PROPOSED DESIGN]`)

> [!NOTE]
> All sequence diagrams below represent the **proposed Phase 4 technical design**, not implemented runtime behavior.

### 12.1 Public Landing Page Retrieval

```mermaid
sequenceDiagram
    participant Visitor as Public Browser (React SPA)
    participant API as Express 5 Public API
    participant DB as MongoDB
    participant Media as MediaStorage Resolver

    Visitor->>API: GET /api/v1/public/landing
    Visitor->>API: GET /api/v1/public/products
    Visitor->>API: GET /api/v1/public/news
    API->>DB: landing_pages.findOne({ pageKey: "corporate-landing", status: "published", published: { $ne: null } })
    API->>DB: products.find({ status: "published", published: { $ne: null } }).sort({ order: 1 })
    API->>DB: news_posts.find({ status: "published", published: { $ne: null } }).sort({ displayOrder: 1, publishedAt: -1 })
    DB-->>API: Published snapshots only (zero Drafts)
    API->>Media: Resolve canonical mediaAssetId -> delivery URLs
    Media-->>API: Public URLs
    API-->>Visitor: 200 JSON (Landing + Published Products + Published News)
    Visitor->>Visitor: Render Landing Page & dispatch Zero-PII page_view
```

### 12.2 Public Product Retrieval

```mermaid
sequenceDiagram
    participant Visitor as Public Browser (/products/:slug)
    participant API as Express 5 Public API
    participant DB as MongoDB

    Visitor->>API: GET /api/v1/public/products/:slug
    API->>API: Validate slug format
    API->>DB: products.findOne({ slug, status: "published", published: { $ne: null } })
    alt Published product found
        DB-->>API: Published ProductSnapshot
        API-->>Visitor: 200 JSON (Shared ProductTemplate payload)
        Visitor->>Visitor: Render ProductTemplate, guard placeholder storeUrls, dispatch page_view + product_view
    else Missing or Draft only
        DB-->>API: null
        API-->>Visitor: 404 NOT_FOUND (zero Draft leakage)
        Visitor->>Visitor: Render Thai 404 product-not-found screen
    end
```

### 12.3 Admin Editing and Live Preview

```mermaid
sequenceDiagram
    participant Staff as Admin Browser (/admin/*)
    participant API as Express 5 Admin API
    participant DB as MongoDB

    Staff->>API: GET /api/v1/admin/products/:id (with JWT)
    API->>API: authenticateJwt (401 if missing/invalid/expired) + authorizeRole (DEC-04)
    API->>DB: products.findOne({ _id })
    DB-->>API: Full document (draft + published)
    API-->>Staff: 200 JSON
    Staff->>Staff: Click editable slot in ProductTemplate Live Preview (1440/1024/390px)
    Staff->>Staff: Edit text, repeatable cards, or media in side inspector (real-time local preview)
    Staff->>API: PUT /api/v1/admin/products/:id/draft (with JWT)
    API->>API: Validate payload structure, safe URLs, mediaAssetIds (count bounds TBD DEC-07)
    API->>DB: Update draft, updatedAt, hasUnpublishedChanges=true (published untouched)
    DB-->>API: Updated document
    API-->>Staff: 200 JSON (Draft saved; public site unchanged)
```

### 12.4 Draft to Published Workflow

```mermaid
sequenceDiagram
    participant Staff as Admin Browser
    participant API as Express 5 Admin API
    participant DB as MongoDB
    participant Public as Public Website Visitors

    Staff->>API: POST /api/v1/admin/products/:id/publish (with JWT)
    API->>API: Verify JWT (401) + RBAC (DEC-04)
    API->>DB: Load product draft
    API->>API: Validate all required publish fields & media references
    alt Validation passes
        API->>DB: Set published = draft, status = "published", hasUnpublishedChanges = false, publishedAt = now
        DB-->>API: Updated document
        API-->>Staff: 200 JSON (Published)
        Public->>API: GET /api/v1/public/products/:slug
        API-->>Public: 200 JSON (Newly published content live)
    else Validation fails
        API-->>Staff: 400 VALIDATION_ERROR (Public content untouched)
    end
```

### 12.5 News Media Upload

```mermaid
sequenceDiagram
    participant Staff as Admin Browser (News Editor)
    participant API as Express 5 Media API
    participant Store as MediaStorage Adapter (Dev / Prod TBD DEC-02)
    participant DB as MongoDB (media_assets)

    Staff->>API: POST /api/v1/admin/media (multipart file + JWT)
    API->>API: Verify JWT (401) + RBAC (DEC-04)
    API->>API: Validate MIME type & file size via configurable boundary (Prod policy TBD DEC-11)
    alt Disallowed MIME or oversized
        API-->>Staff: 415 UNSUPPORTED_MEDIA_TYPE or 413 PAYLOAD_TOO_LARGE
    else Valid media
        API->>Store: upload(stream, generatedStorageKey)
        Store-->>API: StoredObjectRef
        API->>DB: Insert media_assets metadata (zero Base64)
        alt DB insert succeeds
            DB-->>API: mediaAssetId (ObjectId)
            API-->>Staff: 201 JSON { id, mediaType, mimeType, fileSizeBytes, url }
            Staff->>Staff: Append to NewsPost.draft.media[] with explicit order & preview
        else DB insert fails
            API->>Store: Best-effort delete(generatedStorageKey) (cleanup not guaranteed; no new persistence mechanism)
            Note over API: If cleanup fails, emit sanitized warning log (zero secrets, storage credentials, or stack traces)
            API-->>Staff: 500 INTERNAL_SERVER_ERROR (sanitized error envelope)
        end
    end
```

### 12.6 Public News Slideshow & Lightbox Data Retrieval

```mermaid
sequenceDiagram
    participant Visitor as Public Browser (Landing / News Detail)
    participant API as Express 5 Public API
    participant DB as MongoDB

    Visitor->>API: GET /api/v1/public/news (or GET /api/v1/public/news/:slug)
    API->>DB: Query news_posts where { status: "published", published: { $ne: null } } sorted by { displayOrder: 1, publishedAt: -1 }
    API->>DB: Resolve mediaAssetId references from media_assets
    DB-->>API: Published posts with media[] sorted by explicit order asc
    API-->>Visitor: 200 JSON { title, slug, content, media: [{ type, order, url, altText, thumbnailUrl }], slideshow: { pauseOnHover } }
    Visitor->>Visitor: Render slideshow in saved order (hover pauses, leave resumes)
    Visitor->>Visitor: Click image/video -> open Fullscreen Lightbox (Close button & Escape dismiss)
```

---

## 13. Security Design Boundaries

| Security Dimension | Approved Core Requirements (`[CONFIRMED]`) | Proposed Controls (`[RECOMMENDED]`) | Unresolved Decisions (`[UNRESOLVED]` / `TBD`) | Hard Implementation Gate |
|---|---|---|---|---|
| **Authentication & JWT** | JWT protects admin operations (`FR-023`); reject **missing, invalid, or expired JWT** with HTTP `401` (`FR-024`, `AC-05`); JWT secrets loaded strictly from Backend runtime env (`NFR-001`). | Graceful redirect & unsaved-input preservation on session expiry (`FR-025`). | Identity Provider Local vs. SSO (`DEC-03`); Local password hashing & login rate limiting (`NFR-002`); JWT token storage, TTLs, refresh rotation/revocation, cookies, CSRF & XSS (`DEC-12`); provisioning (`DEC-13`); password recovery (`DEC-14`). | **Do not implement Backend auth endpoints until `DEC-03` and `DEC-12` are formally approved.** |
| **Authorization (RBAC)** | Backend enforces all authorization checks; **Frontend route guards are UX convenience only and are NEVER a security boundary**. | — | Exact role set & permission matrix returning HTTP `403` (`DEC-04`). | **Do not implement role authorization rules until `DEC-04` is approved.** |
| **Public vs. Draft Isolation** | Public APIs unconditionally filter `status === 'published'` on the server and return `404` for Drafts (`FR-016`, `FR-026`, `NFR-017`). | — | Archive/delete/recovery lifecycle (`DEC-15`). | Mandatory on all `/api/v1/public/*` routes from Day 1. |
| **Input & Perimeter Security** | Backend validates all write payloads before DB persistence. | Strict schema validation & NoSQL `$`-operator rejection (`NFR-003`); plain-text storage & safe URL allowlist `https://` or `/` (`NFR-004`); security headers, CORS allowlist, payload caps, rate limiting (`NFR-006`); secret/PII log redaction (`NFR-022`). | Contact form spam/abuse & PDPA retention rules (`DEC-05`, `DEC-10`). | `[RECOMMENDED]` controls require scope confirmation before locking as mandatory. |
| **Media Upload Security** | Server-side MIME type & file-size validation boundary (`FR-031`, `NFR-005`); zero Base64 in MongoDB (`FR-030`, `NFR-005`); pluggable `MediaStorage` interface (`FR-030`). | Reference-safe deletion across Draft & Published (`FR-032` / §6.3); magic-byte inspection, UUID filenames, `.svg`/`.html` blocking, `nosniff` header (Requirements v0.5 §12). | Exact production max file sizes & permitted image/video MIME allowlist (`DEC-11`); production storage target (`DEC-02`). | **Core Media Upload Architecture is unblocked for design/local-dev; production storage adapter & production MIME/size policy require `DEC-02` and `DEC-11` approval before production use.** |
| **Config & Secret Isolation** | Frontend static build (`dist/`) uses non-secret build-time config only (zero secrets/JWT keys/DB creds); Backend reads all secrets strictly at runtime via env vars (`FR-040`, `NFR-001`, `NFR-021`). | — | Production DB URI/TLS (`DEC-01`); storage credentials (`DEC-02`). | Verified via secret scan & build audit (`AC-11`, `AC-12`). |

---

## 14. Requirements Traceability

### 14.1 Preserved Priority Totals (Authoritative Requirements v0.5)

- **Core Release 1 (`[CONFIRMED]` `Must`):** `37` requirements (`27` FRs + `10` NFRs)
- **Recommended (`[RECOMMENDED]` `Should`):** `18` requirements (`6` FRs + `12` NFRs)
- **Conditional Release 1 (`[UNRESOLVED]` `Should (Conditional)`):** `10` requirements (`9` FRs + `1` NFR)
- **Release 2 (`[UNRESOLVED]` `Could (Conditional)`):** `3` requirements (`3` FRs)
- **Total Mapped:** **`68 / 68`** *(zero upgrades of Recommended or Conditional items to Core; zero invented IDs)*.

### 14.2 Detailed Traceability Matrix

| Requirement IDs | Priority Tier | Mapped ACs | Database Collection(s) | REST API Endpoint(s) | Related DEC(s) | Design Section(s) |
|---|---|---|---|---|---|---|
| `FR-001` – `FR-003` | Core (`[CONFIRMED]` `Must`) | `AC-01`, `AC-06` | `landing_pages`, `media_assets` | `GET /public/landing`; `GET/PUT/POST /admin/landing/*` | — *(Future pillar count bounds only: `DEC-07`)* | §3, §9.1, §9.3, §12.1 |
| `FR-004` | Core (`[CONFIRMED]` `Must`) | `AC-01`, `AC-02` | `products`, `media_assets` | `GET /public/products`; `PATCH /admin/products/reorder` | — | §3, §4, §9.1, §9.3 |
| `FR-006` – `FR-008`, `FR-011` | Core (`[CONFIRMED]` `Must`) | `AC-02`, `AC-10` | `products`, `media_assets` | `GET /public/products/*`; `GET/POST/PUT/PATCH /admin/products/*` | — *(Future card bounds & `themeColor` policy only: `DEC-07`)* | §4, §8, §9.1, §9.3, §11, §12.2 |
| `FR-012` – `FR-017` | Core (`[CONFIRMED]` `Must`) | `AC-03`, `AC-06` | `news_posts`, `media_assets` | `GET /public/news*`; `GET/POST/PUT/PATCH /admin/news/*` | — *(Optional Advanced News Workflows only: `DEC-05`)* | §5, §8, §9.1, §9.3, §11, §12.5–§12.6 |
| `FR-022` – `FR-024` | Core (`[CONFIRMED]` `Must`) | `AC-05`, `AC-07`, `AC-11` | `admin_users` | `/api/v1/auth/*`; all `/api/v1/admin/*` (`401` gate) | `DEC-03`, `DEC-04`, `DEC-12` | §7, §9.2, §10.2, §13 |
| `FR-026` – `FR-029` | Core (`[CONFIRMED]` `Must`) | `AC-06`, `AC-07` | `landing_pages`, `products`, `news_posts` | `PUT .../draft`, `GET .../preview`, `POST .../publish`, `POST .../unpublish` | — *(Core Draft/Publish/Unpublish/Preview unblocked; conditional Archive/Delete: `DEC-15`; optional Draft Save concurrency: `DEC-16`)* | §2.1, §9.3, §11, §12.3–§12.4 |
| `FR-030`, `FR-031`, `FR-033` | Core (`[CONFIRMED]` `Must`) | `AC-08`, `AC-11` | `media_assets` | `POST /admin/media`, `GET /public/media/:id` | — *(Core Media Architecture unblocked; prod storage target: `DEC-02`; prod upload policy: `DEC-11`)* | §6, §9.4, §11, §12.5 |
| `FR-036` | Core (`[CONFIRMED]` `Must`) | `AC-10` | *(Client `window.dataLayer`)* | Public routes (`page_view` on `/`, `/products/:slug`, `/contact`) | — | §12.1–§12.2 |
| `FR-039`, `FR-040` | Core (`[CONFIRMED]` `Must`) | `AC-12` | *(DB ping via `MongoClient`)* | `GET /api/v1/health`; `/api/*` non-SPA-fallback | — *(Core Health & Handover unblocked; prod DB/media provider config only: `DEC-01`, `DEC-02`)* | §1.2, §9.1, §10.3, §13 |
| `NFR-001`, `NFR-005`, `NFR-007` | Core (`[CONFIRMED]` `Must`) | `AC-05`, `AC-08`, `AC-10`, `AC-11` | `admin_users`, `media_assets` | `/auth/*`, `POST /admin/media`, Public routes | `DEC-12` *(hard gate for `NFR-001` JWT auth)*; prod upload policy only: `DEC-11` *(`NFR-005`)*; `NFR-007` has no `DEC` dependency | §6, §7, §13 |
| `NFR-011`, `NFR-012`, `NFR-014` | Core (`[CONFIRMED]` `Must`) | `AC-07`, `AC-10` | *(Frontend UI & Public parity)* | Admin preview & public endpoints | — | §1.2, §12.1–§12.3 |
| `NFR-017` | Core (`[CONFIRMED]` `Must`) | `AC-06` | `landing_pages`, `products`, `news_posts` | All `/api/v1/public/*` | — | §2.1, §9.1, §11, §13 |
| `NFR-018`, `NFR-019`, `NFR-021` | Core (`[CONFIRMED]` `Must`) | `AC-12` | All Core Collections | `GET /api/v1/health` + independent artifacts | — *(Core Handover & portability unblocked; prod DB/media provider config only: `DEC-01`, `DEC-02`)* | §1.2, §10.3, §13 |
| `FR-005`, `FR-009`, `FR-010`, `FR-025`, `FR-032`, `FR-045` | Recommended (`[RECOMMENDED]` `Should`) | `AC-18` | `products`, `news_posts`, `media_assets` | `GET /public/*`, `GET/DELETE /admin/media*` | `DEC-07` *(optional `FR-010` bounds)*, `DEC-12` *(`FR-025` session)*, **`DEC-15`** *(`FR-032` media deletion/deactivation)* | §4.2, §5.2, §6, §8, §9.4, §11 |
| `NFR-003`, `NFR-004`, `NFR-006`, `NFR-008` – `NFR-010`, `NFR-013`, `NFR-015`, `NFR-016`, `NFR-020`, `NFR-022`, `NFR-023` | Recommended (`[RECOMMENDED]` `Should`) | `AC-17`, `AC-18` | Indexes across Core Collections | Validation, error envelope, security middleware across `/api/v1/*` | — | §8, §10, §11, §13 |
| `FR-018`, `FR-019` | Conditional R1 (`[UNRESOLVED]`) | `AC-04` | `site_settings` *(Conditional)* | `/public/settings`, `/admin/settings*` *(Conditional)* | **`DEC-08`** | §2.3.1, §9.5 |
| `FR-020`, `FR-021` | Conditional R1 (`[UNRESOLVED]`) | `AC-04` | `contact_inquiries` *(Conditional)* | `POST /public/contact`, `/admin/inquiries*` *(Conditional)* | **`DEC-05`**, **`DEC-10`** | §2.3.3, §9.5 |
| `FR-034`, `FR-035` | Conditional R1 (`[UNRESOLVED]`) | `AC-09` | `audit_logs` *(Conditional)* | `GET /admin/audit-logs` *(Conditional)* | **`DEC-09`** | §2.3.2, §9.5 |
| `FR-041`, `FR-042`, `NFR-002` | Conditional R1 (`[UNRESOLVED]`) | `AC-13` | `admin_users` *(Conditional fields)* | `/admin/users*`, `/auth/password-reset/*` *(Conditional)* | **`DEC-03`**, **`DEC-13`**, **`DEC-14`** | §7, §9.2, §9.5, §13 |
| `FR-043` | Conditional R1 (`[UNRESOLVED]`) | `AC-14` | `products`, `news_posts` (`archivedAt`, `version`) | `POST .../archive`, `.../restore` *(Conditional)* | **`DEC-15`**, **`DEC-16`** | §4.1, §5.1, §8, §9.5, §11 |
| `FR-037`, `FR-038` | Release 2 (`[UNRESOLVED]`) | `AC-16` | `store_stats` *(Conditional)* | `/admin/analytics/*`, `/public/products/:slug/store-stats` *(Conditional)* | **`DEC-06`** | §2.3.4, §9.5 |
| `FR-044` | Release 2 (`[UNRESOLVED]`) | `AC-15` | `seo` subdocuments *(Conditional)* | `GET /public/sitemap.xml` *(Conditional)* | **`DEC-17`** | §3.2, §4.2, §5.2, §9.5 |

---

## 15. Unresolved Decisions, Governance Conflicts, and Design Risks

### 15.1 Unresolved Decisions (`DEC-01` – `DEC-17`) — None Resolved Here

| DEC ID | Topic | Status | Impact on Detailed Design & Subsequent Implementation |
|---|---|---|---|
| **DEC-01** | Production MongoDB Environment | **`TBD` (`[UNRESOLVED]`)** | Affects production URI/TLS flags, connection pool tuning, and managed vs. self-hosted backup commands in handover docs. Does not block schema/repository implementation. |
| **DEC-02** | Production Media Storage Target | **`TBD` (`[UNRESOLVED]`)** | Does **not** block Core Media Upload Architecture (`MediaStorage` interface, local dev adapter, metadata schema). Required before production storage adapter implementation, delivery mode (`GET /public/media/:id`), and production media backup docs. |
| **DEC-03** | Admin Identity Provider (Local vs. SSO) | **`TBD` (`[UNRESOLVED]`)** | **Hard Gate** for `admin_users` (`authProvider`, `localAuth` vs. `ssoIdentity`), `ux_admin_users_sso_sub` index, `/auth/login` vs. `/auth/sso/*` endpoints, and `NFR-002`/`FR-042`. |
| **DEC-04** | RBAC Roles & Permission Matrix | **`TBD` (`[UNRESOLVED]`)** | **Hard Gate** for `admin_users.role` enum, `authorizeRole` (`403`) middleware across all `/api/v1/admin/*` routes, and role-scoped Admin UI controls. |
| **DEC-05** | News Extra Workflows & Contact Inquiry Scope | **`TBD` (`[UNRESOLVED]`)** | Does **not** gate Core News CMS (`FR-012`–`FR-017`), Core News CRUD, or Public News APIs. Governs only optional Advanced News Workflows (`scheduledPublishAt`, approval states, category CRUD, `ix_news_scheduled`) and Release 1 inclusion of `contact_inquiries` + Inquiry Inbox APIs (`FR-020`, `FR-021`). |
| **DEC-06** | GA4 / Consent Banner & Store Stats Timing | **`TBD` (`[UNRESOLVED]`)** | Determines Release 2 activation of `store_stats` collection, automated ingestion vs. manual CMS editing of `products.draft.statistics`, and GA4 proxy endpoints. |
| **DEC-07** | Repeatable Card Bounds & `themeColor` | **`TBD` (`[UNRESOLVED]`)** | Does **not** block Public product reads (`GET /public/products*`), Product creation (`POST /admin/products`), Draft Save, Core Product publishing, or structural item validation (`FR-008`, `AC-02`). Remains unresolved strictly for future min/max repeatable array count enforcement (`mission.pillars`, `products.benefits.items`, `features.items`, Core guide steps / optional `roleTabs` if `FR-010` approved, `advantages.audienceGroups`) and whether per-product `themeColor` is editable or locked to `#ffca24`. |
| **DEC-08** | Site Settings Scope (`ContactPage` & `Footer`) | **`TBD` (`[UNRESOLVED]`)** | Determines activation of `site_settings` collection and `/public/settings` + `/admin/settings*` endpoints. |
| **DEC-09** | Audit Log Scope, Retention & Export | **`TBD` (`[UNRESOLVED]`)** | Determines activation of `audit_logs` collection, mutation hooks, TTL retention index, `GET /admin/audit-logs`, and CSV export. |
| **DEC-10** | Contact Notification, PDPA Retention & Deletion | **`TBD` (`[UNRESOLVED]`)** | Determines `contact_inquiries.retentionExpiresAt` TTL/purge policy, mail provider config, and gating of `form_submit` event dispatch (`FR-020`). |
| **DEC-11** | Media Upload Size & Format Policy | **`TBD` (`[UNRESOLVED]`)** | Does **not** block Core Media Upload Architecture or configurable validation middleware. Required before production use to lock exact byte caps (`413`) and permitted image/video MIME allowlists (`415`) in `POST /api/v1/admin/media` and Admin upload UI. |
| **DEC-12** | JWT Security Architecture Policy | **`TBD` (`[UNRESOLVED]`)** | **Hard Gate** for JWT token storage, access/refresh TTLs, refresh-token rotation/revocation (`tokenVersion` or revocation store), cookie flags, CSRF, and XSS controls across `/api/v1/auth/*`. |
| **DEC-13** | Admin Account Provisioning & Deactivation | **`TBD` (`[UNRESOLVED]`)** | Determines `admin_users.provisioningMethod` (`cli_seed` vs. `admin_created` vs. `email_invite`), `/admin/users*` endpoints, and deactivation/revocation flow (`FR-041`). |
| **DEC-14** | Password Reset & Recovery (If Local Login) | **`TBD` (`[UNRESOLVED]`)** | Determines `admin_users.recoveryState` fields and `/auth/password-reset/*` flow if `DEC-03` chooses Local Login (`FR-042`). |
| **DEC-15** | Content Deletion, Archive & Recovery Policy | **`TBD` (`[UNRESOLVED]`)** | Determines `archived` status, `archivedAt` index/retention, soft-delete vs. hard-delete endpoints, and whether revision rollback history is added (`FR-043`). |
| **DEC-16** | Concurrent Editing & Conflict Handling | **`TBD` (`[UNRESOLVED]`)** | Determines whether `expectedVersion` → `409 CONFLICT` optimistic concurrency, advisory locks, or last-write-wins is enforced on Draft saves (`FR-043`). |
| **DEC-17** | SEO Metadata, OG, Canonical, Sitemap & Slug Rules | **`TBD` (`[UNRESOLVED]`)** | Determines activation of `seo` subdocuments, sitemap endpoint, and slug-change redirect vs. immutability rules (`FR-044`). |

### 15.2 Explicit Cross-Document Governance Notes & Conflicts Identified

1. **Verified Status — Clarification 001 (`IR-31`):** Direct inspection of [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) confirms its metadata (`Status: APPROVED — PROJECT OWNER APPROVED`), §5 Approval Record (`Approval Decision: APPROVED`, `Approval Date: 2026-11-30`, `Approved Version: 0.1`, `Project Owner: Project Owner`), and §6 Change Control are internally consistent and consistent with Requirements v0.5 (`APPROVED — PROJECT OWNER APPROVED`, `2026-11-30`). Clarification 001 clarifies governance wording (`CL-01`–`CL-04`) only and explicitly does **not** approve `DEC-12` or alter any requirement/DEC status.
2. **Conflict #1 — `ASM-06` Phrasing vs. `DEC-13`:** Approved Requirements v0.5 §9 (`ASM-06`, untouched) mentions environment-driven CLI seeding, while `DEC-13` leaves provisioning choice open (CLI seed, Super Admin creation, or email invite). Consistent with Solution Architecture v0.1 §16.3, this design avoids hardcoding any single provisioning method in `admin_users` until `DEC-13` is resolved.
3. **Conflict #2 — Legacy `NewsPost` Schema vs. Public Detail `slug`:** Legacy `ONMATCH_SYSTEM_ARCHITECTURE.md` §12.4 omitted `slug` on `NewsPost`; this design adds `slug` (`ux_news_slug`) to satisfy public detail retrieval (`GET /api/v1/public/news/:slug`) while remaining compatible with Landing Page slideshow/lightbox requirements.
4. **Chronology Note — Early Working Draft (`IR-43`, `TR-DTD-01`):** Per [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) §13.2 and §13.5, Phase 4.3.2 formally follows Phase 4.3.1 Solution Architecture approval. This document was initially drafted early as a working technical design prior to Phase 4.3.1 Solution Architecture approval. Solution Architecture `v0.1` was subsequently **`APPROVED — PROJECT OWNER APPROVED`** on `2026-11-30` (with acknowledged observations `TR-OBS-01` and `TR-OBS-02`), and this DTD was reconciled to conform to that approved baseline. Following Independent Formal Technical Review, remediation (`TR-DTD-01`–`TR-DTD-06`), and Focused Independent Re-Audit (`APPROVE FOR PROJECT OWNER REVIEW`), this DTD `v0.1` was formally **`APPROVED — PROJECT OWNER APPROVED`** on `2026-11-30` (see §17). This approval applies strictly to the DTD document, does **not** resolve `DEC-01`–`DEC-17`, and does **not** authorize implementation.

### 15.3 Assumptions, Dependencies & Deferred Design Details

- **Inherited Assumptions:** `ASM-01`–`ASM-08` from Requirements v0.5 (with `ASM-06` aligned to `DEC-13` per Solution Architecture v0.1).
- **Deferred Details (Pending Formal Decision Approval):** Exact `DEC-12` token/cookie/CSRF specification; exact `DEC-11` production MIME allowlist & max byte sizes; exact `DEC-07` repeatable card min/max constants; production `DEC-02` storage adapter credentials & reverse-proxy rules; exact `DEC-04` role-to-endpoint permission matrix; conditional collection activation (`DEC-05`, `DEC-06`, `DEC-08`, `DEC-09`, `DEC-10`, `DEC-13`–`DEC-17`).

---

## 16. Implementation Readiness Checklist

Completed based on the Phase 4.3.2 Focused Independent Post-Remediation Re-Audit (`APPROVE FOR PROJECT OWNER REVIEW`, `0` remaining findings) and formal Project Owner approval on `2026-11-30`:

- [x] **Database Schema Review:** Verified 5 Core Collections (`landing_pages`, `products`, `news_posts`, `media_assets`, `admin_users`), Core vs. `[RECOMMENDED]` separation (`FR-010`, `FR-045`), and separation of 4 Conditional Collections (`site_settings`, `audit_logs`, `contact_inquiries`, `store_stats`). *(Re-Audit: `PASS`)*
- [x] **Index Review:** Verified unique constraints, public query sort indexes, proposed materialized `referencedMediaIds` Draft+Published indexes (§6.3, §8), and decision-dependent partial indexes. *(Re-Audit: `PASS`)*
- [x] **API Contract Review:** Verified `/api/v1/*` Public, Auth, Admin, Media, and Conditional endpoint contracts, Core News independence from `DEC-05`, response envelopes, error catalog (§10.2), and `/api/*` non-SPA-fallback rule (§9–§10). *(Re-Audit: `PASS`)*
- [x] **Security Gate Review:** Confirmed `DEC-03` (IdP), `DEC-04` (RBAC), and `DEC-12` (JWT Security Architecture) gates are enforced before Backend auth/role implementation, and `DEC-11` production upload policy is gated before production use (§13). *(Re-Audit: `PASS`)*
- [x] **Media Storage Decision:** Confirmed Core Media Upload Architecture is unblocked (`MediaStorage` interface, canonical `ObjectId` referencing, zero-Base64 rule, best-effort DB-insert-failure compensation in §12.5), conditional Draft+Published reference integrity covers all `8` defined surfaces only if `FR-032`/`DEC-15` are approved, and production storage target (`DEC-02`) and production upload policy (`DEC-11`) remain pending before production use (§6, §9.4). *(Re-Audit: `PASS`)*
- [x] **Validation Review:** Verified Document/Draft/Publish Validation Matrix (§11.2) reconciled across §3.2, §4.2, and §5.2 (`Required (Structural)`, `Required (Publish)`, `Optional (Draft)`), slug uniqueness, server-side published-only filtering, media ordering, Core Publish independence from unresolved `DEC-07` count bounds, and non-approved status of `DEC-16` concurrency (§11). *(Re-Audit: `PASS`)*
- [x] **Traceability Review:** Confirmed exact `68 / 68` requirement mapping (`37` Core / `18` Recommended / `10` Conditional R1 / `3` Release 2) with zero invented IDs and zero priority upgrades (§14). *(Re-Audit: `PASS`)*
- [x] **Technical Review:** Independent Formal Technical Review, remediation (`TR-DTD-01`–`TR-DTD-06`), and Focused Independent Post-Remediation Re-Audit completed (`APPROVE FOR PROJECT OWNER REVIEW`, `0` remaining findings). *(Re-Audit: `PASS`)*
- [x] **Project Owner Approval:** Project Owner formal approval of `ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN` v0.1 recorded on `2026-11-30`. *(Applies strictly to DTD v0.1; `DEC-01`–`DEC-17` remain unresolved and implementation is not authorized.)*

---

## 17. Formal Approval Record

- **Document ID:** `ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN`
- **Approved Version:** `0.1`
- **Approval Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Approver Role:** `Project Owner`
- **Approval Date:** `2026-11-30`
- **Technical Review History:**
  - Independent Formal Technical Review: `REVISION REQUIRED` (`TR-DTD-01`–`TR-DTD-06` identified)
  - Controlled Remediation: `TR-DTD-01`–`TR-DTD-06` resolved
  - Focused Independent Post-Remediation Re-Audit: **`APPROVE FOR PROJECT OWNER REVIEW`** (`0` Critical, `0` High, `0` Medium, `0` Low)

### Governance Boundaries of This Approval

1. This approval applies **strictly** to `ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN` v0.1 as the Phase 4.3.2 Detailed Technical Design baseline.
2. This approval does **not** approve or resolve any unresolved decision in `DEC-01` through `DEC-17` (all remain `TBD` / `[UNRESOLVED]`).
3. This approval does **not** authorize application implementation.
4. This approval does **not** alter the approved Requirements v0.5 (`ONMATCH-PH4-REQUIREMENTS-DRAFT`), Clarification 001 v0.1 (`ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001`), or Solution Architecture v0.1 (`ONMATCH-PH4-SOLUTION-ARCHITECTURE`) baselines.
