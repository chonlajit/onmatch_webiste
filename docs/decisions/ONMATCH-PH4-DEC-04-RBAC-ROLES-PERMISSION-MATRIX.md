# ONMATCH Phase 4 — Decision Record: DEC-04 (RBAC Roles & Permission Matrix)

## 1. Document Governance & Decision Metadata

- **Document ID:** `ONMATCH-PH4-DEC-04`
- **Decision ID:** `DEC-04`
- **Decision Topic:** RBAC Roles & Permission Matrix
- **Version:** `1.0`
- **Business Decision Status:** **`APPROVED — PROJECT OWNER CONFIRMED`**
- **Implementation Readiness Status:** **`BLOCKED BY DEPENDENCIES`** *(Backend authentication and RBAC implementation must NOT begin until `DEC-12`, `DEC-13`, `DEC-14`, applicable security policy approvals, and formal Implementation Authorization are approved)*
- **Decision Date:** `2026-11-30`
- **Decision Authority:** `Project Owner`
- **Selected Option:** **`Option A — Single Admin`**
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Branch:** `main`

### 1.1 Authoritative Baselines & Related Decisions Referenced (Untouched / Immutable)

This Decision Record operates as an additive Phase 4 Decision Resolution artifact alongside the approved baselines and prior decisions without modifying them:

1. [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) — Version `0.5`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
2. [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
3. [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](../architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
4. [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](../architecture/ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
5. [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) — Phase 4.1 Completed + §13 Current Roadmap Authority
6. [ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md](./ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md) — `DEC-03` (`Option A — Local Email + Password`, Business Decision Confirmed `2026-11-30`, Implementation `BLOCKED BY DEPENDENCIES`)

---

## 2. Decision Statement & Rationale

### 2.1 Confirmed Decision

The Project Owner formally selects **`Option A — Single Admin`** as the Role-Based Access Control (RBAC) model for ONMATCH Phase 4 (Release 1).

### 2.2 Business & Operational Rationale

Consistent with ONMATCH's current Startup-stage team structure and small internal CMS staff footprint (`ASM-02`: `< 50` internal users), a single `Admin` role minimizes operational overhead and approval friction for Release 1 content management while maintaining strict separation of privileges by excluding in-app Admin account management from the CMS UI and enforcing server-side JWT + Role authorization (`HTTP 401` / `HTTP 403`) on every protected administrative API.

### 2.3 Options Evaluated

| Option | Description | Status | Notes |
|---|---|---|---|
| **Option A — Single Admin** | Single role tier (`Admin`) for all Release 1 CMS content operations; no in-app user-account CRUD; account provisioning & deactivation handled externally per `DEC-13`. | **SELECTED (Release 1)** | Confirmed by Project Owner on `2026-11-30`. Keeps `authorizeRole` (`HTTP 403`) mandatory on Backend while avoiding premature multi-tier editorial workflows. |
| **Option B — Two-Tier (`Super Admin` + `Editor`)** | Two separate roles distinguishing privileged account/publish administration (`Super Admin`) from day-to-day content editing (`Editor`). | **NOT SELECTED / DEFERRED** | Not selected for Release 1; `Super Admin` role does not exist in Release 1. |
| **Option C — Three-Tier (`Super Admin` + `Editor` + `Publisher` / Approval Workflow)** | Three-tier editorial separation with dedicated draft authoring, publish approval, and user administration roles. | **NOT SELECTED / DEFERRED** | Not selected for Release 1; can be revisited in a future release via formal change control. |

---

## 3. Confirmed Decision Scope & Permission Matrix

### 3.1 Approved Scope Rules

1. **Single Role Tier (`Admin`):** Release 1 uses a single CMS role level: `Admin`.
2. **Approved CMS Content Management:** Authenticated users with the `Admin` role may manage CMS content strictly within approved Core Functional Requirements (Landing Page, Products, News Posts, Core Media Upload, Draft Save, Live Preview, Publish, Unpublish). Recommended and Conditional capabilities remain subject to their respective approval gates and are **not** promoted to Core by `DEC-04`.
3. **No In-App Admin Account Management:** Users with the `Admin` role have **no permission** to create, edit, deactivate, or delete other Admin accounts through the Admin CMS.
4. **External Account Lifecycle (`DEC-13`):** Account Provisioning and Employee Deactivation must be performed through an external/out-of-band administrative process according to the policy to be formally approved under `DEC-13`.
5. **Mandatory Backend Authentication (`401`) & Authorization (`403`) Separation:** The Express 5 Backend must enforce both Authentication and Authorization on every Protected Admin API (`/api/v1/admin/*`):
   - **Authentication Failure → HTTP `401 UNAUTHORIZED`:** Rejects requests with a missing, invalid, or expired JWT (`FR-024`, `AC-05`). Exact JWT verification, token storage, TTL, refresh, revocation, cookie, CSRF, and XSS rules remain governed strictly by **`DEC-12`** (no JWT validation policy is invented or pre-decided here).
   - **Authorization Failure → HTTP `403 FORBIDDEN`:** Rejects requests that have **passed Authentication** (valid authenticated identity) but lack the required `Admin` role or permission for the requested operation (e.g., missing/unrecognized role claim or attempting a disallowed action), returning `{ error: { code: "FORBIDDEN", ... } }` per DTD §10.2.
6. **Frontend UI Is Never a Security Boundary:** The Frontend may conditionally render or hide UI elements based on authentication state for UX convenience only; UI hiding **must never** be used as a substitute for Backend Authorization.

### 3.2 Release 1 Permission Matrix (`Admin` Role)

| Capability / API Domain | Requirement Tier | `Admin` Role | Notes / Governance Gate |
|---|---|---|---|
| **Auth Session (`/api/v1/auth/me`, `/logout`, `/refresh`)** | Core (`FR-023`, `FR-024`) | Allowed (Own Session Only) | Exact endpoint & token mechanics gated by **`DEC-12`** |
| **Landing Page (`/api/v1/admin/landing*`)** | Core (`FR-001`–`FR-003`, `FR-026`–`FR-029`) | Allowed (Read, Draft Save, Preview, Publish) | Core Release 1 |
| **Products (`/api/v1/admin/products*`)** | Core (`FR-004`, `FR-006`–`FR-008`, `FR-011`, `FR-026`–`FR-029`) | Allowed (List, Create, Read, Draft Save, Preview, Publish, Unpublish, Reorder) | Core Release 1 |
| **News Posts (`/api/v1/admin/news*`)** | Core (`FR-012`–`FR-017`, `FR-026`–`FR-029`) | Allowed (List, Create, Read, Draft Save, Preview, Publish, Unpublish, Reorder) | Core Release 1 (independent of `DEC-05`) |
| **Core Media Upload (`POST /api/v1/admin/media`)** | Core (`FR-030`, `FR-031`, `NFR-005`) | Allowed (Upload) | Core upload architecture unblocked; prod storage/limits gated by **`DEC-02`**, **`DEC-11`** |
| **Media Picker & Deletion (`GET/DELETE /api/v1/admin/media*`)** | `[RECOMMENDED]` (`FR-032`) / Conditional (`DEC-15`) | **NOT CORE — Pending Approval** | Not promoted to Core; activates only if `FR-032` (and `DEC-15` for deletion) are formally approved |
| **Admin Account Management (`/api/v1/admin/users*`)** | Conditional (`FR-041` / `DEC-13`) | **DENIED (`HTTP 403` / Not Exposed in Release 1 CMS)** | Explicitly prohibited in Admin CMS under `DEC-04`; external lifecycle governed by **`DEC-13`** |
| **Conditional Modules (Settings, Inquiries, Audit Logs, Archive/Restore, Analytics)** | Conditional R1 / Release 2 (`[UNRESOLVED]`) | **NOT APPROVED SCOPE** | Not promoted to Core; accessible only if governing `DEC` (`DEC-05`, `DEC-06`, `DEC-08`, `DEC-09`, `DEC-10`, `DEC-15`) is formally approved |

---

## 4. Explicit Non-Approvals & Downstream Governance Constraints

Confirming `DEC-04` resolves **only** the Release 1 RBAC role model (`Option A — Single Admin`). It does **NOT** approve, pre-decide, or resolve any of the following items:

| Unresolved Decision / Gate | Scope Explicitly NOT Approved by `DEC-04` | Downstream Constraint from Approved `DEC-04` | Current Status |
|---|---|---|---|
| **`DEC-12`** | JWT Security Architecture Policy — token storage, access/refresh expiration (TTLs), refresh-token rotation and revocation, cookie strategy/flags, CSRF protection, and XSS controls. | Authentication (`401`) vs. Authorization (`403`) boundary is separated, but `DEC-04` does not define or approve any JWT validation/session policy. | **`TBD` (`[UNRESOLVED]`)** |
| **`DEC-13`** | Account Provisioning (external/out-of-band bootstrap & onboarding mechanism) and Employee Deactivation / access revocation workflow (`FR-041`). | **Governance Note (`DEC-13` Constraint):** `DEC-13` **must not** select in-CMS `Super Admin` account creation or management because that contradicts approved `DEC-04` (`Option A — Single Admin` + no in-app Admin user management). `DEC-13` must evaluate only options compatible with Single Admin and External Account Lifecycle; `DEC-04` does **not** select a provisioning or deactivation mechanism on behalf of the Project Owner. | **`TBD` (`[UNRESOLVED]`)** |
| **`DEC-14`** | Password Reset and Account Recovery workflow (`FR-042`, applicable due to `DEC-03` Local Login). | **Governance Note (`DEC-14` Constraint):** `DEC-14` **must design** Password Reset / Account Recovery **without assuming a `Super Admin` role or in-CMS `Super Admin` manual reset** (since no `Super Admin` role exists in Release 1). `DEC-04` does **not** select or decide the recovery mechanism on behalf of the Project Owner. | **`TBD` (`[UNRESOLVED]`)** |
| **`DEC-01`, `DEC-02`, `DEC-05`–`DEC-11`, `DEC-15`–`DEC-17`** | All other Phase 4 decisions (production DB, production media storage & upload policy, optional News/Contact workflows, GA4/Store Stats, repeatable card bounds, Site Settings, Audit Logs, archive/delete, concurrency, SEO). | None promoted to Core or resolved by `DEC-04`. | **`TBD` (`[UNRESOLVED]`)** |
| **Security Policy & Implementation Authorization** | Detailed security policy sign-off and formal authorization to start application source-code implementation. | No source code or backend auth/RBAC implementation may begin until required decisions and formal implementation authorization are approved. | **NOT GRANTED** |

---

## 5. Affected Requirements & Design Sections (Traceability Only)

The approved baseline documents remain unchanged; the table below records how `DEC-04 = Option A (Single Admin)` maps onto them for downstream implementation planning once remaining blockers are resolved:

| Baseline Document | Affected Sections / IDs | Impact of `DEC-04` (`Option A`) |
|---|---|---|
| **Requirements v0.5** | §3.2, `FR-022`–`FR-024`, `FR-041`, `WF-01`, `AC-05`, `AC-13` | Locks Release 1 role model to single `Admin` role with Backend `403` enforcement; excludes in-app Admin user management (`FR-041` external lifecycle remains gated on `DEC-13`). |
| **Solution Architecture v0.1** | §7.4 (`authorizeRole`), §9.1, §9.2, §9.4, §15 | Confirms `authorizeRole` enforces `Admin` role on `/api/v1/admin/*` returning `HTTP 403` on unauthorized requests; confirms Frontend guards are UX-only. |
| **Detailed Technical Design v0.1** | §7 (`admin_users.role`), §8 (`ix_admin_users_role_status`), §9.2 (`#12`), §9.3 (`#13`–`#32`), §9.4 (`#33`–`#36`), §9.5 (`/admin/users*`), §10.2 (`403`), §13, §15.1 | Defines `admin_users.role` enum for Release 1 as single `'admin'` tier; requires `authenticateJwt` (`401`) + `authorizeRole` (`403`) on all protected Admin routes; keeps `/api/v1/admin/users*` excluded from Release 1 CMS. |
| **`DEC-03` Decision Record** | [ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md](./ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md) | Complements Local Email + Password accounts (`authProvider: 'local'`) with single `Admin` role authorization; both remain blocked on `DEC-12`, `DEC-13`, `DEC-14`, and formal Implementation Authorization. |

---

## 6. Implementation Readiness & Blocking Dependencies

| Gate / Dependency | Status | Impact on Implementation |
|---|---|---|
| **Business Decision (`DEC-03`)** | **Confirmed (`2026-11-30`)** | Local Email + Password selected. |
| **Business Decision (`DEC-04`)** | **Confirmed (`2026-11-30`)** | Single `Admin` role selected; no in-app Admin user management. |
| **`DEC-12` (JWT Security Policy)** | **BLOCKED (`TBD`)** | **Hard Gate** — blocks `authenticateJwt`, JWT claims/signing, token storage, TTLs, refresh, revocation, cookies, CSRF, and XSS controls. |
| **`DEC-13` (Account Provisioning & Deactivation)** | **BLOCKED (`TBD`)** | Blocks external/out-of-band Admin account provisioning and employee deactivation/revocation procedure (`FR-041`). |
| **`DEC-14` (Password Reset & Recovery)** | **BLOCKED (`TBD`)** | Blocks Local Login password reset and recovery workflow (`FR-042`). |
| **Formal Implementation Authorization** | **BLOCKED (Not Granted)** | No application code or package changes permitted until required decisions and implementation authorization are formally approved. |

---

## 7. Formal Decision Record Confirmation

- **Decision ID:** `DEC-04`
- **Selected Option:** `Option A — Single Admin`
- **Decision Authority:** `Project Owner`
- **Decision Date:** `2026-11-30`
- **Business Decision Status:** `APPROVED — PROJECT OWNER CONFIRMED`
- **Implementation Readiness:** `BLOCKED BY DEPENDENCIES` (`DEC-12`, `DEC-13`, `DEC-14`, Security Policy approvals, and Formal Implementation Authorization)
