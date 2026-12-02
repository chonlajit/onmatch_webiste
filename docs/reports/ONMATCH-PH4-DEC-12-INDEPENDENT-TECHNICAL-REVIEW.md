# ONMATCH Phase 4 — Independent Technical Review: DEC-12 v0.3 (JWT Security Architecture)

## 1. Review Metadata

- **Report ID:** `ONMATCH-PH4-DEC-12-INDEPENDENT-TECHNICAL-REVIEW`
- **Primary Document Reviewed:** [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) (`Version 0.3`, `DRAFT — FINAL TECHNICAL REVIEW CANDIDATE`, `500` lines, `51,117` bytes)
- **Previous Review Report Inspected:** [ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT.md](./ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT.md) (`87` lines)
- **Review Date:** `2026-11-30`
- **Reviewer Role:** Independent Senior Software Architect, Application Security Engineer, MongoDB Specialist, and Technical Governance Reviewer
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`, branch `main`)
- **Review Type:** Strictly Read-Only Documentation & Architecture Security Review (zero files modified except creating this report)

---

## 2. Documents Inspected

1. [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) — `v0.3`, `DRAFT — FINAL TECHNICAL REVIEW CANDIDATE` *(Unmodified)*
2. [ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT.md](./ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT.md) — Previous self-review report *(Unmodified)*
3. [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) — `v0.5`, `APPROVED — PROJECT OWNER APPROVED` *(Unmodified)*
4. [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) — `v0.1`, `APPROVED — PROJECT OWNER APPROVED` *(Unmodified)*
5. [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](../architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) — `v0.1`, `APPROVED — PROJECT OWNER APPROVED` *(Unmodified)*
6. [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](../architecture/ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) — `v0.1`, `APPROVED — PROJECT OWNER APPROVED` *(Unmodified)*
7. [ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md](../decisions/ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md) — `DEC-03`, `Option A — Local Email + Password` *(Unmodified)*
8. [ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md](../decisions/ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md) — `DEC-04`, `Option A — Single Admin` *(Unmodified)*

---

## 3. Executive Verdict

**Final Verdict:** **`NEEDS REVISION`**

- **Finding Totals:** **`0` BLOCKING | `2` HIGH | `3` MEDIUM | `2` LOW**
- **Rationale:** `DEC-12 v0.3` is a substantially hardened draft that faithfully preserves all fixed Project Owner business and `SEC-01`–`SEC-10` selections, aligns with `DEC-03`, `DEC-04`, and approved Phase 4 baselines, and resolves the major architectural gaps from `v0.1`/`v0.2` (including `FIND-07` replay retention and `FIND-08` core failure classification). However, independent adversarial inspection uncovered **2 HIGH** defects (`ITR-01`: missing multi-document transaction scope on Logout/Reuse revocation in Path A and incomplete Path B schema/index/account-status atomicity; `ITR-02`: `POST /api/v1/auth/refresh` CSRF decryption ordering bug relative to session lookup and reuse detection) plus **3 MEDIUM** and **2 LOW** specification gaps. All findings are correctable via a focused `v0.3` → `v0.4` revision without altering any Project Owner selection.

---

## 4. Review Methodology

All 17 sections of `DEC-12 v0.3` were inspected line-by-line against: (a) the fixed Project Owner selections, (b) approved Phase 4 baselines (`Requirements v0.5`, `Clarification 001`, `Solution Architecture v0.1`, `DTD v0.1`, `DEC-03`, `DEC-04`), (c) MongoDB wiredTiger snapshot-isolation and single-document atomicity semantics, (d) RFC 7519 JWT and browser cookie/Fetch Metadata/CORS specifications, and (e) **20 adversarial concurrency, replay, proxy, and failure scenarios** (§8). Prior `RESOLVED` claims in `ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT.md` were independently challenged rather than trusted.

---

## 5. Original `FIND-01` through `FIND-11` Reassessment

| Original ID | Previous Claim | Independent Verdict | Evidence & Residual Nuance |
|---|---|---|---|
| **FIND-01** | RESOLVED | **VERIFIED RESOLVED** *(Minor Low follow-up `ITR-06`)* | `csrfTokenEncrypted` (AES-256-GCM, separate runtime key) in §4 `SEC-04` & §5.1 resolves unrecoverable hash defect; key rotation window (`>= 7d`) for `keyId` needs brief addition (`ITR-06`). |
| **FIND-02** | RESOLVED | **PARTIALLY RESOLVED → `ITR-01` (HIGH)** | `refresh_sessions` + `refresh_tokens` separation is sound, but Logout/Reuse family revocation in Path A lacks explicit transaction boundary and Path B lacks explicit schema/indexes and `accountStatus` check order (`ITR-01`). |
| **FIND-03** | RESOLVED | **PARTIALLY RESOLVED → `ITR-05` (MEDIUM)** | Single-flight, Web Locks, fallback, and lost-response trade-off are well defined, but `BroadcastChannel` event ordering (`AUTH_LOGOUT` vs. delayed `AUTH_REFRESHED`) and suspended-tab wake-up recovery are unspecified (`ITR-05`). |
| **FIND-04** | RESOLVED | **VERIFIED RESOLVED** | §10.1 accurately documents all 4 Auth endpoint deltas (including Logout Access-Token → Refresh-Cookie+CSRF delta) and schema deltas for a controlled DTD v0.1 addendum. |
| **FIND-05** | RESOLVED | **VERIFIED RESOLVED** | §9.3 and §10.2.1 enforce Origin allowlist, Referer fallback only if Origin absent, `403` if both absent, no Referer override of invalid Origin, and strict `Content-Type: application/json` on `POST /api/v1/auth/login`. |
| **FIND-06** | RESOLVED | **VERIFIED RESOLVED** | §4 (`SEC-03`, `SEC-10`) and §15 (`#3`–`#5`) enforce `NumericDate` integer `iat`/`exp`, `exp - iat === 900s`, and independent TTL/Expiration/Clock-Skew tests (`15m30s` max window). |
| **FIND-07** | RESOLVED | **VERIFIED RESOLVED** *(Path A Recommended; Path B Strictly Gated)* | §6.1–§6.2 eliminates FIFO eviction, mandates 100% consumed-hash retention until `cleanupAfter` TTL (`absoluteExpiresAt + postExpiryRetention`), and gates Path B on explicit Project Owner approval of the `2,000`-rotation hard cap. |
| **FIND-08** | RESOLVED | **PARTIALLY RESOLVED → `ITR-01`, `ITR-02` (HIGH)** | Core 7-state table and post-failure read classification are strong, but `POST /auth/refresh` CSRF-before-lookup ordering (`ITR-02`) and Path A revocation transaction scope (`ITR-01`) need correction. |
| **FIND-09** | RESOLVED | **PARTIALLY RESOLVED → `ITR-05` (MEDIUM)** | `AUTH_LOGOUT` broadcast, non-BroadcastChannel fallback, and stateless Access Token distinction are clear; needs `AUTH_LOGOUT` precedence over delayed `AUTH_REFRESHED` (`ITR-05`). |
| **FIND-10** | RESOLVED | **PARTIALLY RESOLVED → `ITR-04` (MEDIUM)** | `Sec-Fetch-Site` + `Origin`/`Referer` + `Cache-Control: no-store` design is strong, but §9.2 prose ordering contradicts §10.2.6 diagram (`401` vs. `403` order) (`ITR-04`). |
| **FIND-11** | RESOLVED | **VERIFIED RESOLVED** | §9.4 & §10.2.5 define idempotent `200 { loggedOut: true }`, unconditional `Origin`/`Referer`, mandatory `X-CSRF-Token` on active sessions, matching cookie clearing, deduplicated `LOGOUT_REVOKED`, and client network-failure warning. |

---

## 6. Newly Discovered Findings Register

### `ITR-01` — HIGH: Incomplete Transaction Scope for Revocation (Path A) & Missing Schema/Index/Account-Status Ordering (Path B)
- **Severity:** **HIGH**
- **Exact Section Reference:** §5.1–§5.2 (L123–L152), §6.2 (L162–L169), §7.2 (L191–L200), §9.4 (L243)
- **Evidence from v0.3:** §7.2 specifies a multi-document ACID transaction for Path A *rotation*, but §7.1 `#2` (Reuse Detection family revocation) and §9.4 (Logout revocation) update both `refresh_sessions` and `refresh_tokens` without mandating a multi-document ACID transaction. Meanwhile, Path B (§6.2 L164, §7.2 L197) references `currentTokenHash`, `usedTokenHashes[]`, and `rotationCount` without defining a Path B schema/index spec (unique index on `currentTokenHash`, multikey index on `usedTokenHashes`) or specifying when `admin_users.accountStatus === 'active'` is verified relative to the single-document `findOneAndUpdate`.
- **Technical Explanation & Failure Scenario:** In Path A, if the Backend revokes `refresh_sessions` on Logout/Reuse and crashes before updating `refresh_tokens` (or races with a concurrent refresh), `refresh_sessions` and `refresh_tokens` diverge. In Path B, checking `admin_users.accountStatus` *after* `findOneAndUpdate` would rotate an inactive user's token; lacking a unique index on `currentTokenHash` and multikey index on `usedTokenHashes` degrades post-failure classification to collection scans under load.
- **Required Remediation:** (1) Mandate multi-document ACID transaction (`writeConcern: 'majority'`) for **all** Path A multi-collection writes: Login creation, Refresh rotation, Logout revocation, and Reuse Detection family revocation. (2) Add an explicit Path B proposed schema & index block (`ux_sessions_current_hash` unique, `ix_sessions_used_hashes` multikey, TTL on `cleanupAfter`) and specify that Path B checks `admin_users.accountStatus === 'active'` **before** executing `findOneAndUpdate` (documenting the narrow TOCTOU window).
- **Acceptance Criteria:** Every Path A multi-collection mutation specifies transaction scope; Path B schema, indexes, and `accountStatus` check order are explicitly defined.

### `ITR-02` — HIGH: `POST /api/v1/auth/refresh` Validation Order Bug (CSRF Decryption vs. Session Lookup & Reuse Detection)
- **Severity:** **HIGH**
- **Exact Section Reference:** §7.2 (L191–L200), §10.2.3 (L325–L336), §10.2.4 (L348–L353)
- **Evidence from v0.3:** §10.2.3 (L325) specifies: `Validate Origin/Referer & decrypt csrfTokenEncrypted for constant-time X-CSRF-Token check` → if invalid, `403 FORBIDDEN` → *only in the `else` branch* does it hash the Refresh Cookie and execute atomic rotation / post-failure classification.
- **Technical Explanation & Exploit/Failure Scenario:** (1) To decrypt `refresh_sessions.csrfTokenEncrypted`, the Backend **must first** look up the session via `SHA-256(cookie)`. If the cookie is missing, unknown, expired, or revoked, no active session exists to decrypt — returning `403 CSRF_INVALID` instead of `401 UNAUTHORIZED` breaks browser reload/expiry recovery. (2) If an attacker replays a stolen, already-used Refresh Token Cookie from a same-origin context without a valid `X-CSRF-Token`, rejecting at `403` before checking `tokenStatus === 'used'` suppresses Reuse Detection and leaves the victim's active Token Family unrevoked!
- **Required Remediation:** Define an exact, unambiguous 4-step pipeline for `POST /api/v1/auth/refresh` (and reconcile §10.2.3 / §10.2.4): (1) Validate `Origin`/`Referer` allowlist (`403` if missing/invalid — zero DB access); (2) Require cookie presence (`401` if missing) and look up token/session by `SHA-256(cookie)` — if unknown, expired, or revoked, return generic `401` + clear cookie; (3) If `tokenStatus === 'used'` (Reuse Detected on same-origin request), immediately revoke Token Family + log `REFRESH_TOKEN_REUSE_DETECTED` + return generic `401` + clear cookie; (4) If token & session are `'active'`, decrypt `csrfTokenEncrypted` and constant-time verify `X-CSRF-Token` (`403` if invalid — do NOT rotate) → then execute atomic rotation.
- **Acceptance Criteria:** §7, §9, §10.2.3, and §10.2.4 specify the exact same 4-step order with zero contradiction between missing/dead session (`401`), reuse (`401` + family revocation), and active-session CSRF failure (`403`).

### `ITR-03` — MEDIUM: Missing `Max-Age` / `Expires` Alignment on `Set-Cookie`
- **Severity:** **MEDIUM**
- **Exact Section Reference:** §13 (L430), §10.2.1 (L288), §10.2.3 (L331)
- **Evidence from v0.3:** L430 specifies `__Host-onmatch_rt=<token>; Path=/; Secure; HttpOnly; SameSite=Strict` without specifying `Expires` or `Max-Age`.
- **Technical Explanation & Failure Scenario:** Omitting `Max-Age`/`Expires` creates a browser session cookie (lost on browser restart, degrading the intended `7-day` login experience), whereas naively setting `Max-Age=604800` on every rotation slides browser cookie expiry past the server's immutable `absoluteExpiresAt`.
- **Required Remediation:** Explicitly specify `Expires=<absoluteExpiresAt UTC>` (or `Max-Age = Math.max(0, floor((absoluteExpiresAt - now) / 1000))`) on both Login and Refresh `Set-Cookie` headers so the browser cookie lifetime tracks the non-sliding `7-day` `absoluteExpiresAt`, while reaffirming that server-side `absoluteExpiresAt` is authoritative.
- **Acceptance Criteria:** §13 and §10.2 diagrams specify non-sliding `Expires`/`Max-Age` alignment with `absoluteExpiresAt`.

### `ITR-04` — MEDIUM: `GET /api/v1/auth/csrf` Validation Order Mismatch (§9.2 vs. §10.2.6)
- **Severity:** **MEDIUM**
- **Exact Section Reference:** §9.2 (L230–L235) vs. §10.2.6 (L388–L399)
- **Evidence from v0.3:** §9.2 lists Step 1 as Refresh Cookie / DB session lookup (`401`) and Steps 2–5 as `Sec-Fetch-Site`/`Origin`/`Referer` (`403`), whereas Diagram §10.2.6 validates `Sec-Fetch-Site`/`Origin`/`Referer` (`403`) *before* DB lookup (`401`). Also L231 references `unless explicitly permitted by an approved CORS allowlist topology`, which is misleading for `SameSite=Strict` cookies.
- **Technical Explanation & Failure Scenario:** Performing DB lookup before header validation allows unauthenticated cross-site requests to trigger MongoDB queries. Reversing §9.2 to validate `Sec-Fetch-Site`/`Origin`/`Referer` first (matching §10.2.6) prevents DB load and aligns prose with diagram.
- **Required Remediation:** Reorder §9.2 steps so `Sec-Fetch-Site` / `Origin` / `Referer` (`403`) executes before Refresh Cookie DB lookup (`401`), and clarify that `SameSite=Strict` restricts cookie attachment to same-site/same-origin contexts.
- **Acceptance Criteria:** §9.2 and §10.2.6 enforce identical validation ordering.

### `ITR-05` — MEDIUM: `BroadcastChannel` Event Ordering & Suspended-Tab Recovery Unspecified
- **Severity:** **MEDIUM**
- **Exact Section Reference:** §8.1–§8.2 (L205–L218)
- **Evidence from v0.3:** §8.1 broadcasts `{ type: 'AUTH_REFRESHED', accessToken, csrfToken, accessExpiresAt }` and §8.2 broadcasts `{ type: 'AUTH_LOGOUT', timestamp }`, but neither defines message schema validation, monotonic ordering / `AUTH_LOGOUT` precedence over in-flight `AUTH_REFRESHED`, nor wake-up behavior for browser-suspended background tabs.
- **Technical Explanation & Failure Scenario:** If Tab A is refreshing while Tab B initiates Logout (Scenario #5), a slightly delayed `AUTH_REFRESHED` broadcast from Tab A could overwrite Tab B's cleared state unless each message carries a validated `eventTimestamp` / `sessionId` and `AUTH_LOGOUT` takes precedence (or Tab B ignores `AUTH_REFRESHED` after initiating logout).
- **Required Remediation:** Require strict payload validation on `BroadcastChannel` listeners, include monotonic `issuedAt` / `sessionId` fields, ensure `AUTH_LOGOUT` supersedes any older `AUTH_REFRESHED`, and explicitly document suspended-tab wake-up behavior (401 on stale token → `GET /auth/csrf` + `POST /auth/refresh` using updated shared cookie jar, or `401` redirect to `/admin/login` if logged out).
- **Acceptance Criteria:** §8.1–§8.2 specify message validation, `AUTH_LOGOUT` precedence, and suspended-tab recovery.

### `ITR-06` — LOW: Missing Encryption Key Rotation Policy for `csrfTokenEncrypted`
- **Severity:** **LOW**
- **Exact Section Reference:** §4 `SEC-02` (L83), §4 `SEC-04` (L93), §5.1 (L130)
- **Evidence from v0.3:** §5.1 includes `keyId` in `csrfTokenEncrypted`, but `SEC-02` only defines rotation timing (`>= 15m30s`) for RS256 keys, omitting the `>= 7-day` retention window required for retiring AES-256-GCM CSRF encryption keys.
- **Required Remediation:** Add a 2-sentence rotation rule in `SEC-02`/`SEC-04`: retain retiring `csrfTokenEncrypted` decryption keys by `keyId` for at least `7 days` (full `absoluteExpiresAt` window) so active sessions remain decryptable across encryption key rotation.
- **Acceptance Criteria:** `SEC-02`/`SEC-04` documents `>= 7-day` retiring key retention for `csrfTokenEncrypted`.

### `ITR-07` — LOW: Minor Numbering & Index Table Polish
- **Severity:** **LOW**
- **Exact Section Reference:** §3.1 (L45–L57), §5.1–§5.2 (L123–L152), §17 (L496)
- **Evidence from v0.3:** §17 cites `13 business selections` (matching §3.1's 13 numbered items where Access TTL + clock skew are combined in item 4), whereas v0.1/v0.2 referenced 14 items. Additionally, §5 lacks a consolidated proposed index summary table.
- **Required Remediation:** Add a brief parenthetical note in §3.1 clarifying the 14 business options are grouped into 13 numbered items, and include a concise Proposed Index Summary Table in §5 covering Path A (and Path B if approved under `DEC-01`).
- **Acceptance Criteria:** Zero reader ambiguity on selection count and MongoDB indexes.

---

## 7. Detailed Path A vs. Path B Assessment (`FIND-07`)

- **Path A (Replica Set / Sharded Topology — Multi-Document ACID Transactions):** **STRONGLY RECOMMENDED.** Retains 100% of consumed Refresh Token hashes for the entire `7-day` family lifetime with zero document-size risk, zero rotation ceiling, and clean post-expiry TTL cleanup (`cleanupAfter`). Requires `ITR-01` fix to ensure Logout and Reuse Detection revocations also execute inside ACID transactions.
- **Path B (Standalone MongoDB — Single-Document Model with `2,000`-Rotation Cap):**
  - *Atomic cap enforcement:* `rotationCount: { $lt: 2000 }` inside `findOneAndUpdate` is atomically enforced by MongoDB's single-document write lock; two simultaneous requests cannot exceed `2,000`.
  - *BSON size verification:* `2,000` × 64-byte UTF-8 hex strings (`~74 bytes` BSON per array element including type/key/length/null) = `~148 KB`, plus fixed session fields (`~1 KB`) and multikey index entries = **`~150 KB`** total document size — comfortably `< 1%` of MongoDB's `16 MB` BSON limit (valid estimate!).
  - *Replay evidence:* Zero hashes evicted before `absoluteExpiresAt`; hitting `2,000` revokes the session and forces re-login into a fresh document while preserving replay detection on the revoked document until `cleanupAfter` TTL.
  - *Operational limitations:* Requires `ITR-01` schema/index specification (`ux_sessions_current_hash`, `ix_sessions_used_hashes`) and explicit Project Owner approval of the `2,000`-rotation cap trade-off under `DEC-01`. **Recommendation:** Prefer **Path A** (even a single-node MongoDB instance can be initialized as a 1-member Replica Set in `DEC-01`, eliminating Path B entirely!).

---

## 8. Twenty Adversarial Scenario Results

| # | Adversarial Scenario | Preconditions | Expected System Behavior | Security Invariant | v0.3 Satisfies? | Finding |
|---|---|---|---|---|---|---|
| 1 | Two refresh requests with same token arrive simultaneously | Active token `T1`; bypasses client lock | Exactly 1 succeeds (`T2` issued); loser retries/reads `T1='used'` → revokes family (`401`) | At most 1 successor per token | **Yes** | — |
| 2 | Server commits rotation, HTTP response lost | `T1 -> T2` committed; network drops | Browser retains `T1` cookie; server holds `T1='used'`, `T2='active'` | No partial DB state | **Yes** | — |
| 3 | Client retries old token after lost response | Browser retries `T1` | Server sees `T1='used'` → revokes family (`T2` invalidated), returns `401`, forces re-login | Zero unrestricted grace period | **Yes** | — |
| 4 | Two tabs refresh simultaneously | Tab A & Tab B both hit `401` | Web Lock serializes; Tab A refreshes & broadcasts `AUTH_REFRESHED`; Tab B skips refresh | Single refresh per expiry | **Yes** | — |
| 5 | Tab A logs out while Tab B is refreshing | Concurrent `/logout` & `/refresh` | DB serializes; if Logout wins, refresh fails (`401`); if Refresh wins, Logout revokes entire family; `AUTH_LOGOUT` must win client-side | Revoked family cannot stay logged in | **Partial** | **`ITR-01`**, **`ITR-05`** |
| 6 | Revoked family attempts refresh | `sessionStatus='revoked'` | Conditional update misses → post-failure read sees `'revoked'` → generic `401` + clear cookie | Revoked family never refreshes | **Yes** *(after `ITR-02`)* | **`ITR-02`** |
| 7 | Used token replayed after 1,500 rotations | `T1` replayed while `T1501` active | `T1` still retained in `refresh_tokens` / `usedTokenHashes[]` → full family revoked (`401`) | 100% replay retention for `7d` | **Yes** | — |
| 8 | Family reaches `2,000`-rotation cap (Path B) | `rotationCount === 2000` | Conditional update misses → post-failure read classifies cap → revokes session (`401`), forces re-login | Zero hash eviction; bounded BSON | **Yes** *(schema needed)* | **`ITR-01`** |
| 9 | MongoDB transaction aborts during refresh | Transient error mid-tx (Path A) | Tx aborts cleanly (zero partial write); bounded retry (`<= 2`); `500` if retries exhausted | Atomic all-or-nothing rotation | **Yes** | — |
| 10 | MongoDB primary steps down during refresh | Primary election mid-tx (Path A) | `TransientTransactionError` aborts; retry checks committed state; if already committed, does not mint 2nd successor | No duplicate successor on failover | **Yes** | — |
| 11 | TTL cleanup runs while family is active | `now < absoluteExpiresAt` | `cleanupAfter = absoluteExpiresAt + postExpiryRetention > now`; TTL index never deletes active family | Active family evidence never purged | **Yes** | — |
| 12 | `GET /auth/csrf` same-origin without `Origin` | Active cookie + `Sec-Fetch-Site: same-origin` | Permitted (`200 { csrfToken }`, `Cache-Control: no-store`) | Same-origin browser compatibility | **Partial** | **`ITR-04`** |
| 13 | `GET /auth/csrf` cross-origin with credentials | `Sec-Fetch-Site: cross-site` / evil `Origin` | Rejected immediately (`403 FORBIDDEN`) before DB lookup; CORS blocks read | Zero cross-origin CSRF exposure | **Partial** | **`ITR-04`** |
| 14 | Logout submitted from multiple tabs simultaneously | Active session; 2 concurrent `/logout` | Atomic `'active'->'revoked'` runs once (`1` `LOGOUT_REVOKED` audit); both get `200 { loggedOut: true }` + clear cookie | Idempotent & deduplicated audit | **Partial** *(Path A tx)* | **`ITR-01`** |
| 15 | JWT signed with `HS256` or `alg:"none"` | Attacker crafts forged JWT | Pinned `algorithms: ['RS256']` rejects immediately (`401`) | Algorithm confusion impossible | **Yes** | — |
| 16 | JWT contains float/string `iat` or `exp` | Crafted JWT with `exp: 1700000900.5` | Strict `NumericDate` integer check rejects (`401`) | RFC 7519 integer type safety | **Yes** | — |
| 17 | JWT has unknown `kid` | Attacker sets `kid: "unknown"` | Key-ring lookup fails before crypto verify (`401`) | No arbitrary key loading | **Yes** | — |
| 18 | Signing key rotated while valid Access Tokens exist | New `kid-2` signs; `kid-1` retained `>= 15m30s` | Both `kid-1` and `kid-2` verify during grace window; `kid-1` rejected after removal | Zero-downtime key rotation | **Yes** | — |
| 19 | Direct access / untrusted proxy spoofing `X-Forwarded-For` | Client sends fake `X-Forwarded-For: 1.2.3.4` | Explicit proxy IP/CIDR allowlist ignores spoofed header; network blocks direct port bypass | Trusted IP for audit & rate limit | **Yes** | — |
| 20 | Tab loses `BroadcastChannel` sync (or suspended) | Peer tab wakes up after logout/refresh | Stale token gets `401` → refresh uses shared cookie jar (restores session if active, or `401` → `/admin/login` if logged out) | Graceful recovery without storage leaks | **Partial** | **`ITR-05`** |

---

## 9. API Contract Consistency Review

- **`POST /api/v1/auth/login`:** Consistent with `DEC-03` (`Local Email + Password`) and `DEC-04` (`Single Admin`); `FIND-05` Login CSRF protection is sound. Needs `Max-Age`/`Expires` alignment (`ITR-03`).
- **`POST /api/v1/auth/refresh`:** Needs exact 4-step validation ordering (`ITR-02`) and non-sliding `Set-Cookie` expiry (`ITR-03`).
- **`POST /api/v1/auth/logout`:** Idempotent behavior, CSRF protection on active sessions, and DTD v0.1 `#11` contract delta are clearly documented; needs explicit Path A transaction scope (`ITR-01`).
- **`GET /api/v1/auth/csrf [PROPOSED]`:** Needs §9.2 prose ordering aligned with §10.2.6 diagram (`ITR-04`).
- **Controlled DTD v0.1 Addendum (§10.1):** Correctly lists all 4 routes and session/token schemas without modifying approved DTD v0.1.

---

## 10. Cryptographic and Browser Security Review

- **JWT Cryptography (`SEC-01`, `SEC-03`, `SEC-10`):** Strong (`RS256` pinned, `>= 2048-bit`, `kid` ring, `NumericDate` integer `iat`/`exp`, `exp - iat === 900s`, `30s` leeway, `15m30s` max window, emergency `kid` removal).
- **CSRF Encryption (`SEC-04`):** AES-256-GCM with separate runtime key is sound; add `>= 7d` retiring `keyId` retention (`ITR-06`).
- **Cookie & Browser Security (§13):** `__Host-`, `Secure`, `HttpOnly`, `Path=/`, no `Domain`, `SameSite=Strict`, matching clear attributes, and unsafe raw HTML prohibition are strong; add non-sliding `Expires`/`Max-Age` (`ITR-03`).
- **Operational Security (§14):** Explicit proxy IP/CIDR allowlist (`trust proxy = true` prohibited) and `SEC-02` key hygiene controls are well specified.

---

## 11. Governance Consistency Review

- **Fixed Project Owner Selections:** **100% Preserved** (zero silent changes; zero `tokenVersion` or unapproved revocation mechanism introduced).
- **Approved Baselines (`Requirements v0.5`, `Clarification 001`, `Solution Architecture v0.1`, `DTD v0.1`, `DEC-03`, `DEC-04`):** **100% Untouched & Consistent.**
- **Governance Status:** `DEC-12 v0.3` remains `DRAFT — FINAL TECHNICAL REVIEW CANDIDATE` (`5 / 5` checklist items unchecked, `2026-11-30` accurately labeled as options-selection date, zero implementation authorization).
- **Unresolved Dependencies (`DEC-01`, `DEC-09`, `DEC-13`, `DEC-14`, Deployment Topology):** All explicitly preserved as `TBD` (`[UNRESOLVED]`).

---

## 12. Required Corrections Before Project Owner Review (`v0.3` → `v0.4`)

1. **Resolve `ITR-01` (HIGH):** Mandate multi-document ACID transactions for Path A Login, Refresh, Logout, and Reuse Detection revocations; add explicit Path B schema, indexes (`ux_sessions_current_hash`, `ix_sessions_used_hashes`, TTL `cleanupAfter`), and pre-update `accountStatus` check rule (and note 1-node Replica Set option under `DEC-01`).
2. **Resolve `ITR-02` (HIGH):** Specify the exact 4-step `POST /api/v1/auth/refresh` pipeline (Origin/Referer → Session lookup → Reuse Detection → Active-session CSRF check → Atomic rotation) and reconcile §10.2.3 & §10.2.4.
3. **Resolve `ITR-03` (MEDIUM):** Add non-sliding `Expires=<absoluteExpiresAt>` (or remaining `Max-Age`) on `Set-Cookie` in §13 and §10.2.
4. **Resolve `ITR-04` (MEDIUM):** Reorder §9.2 prose to match §10.2.6 (`Sec-Fetch-Site`/`Origin`/`Referer` before DB lookup) and clarify `SameSite=Strict` scope.
5. **Resolve `ITR-05` (MEDIUM):** Add `BroadcastChannel` payload validation, `AUTH_LOGOUT` precedence over delayed `AUTH_REFRESHED`, and suspended-tab wake-up behavior in §8.1–§8.2.
6. **Resolve `ITR-06` & `ITR-07` (LOW):** Add `>= 7-day` retiring `keyId` retention for `csrfTokenEncrypted`, add a consolidated §5 index summary table, and clarify the 13-vs-14 item grouping note.

---

## 13. Final Acceptance Criteria for `v0.4`

`DEC-12` will qualify for **`APPROVED FOR PROJECT OWNER REVIEW`** once `ITR-01` through `ITR-05` (and ideally `ITR-06`–`ITR-07`) are resolved in `v0.4` with zero remaining BLOCKING or HIGH findings, zero regressions to fixed Project Owner selections, and zero modifications to approved baselines.

---

## 14. Verification Results (Documentation-Only)

- **Only Deliverable Created:** [ONMATCH-PH4-DEC-12-INDEPENDENT-TECHNICAL-REVIEW.md](./ONMATCH-PH4-DEC-12-INDEPENDENT-TECHNICAL-REVIEW.md)
- **`DEC-12 v0.3` Unchanged:** Verified exact byte size (`51,117` bytes, `500` lines).
- **Approved Baselines & `DEC-03`/`DEC-04` Unchanged:** Verified identical byte sizes across all 6 files; zero source code or `package.json` changes.
- **Git Integrity:** `git diff --check` exited `0` (`0` whitespace errors); zero commits, pushes, or staging performed.

---

## 15. Explicit Limitations of Documentation-Only Review

This independent review evaluates written architecture, cryptographic design, database concurrency logic, and governance alignment **only**. It does **not** constitute runtime testing, penetration testing, or real-browser HTTPS compatibility verification. All `22` pre-Production tests in `DEC-12` §15 remain **`PENDING — Not Executed`**.

**Governance Statement:** `DEC-12 v0.3 remains unapproved. This review does not grant Project Owner approval or implementation authorization.`
