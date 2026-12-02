# ONMATCH Phase 4 — Decision Record: DEC-03 (Admin Identity Provider)

## 1. Document Governance & Decision Metadata

- **Document ID:** `ONMATCH-PH4-DEC-03`
- **Decision ID:** `DEC-03`
- **Decision Topic:** Admin Identity Provider (Local Email + Password vs. Corporate SSO)
- **Version:** `1.0`
- **Business Decision Status:** **`APPROVED — PROJECT OWNER CONFIRMED`**
- **Implementation Readiness Status:** **`BLOCKED BY DEPENDENCIES`** *(Backend authentication implementation must NOT begin until `DEC-04`, `DEC-12`, `DEC-13`, `DEC-14`, and formal Implementation Authorization are approved)*
- **Decision Date:** `2026-11-30`
- **Decision Authority:** `Project Owner`
- **Selected Option:** **`Option A — Local Email + Password`**
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Branch:** `main`

### 1.1 Authoritative Baselines Referenced (Untouched / Immutable)

This Decision Record operates as an additive Phase 4 Decision Resolution artifact alongside the approved baselines without modifying them:

1. [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) — Version `0.5`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
2. [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
3. [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](../architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
4. [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](../architecture/ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
5. [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) — Phase 4.1 Completed + §13 Current Roadmap Authority

---

## 2. Decision Statement & Rationale

### 2.1 Confirmed Decision

The Project Owner formally selects **`Option A — Local Email + Password`** as the Admin Identity Provider for ONMATCH Phase 4 (Release 1).

### 2.2 Business Rationale

ONMATCH is currently in the **Startup stage** and does **not** yet have a clear, production-ready Corporate Identity Provider (IdP) or centralized enterprise employee directory available for SSO integration. Using self-managed Local Email + Password accounts avoids blocking Release 1 on unprovisioned enterprise identity infrastructure while preserving JWT as the confirmed application authentication mechanism.

### 2.3 Options Evaluated

| Option | Description | Status | Notes |
|---|---|---|---|
| **Option A — Local Email + Password** | Self-managed internal staff accounts stored in MongoDB (`admin_users`), authenticating via `/admin/login` → `POST /api/v1/auth/login` with strong salted one-way password hashing and brute-force rate limiting (`NFR-002`), issuing JWT per `DEC-12`. | **SELECTED (Release 1)** | Confirmed by Project Owner on `2026-11-30`. Activates `NFR-002` and makes `DEC-14` (`FR-042`) applicable for Release 1 decision resolution. |
| **Option B — Corporate SSO** | Delegate staff authentication to an external Corporate IdP (e.g., Google Workspace / Microsoft Entra ID) via `/api/v1/auth/sso/start` and `/api/v1/auth/sso/callback`. | **NOT SELECTED (Deferred)** | Not used for Release 1 due to absence of a ready Corporate IdP. |

---

## 3. Confirmed Decision Scope

1. **Self-Managed Local Accounts:** ONMATCH Admin CMS uses internal Email + Password accounts managed by the ONMATCH Backend (`admin_users`).
2. **No Corporate SSO in Release 1:** Corporate SSO endpoints (`GET /api/v1/auth/sso/start`, `POST /api/v1/auth/sso/callback`), external `ssoIdentity` mapping, and `ux_admin_users_sso_sub` are **not** used in Release 1.
3. **Admin Login Route (Frontend):** Internal employees sign in through `/admin/login`.
4. **Backend Credential Verification Endpoint:** The Express 5 Backend authenticates submitted credentials through `POST /api/v1/auth/login`.
5. **Active Account Status Enforcement:** The Backend **must verify that the staff account status is `active`** before permitting sign-in (rejecting inactive/deactivated accounts with `HTTP 401` without revealing account enumeration details).
6. **Password Storage Security (`NFR-002`):** Passwords **must be stored using a Strong Salted One-way Password Hash** — storing plaintext passwords or using reversible encryption is strictly prohibited. *(Exact hashing algorithm parameters remain subject to approved security/implementation review; Requirements v0.5 §12 lists `argon2id` or `bcrypt` cost `>= 12` as a non-binding technical recommendation.)*
7. **Brute-Force Protection (`NFR-002`):** Login endpoints **must enforce brute-force protection / rate limiting** (`HTTP 429 TOO_MANY_REQUESTS` per DTD §9.2 #7 and §10.2).
8. **JWT Issuance Boundary (`DEC-12`):** JWT issuance after credential verification **must conform strictly to the JWT Security Architecture Policy formally approved under `DEC-12`**.

---

## 4. Explicit Non-Approvals & Governance Boundaries

Confirming `DEC-03` resolves **only** the Admin Identity Provider choice (`Option A — Local Email + Password`). It does **NOT** approve, pre-decide, or resolve any of the following items:

| Unresolved Decision | Scope Explicitly NOT Approved by `DEC-03` | Current Status |
|---|---|---|
| **`DEC-04`** | Admin Roles and Permission Matrix (role enum, `authorizeRole` middleware, `HTTP 403` rules, role-scoped UI controls). | **`TBD` (`[UNRESOLVED]`)** |
| **`DEC-12`** | JWT Security Architecture Policy — token storage, access/refresh expiration (TTLs), refresh-token rotation and revocation, cookie flags/strategy, CSRF protection, and XSS controls. | **`TBD` (`[UNRESOLVED]`)** |
| **`DEC-13`** | Admin Account Provisioning (environment-driven CLI seed vs. Super Admin creation vs. email invite) and Employee Deactivation / access revocation workflow (`FR-041`). | **`TBD` (`[UNRESOLVED]`)** |
| **`DEC-14`** | Password Reset and Account Recovery workflow (`FR-042`) — now applicable because Local Login is selected, but the exact reset mechanism (self-service email vs. Super Admin manual reset) and lockout/recovery rules remain undecided. | **`TBD` (`[UNRESOLVED]`)** |
| **`DEC-01`, `DEC-02`, `DEC-05`–`DEC-11`, `DEC-15`–`DEC-17`** | All other Phase 4 decisions (production DB, production media storage & upload policy, optional News/Contact workflows, GA4/Store Stats, repeatable card bounds, Site Settings, Audit Logs, archive/delete, concurrency, SEO). | **`TBD` (`[UNRESOLVED]`)** |

- **No Implementation Authorization:** This Decision Record does **not** authorize starting Backend authentication implementation or any source-code modification.

---

## 5. Affected Requirements & Design Sections (Traceability Only)

The approved baseline documents remain unchanged; the table below records how `DEC-03 = Option A (Local Email + Password)` maps onto them for downstream implementation planning once remaining blockers are resolved:

| Baseline Document | Affected Sections / IDs | Impact of `DEC-03` (`Option A`) |
|---|---|---|
| **Requirements v0.5** | `FR-023`, `FR-024`, `NFR-001`, `NFR-002`, `FR-041`, `FR-042`, `WF-01`, `AC-05`, `AC-13`, `ASM-06` | Selects Local Login branch in `WF-01`; activates `NFR-002` (salted one-way password hash + brute-force rate limiting); makes `FR-042` (`DEC-14`) applicable. `FR-041` (`DEC-13`) and `FR-042` (`DEC-14`) remain gated. |
| **Solution Architecture v0.1** | §9.1 (Branch A), §9.4, §15 | Activates Branch A (`/admin/login` → `/api/v1/auth/login`) and defers Branch B (Corporate SSO) out of Release 1. |
| **Detailed Technical Design v0.1** | §7 (`admin_users`), §8 (`ux_admin_users_sso_sub`), §9.2 (`#7`–`#9`), §10.2 (`401`, `429`), §13, §15.1 | Activates `authProvider: 'local'`, `localAuth`, and `#7 POST /api/v1/auth/login`; excludes `#8`/`#9` SSO endpoints, `ssoIdentity`, and `ux_admin_users_sso_sub` from Release 1. |

---

## 6. Implementation Readiness & Blocking Dependencies

| Gate / Dependency | Status | Impact on Implementation |
|---|---|---|
| **Business Decision (`DEC-03`)** | **Confirmed (`2026-11-30`)** | Local Email + Password selected by Project Owner. |
| **`DEC-04` (RBAC Matrix)** | **BLOCKED (`TBD`)** | Blocks `admin_users.role` enum and `authorizeRole` (`403`) middleware. |
| **`DEC-12` (JWT Security Policy)** | **BLOCKED (`TBD`)** | **Hard Gate** — blocks all `/api/v1/auth/*` endpoints, `authenticateJwt`, token issuance, refresh, and logout implementation. |
| **`DEC-13` (Account Provisioning & Deactivation)** | **BLOCKED (`TBD`)** | Blocks initial admin bootstrap, user creation/invitation, and deactivation workflow (`FR-041`). |
| **`DEC-14` (Password Reset & Recovery)** | **BLOCKED (`TBD`)** | Blocks Local Login password reset/recovery and lockout behavior (`FR-042`). |
| **Formal Implementation Authorization** | **BLOCKED (Not Granted)** | No application code or package changes permitted until required decisions and implementation authorization are formally approved. |

---

## 7. Formal Decision Record Confirmation

- **Decision ID:** `DEC-03`
- **Selected Option:** `Option A — Local Email + Password`
- **Decision Authority:** `Project Owner`
- **Decision Date:** `2026-11-30`
- **Business Decision Status:** `APPROVED — PROJECT OWNER CONFIRMED`
- **Implementation Readiness:** `BLOCKED BY DEPENDENCIES` (`DEC-04`, `DEC-12`, `DEC-13`, `DEC-14`, and Formal Implementation Authorization)
