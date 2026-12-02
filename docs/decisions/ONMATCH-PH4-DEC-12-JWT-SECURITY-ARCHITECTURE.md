# ONMATCH Phase 4 — Decision Record: DEC-12 (JWT Security Architecture)

## 1. Document Metadata and Governance Status

- **Document ID:** `ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE`
- **Decision ID:** `DEC-12`
- **Decision Topic:** JWT Security Architecture Policy (Token Storage, Expiration, Refresh Rotation, Reuse Detection, Revocation, Cookie Policy, CSRF, XSS, Key Management, and Security Audit Events)
- **Version:** `0.5`
- **Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Options Selection Date:** `2026-11-30` *(Date technical options were selected by the Project Owner for drafting)*
- **Approval Date:** `2026-12-01`
- **Approver:** `Project Owner`
- **Decision Owner:** `Project Owner`
- **Technical Review:** `PASS — READY FOR PROJECT OWNER REVIEW` *(Final Independent Technical Verification completed; `0` remaining findings across `FIND-01`–`FIND-11`, `ITR-01`–`ITR-07`, and `IV-01`)*
- **Implementation Readiness:** **`BLOCKED — PENDING DEPENDENCIES, CONTROLLED DTD ADDENDUM, AND IMPLEMENTATION AUTHORIZATION`**
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Branch:** `main`

> [!IMPORTANT]
> **Three Separate Governance Gates:** (1) Technical readiness for Project Owner review (`PASS — READY FOR PROJECT OWNER REVIEW`), (2) Formal Project Owner approval (**`APPROVED — PROJECT OWNER APPROVED` on `2026-12-01`** as the Approved Security Architecture Baseline), and (3) Formal Implementation Authorization (**`NOT GRANTED`**). This approval does **NOT** authorize starting Backend Authentication implementation; `DEC-01`, `DEC-09`, `DEC-13`, `DEC-14`, Deployment Topology, and the Controlled DTD v0.1 Addendum remain separate unresolved gates, and all `35` Test Cases remain `PENDING — Not Executed`.

### 1.1 Authoritative Baselines & Related Decisions Referenced (Untouched / Immutable)

1. [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) — Version `0.5`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
2. [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`, `CL-01`–`CL-04`)
3. [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](../architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
4. [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](../architecture/ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
5. [ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md](./ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md) — `DEC-03` (`Option A — Local Email + Password`, Business Confirmed `2026-11-30`, Implementation `BLOCKED BY DEPENDENCIES`)
6. [ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md](./ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md) — `DEC-04` (`Option A — Single Admin`, Business Confirmed `2026-11-30`, Implementation `BLOCKED BY DEPENDENCIES`)

---

## 2. Revision History (`v0.1` – `v0.5`)

| Version | Date | Author | Summary | Status |
|---|---|---|---|---|
| `0.1` | `2026-11-30` | Security & Backend Architecture Team | Initial `DEC-12` JWT Security Architecture Draft covering fixed business selections, `SEC-01`–`SEC-10`, 6 Mermaid flows, and pre-Production compatibility test matrix. | `DRAFT — READY FOR TECHNICAL REVIEW` |
| `0.2` | `2026-11-30` | Security & Backend Architecture Team | Remediated `FIND-01`–`FIND-06`: replaced `csrfTokenHash` with `csrfTokenEncrypted`; separated `refresh_sessions` and `refresh_tokens`; added `DEC-01`-gated atomicity paths; detailed cross-tab refresh and lost-response trade-off; documented DTD v0.1 §9.2 contract delta; added Login CSRF protection; added `exp - iat === 900s` validation; clarified `tokenVersion` non-selection, XSS unsafe-HTML prohibition, Trusted Proxy IP boundary, and matching cookie-clearing attributes. | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |
| `0.3` | `2026-11-30` | Security & Backend Architecture Team | Final Technical Review Candidate resolving `FIND-07`–`FIND-11` and operational security improvements: eliminated replay-evidence eviction in Path B and defined strict retention/TTL/rotation-cap viability rules (`FIND-07`); specified deterministic atomic refresh state transitions and post-failure classification (`FIND-08`); added cross-tab logout sync (`FIND-09`); refined `GET /api/v1/auth/csrf` policy (`FIND-10`); defined idempotent Logout (`FIND-11`); hardened `SEC-02`, `SEC-09`, `SEC-10`; reorganized into 17 sections. | `DRAFT — FINAL TECHNICAL REVIEW CANDIDATE` |
| `0.4` | `2026-11-30` | Security & Backend Architecture Team | Controlled revision resolving Independent Technical Review findings `ITR-01`–`ITR-07`: defined Path A ACID transaction boundaries for Login, Refresh, Logout, and Reuse Detection plus write-conflict serialization with `DEC-13` account deactivation (`ITR-01`); added complete Path B schema/indexes and explicit TOCTOU non-eligibility gate (`ITR-01`); defined single canonical 9-step `POST /api/v1/auth/refresh` pipeline with explicit CSRF vs. replay authorization analysis (`ITR-02`); specified non-sliding `Expires`/`Max-Age` cookie alignment with `absoluteExpiresAt` (`ITR-03`); unified `GET /api/v1/auth/csrf` validation order before DB access and clarified SameSite vs. same-origin (`ITR-04`); specified validated `BroadcastChannel` schema, `AUTH_LOGOUT` precedence, and suspended-tab recovery (`ITR-05`); defined AES-256-GCM `csrfTokenEncrypted` `keyId` rotation (`>= 7d` retention) (`ITR-06`); clarified 14-selection grouping, added consolidated Path A/B index summary table (`ITR-07`), reconciled all 6 Mermaid diagrams, and expanded Test Matrix to 34 planned tests (`PENDING — Not Executed`). | `DRAFT — PENDING FINAL INDEPENDENT VERIFICATION` |
| `0.5` | `2026-11-30` | Security & Backend Architecture Team | Controlled revision resolving independent reassessment finding `IV-01` (HIGH — Path A Login Snapshot Isolation Write Skew): added mandatory conditional write `admin_users.findOneAndUpdate({ _id: userId, accountStatus: 'active' }, { $set: { lastLoginAt: now } })` inside the Path A Login ACID transaction with explicit MongoDB driver `null`-result check and full-callback retry semantics (§7.2 #1, §10.2.1); documented both Path A write-conflict serialization mechanisms (Refresh-vs-Deactivation on `refresh_sessions` and Login-vs-Deactivation on `admin_users`) and explicit stateless Access Token qualification after deactivation (§6.2); added Test `#35` (`Concurrent Login vs. Account Deactivation`) and updated all test counts from `34` to `35` (`PENDING — Not Executed`). | `DRAFT — PENDING FINAL INDEPENDENT VERIFICATION` |
| `0.5` | `2026-12-01` | Project Owner (Recorded by Document Controller) | Formal Project Owner approval recorded following Final Independent Technical Verification (`PASS — READY FOR PROJECT OWNER REVIEW`, `0` remaining findings). Established `DEC-12 v0.5` as Approved Security Architecture Baseline (§17.1). `DEC-01`, `DEC-09`, `DEC-13`, `DEC-14`, Deployment Topology, and Controlled DTD v0.1 Addendum remain separate gates; all `35` tests remain `PENDING — Not Executed`; Implementation Authorization is **NOT** granted. | **`APPROVED — PROJECT OWNER APPROVED`** |

---

## 3. Decision Scope and Immutable Approved Selections

### 3.1 Fixed Business Decisions (`[APPROVED SELECTION — Immutable]`)

*(Note on Numbering — `ITR-07`: All **14** original Project Owner business selections are preserved verbatim below, organized into 13 numbered items where Access Token `15-minute` TTL and `30-second` clock-skew leeway are presented together in item 4.)*

1. **Dual-Token Strategy:** Short-lived **Access Token** (signed `RS256` JWT) + opaque single-use **Refresh Token**.
2. **Access Token Storage:** Stored strictly in **JavaScript runtime memory** (never in `localStorage`, `sessionStorage`, IndexedDB, or non-HttpOnly cookies).
3. **Refresh Token Storage:** Stored strictly in a **`Secure` `HttpOnly` Cookie** (inaccessible to JavaScript).
4. **Access Token Lifetime & Clock-Skew Leeway (2 selections):** **`15 minutes`** (`900 seconds`) TTL + **`30 seconds`** clock-skew leeway; maximum theoretical remaining validity after issuance is **`15 minutes 30 seconds`**.
5. **Refresh Token Lifetime:** **Absolute Expiration — `7 days` from Login** (`non-sliding`; never extended by rotation).
6. **Refresh Token Rotation:** **Rotate after every successful use**, with **Reuse Detection**.
7. **Logout & Revocation:** Logout **immediately revokes the server-side Refresh Session / Token Family**.
8. **Access Token Behavior After Logout:** Logout does **NOT** immediately revoke already-issued stateless Access Tokens; existing Access Tokens remain usable until `exp + 30 seconds` (max `15m30s` from issuance). `admin_users.tokenVersion` or any immediate Access Token revocation mechanism is **NOT** introduced unless separately approved by the Project Owner.
9. **Reuse Detection Response:** Revoke the **entire Token Family**, invalidate the Refresh Session, record a **Security Audit Event**, clear the cookie, and require full re-login.
10. **CSRF Protection:** **`SameSite=Strict` + Synchronizer CSRF Token + `Origin`/`Referer` validation**.
11. **XSS Defense:** **Output Encoding + Unsafe Raw HTML Prohibition + Content Security Policy (CSP) + Security Headers** *(defense-in-depth; does not claim to eliminate all XSS risks)*.
12. **Cookie Policy:** **`__Host-`** prefix, **`Secure`**, **`HttpOnly`**, **`Path=/`**, **no `Domain`**, **`SameSite=Strict`**, with non-sliding expiry aligned to `absoluteExpiresAt`.
13. **Deployment Topology:** **Not locked** at this stage. Real-browser HTTPS **Security Compatibility Tests** (Section 15) are mandatory before Production approval; cookie security must never be silently weakened.

### 3.2 Fixed Technical Decisions (`SEC-01`–`SEC-10`, `[APPROVED SELECTION — Immutable]`)

- **`SEC-01`:** `RS256`, `kid` header validation, RSA key length `>= 2048` bits, pinned algorithm, controlled key-ring rotation.
- **`SEC-02`:** Private signing key in Backend runtime environment variables, abstracted for future KMS/Secret Manager adoption.
- **`SEC-03`:** Include `role` claim (`'admin'` per `DEC-04` Single Admin) in Access Token.
- **`SEC-04`:** Store SHA-256 hash of opaque Refresh Token (`>= 256` bits CSPRNG entropy).
- **`SEC-05`:** Client single-flight + Backend atomic/concurrency-safe refresh state transitions + cross-tab coordination.
- **`SEC-06`:** Synchronizer CSRF Token issued on Login/Refresh and retrievable via authenticated `GET /api/v1/auth/csrf [PROPOSED]` after browser reload.
- **`SEC-07`:** Explicit per-environment CORS origin allowlist (no wildcard `*` with credentials).
- **`SEC-08`:** Environment-based Cookie/HTTPS configuration (Production & Staging strict HTTPS; controlled localhost-only Dev exception).
- **`SEC-09`:** Security Audit Events with minimum required fields and zero-secret logging.
- **`SEC-10`:** `30-second` clock-skew leeway, strict UTC, `exp - iat === 900` seconds.

---

## 4. Detailed `SEC-01` through `SEC-10` Policies

### SEC-01 — JWT Signing Algorithm (`RS256`)
- Pin `algorithms: ['RS256']` in Backend JWT verification; unconditionally reject `alg: "none"`, `HS256`, and all unapproved algorithms.
- Minimum RSA key size: **2048 bits**. Every Access Token header carries `kid` matching an active key in the Backend public key ring; unknown `kid` returns `401 UNAUTHORIZED`.
- **Routine Key Rotation:** (1) Generate new RSA key pair + unique `kid`; (2) add new public key to verification ring; (3) switch active signing key to new `kid`; (4) retain retiring public key for `>= 15m30s` plus operational margin; (5) remove retired key.
- **Emergency Key Replacement:** Immediately replace active signing key and remove compromised `kid` from the verification ring (accepting immediate `401` and forced refresh/re-login for tokens signed by the compromised key).

### SEC-02 — Signing & CSRF Encryption Key Storage and Rotation (`ITR-06`)
- Load RS256 private/public keys and the separate AES-256-GCM symmetric key ring (`CSRF_ENC_ACTIVE_KEY_ID` + `CSRF_ENC_KEYS`) strictly from Backend runtime environment variables (`NFR-001`), behind a `KeyProvider` abstraction open to future KMS/Secret Manager adoption without inventing a cloud vendor.
- **Operational Controls:** Never commit keys to Git or `.env.example`; never print keys in application or CI/CD logs; inject via runtime secret files/process env (avoid shell-history leakage); restrict host/process permissions; scrub keys from error reports/diagnostics/crash dumps where feasible; zero inclusion in Frontend `dist/`.
- **CSRF Encryption Key Rotation (`ITR-06`):**
  - Every `refresh_sessions.csrfTokenEncrypted` record stores `{ iv, ciphertext, authTag, keyId }`.
  - During rotation, add the new symmetric key to `CSRF_ENC_KEYS` and set `CSRF_ENC_ACTIVE_KEY_ID` to the new `keyId` (new Login sessions encrypt with the new key).
  - **Retention Rule:** Retain every retiring key in `CSRF_ENC_KEYS` for **at least `7 days` (`absoluteExpiresAt`) plus operational margin** (and until zero active `refresh_sessions` reference that `keyId`, verified against `cleanupAfter` policy).
  - **Unavailable Key / Auth-Tag Failure Behavior:** If `keyId` is missing or AES-256-GCM authentication fails, fail closed: reject with `401 UNAUTHORIZED`, revoke the affected session, clear the `__Host-` cookie, record `CSRF_KEY_DECRYPT_FAILED` (never logging plaintext CSRF tokens, encryption keys, IVs with secrets, or credentials), and force re-login.

### SEC-03 — JWT Claims & Validation (`Include Role`)
- Required Access Token claims: `sub` (`admin_users._id`), `iss`, `aud`, `iat` (`NumericDate` integer UTC), `exp` (`NumericDate` integer UTC), `jti` (UUID), `token_use` (`'access'`), `role` (`'admin'` per `DEC-04`; zero `Super Admin`/`Editor`/`Publisher` roles).
- Backend validates in order: `kid` lookup → pinned `RS256` → signature → `iss` → `aud` → claim types (`NumericDate` integers) → `exp - iat === 900` → `exp` (`now <= exp + 30`) → `iat` (`iat <= now + 30`) → `token_use === 'access'` & `sub` + `role === 'admin'`.
- Backend authorization is mandatory; Frontend role checks are UX-only.

### SEC-04 — Refresh Token & CSRF Storage (`SHA-256 Hash` + `csrfTokenEncrypted`)
- Refresh Tokens are `>= 256-bit` CSPRNG opaque secrets persisted strictly as 64-hex **SHA-256** digests (`tokenHash`). Zero plaintext Refresh Tokens in DB or logs.
- Synchronizer CSRF Tokens (`>= 256-bit` CSPRNG) are encrypted at rest in `refresh_sessions.csrfTokenEncrypted` (AES-256-GCM, per-session random 96-bit IV + auth tag + `keyId`) and decrypted only in Backend memory.

### SEC-05 — Concurrent Refresh Handling
- **Client Single-Flight + Cross-Tab Lock + Backend Atomic State Transition** (Sections 7 and 8). Zero unrestricted Refresh Token grace period.

### SEC-06 — CSRF Token Issuance & Endpoint Policy
- Issued on Login/Refresh; retrievable after reload via `GET /api/v1/auth/csrf [PROPOSED]` (Section 9).

### SEC-07 — CORS (`Explicit Allowlist`)
- Separate runtime environment allowlists for Local Dev, Staging, and Production (no invented production domains). Never emit `Access-Control-Allow-Origin: *` with `Access-Control-Allow-Credentials: true`. Restrict methods and headers (`Content-Type`, `Authorization`, `X-CSRF-Token`). CORS is strictly separate from CSRF protection.

### SEC-08 — Cookie & HTTPS Configuration
- Production & Staging enforce HTTPS and exact `__Host-` Cookie Policy with non-sliding expiry aligned to `absoluteExpiresAt`. Local Dev may use a controlled `NODE_ENV=development` localhost-only exception that never weakens Staging or Production.

### SEC-09 — Security Audit Events & Trusted Proxy Boundary
- Sections 12 and 14. Strictly prohibits `app.set('trust proxy', true)`.

### SEC-10 — Clock Skew (`30 Seconds`) & Claim Validation
- Strict UTC. `iat` and `exp` must be RFC 7519 **`NumericDate` integers**; `exp - iat === 900` seconds strictly; `30-second` leeway applied separately to `exp` and `iat` (max acceptance window **`15 minutes 30 seconds`** from issuance; never extends `7-day` `absoluteExpiresAt`).

---

## 5. Refresh Session / Token Family Data Model & Proposed Indexes (`[PROPOSED TECHNICAL DESIGN — Not Implemented]`)

> [!NOTE]
> All schemas and indexes below are **proposed technical designs** gated by `DEC-01` and a controlled DTD v0.1 addendum after formal `DEC-12` approval. Indexes enforce uniqueness and optimize queries only — they do **not** by themselves provide cross-collection atomicity or security.

### 5.1 Path A Proposed Schema (`refresh_sessions` + `refresh_tokens` — Recommended)

**Collection 1: `refresh_sessions` *(1 Document per Login Session)***

| Field | Proposed BSON Type | Rules & Ownership |
|---|---|---|
| `_id` (`sessionId`) | `ObjectId` | Primary key per Login Session. |
| `userId` | `ObjectId` | Ref `admin_users._id`. |
| `tokenFamilyId` | `String` (UUID) | Unique family identifier binding all rotated tokens of this session. |
| `csrfTokenEncrypted` | `Object` | `{ iv, ciphertext, authTag, keyId }` (AES-256-GCM ciphertext). |
| `loginAt` | `Date` (UTC) | Immutable login timestamp. |
| `absoluteExpiresAt` | `Date` (UTC) | **Immutable `loginAt + 7 days` (UTC)**; never extended by rotation. |
| `revokedAt` | `Date` or `Null` | Set on Logout, Reuse Detection, or `DEC-13` account deactivation. |
| `sessionStatus` | `String` | Enum: `'active'`, `'revoked'`, `'expired'`. |
| `cleanupAfter` | `Date` (UTC) | TTL target: `absoluteExpiresAt + postExpiryRetention` (e.g., `+24h` per `DEC-09`). |
| `createdAt` / `updatedAt` | `Date` (UTC) | Audit timestamps (`updatedAt` touched on every rotation to create write-write conflict serialization with concurrent revocation). |

**Collection 2: `refresh_tokens` *(1 Document per Issued Refresh Token Generation)***

| Field | Proposed BSON Type | Rules & Ownership |
|---|---|---|
| `_id` (`tokenId`) | `ObjectId` | Unique primary key per token generation (never reused). |
| `sessionId` | `ObjectId` | Ref `refresh_sessions._id` (`N:1`). |
| `tokenFamilyId` | `String` (UUID) | Denormalized family ID for atomic family revocation. |
| `tokenHash` | `String` (64-hex) | **Unique** SHA-256 digest of opaque Refresh Token. |
| `issuedAt` | `Date` (UTC) | Token creation timestamp. |
| `usedAt` | `Date` or `Null` | Set atomically on successful rotation. |
| `revokedAt` | `Date` or `Null` | Set on Logout, Reuse Detection, or account deactivation. |
| `tokenStatus` | `String` | Enum: `'active'`, `'used'`, `'revoked'`, `'expired'`. |
| `replacedByTokenId` | `ObjectId` or `Null` | Forward link to successor `refresh_tokens._id`. |
| `cleanupAfter` | `Date` (UTC) | Inherits parent `refresh_sessions.cleanupAfter` (never purged while active). |

### 5.2 Path B Proposed Schema (`refresh_sessions` Single-Document Model — Restricted / Conditional, `ITR-01`)

| Field | Proposed BSON Type | Rules & Ownership |
|---|---|---|
| `_id` (`sessionId`) | `ObjectId` | Primary key per Login Session. |
| `userId` | `ObjectId` | Ref `admin_users._id`. |
| `tokenFamilyId` | `String` (UUID) | Unique family identifier for audit correlation. |
| `csrfTokenEncrypted` | `Object` | `{ iv, ciphertext, authTag, keyId }`. |
| `currentTokenHash` | `String` (64-hex) | **Unique** SHA-256 digest of the sole active Refresh Token. |
| `usedTokenHashes` | `Array<String>` | Non-evicting array of consumed 64-hex SHA-256 hashes (capped at `MAX_ROTATIONS_PER_SESSION = 2,000`, `~150 KB` BSON). |
| `rotationCount` | `Int32` | Monotonic rotation counter (`0..2000`), atomically incremented with `$push`. |
| `loginAt` / `absoluteExpiresAt` | `Date` (UTC) | Immutable login timestamp and `loginAt + 7 days` absolute expiry. |
| `revokedAt` | `Date` or `Null` | Revocation timestamp. |
| `sessionStatus` | `String` | Enum: `'active'`, `'revoked'`, `'expired'`. |
| `cleanupAfter` | `Date` (UTC) | TTL target: `absoluteExpiresAt + postExpiryRetention`. |
| `createdAt` / `updatedAt` | `Date` (UTC) | Audit timestamps. |

### 5.3 Consolidated Proposed Index Summary (`ITR-07`)

| Collection | Index Name | Indexed Fields | Unique | TTL | Purpose | Applicable Path | Status |
|---|---|---|---|---|---|---|---|
| `refresh_sessions` | `ux_refresh_sessions_family` | `{ tokenFamilyId: 1 }` | Unique | No | Guarantees unique family ID & O(log N) family lookup. | Path A & B | Required |
| `refresh_sessions` | `ix_refresh_sessions_user_status` | `{ userId: 1, sessionStatus: 1 }` | Non-Unique | No | Supports bulk session revocation on `DEC-13` account deactivation. | Path A & B | Required |
| `refresh_sessions` | `ttl_refresh_sessions_cleanup` | `{ cleanupAfter: 1 }` | Non-Unique | TTL (`0s`) | Purges expired/revoked sessions **only after** `absoluteExpiresAt + postExpiryRetention`. | Path A & B | Required |
| `refresh_tokens` | `ux_refresh_tokens_hash` | `{ tokenHash: 1 }` | Unique | No | O(1) lookup by SHA-256 hash & prevents hash collision. | Path A | Required (Path A) |
| `refresh_tokens` | `ix_refresh_tokens_family_status` | `{ tokenFamilyId: 1, tokenStatus: 1 }` | Non-Unique | No | Atomic bulk revocation of active tokens within a Token Family. | Path A | Required (Path A) |
| `refresh_tokens` | `ttl_refresh_tokens_cleanup` | `{ cleanupAfter: 1 }` | Non-Unique | TTL (`0s`) | Purges consumed/revoked token docs **only after** parent family expires. | Path A | Required (Path A) |
| `refresh_sessions` | `ux_pathb_sessions_current_hash` | `{ currentTokenHash: 1 }` | Unique | No | O(1) active token lookup & uniqueness across sessions. | Path B | Conditional (Path B only) |
| `refresh_sessions` | `ix_pathb_sessions_used_hashes` | `{ usedTokenHashes: 1 }` | Non-Unique (Multikey) | No | Justified strictly by post-failure `$or` replay classification query. | Path B | Conditional (Path B only) |

---

## 6. Path A vs. Path B Comparison, Account-Status TOCTOU & Viability (`FIND-07`, `ITR-01`)

### 6.1 Replay-Evidence Retention Invariant (Mandatory)
Every consumed Refresh Token hash **must** remain detectable for the entire `7-day` lifetime of its Token Family (`absoluteExpiresAt`). Bounded FIFO eviction while a family is active is **prohibited**.

### 6.2 Critical Account-Status / TOCTOU Analysis (`ITR-01`, `IV-01` — `DEC-13` Consistency Boundary)
Under MongoDB WiredTiger MVCC Snapshot Isolation, a **read-only** snapshot lookup of `admin_users` does **not** acquire a write lock or generate a `WriteConflict`. Without a shared write on an existing document, concurrent transactions with disjoint write sets can both commit (Snapshot Isolation Write Skew).

- **Path A (Replica Set / Sharded ACID Transaction — Dual Shared-Document Write-Conflict Serialization):**
  - **Mandatory `DEC-13` Deactivation Precondition (`DEC-13` Remains Unresolved):** To serialize cleanly with Path A authentication, the eventual `DEC-13` account deactivation operation **must** execute inside a multi-document ACID transaction (`readConcern: 'snapshot'`, `writeConcern: 'majority'`) that updates **both** `admin_users` (`accountStatus = 'deactivated'`) **and** all active `refresh_sessions` / `refresh_tokens` for that `userId` (`'active' -> 'revoked'`). *(Exact `DEC-13` business workflow and recovery policy remain unresolved under `DEC-13`.)*
  - **Mechanism 1 — Refresh vs. Deactivation (Shared Write on Existing `refresh_sessions`):** The Path A Refresh transaction unconditionally writes `refresh_sessions.updatedAt = now` (matching `{ _id: sessionId, sessionStatus: 'active', absoluteExpiresAt: { $gt: now } }`). Concurrent deactivation writes `refresh_sessions.sessionStatus = 'revoked'` on the same document. WiredTiger guarantees a deterministic `WriteConflict`:
    - *Deactivation commits first:* Refresh aborts with `WriteConflict`, retries against the fresh snapshot, observes `sessionStatus === 'revoked'`, aborts cleanly, and returns `401`.
    - *Refresh commits first:* Deactivation aborts with `WriteConflict`, retries against the fresh snapshot, and atomically revokes both `refresh_sessions` and the newly inserted `refresh_tokens` document.
  - **Mechanism 2 — Login vs. Deactivation (`IV-01` — Shared Write on Existing `admin_users`):** Because Login inserts a brand-new `refresh_sessions` document (invisible to a concurrent deactivation snapshot), Login **must** execute a conditional write `admin_users.findOneAndUpdate({ _id: userId, accountStatus: 'active' }, { $set: { lastLoginAt: now } }, { session, returnDocument: 'after' })` **inside the same Login ACID transaction** before inserting `refresh_sessions` and `refresh_tokens` (§7.2 #1). Because both Login and Deactivation write to the same `admin_users._id` document, WiredTiger guarantees a deterministic `WriteConflict`:
    - *Commit Order 1 (Deactivation wins):* Login aborts with `WriteConflict` (`TransientTransactionError`), retries the full transaction callback against a fresh snapshot, re-evaluates `accountStatus: 'active'` (returns `null`), aborts cleanly without inserting any `refresh_sessions`/`refresh_tokens` or minting any Access Token, and returns `401 UNAUTHORIZED`.
    - *Commit Order 2 (Login wins):* Deactivation aborts with `WriteConflict` on `admin_users`, retries against a fresh snapshot where Login's newly committed `refresh_sessions` and `refresh_tokens` are now visible, updates `admin_users.accountStatus = 'deactivated'`, and revokes the newly created Refresh Session and Refresh Token atomically so zero active Refresh Sessions survive deactivation.
  - **Explicit Stateless Access Token Qualification (Commit Order 2):** Even when Deactivation retries and immediately revokes the newly created Refresh Session in Commit Order 2, **revoking a Refresh Session does NOT automatically revoke an already-issued stateless Access Token**. The Access Token minted by the earlier committed Login may remain cryptographically valid until `exp + 30 seconds` (maximum `15 minutes 30 seconds` from issuance). Whether normal protected Admin APIs perform a live `admin_users.accountStatus` lookup to reject deactivated accounts immediately remains an unresolved **`DEC-13`** policy dependency (`DEC-12` does **not** alter the fixed stateless Access Token policy or introduce `tokenVersion`).
- **Path B (Standalone MongoDB — Inherent Cross-Collection TOCTOU Limitation):**
  - Standalone MongoDB has **no** multi-document ACID transactions across `admin_users` and `refresh_sessions`. Checking `admin_users.accountStatus === 'active'` before `refresh_sessions.findOneAndUpdate(...)` (or before Login session insertion) leaves a **non-zero TOCTOU race window** in which a Refresh rotation or Login session could commit after `admin_users` is deactivated.
  - **Viability Verdict (`ITR-01`, `IV-01`):**
    - **Path A (Replica Set — including a 1-member Replica Set if single-node under `DEC-01`) is STRONGLY RECOMMENDED** and eliminates Refresh-vs-Deactivation and Login-vs-Deactivation Refresh Session survival via WiredTiger write-write conflict serialization (subject to `DEC-13` using an ACID deactivation transaction).
    - **Path B is NOT ELIGIBLE FOR SELECTION** unless the Project Owner explicitly approves **both** (1) the `2,000`-rotation hard cap trade-off (`~150 KB` BSON, zero eviction) **and** (2) a `DEC-13` consistency policy explicitly accepting the narrow standalone deactivation TOCTOU window.

---

## 7. Canonical Refresh Validation Pipeline, Atomic Transactions & Failure Classification (`FIND-08`, `ITR-01`, `ITR-02`)

### 7.1 Canonical 9-Step `POST /api/v1/auth/refresh` Pipeline (`ITR-02`)

Every prose section (§7, §9, §10) and diagram (§10.2.3, §10.2.4) enforces this **exact 9-step order**:

1. **Origin / Referer Allowlist Validation (Zero DB Work):** Validate `Origin` against explicit allowlist (`Referer` fallback only when `Origin` absent; valid `Referer` never overrides invalid `Origin`; reject `403 FORBIDDEN` if both absent or invalid) + log `REFRESH_ORIGIN_REJECTED`. **No untrusted cross-origin request can ever trigger a DB lookup or Token Family revocation.**
2. **Refresh Cookie Presence:** Require `__Host-onmatch_rt` cookie; if absent → generic `401 UNAUTHORIZED` (no DB lookup).
3. **Token Hash Lookup:** Compute `presentedHash = SHA-256(cookie)` and read token + parent session state.
4. **Unknown / Expired / Revoked Handling:** If `presentedHash` is unknown, expired (`now >= absoluteExpiresAt` or `sessionStatus === 'expired'`), or already revoked (`tokenStatus === 'revoked'` or `sessionStatus === 'revoked'`) → log internal Security Event (`REFRESH_UNKNOWN_TOKEN` / `REFRESH_EXPIRED_SESSION` / `REFRESH_REVOKED_SESSION`), clear `__Host-` cookie with matching attributes, return **generic `401 UNAUTHORIZED`** (never `403`; never revokes any other family).
5. **Used-Token (Replay) Detection & CSRF Nuance (`ITR-02`):** If `tokenStatus === 'used'` (Path A) or `presentedHash` is in `usedTokenHashes[]` (Path B):
   - *Authorization Analysis:* Because Step 1 (`Origin`/`Referer`) and browser `SameSite=Strict` already blocked untrusted cross-origin callers, presenting a real SHA-256-matched `'used'` 256-bit Refresh Token proves the secret left the legitimate rotation chain (e.g., stolen old cookie replayed via same-origin context or spoofed-Origin `curl`).
   - *With Valid `X-CSRF-Token`:* Confirmed replay → execute **Reuse Detection Family Revocation** (§7.2 #4), log `REFRESH_TOKEN_REUSE_DETECTED` (`outcome='FAMILY_REVOKED'`), clear cookie, return generic `401 UNAUTHORIZED`.
   - *With Missing/Invalid `X-CSRF-Token`:* Suspected stolen-cookie replay (e.g., attacker lacking CSRF token) → execute **Reuse Detection Family Revocation** (§7.2 #4), log `REFRESH_TOKEN_REUSE_SUSPECTED_NO_CSRF` (`outcome='FAMILY_REVOKED'`), clear cookie, return generic `401 UNAUTHORIZED`.
   - *Same-Origin XSS Note:* A same-origin XSS script can read in-memory `csrfToken` (not the `HttpOnly` cookie), so XSS defense (§13) remains mandatory.
6. **Active Session & Account Pre-Check:** Verify `sessionStatus === 'active'`, `now < absoluteExpiresAt`, and `admin_users.accountStatus === 'active'` (if inactive → revoke session/family per `DEC-13`, log `REFRESH_INACTIVE_ACCOUNT`, clear cookie, generic `401`).
7. **CSRF Decryption & Constant-Time Verification (Active Session Only):** Decrypt `refresh_sessions.csrfTokenEncrypted` via `keyId` and constant-time verify `X-CSRF-Token`. If missing or invalid on an **`'active'`** token → return **`403 FORBIDDEN`** + log `REFRESH_CSRF_REJECTED`. **Never treat failed CSRF on an active token as token replay; never rotate or revoke the active session.**
8. **Atomic Rotation:** Execute Path A ACID transaction (§7.2 #2) or Path B conditional `findOneAndUpdate` (§7.3). On conditional miss after race/retry, run deterministic post-failure read classification (§7.1 Steps 4–5) — **never** assume a failed update automatically proves reuse.
9. **Success Response & Non-Sliding Cookie Update (`ITR-03`):** Return `200 OK { data: { accessToken, csrfToken } }` + `Set-Cookie: __Host-onmatch_rt=<newToken>; Path=/; Secure; HttpOnly; SameSite=Strict; Expires=<absoluteExpiresAt UTC>` (or remaining `Max-Age`).

### 7.2 Path A Multi-Collection ACID Transaction Boundaries (`ITR-01`)

All four multi-collection writes use `readConcern: 'snapshot'`, `writeConcern: 'majority'`, and bounded retry (`max 2` retries on `TransientTransactionError` / `UnknownTransactionCommitResult`):

1. **Login Session Creation (`IV-01`):** Precondition: password hash verified against `admin_users`. Inside the **same** ACID transaction callback (`session.withTransaction(...)`):
   - **(a) Conditional Account-Status Write:** Execute `const updatedUser = await admin_users.findOneAndUpdate({ _id: userId, accountStatus: 'active' }, { $set: { lastLoginAt: now } }, { session, returnDocument: 'after' })`. *(MongoDB Node.js official driver v6+/v7+ contract with default `includeResultMetadata: false`: returns the updated `admin_users` document directly, or `null` if no active document matched — unambiguous `updatedUser === null` check.)*
   - **(b) Abort on Inactive Account:** If `updatedUser === null`, immediately abort the transaction, insert **zero** `refresh_sessions`/`refresh_tokens`, sign **zero** Access Token, record `LOGIN_FAILED`, and return `401 UNAUTHORIZED`.
   - **(c) Atomic Session & Token Insert:** Only when `updatedUser !== null`, execute `refresh_sessions.insertOne(..., { session })` and `refresh_tokens.insertOne(..., { session })`, then commit. Only **after** the transaction commits does the Backend sign and return the `15m` Access Token and `__Host-` Refresh Cookie.
   - **(d) Retry Semantics:** On `WriteConflict` (`TransientTransactionError`), the **entire** transaction callback retries (up to `max 2` retries) against a fresh snapshot — re-executing step (a) against current `accountStatus` rather than reusing any stale pre-transaction user lookup.
2. **Refresh Token Rotation:** Precondition: Steps 1–7 passed. Writes: (a) `refresh_tokens.findOneAndUpdate({ tokenHash, tokenStatus: 'active' }, { $set: { tokenStatus: 'used', usedAt: now, replacedByTokenId: newTokenId } })`, (b) `refresh_sessions.findOneAndUpdate({ _id: sessionId, sessionStatus: 'active', absoluteExpiresAt: { $gt: now } }, { $set: { updatedAt: now } })`, (c) `admin_users.findOne({ _id: userId, accountStatus: 'active' })`, (d) `refresh_tokens.insertOne(newTokenDoc)`. If any precondition fails, abort transaction (zero partial writes) and run post-failure read classification. If transaction commits but HTTP response is lost, DB holds `T1='used'` and `T2='active'`; next browser retry with `T1` triggers Step 5 Reuse Detection → forced re-login.
3. **Logout Revocation:** Writes: (a) `refresh_sessions.findOneAndUpdate({ _id: sessionId, sessionStatus: 'active' }, { $set: { sessionStatus: 'revoked', revokedAt: now, updatedAt: now } })`, (b) if matched, `refresh_tokens.updateMany({ tokenFamilyId, tokenStatus: 'active' }, { $set: { tokenStatus: 'revoked', revokedAt: now } })`. Idempotent: if (a) matches `0`, commit no-op and skip duplicate `LOGOUT_REVOKED` audit event.
4. **Reuse Detection & Family Revocation:** Writes: (a) `refresh_sessions.updateOne({ tokenFamilyId }, { $set: { sessionStatus: 'revoked', revokedAt: now, updatedAt: now } })`, (b) `refresh_tokens.updateMany({ tokenFamilyId, tokenStatus: 'active' }, { $set: { tokenStatus: 'revoked', revokedAt: now } })`. Guarantees session and all family tokens are revoked atomically with zero partial state.

### 7.3 Path B Single-Document Atomic Update & Failure Classification
Execute `refresh_sessions.findOneAndUpdate({ currentTokenHash: presentedHash, sessionStatus: 'active', absoluteExpiresAt: { $gt: now }, rotationCount: { $lt: 2000 } }, { $set: { currentTokenHash: newHash, updatedAt: now }, $push: { usedTokenHashes: presentedHash }, $inc: { rotationCount: 1 } })`. If `null` returned, run read classification `findOne({ $or: [{ currentTokenHash: presentedHash }, { usedTokenHashes: presentedHash }] })` to classify deterministically into `unknown`, `used` (reuse → revoke), `revoked`, `expired`, or `rotationCount >= 2000` (revoke session, `SESSION_ROTATION_CAP_REACHED`, `401`).

---

## 8. Cross-Tab Refresh and Logout Behavior (`FIND-03`, `FIND-09`, `ITR-05`)

### 8.1 Validated `BroadcastChannel('onmatch-auth')` Message Contract (`ITR-05`)
- **Schema:** `{ type: 'AUTH_REFRESH_STARTED' | 'AUTH_REFRESHED' | 'AUTH_LOGOUT', sessionCorrelationId: string, eventSeq: number, eventTimestampUtc: number, payload?: { accessToken: string, csrfToken: string, accessExpiresAt: number } }`.
- **Payload Validation & Unknown Messages:** Every tab validates `type`, non-empty `sessionCorrelationId`, integer `eventSeq`, integer `eventTimestampUtc`, and required `payload` fields; unknown `type` or malformed messages are silently discarded.
- **Threat Model & Storage Prohibition:** `BroadcastChannel` is restricted to the same origin and operates strictly in memory (never disk/storage). **Refresh Tokens are NEVER broadcast.** Sharing `accessToken` and `csrfToken` in memory across same-origin tabs means a same-origin XSS payload could subscribe to the channel, reinforcing mandatory XSS controls (§13).
- **Monotonic Ordering & `AUTH_LOGOUT` Precedence:** Each tab tracks `activeSessionCorrelationId`, `lastAppliedSeq`, and `loggedOutSessions` (in-memory Set).
  - Stale `AUTH_REFRESHED` messages (`eventSeq <= lastAppliedSeq`) are discarded.
  - **`AUTH_LOGOUT` Unconditional Precedence:** Upon initiating logout or receiving `AUTH_LOGOUT` for `sessionCorrelationId`, the tab adds `sessionCorrelationId` to `loggedOutSessions`, clears in-memory `accessToken` + `csrfToken`, and redirects to `/admin/login`. Any subsequent or delayed `AUTH_REFRESHED` for a `sessionCorrelationId` in `loggedOutSessions` is **unconditionally ignored** — a logged-out tab never silently restores credentials.

### 8.2 Cross-Tab Refresh, Logout & Recovery Matrix
- **Concurrent Refresh:** In-tab single-flight + `navigator.locks.request('onmatch-auth-refresh', ...)` + `BroadcastChannel` `AUTH_REFRESHED` distribution. Fallback without Web Locks: best-effort `BroadcastChannel` `AUTH_REFRESH_STARTED`; rare simultaneous race may trigger Reuse Detection → clean re-login.
- **Cross-Tab Logout:** Initiating tab calls `POST /api/v1/auth/logout`, clears local memory, broadcasts `AUTH_LOGOUT`; peer tabs clear memory and redirect to `/admin/login`. **Client-side UX sync only** — does **NOT** revoke stateless Access Tokens on the server (`exp + 30s`).
- **Recovery Scenarios:**
  - *BroadcastChannel unavailable:* Peer tabs hit `401` on next refresh (or optional `visibilitychange` `GET /auth/csrf` check) and redirect to `/admin/login`.
  - *Suspended tab waking up / missed event:* Stale in-memory `accessToken` gets `401` → tab acquires refresh lock, calls `GET /auth/csrf [PROPOSED]` + `POST /auth/refresh` using the browser's up-to-date shared `__Host-` cookie jar; if session is still active, recovers seamlessly; if logged out/revoked server-side, receives `401` and redirects to `/admin/login`.
  - *Concurrent Logout + Refresh:* Backend Path A ACID transaction serializes writes on `refresh_sessions`; client-side `AUTH_LOGOUT` precedence prevents stale `AUTH_REFRESHED` from reviving a logged-out tab.

---

## 9. CSRF Lifecycle and Endpoint Security Policy (`FIND-01`, `FIND-05`, `FIND-10`, `FIND-11`, `ITR-04`)

### 9.1 Synchronizer CSRF Token Lifecycle (`FIND-01`)
- Generated at Login (`>= 256-bit` CSPRNG), stored as `refresh_sessions.csrfTokenEncrypted`, and stable per active Refresh Session across reloads/concurrent tabs (re-generated on each new Login; invalidated immediately upon Logout, Reuse Detection, or `7-day` expiration).

### 9.2 `GET /api/v1/auth/csrf [PROPOSED]` Unified Validation Order (`FIND-10`, `ITR-04`)
Browser metadata checks execute **before** any MongoDB query (matching §10.2.6 identically):
1. **`Sec-Fetch-Site` Check:** If present and `'cross-site'` (or anything other than `'same-origin'`), immediately reject with `403 FORBIDDEN` (`Cache-Control: no-store`).
2. **`Origin` Present:** Must strictly match explicit environment allowlist (`SEC-07`); otherwise `403 FORBIDDEN` (valid `Referer` never overrides invalid `Origin`).
3. **`Origin` Absent:** Validate `Referer` origin against explicit allowlist (`SEC-07`); invalid `Referer` → `403 FORBIDDEN`.
4. **Both `Origin` and `Referer` Absent:** Permit **only** if `Sec-Fetch-Site === 'same-origin'`; if all three are absent → `403 FORBIDDEN`.
5. **Cookie Credentials Required:** Require `__Host-onmatch_rt` cookie; if absent → `401 UNAUTHORIZED`.
6. **Active Refresh Session Validation:** Lookup `refresh_sessions` via `SHA-256(cookie)`; if unknown, expired (`now >= absoluteExpiresAt`), or revoked → `401 UNAUTHORIZED` + clear cookie.
7. **Response:** Decrypt `csrfTokenEncrypted` by `keyId` and return `200 OK { data: { csrfToken } }` with `Cache-Control: no-store`, `Pragma: no-cache`, `Vary: Origin, Cookie`. Never exposes Refresh Token.
- **SameSite vs. Same-Origin & CORS Clarification (`ITR-04`):** `SameSite` operates at the registrable-site boundary (e.g., `app.example` and `api.example` are same-site but cross-origin), whereas `Same-Origin` requires identical scheme + host + port (`__Host-` cookies are host-only). CORS controls cross-origin response readability and is **never** a substitute for CSRF protection.

### 9.3 `POST /api/v1/auth/login` CSRF Protection (`FIND-05`)
- Enforce `Origin` allowlist (`Referer` fallback only if `Origin` absent; `403` if both absent; valid `Referer` never overrides invalid `Origin`), strict `Content-Type: application/json`, and `LOGIN_ORIGIN_REJECTED` Security Event (zero credentials).

### 9.4 Idempotent Logout Behavior (`FIND-11`)
- Unconditional `Origin`/`Referer` check (`403` on missing/invalid) before DB access.
- If active Refresh Session exists: mandatory constant-time `X-CSRF-Token` validation (`403` on failure; session NOT revoked), then Path A ACID revocation transaction (§7.2 #3) emitting **exactly one** `LOGOUT_REVOKED` audit event + matching cookie-clearing header + `200 { data: { loggedOut: true } }`.
- If cookie is missing, invalid, expired, or session already revoked (idempotent): no DB mutation, no duplicate `LOGOUT_REVOKED`, still emits matching cookie-clearing header, returns `200 { data: { loggedOut: true } }`.
- Client network/`5xx` failure: clears local memory, redirects to `/admin/login`, and warns user that server-side revocation could not be confirmed.

---

## 10. Login, Refresh, Logout, and CSRF API Contracts & Flows (`FIND-04`)

### 10.1 Required Controlled DTD v0.1 Addendum (`FIND-04` — DTD v0.1 Not Modified Here)

| Endpoint / Schema | DTD v0.1 Current State | `DEC-12` v0.5 Contract / Schema Delta Requiring Controlled DTD Addendum |
|---|---|---|
| `POST /api/v1/auth/login` (DTD `#7`) | `authMode: "TBD_DEC_12"` | Concrete `{ accessToken, csrfToken, user }`, `__Host-` Refresh Cookie with non-sliding `Expires=<absoluteExpiresAt>`, Login `Origin`/`Referer`/`Content-Type` CSRF gate (`403`), `NFR-002` rate limit (`429`). |
| `POST /api/v1/auth/refresh` (DTD `#10`) | Policy `TBD` per `DEC-12` | Canonical 9-step pipeline (§7.1), `__Host-` Refresh Cookie with non-sliding `Expires=<absoluteExpiresAt>`, `Origin`/`Referer`, `X-CSRF-Token`, atomic rotation, Reuse Detection (`401` + Family Revocation). |
| `POST /api/v1/auth/logout` (DTD `#11`) | Requires `Valid JWT (401)` (Access Token) | **Auth-Boundary Delta:** Authenticates via `__Host-` Refresh Cookie + `X-CSRF-Token` + `Origin`/`Referer` (idempotent `200 { loggedOut: true }`, no non-expired Access Token required). |
| `GET /api/v1/auth/csrf` *(New)* | Not in DTD v0.1 §9.2 | Add `[PROPOSED]` authenticated CSRF retrieval endpoint (§9.2, `Cache-Control: no-store`). |
| Session/Token Schemas & Indexes (§7–§8) | Only `admin_users` (`tokenVersion` optional) | Add §5.1–§5.3 Path A collections & indexes (or Path B only if explicitly approved under `DEC-01`); mark `admin_users.tokenVersion` unused under `DEC-12`. |

### 10.2 Mermaid Sequence Diagrams (`[PROPOSED]`)

#### 10.2.1 Login Flow
```mermaid
sequenceDiagram
    participant Browser as Admin Browser (/admin/login)
    participant API as Express 5 Auth API
    participant DB as MongoDB (Path A ACID Tx: admin_users, refresh_sessions, refresh_tokens [PROPOSED])
    participant Audit as Security Audit Event (SEC-09)

    Browser->>API: POST /api/v1/auth/login (Content-Type: application/json, Origin, { email, password })
    API->>API: Validate Origin allowlist (Referer fallback only if Origin absent; reject if both absent) & Content-Type
    alt Invalid/missing Origin or Content-Type
        API->>Audit: Record LOGIN_ORIGIN_REJECTED (Trusted Proxy IP, zero credentials)
        API-->>Browser: 403 FORBIDDEN
    else Valid Origin & Content-Type
        API->>API: Enforce NFR-002 rate limit using Trusted Proxy IP (429 if exceeded)
        API->>DB: Lookup admin_users by email (authProvider: "local") & verify salted password hash (DEC-03 / NFR-002)
        alt Invalid credentials
            API->>Audit: Record LOGIN_FAILED (Trusted Proxy IP, zero passwords)
            API-->>Browser: 401 UNAUTHORIZED
        else Password valid -> Enter Path A Login ACID Tx (IV-01)
            API->>API: Generate CSPRNG Refresh Token (>=256-bit) & CSRF Token (AES-256-GCM encrypted with active keyId)
            API->>DB: ACID Tx Step 1: admin_users.findOneAndUpdate({ _id, accountStatus:"active" }, { $set:{ lastLoginAt:now } }, { returnDocument:"after" })
            alt updatedUser === null (inactive / deactivated — incl. after WriteConflict retry)
                API->>DB: Abort Tx (zero session/token inserted)
                API->>Audit: Record LOGIN_FAILED (Trusted Proxy IP, zero passwords)
                API-->>Browser: 401 UNAUTHORIZED
            else updatedUser !== null (active Admin, role:"admin", DEC-04)
                API->>DB: ACID Tx Step 2: Insert refresh_sessions (absoluteExpiresAt=loginAt+7d) + refresh_tokens (SHA-256 tokenHash) & Commit
                API->>API: Sign RS256 Access Token (NumericDate int iat/exp, exp - iat = 900s, kid, role="admin")
                API->>Audit: Record LOGIN_SUCCESS (userId, sessionId, familyId, requestId, Trusted Proxy IP)
                API-->>Browser: 200 JSON { accessToken, csrfToken, user } + Set-Cookie: __Host-onmatch_rt (Secure; HttpOnly; Path=/; SameSite=Strict; Expires=absoluteExpiresAt)
                Browser->>Browser: Store accessToken & csrfToken in Memory only
            end
        end
    end
```

#### 10.2.2 Normal Authenticated API Request
```mermaid
sequenceDiagram
    participant Browser as Admin Browser (In-Memory Access Token)
    participant API as Express 5 Admin API (/api/v1/admin/*)

    Browser->>API: Request with Authorization: Bearer <accessToken>
    API->>API: Validate kid, pinned RS256, iss, aud, int iat/exp, exp - iat === 900s, exp/iat (30s leeway, max 15m30s), token_use="access", sub
    alt Missing, invalid, anomalous TTL, or expired JWT
        API-->>Browser: 401 UNAUTHORIZED (FR-024 / AC-05)
    else Valid JWT
        API->>API: Enforce authorizeRole (role === "admin", DEC-04; live accountStatus policy per DEC-13)
        alt Disallowed route or role mismatch
            API-->>Browser: 403 FORBIDDEN
        else Authorized
            API-->>Browser: 200 / 201 JSON (Protected Admin Resource)
        end
    end
```

#### 10.2.3 Refresh Token Rotation Flow (Canonical 9-Step Pipeline — `ITR-02`, `ITR-03`, `ITR-05`)
```mermaid
sequenceDiagram
    participant TabA as Admin Tab A (Web Lock Holder)
    participant TabB as Admin Tab B (Peer Tab)
    participant API as Express 5 Auth API
    participant DB as MongoDB (Path A ACID Tx [Recommended])

    TabA->>TabA: In-tab single-flight + acquire navigator.locks("onmatch-auth-refresh")
    TabB->>TabB: Await lock (or BroadcastChannel fallback)
    TabA->>API: POST /api/v1/auth/refresh (Cookie: __Host-onmatch_rt, X-CSRF-Token, Origin)
    API->>API: Step 1: Validate Origin/Referer allowlist (zero DB work -> 403 if invalid/missing)
    API->>API: Step 2: Require __Host-onmatch_rt cookie (401 if absent)
    API->>DB: Step 3-5: Lookup SHA-256(cookie) -> Unknown/Expired/Revoked -> 401+clear; Used -> Reuse Family Revocation (401+clear)
    API->>API: Step 6-7: Active session & active user -> decrypt csrfTokenEncrypted (keyId) -> constant-time X-CSRF-Token check (403 if invalid; no rotation)
    API->>DB: Step 8: ACID Tx (mark old token "used", update refresh_sessions.updatedAt, verify active user, insert new token)
    alt Atomic rotation succeeds
        API-->>TabA: Step 9: 200 JSON { accessToken, csrfToken } + Set-Cookie: __Host-onmatch_rt (Expires=absoluteExpiresAt, non-sliding)
        TabA->>TabB: BroadcastChannel: { type:"AUTH_REFRESHED", sessionCorrelationId, eventSeq, payload:{ accessToken, csrfToken } }
        TabB->>TabB: Validate schema & eventSeq (ignore if loggedOutSessions contains session) -> adopt in-memory tokens
    else Tx miss / race -> Post-failure read classification (§7.1)
        API-->>TabA: 401 UNAUTHORIZED (generic) + Clear __Host-onmatch_rt (matching attributes)
    end
```

#### 10.2.4 Refresh Token Reuse Detection Flow (`ITR-01`, `ITR-02`)
```mermaid
sequenceDiagram
    participant Client as Replay Client / Attacker
    participant API as Express 5 Auth API
    participant DB as MongoDB (Path A ACID Tx)
    participant Audit as Security Audit Event (SEC-09)

    Client->>API: POST /api/v1/auth/refresh (Allowed Origin + Already-used __Host-onmatch_rt Cookie)
    API->>API: Step 1: Origin/Referer allowlist passes (cross-origin already blocked at 403)
    API->>DB: Step 3-5: Lookup SHA-256(cookie) -> tokenStatus === "used" (Reuse Detected!)
    API->>DB: ACID Tx: Revoke refresh_sessions (sessionStatus="revoked") & ALL active refresh_tokens in tokenFamilyId
    API->>Audit: Record REFRESH_TOKEN_REUSE_DETECTED (or REUSE_SUSPECTED_NO_CSRF if X-CSRF-Token missing/invalid)
    API-->>Client: 401 UNAUTHORIZED (generic) + Clear __Host-onmatch_rt (Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0)
```

#### 10.2.5 Idempotent Logout & Cross-Tab Sync Flow (`ITR-01`, `ITR-05`, `FIND-11`)
```mermaid
sequenceDiagram
    participant TabA as Admin Tab A (Initiator)
    participant TabB as Admin Tab B (Peer Tab)
    participant API as Express 5 Auth API
    participant DB as MongoDB (Path A ACID Tx)
    participant Audit as Security Audit Event (SEC-09)

    TabA->>API: POST /api/v1/auth/logout (Cookie: __Host-onmatch_rt, X-CSRF-Token, Origin)
    API->>API: Unconditionally validate Origin/Referer allowlist (403 if missing/invalid)
    alt Active Refresh Session found
        API->>API: Require valid X-CSRF-Token (403 if invalid; session NOT revoked)
        API->>DB: ACID Tx: refresh_sessions "active"->"revoked" + updateMany active refresh_tokens in tokenFamilyId -> "revoked"
        API->>Audit: Record single LOGOUT_REVOKED event (deduplicated)
        API-->>TabA: 200 JSON { loggedOut: true } + Clear __Host-onmatch_rt (matching attributes)
    else Missing, expired, invalid, or already-revoked session (idempotent)
        API-->>TabA: 200 JSON { loggedOut: true } + Clear __Host-onmatch_rt (matching attributes; 0 duplicate audit)
    end
    TabA->>TabA: Mark sessionCorrelationId in loggedOutSessions; clear memory; redirect /admin/login
    TabA->>TabB: BroadcastChannel: { type:"AUTH_LOGOUT", sessionCorrelationId, eventSeq } (Client UX sync only)
    TabB->>TabB: Mark loggedOutSessions (supersedes delayed AUTH_REFRESHED); clear memory; redirect /admin/login
    Note over TabA,API: Existing Access Tokens are NOT revoked server-side and remain valid until exp + 30s leeway (max 15m30s)
```

#### 10.2.6 CSRF Token Retrieval and Validation Flow (`ITR-04`, `FIND-10`)
```mermaid
sequenceDiagram
    participant Browser as Admin Browser (After Page Reload — Memory Empty)
    participant API as Express 5 Auth API
    participant DB as MongoDB (refresh_sessions [PROPOSED])

    Browser->>API: GET /api/v1/auth/csrf [PROPOSED] (Cookie: __Host-onmatch_rt, Sec-Fetch-Site: same-origin)
    API->>API: Steps 1-4 (Zero DB): Validate Sec-Fetch-Site / Origin / Referer policy (§9.2)
    alt Disallowed cross-site or unverified origin
        API-->>Browser: 403 FORBIDDEN (Cache-Control: no-store)
    else Permitted same-origin request
        API->>DB: Steps 5-6: Require cookie & lookup active non-expired refresh_sessions via SHA-256(cookie)
        alt Active Refresh Session found
            API->>API: Step 7: Decrypt refresh_sessions.csrfTokenEncrypted via keyId in Backend memory
            API-->>Browser: 200 JSON { csrfToken } (Cache-Control: no-store; NEVER exposes Refresh Token)
            Browser->>Browser: Store csrfToken in Memory -> proceed to POST /api/v1/auth/refresh
        else Missing, expired, or revoked session (or key decryption failure)
            API-->>Browser: 401 UNAUTHORIZED + Clear __Host-onmatch_rt (matching attributes)
        end
    end
```

---

## 11. Error Handling and Security Response Behavior

| Condition | HTTP Status | `error.code` | Cookie / Side Effect |
|---|---|---|---|
| Missing both `Origin` & `Referer` on Login / Refresh / Logout (or missing `Origin`+`Referer`+`Sec-Fetch-Site` on `GET /auth/csrf`) | `403` | `FORBIDDEN` | Security Event; zero DB mutation. |
| Invalid `Origin`, invalid `Referer` fallback, disallowed `Sec-Fetch-Site`, or wrong `Content-Type` on Login | `403` | `FORBIDDEN` | Security Event; valid `Referer` never overrides invalid `Origin`. |
| Missing or mismatched `X-CSRF-Token` on **active-session** Refresh or Logout | `403` | `FORBIDDEN` | Security Event; active session NOT rotated or revoked. |
| Missing, invalid, anomalous-TTL (`exp - iat !== 900`), or expired Access Token | `401` | `UNAUTHORIZED` | Generic safe error envelope (`FR-024`, `AC-05`). |
| Unknown, expired, revoked, rotation-capped, CSRF-key-unreadable, or reused Refresh Token on Refresh / `GET /auth/csrf` | `401` | `UNAUTHORIZED` | **Identical generic `401` envelope** (zero oracle leakage) + clear `__Host-` cookie + granular internal Security Event (+ atomic family revocation on reuse). |
| Brute-force login or refresh rate-limit exceeded (`NFR-002`) | `429` | `TOO_MANY_REQUESTS` | Keyed by Trusted Proxy client IP (+ account identifier for login). |
| Unhandled server / DB error | `500` | `INTERNAL_SERVER_ERROR` | Sanitized `{ error: { code, message, requestId } }`; zero secrets, keys, tokens, or stack traces. |

---

## 12. Security Audit Event Requirements (`SEC-09`)

- **Minimum Required Fields:** `eventType`, `timestamp` (ISO 8601 UTC), `userId`, `sessionId`, `tokenFamilyId`, `requestId`, `ipAddress` (strictly from Trusted Proxy boundary), `userAgent`, `actionTaken` / `outcome`.
- **Zero-Secret Logging Rule:** Never record Password, Access Token, Refresh Token, raw Cookie value, plaintext CSRF Token, IVs with secrets, or Private/Encryption Keys.
- **Deduplication:** Concurrent/repeated Logout emits `LOGOUT_REVOKED` only once when atomically transitioning `'active' -> 'revoked'`.
- **Retention & Access Control:** Detailed storage access control and retention/purge duration remain gated by **`DEC-09`**.

---

## 13. Cookie and Browser Security Requirements (`ITR-03`)

- **Set-Cookie (Login & Refresh — Production & Staging HTTPS):**
  `__Host-onmatch_rt=<token>; Path=/; Secure; HttpOnly; SameSite=Strict; Expires=<absoluteExpiresAt UTC>` *(or `Max-Age=<remainingSecondsUntil(absoluteExpiresAt)>`; no `Domain` attribute)*.
  - Rotation **must never** extend the original `7-day` `absoluteExpiresAt`.
  - Server-side `absoluteExpiresAt` always overrides browser cookie expiry.
  - When `now >= absoluteExpiresAt`, Refresh returns `401`, clears the cookie, and forces full re-login.
- **Clear-Cookie (Logout / Reuse / Expired / Revoked):**
  `__Host-onmatch_rt=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0` *(exact matching name and attributes, no `Domain`)*.
- **XSS Defense-in-Depth:** React text escaping + strict prohibition of `dangerouslySetInnerHTML`, `innerHTML`, and unsafe `javascript:` URLs in Admin CMS + strict CSP + security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `frame-ancestors`, HSTS over HTTPS).

---

## 14. Environment and Operational Security Requirements (`SEC-02`, `SEC-08`, `SEC-09`)

- **Trusted Proxy Boundary (`SEC-09`):**
  - **NEVER** configure `app.set('trust proxy', true)`.
  - Configure Express `trust proxy` strictly with explicit proxy IP/CIDR allowlists or exact hop count matching the outsourcing team's reverse proxy.
  - Use the Trusted Proxy client IP consistently for both Security Audit Events (`SEC-09`) and brute-force rate limiting (`NFR-002`).
  - Network/firewall rules must prevent external clients from bypassing the reverse proxy to hit the Express 5 port directly.
- **Environment Separation (`SEC-08`):** Production & Staging enforce identical HTTPS + `__Host-` + `SameSite=Strict` rules; localhost Dev exception applies strictly under `NODE_ENV=development` and never weakens Staging/Production.

---

## 15. Pre-Production Security Compatibility Test Matrix (`35` Planned Tests — All `PENDING — Not Executed`)

> [!CAUTION]
> **Production Approval Gate:** All `35` test cases below are **planned and NOT executed**. Production approval remains strictly blocked until all tests pass in real browsers against the target HTTPS topology and results are formally reviewed.

| # | Test Area | Expected Outcome | Status |
|---|---|---|---|
| 1 | **Login & Login CSRF (`FIND-05`)** | Valid active Admin + allowed `Origin` + `application/json` → `200`, in-memory `accessToken`/`csrfToken`, `__Host-` cookie; missing/invalid `Origin`+`Referer` → `403`; bad creds → `401`; brute-force → `429`. | `PENDING — Not Executed` |
| 2 | **Access Token Signature, Algorithm & Claims** | Valid `RS256` succeeds; `alg:"none"`, `HS256`, unknown `kid`, wrong `iss`/`aud`/`token_use`/`role`, or non-integer `iat`/`exp` → `401`. | `PENDING — Not Executed` |
| 3 | **Access Token TTL Validation (`FIND-06`)** | `exp - iat === 900s` succeeds; `exp - iat !== 900s` → `401`. | `PENDING — Not Executed` |
| 4 | **Access Token Expiration Validation (`FIND-06`)** | Token past `exp + 30s` (`> 15m30s` from issuance) → `401`. | `PENDING — Not Executed` |
| 5 | **Clock Skew Validation (`SEC-10`)** | `iat` up to `+30s` future or `exp` up to `-30s` past accepted (within `15m30s`); `31s` skew → `401`. | `PENDING — Not Executed` |
| 6 | **Refresh Token Rotation & Replay Retention (`FIND-07`)** | Old token marked `'used'`, new token issued with unique `_id` & same `absoluteExpiresAt`; zero consumed hashes evicted during `7d` lifetime. | `PENDING — Not Executed` |
| 7 | **Refresh Token Absolute Expiration** | Multiple rotations never slide `absoluteExpiresAt`; refresh after `loginAt + 7d` → `401` + clear cookie. | `PENDING — Not Executed` |
| 8 | **Refresh Token Reuse Detection & Family Revocation (`FIND-08`)** | Presenting any consumed token revokes entire `tokenFamilyId` + session atomically, logs `REFRESH_TOKEN_REUSE_DETECTED`, clears cookie, returns generic `401`. | `PENDING — Not Executed` |
| 9 | **Atomic Failure Classification (`FIND-08`)** | Unknown, expired, revoked, and reused tokens each return generic `401` (zero oracle) while internally classifying accurately without false-positive family revocation on unknown tokens. | `PENDING — Not Executed` |
| 10 | **Idempotent Logout & Deduplication (`FIND-11`)** | First Logout revokes session & family atomically, clears cookie, logs 1 `LOGOUT_REVOKED`, returns `200 { loggedOut: true }`; repeated/multi-tab/expired Logout returns `200`, clears cookie, writes 0 duplicate audit rows. | `PENDING — Not Executed` |
| 11 | **Logout Network-Failure UX (`FIND-11`)** | Simulated `5xx`/network drop clears local memory, redirects to `/admin/login`, and warns user server revocation was unconfirmed. | `PENDING — Not Executed` |
| 12 | **Cross-Tab Logout Sync (`FIND-09`)** | Logout in Tab A broadcasts `AUTH_LOGOUT`; Tab B clears memory and redirects to `/admin/login`; fallback without `BroadcastChannel` redirects on next `401`. | `PENDING — Not Executed` |
| 13 | **Access Token Behavior After Logout** | Existing Access Token remains accepted until `exp + 30s` and is rejected after `15m30s` (`tokenVersion` not enabled). | `PENDING — Not Executed` |
| 14 | **CSRF Token Encryption & Retrieval (`FIND-01`)** | `csrfTokenEncrypted` stored encrypted at rest, decrypted only in Backend; `GET /api/v1/auth/csrf [PROPOSED]` returns `{ csrfToken }` with `Cache-Control: no-store` and never exposes Refresh Token. | `PENDING — Not Executed` |
| 15 | **`GET /api/v1/auth/csrf` Origin & `Sec-Fetch-Site` (`FIND-10`, `ITR-04`)** | Same-origin `GET` without `Origin` + `Sec-Fetch-Site: same-origin` succeeds (`200`); `Sec-Fetch-Site: cross-site`, invalid `Origin`, or missing `Origin`+`Referer`+`Sec-Fetch-Site` → `403` before DB lookup. | `PENDING — Not Executed` |
| 16 | **CSRF Validation on Active Refresh & Active Logout** | Missing/mismatched `X-CSRF-Token` on active session → `403` without rotating or revoking active session. | `PENDING — Not Executed` |
| 17 | **Invalid / Missing `Origin` & `Referer`** | Missing both `Origin`+`Referer` or invalid `Origin` (even with valid `Referer`) on Login/Refresh/Logout → `403` before DB mutation. | `PENDING — Not Executed` |
| 18 | **CORS Allowlist** | Allowed origin succeeds; wildcard `*` never emitted with credentials; disallowed origin rejected. | `PENDING — Not Executed` |
| 19 | **Cookie Attributes, `__Host-`, `SameSite=Strict` & Clearing** | Real browsers accept `__Host-` over HTTPS, reject any `Domain`/non-`/` `Path`, omit cookie cross-site, and clear cleanly with matching attributes + `Max-Age=0`. | `PENDING — Not Executed` |
| 20 | **HTTPS, Reverse Proxy & Trusted Proxy IP (`SEC-09`)** | Behind outsourcing reverse proxy, `Set-Cookie` and Trusted Proxy IP work; spoofed client `X-Forwarded-For` is ignored (`trust proxy = true` never used). | `PENDING — Not Executed` |
| 21 | **Multiple Tabs, Concurrent Refresh & Lost Response (`FIND-03`)** | Web Locks + `BroadcastChannel` prevent false-positive reuse across tabs; simulated lost response after DB commit triggers Reuse Detection → forced re-login. | `PENDING — Not Executed` |
| 22 | **Signing Key Rotation & Emergency Replacement (`SEC-01`)** | Dual-key verification accepts retiring `kid` during `>= 15m30s` grace window; emergency `kid` removal immediately rejects compromised key tokens. | `PENDING — Not Executed` |
| 23 | **Account Deactivation Racing With Refresh (`ITR-01`)** | Concurrent `DEC-13` deactivation tx + Path A refresh tx serializes via write-write conflict on `refresh_sessions`; deactivated user cannot retain a valid rotated token. | `PENDING — Not Executed` |
| 24 | **Path A Logout Transaction Abort (`ITR-01`)** | Injected failure mid-Logout tx leaves zero divergence between `refresh_sessions` and `refresh_tokens`; retry succeeds cleanly. | `PENDING — Not Executed` |
| 25 | **Path A Reuse Detection Transaction Abort (`ITR-01`)** | Injected failure mid-Reuse-Detection tx rolls back cleanly and retries so session + all family tokens revoke atomically. | `PENDING — Not Executed` |
| 26 | **Concurrent Logout and Refresh (`ITR-01`, `ITR-05`)** | Simultaneous `/logout` and `/refresh` serialize atomically in DB; if Refresh committed first, Logout revokes the new token too; client `AUTH_LOGOUT` wins over delayed `AUTH_REFRESHED`. | `PENDING — Not Executed` |
| 27 | **Path B Rotation Cap Concurrent Enforcement (`ITR-01`)** | Two simultaneous refreshes at `rotationCount === 1999` allow at most 1 rotation to `2000`; `2001`st fails atomically and revokes session (`SESSION_ROTATION_CAP_REACHED`). | `PENDING — Not Executed` |
| 28 | **Path B Account-Status TOCTOU Verification (`ITR-01`)** | Explicitly demonstrates standalone cross-collection race window (confirming Path B non-eligibility unless Project Owner explicitly accepts `DEC-13` trade-off). | `PENDING — Not Executed` |
| 29 | **Replay Request With Invalid CSRF Token (`ITR-02`)** | Same-origin request presenting a `'used'` Refresh Cookie with missing/invalid `X-CSRF-Token` revokes Token Family, logs `REFRESH_TOKEN_REUSE_SUSPECTED_NO_CSRF`, returns generic `401`. | `PENDING — Not Executed` |
| 30 | **Replay Request With Invalid Origin (`ITR-02`)** | Cross-origin / invalid-`Origin` request presenting a `'used'` Refresh Cookie is rejected at Step 1 (`403`) with zero DB lookup and zero victim family revocation. | `PENDING — Not Executed` |
| 31 | **Cookie Expiry Alignment Across Repeated Refresh (`ITR-03`)** | Repeated refreshes emit decreasing `Max-Age` / identical `Expires=<absoluteExpiresAt>` and never slide browser cookie expiry beyond `loginAt + 7d`. | `PENDING — Not Executed` |
| 32 | **Retiring CSRF Encryption Key During Active Sessions (`ITR-06`)** | Active sessions encrypted with retiring `keyId` decrypt cleanly for full `7d` lifetime while new logins encrypt with new `keyId`; missing `keyId` fails closed (`401` + revoke + `CSRF_KEY_DECRYPT_FAILED`). | `PENDING — Not Executed` |
| 33 | **Delayed `AUTH_REFRESHED` Arriving After `AUTH_LOGOUT` (`ITR-05`)** | Tab in `loggedOutSessions` state discards delayed `AUTH_REFRESHED` for that session and never restores credentials. | `PENDING — Not Executed` |
| 34 | **Suspended Tab Waking After Logout (`ITR-05`)** | Backgrounded tab wakes up having missed `AUTH_LOGOUT`, hits `401` on stale token/refresh, clears memory, and redirects to `/admin/login`. | `PENDING — Not Executed` |
| 35 | **Concurrent Login vs. Account Deactivation (`IV-01`)** | Exercises both Path A commit orderings: (a) Deactivation wins → Login hits `WriteConflict`, retries, observes `updatedUser === null`, aborts with `401`, creates zero `refresh_sessions`/`refresh_tokens` and mints zero Access Token; (b) Login wins → Deactivation hits `WriteConflict` on `admin_users`, retries, observes and revokes the newly committed Refresh Session/Token atomically; explicitly verifies earlier-issued stateless Access Token remains cryptographically valid until `exp + 30s` unless `DEC-13` mandates live account-status enforcement on protected APIs. | `PENDING — Not Executed` |

---

## 16. Outstanding Dependencies and Unresolved Decisions

| Dependency | Status | Impact / Decision Required |
|---|---|---|
| **`DEC-01` (Production MongoDB Environment)** | **`TBD` (`[UNRESOLVED]`)** | **Path A (Replica Set — including 1-member Replica Set)** is strongly recommended. **Path B (Standalone)** is **NOT eligible for selection** unless Project Owner explicitly approves both the `2,000`-rotation cap and the standalone deactivation TOCTOU window. |
| **`DEC-09` (Audit Log Scope & Retention)** | **`TBD` (`[UNRESOLVED]`)** | Governs `SEC-09` Security Audit Event access controls, retention duration, and `cleanupAfter` post-expiry window. |
| **`DEC-13` (Admin Account Lifecycle)** | **`TBD` (`[UNRESOLVED]`)** | Must define external provisioning, deactivation (coordinated with Path A `refresh_sessions` revocation tx to prevent write skew), and live `accountStatus` policy on normal API calls. |
| **`DEC-14` (Account Recovery)** | **`TBD` (`[UNRESOLVED]`)** | Governs Local Login password reset/recovery without `Super Admin` role assumptions. |
| **Deployment Topology (`OQ-01`)** | **`TBD` (`[UNRESOLVED]`)** | Outsourcing reverse proxy & HTTPS domain topology must pass all `35` tests in §15 before Production approval; incompatibility requires a new formal security decision. |
| **All Other DECs (`DEC-02`, `DEC-05`–`DEC-08`, `DEC-10`, `DEC-11`, `DEC-15`–`DEC-17`)** | **`TBD` (`[UNRESOLVED]`)** | Unaffected and **not** resolved by `DEC-12`. |

---

## 17. Approval and Implementation Authorization Boundaries

Updated following Final Independent Technical Verification (`PASS — READY FOR PROJECT OWNER REVIEW`) and formal Project Owner approval on `2026-12-01`:

- [x] **Fixed Selections Preserved:** All 14 business selections (13 grouped items) and `SEC-01`–`SEC-10` preserved unchanged; zero unapproved revocation mechanisms (`tokenVersion`) introduced. *(Verified: `PASS`)*
- [x] **All Review Findings Resolved:** `FIND-01`–`FIND-11`, `ITR-01`–`ITR-07`, and `IV-01` verified resolved by independent verification. *(Verified: `PASS`)*
- [x] **Final Independent Verification Passed:** Independent Security & MongoDB Architecture verification confirmed zero BLOCKING, HIGH, MEDIUM, or LOW findings (`PASS — READY FOR PROJECT OWNER REVIEW`).
- [x] **Project Owner Formal Approval Recorded:** Explicit formal Project Owner approval of `ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE` v0.5 recorded on `2026-12-01` (distinct from `2026-11-30` options-selection date).
- [ ] **Controlled DTD Addendum, Dependencies & Implementation Authorization Gate:** Required DTD v0.1 addendum (§10.1), `DEC-01`, `DEC-09`, `DEC-13`, `DEC-14`, Deployment Topology, and formal Implementation Authorization remain **PENDING / NOT GRANTED** before any Backend authentication code may be written.

### 17.1 Formal Approval Record

- **Document ID:** `ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE`
- **Approved Version:** `0.5`
- **Approval Status:** **`APPROVED — PROJECT OWNER APPROVED`** (`Final Decision: APPROVED`)
- **Approver:** `Project Owner`
- **Approval Date:** `2026-12-01`
- **Options Selection Date:** `2026-11-30`
- **Final Independent Verification Verdict:** `PASS — READY FOR PROJECT OWNER REVIEW` (`0` remaining findings)

#### Governance Conditions & Scope Boundaries of This Approval

1. `DEC-12 v0.5` is established as the **Approved Security Architecture Baseline** for ONMATCH Phase 4 JWT Authentication.
2. Approved decisions in `DEC-12 v0.5` must **not** be modified without formal Change Approval.
3. Dependencies — **`DEC-01`**, **`DEC-09`**, **`DEC-13`**, **`DEC-14`**, **Deployment Topology**, and the **Controlled DTD v0.1 Addendum** (§10.1) — remain unresolved and must be decided/approved separately.
4. All **`35 / 35` Test Cases** in §15 remain **`PENDING — Not Executed`** and must be executed and reviewed prior to Production approval.
5. This approval is **NOT Implementation Authorization** and does **NOT** authorize starting Backend Authentication development.
