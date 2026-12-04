# ONMATCH Phase 4.5 — Controlled DTD Remediation Draft: Finding F-12 (Authoritative Clock & Retry Coverage)

## 1. Document Metadata & Governance Status

- **Document ID:** `ONMATCH-PH4-DTD-REMEDIATION-F12`
- **Target Finding:** **`F-12` — Authoritative Clock & Retry Coverage** *(Strictly scoped to `F-12`; `F-13` and `F-14` are explicitly out of scope)*
- **Version:** `0.1`
- **Status:** **`DRAFT — PENDING INDEPENDENT TECHNICAL REVIEW & PROJECT OWNER APPROVAL`**
- **Date:** `2026-12-02`
- **Author Role:** Senior Backend Architect, Distributed Systems Engineer & Security Reviewer
- **Target Integration Document:** [ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md](./ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md) *(Preserved untouched; this remediation is authored as a standalone versioned draft for independent review prior to any controlled consolidation into `DTD Addendum v0.5`)*
- **Implementation Authorization:** **`NOT GRANTED`** *(Documentation-only design remediation; zero code, API, database, or infrastructure changes performed)*
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`, branch `main`)

### 1.1 Versioning Approach
Per Phase 4.5 governance discipline, this remediation is created as a **separate versioned document** (`ONMATCH-PH4-DTD-REMEDIATION-F12-v0.1.md`) rather than silently mutating committed `ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md` or any approved baseline (`DEC-01 v1.1`, `DEC-12 v0.5`, `Requirements v0.5`, `DTD v0.1`). Consolidating this remediation into a future `ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.5.md` requires independent technical review of `F-12` (and separate completion of `F-13` and `F-14`) plus explicit Project Owner approval.

### 1.2 Immutable Approved Baselines Referenced (Verified Untouched)
1. [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) (`v0.5`, `APPROVED` `2026-11-30`) — `FR-023`, `FR-024`, `FR-039`, `FR-040`, `NFR-001`, `NFR-021`, `AC-05`, `AC-11`, `AC-12`.
2. [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) (`v0.5`, `APPROVED` `2026-12-01`) — `15m` Access Token (`exp - iat === 900s`), `30s` clock-skew leeway (`SEC-10`), `7d` non-sliding `absoluteExpiresAt`, single-use Refresh Rotation + Fail-Closed Reuse Detection, `SEC-05` single-flight/cross-tab coordination, Path A ACID transactions (`max 2` retries), idempotent Logout.
3. [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md) (`v1.1`, `APPROVED` `2026-12-01`; Review `PASS WITH CONDITIONS` `2026-12-02`) — 3-node Production Replica Set, `mongodb ^7.9.0` Core Transaction API (`snapshot`/`majority`/`primary`), four-way retry separation, `DEC01-REC-01`–`DEC01-REC-14`.
4. [ONMATCH-PH4-DEC-01-V11-INDEPENDENT-TECHNICAL-REVIEW.md](../reports/ONMATCH-PH4-DEC-01-V11-INDEPENDENT-TECHNICAL-REVIEW.md) (`2026-12-02`, `PASS WITH CONDITIONS`) — §7.A Pre-Implementation Authorization Conditions & §7.B Pre-Production Approval Conditions.

### 1.3 Governance Classification Legend
Throughout this document, every statement is explicitly tagged:
- **`[APPROVED BASELINE]`** — Existing immutable requirement from `DEC-12 v0.5`, `DEC-01 v1.1`, or `Requirements v0.5`.
- **`[PROPOSED — PENDING APPROVAL]`** — New technical design resolution introduced by this `F-12` remediation draft.
- **`[REQUIRES PROJECT OWNER APPROVAL]`** — Open policy threshold or operational decision requiring explicit Project Owner / Outsourcing sign-off.
- **`[UNVERIFIABLE WITHOUT IMPLEMENTATION]`** — Runtime, clock-synchronization, or failover behavior that cannot be proven until implementation and pre-production execution.

---

## 2. Finding Description & Root Cause Analysis (`F-12`)

### 2.1 Finding Description
In [ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md](./ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md), two tightly coupled architectural gaps remain under **`F-12` (Authoritative Clock & Retry Coverage)**:

1. **Ambiguous "Server UTC Clock" & Unbounded Multi-Host Clock-Skew Exposure (`F-12A` — Authoritative Clock):**
   - `DTD Addendum v0.4` §9.1 (L165) states *"All timestamps use server UTC clock only"*, and §9.2 (L170–L176, L180, L212) plus §9.3 (L221) compute and compare `leaseExpiresAt`, `recoveryExpiresAt`, and `resolvedAt` using an unspecified `now` variable. Similarly, `DEC-12 v0.5` §7.2 #2 evaluates `absoluteExpiresAt: { $gt: now }` in Refresh Rotation.
   - **Root Cause:** "Server UTC clock" does not distinguish between **(a) the MongoDB Primary server clock (`$$NOW`)**, **(b) the Node.js Express 5 Application Server wall clock (`Date.now()`)**, and **(c) a monotonic process clock (`process.hrtime.bigint()`)**.
   - In a horizontally scaled or multi-host Express 5 deployment (or even a single host experiencing NTP step adjustments), application servers **can and do experience clock skew** relative to each other and relative to the MongoDB Primary:
     - Using application `Date.now()` for `leaseExpiresAt <= now` allows a clock-skewed-forward Backend instance to **prematurely steal an active `IN_PROGRESS` lease** from a healthy peer, or a clock-skewed-backward instance to delay recovery past `loginLeaseDurationMS`.
     - Using application `Date.now()` for `absoluteExpiresAt > now` allows a clock-skewed-backward Backend instance to **accept a Refresh Token past its immutable 7-day `absoluteExpiresAt`**, violating `DEC-12 SEC-10` (*"never extends `7-day` `absoluteExpiresAt`"*).
     - Using application `Date.now()` for `recoveryExpiresAt` causes premature recovery rejection or extended recovery exposure across skewed Backend instances.
     - Using wall-clock `Date.now()` for in-process timeout budgets (§8.4 L136: `deadlineEpochMS = Date.now() + overallLoginDeadlineMS`) exposes retry/timeout cutoffs to **NTP backward/forward step jumps**.
     - MongoDB's background TTL monitor (`ttl_refresh_sessions_cleanup`, `ttl_refresh_tokens_cleanup`, `login_operations.expiresAt`) always evaluates expiry against the **MongoDB Primary server clock**, creating drift if persisted timestamps originate from unsynchronized app clocks.

2. **Incomplete Retry Coverage Across All Authentication & Session Operations (`F-12B` — Retry Coverage):**
   - `DTD Addendum v0.4` details Login transaction retries (§8.3), Login takeover retries (§9.2.B), and Login fencing retries (§10), while referencing Refresh fail-closed behavior briefly (§11). However, it lacks a **unified, normative Retry Eligibility & Prohibition Matrix** covering **all** authentication operations (Login, Refresh Rotation, Logout, Reuse Detection, `GET /api/v1/auth/csrf`, and stateless JWT-protected Admin APIs) across both **server-side Core API retries** and **client-side HTTP retries**, and does not formally specify how retry durations interact with the `15-minute` Access Token TTL (`+30s` leeway) and `7-day` absolute Refresh Token lifetime.
   - **Root Cause:** Retrying an authentication operation is **not safe merely because the database or HTTP layer allows retry**. Without explicit per-operation retry boundaries, a generic HTTP retry interceptor or misconfigured transaction retry loop can trigger **accidental Token Family revocation** (retrying consumed Refresh Token `T1`), **duplicate session creation**, **stale-token acceptance past `exp + 30s`**, or **pre-signed JWT TTL erosion**.

---

## 3. Security & Operational Impact

| Risk Category | Failure Mechanism | Impact |
|---|---|---|
| **Security — 7-Day Absolute Expiry Bypass** | Backend node with backward clock skew evaluates `absoluteExpiresAt > appNow` as true after 7 days | Violates `DEC-12` §3.1 #5 & `SEC-10` immutable non-sliding 7-day lifetime. |
| **Security — JWT Acceptance Window Breach** | Application server clock drifts `>= 30s` from peer signing/verifying nodes | Legitimate `RS256` tokens fail `iat <= now + 30` immediately (`401` outage), or expired tokens are accepted past `15m30s` from true issuance. |
| **Security — Unintended Reuse Detection / DoS** | Client or proxy retries `POST /api/v1/auth/refresh` with `T1` after indeterminate `503`/timeout, or concurrent tabs bypass single-flight | Triggers `DEC-12` Reuse Detection, revoking the entire active `tokenFamilyId` and forcing logout. |
| **Security — Duplicate Rotation / Session Inconsistency** | Rerunning Refresh transaction callback on `UnknownTransactionCommitResult` instead of commit-only retry | Attempts double rotation of `T1` or misclassifies an already-committed rotation as replay. |
| **Availability — Premature Lease Takeover** | Skewed-forward recovery worker sees `leaseExpiresAt <= appNow` while healthy owner is mid-Login | Unnecessary `fencingGeneration` bump aborts healthy Login (`WriteConflict` / `0`-match), degrading login success rate. |
| **Availability — NTP Step Jump Timeout Distortion** | NTP steps wall clock backward/forward during `overallLoginDeadlineMS` / `takeoverDeadlineMS` | Retry loop either terminates instantaneously (`remainingMS <= 0`) or runs far beyond intended budget. |

---

## 4. Authoritative Clock Strategy & Acceptable Clock-Skew Policy (`[PROPOSED — PENDING APPROVAL]`)

### 4.1 Three-Tier Authoritative Clock Architecture
To align strictly with `DEC-12 v0.5` (`[APPROVED BASELINE]`) and `DEC-01 v1.1` (`[APPROVED BASELINE]`), all time-dependent authentication operations MUST use the exact clock authority designated for their tier:

| Clock Tier | Authoritative Source | Scope of Operations | Why This Source Is Authoritative |
|---|---|---|---|
| **Tier 1: Authoritative Persistence & Session Clock** | **MongoDB Primary Server UTC Clock (`$$NOW` / `$currentDate`)** `[PROPOSED — PENDING APPROVAL]` | All persisted timestamps and DB expiry checks:<br>• `refresh_sessions.loginAt`, `absoluteExpiresAt` (`$$NOW + 7d`), `revokedAt`, `updatedAt`, `cleanupAfter`<br>• `refresh_tokens.issuedAt`, `usedAt`, `revokedAt`, `cleanupAfter`<br>• `login_operations.createdAt`, `leaseExpiresAt`, `recoveryExpiresAt`, `resolvedAt`, `expiresAt`<br>• Expiry predicates: `absoluteExpiresAt > $$NOW`, `leaseExpiresAt <= $$NOW`, `recoveryExpiresAt > $$NOW` | All `DEC-12` Path A writes and `login_operations` takeovers execute on the **single MongoDB Primary** (`readPreference: 'primary'`). Evaluating timestamps and predicates via MongoDB aggregation-pipeline updates / `$expr` with `$$NOW` eliminates multi-app-server clock skew and aligns 100% with MongoDB's background TTL monitor. *(Note: On Primary failover, the newly elected Primary's OS clock becomes `$$NOW`; therefore all 3 MongoDB nodes must also enforce NTP sync per §4.2.)* |
| **Tier 2: Stateless JWT Verification & Issuance Clock** | **NTP-Synchronized Application Server UTC Wall Clock** (`[APPROVED BASELINE]` per `DEC-12 SEC-10`) | • `RS256` Access Token `iat` / `exp` (`exp = iat + 900`, `NumericDate` integer UTC) — computed **strictly post-commit**<br>• Stateless JWT verification on protected Admin APIs: `now <= exp + 30` and `iat <= now + 30`<br>• Non-authoritative operational log timestamps | `DEC-12 v0.5` explicitly mandates stateless Access Token verification with zero DB round-trip per API request and defines `30-second` leeway (`SEC-10`) specifically to absorb bounded inter-host UTC skew. |
| **Tier 3: In-Process Elapsed Duration & Timeout Budget Clock** | **Monotonic Process Clock (`process.hrtime.bigint()` / `performance.now()`)** `[PROPOSED — PENDING APPROVAL]` | • `overallLoginDeadlineMS`, `takeoverDeadlineMS`, `fencingDeadlineMS` remaining-budget calculations<br>• Retry jitter/backoff timers and latency telemetry | Strictly monotonic; immune to NTP forward/backward wall-clock step adjustments. Replaces `Date.now()` for remaining-budget arithmetic in `DTD Addendum v0.4` §8.4. |

### 4.2 Concrete MongoDB Primary `$$NOW` Pattern (`[PROPOSED — PENDING APPROVAL]`)
- **Setting Persisted Deadlines on MongoDB Primary:** Use MongoDB 4.2+ aggregation-pipeline updates (`[{ $set: { leaseExpiresAt: { $dateAdd: { startDate: "$$NOW", unit: "millisecond", amount: leaseDurationMS } } } }]` — supported natively on MongoDB `8.2.0`) or read `hello` / server time strictly within the Primary boundary when constructing initial `insertOne` documents (or use upsert/pipeline initialization so `$$NOW` sets `loginAt`, `absoluteExpiresAt`, `leaseExpiresAt`, and `recoveryExpiresAt`).
- **Evaluating Persisted Deadlines on MongoDB Primary:**
  - *Lease Takeover Eligibility (`F-12`):* `{ _id: opId, state: { $in: ["IN_PROGRESS", "INDETERMINATE_PENDING"] }, $expr: { $lte: ["$leaseExpiresAt", "$$NOW"] } }`
  - *Refresh Session Absolute Expiry (`DEC-12` §7.2 #2):* `{ _id: sessionId, sessionStatus: "active", $expr: { $gt: ["$absoluteExpiresAt", "$$NOW"] } }`
  - *Login Recovery TTL (`§9.3`):* `{ _id: opId, state: "COMMITTED_RECOVERABLE", $expr: { $gt: ["$recoveryExpiresAt", "$$NOW"] } }`
- **Cookie `Expires` / `Max-Age` Alignment (`DEC-12` §3.1 #12, `ITR-03`):** Compute `__Host-onmatch_rt` `Expires` directly from the persisted `refresh_sessions.absoluteExpiresAt` UTC timestamp returned by MongoDB Primary (never re-computed from `appNow + 7d`).

### 4.3 Acceptable Clock-Skew Policy (`[PROPOSED — PENDING APPROVAL]` / `[REQUIRES PROJECT OWNER APPROVAL]`)
Because `DEC-12 SEC-10` fixes JWT clock-skew leeway at **`30 seconds`** (`[APPROVED BASELINE]`), all Express 5 Backend hosts and all 3 MongoDB Replica Set hosts MUST run authenticated OS-level NTP/Chrony synchronization (slew mode preferred over large step jumps) governed by the following proposed policy (`F12-DEC-01`):

| Skew Band (Measured vs. Authoritative NTP Reference) | Classification | Required Operational Action |
|---|---|---|
| **`<= 2 seconds`** | **Normal Target** | Normal operation; zero impact on `30s` JWT leeway or `20s`–`25s` lease durations. |
| **`> 5 seconds` and `< 15 seconds`** | **Warning** | Emit ops monitoring alert (`CLOCK_SKEW_WARNING`); investigate NTP daemon health on affected host. |
| **`>= 15 seconds` (50% of `30s` JWT leeway)** | **Critical** | Emit critical alert (`CLOCK_SKEW_CRITICAL`); Ops/Outsourcing runbook drains/remediates affected Backend or DB node before skew can approach `30s` and cause JWT `iat`/`exp` failures or failover lease distortion. |
| **`>= 30 seconds`** | **Out-of-Compliance** | Exceeds `DEC-12 SEC-10` `30s` leeway; instance MUST NOT serve Production auth traffic until clock sync is restored. |

> **Verification Boundary (`[UNVERIFIABLE WITHOUT IMPLEMENTATION]`):** Actual NTP/Chrony configuration, monitoring probes, and multi-host skew bounds depend on Outsourcing Team infrastructure (`INF-02`, `INF-11`) and cannot be verified until Staging/Production hosts are provisioned.

---

## 5. Time-Dependent Operations Inventory

| Operation | Time Dependency | Authoritative Clock Used | Exact Evaluation Rule | Baseline / Proposed |
|---|---|---|---|---|
| **Protected Admin API Request** | Access Token `exp`, `iat` | Tier 2 (App Server UTC) | `exp - iat === 900`, `now <= exp + 30`, `iat <= now + 30` | `[APPROVED BASELINE]` (`DEC-12 SEC-03`/`SEC-10`) |
| **Access Token Minting (Login / Refresh)** | `iat`, `exp` | Tier 2 (App Server UTC) | Computed **strictly post-commit** (`exp = iat + 900`) | `[APPROVED BASELINE]` (`DEC-12` §7.2) + `[PROPOSED]` post-commit timing guarantee |
| **Login Session Creation** | `loginAt`, `absoluteExpiresAt`, `cleanupAfter` | Tier 1 (MongoDB Primary `$$NOW`) | `absoluteExpiresAt = $$NOW + 7d` (immutable, non-sliding) | `[APPROVED BASELINE]` (`DEC-12` §5.1) + `[PROPOSED]` `$$NOW` authority |
| **Refresh Token Rotation** | `absoluteExpiresAt`, `usedAt`, `issuedAt` | Tier 1 (MongoDB Primary `$$NOW`) | `$expr: { $gt: ["$absoluteExpiresAt", "$$NOW"] }` — **0s leeway** (never extended by `30s` JWT leeway) | `[APPROVED BASELINE]` (`DEC-12 SEC-10`, §7.2 #2) + `[PROPOSED]` `$$NOW` authority |
| **Login Lease Claim & Takeover** | `leaseExpiresAt` | Tier 1 (MongoDB Primary `$$NOW`) | Takeover eligible ONLY when `$expr: { $lte: ["$leaseExpiresAt", "$$NOW"] }` | `[PROPOSED — PENDING APPROVAL]` (`F-12`) |
| **Login Response Recovery** | `recoveryExpiresAt` | Tier 1 (MongoDB Primary `$$NOW`) | Eligible ONLY when `$expr: { $gt: ["$recoveryExpiresAt", "$$NOW"] }` | `[PROPOSED — PENDING APPROVAL]` (`F-12`) |
| **TTL Background Cleanup** | `cleanupAfter`, `expiresAt` | Tier 1 (MongoDB Primary `$$NOW`) | MongoDB TTL monitor (`0s` expireAfterSeconds) | `[APPROVED BASELINE]` (`DEC-12` §5.3) |
| **Retry & Operation Deadlines** | `overallLoginDeadlineMS`, `takeoverDeadlineMS`, `fencingDeadlineMS` | Tier 3 (Monotonic Process Clock) | `remainingNS = deadlineNS - process.hrtime.bigint()` | `[PROPOSED — PENDING APPROVAL]` (`F-12`) |

---

## 6. Retry Eligibility, Prohibited Retries & Concurrency Behavior (`[PROPOSED — PENDING APPROVAL]`)

### 6.1 Complete Authentication Retry Eligibility Matrix

| Operation | Server-Side Core API Retry (`mongodb ^7.9.0`) | Client-Side HTTP Retry | Strictly PROHIBITED Retries | Concurrency & Idempotency Mechanism |
|---|---|---|---|---|
| **1. Login (`POST /api/v1/auth/login`)** | **ALLOWED (Bounded):** `TransientTransactionError` (body: abort + full callback retry; commit-time w/o `UnknownTransactionCommitResult`: no abort + new tx) and `UnknownTransactionCommitResult` (commit-only retry; **never** rerun callback). Single aggregate **`max 2` app retries (`3` total attempts)** within monotonic `overallLoginDeadlineMS`. | **ALLOWED (Bounded, Same Key Only):** On `503`/network drop ONLY with identical `X-Idempotency-Key` (`>= 128`-bit CSPRNG), principal, and request context. Converges via `login_operations` (`maxTakeoverRetries = 2` = `3` total; `maxFencingRetries = 2` = `3` total). | • Invalid credentials (`401`) or deactivated account (`401` `IV-01`)<br>• Cross-principal or payload-mismatch key (`409`/`400`)<br>• Stale `(leaseOwnerId, fencingGeneration)` `0`-match<br>• New `X-Idempotency-Key` while unresolved op active for principal<br>• Retrying expired/retired recovery (`ORPHAN_RESOLVED` / `RETIRED_USED`) | `ux_login_op_key` + `ux_login_op_active_principal` + atomic `(leaseOwnerId, fencingGeneration)` + `$$NOW` lease expiry + `admin_users` `IV-01` write-conflict serialization. |
| **2. Refresh Rotation (`POST /api/v1/auth/refresh`)** | **ALLOWED (Bounded, Strict Split):**<br>• `TransientTransactionError` (e.g., `WriteConflict` vs. `DEC-13` deactivation): abort (if in tx) + retry full tx on fresh snapshot within aggregate **`max 2` app retries (`3` total)**, re-verifying `tokenStatus === 'active'`, `sessionStatus === 'active'`, `absoluteExpiresAt > $$NOW`, `accountStatus === 'active'`.<br>• `UnknownTransactionCommitResult`: **commit-only retry** (`commitTransaction()` only; **NEVER** rerun callback!). | **STRICTLY PROHIBITED for consumed/indeterminate token `T1`!** If `T1 → T2` committed on DB and HTTP delivery of `T2` was lost, any retry presenting `T1` triggers **`DEC-12` Fail-Closed Reuse Detection** → revokes entire `tokenFamilyId`, clears cookie, returns `401`, requires full re-login (`[APPROVED BASELINE]`). | • **NEVER** client-retry `T1` expecting idempotent Refresh<br>• **NEVER** rerun Refresh tx callback on `UnknownTransactionCommitResult`<br>• **NEVER** retry `401` (unknown/expired/revoked/used) or `403` (Origin/CSRF failure)<br>• **NEVER** retry past `absoluteExpiresAt <= $$NOW`<br>• **NEVER** implement an unrestricted Refresh Token grace period (`DEC-12 SEC-05`) | Client single-flight + cross-tab `BroadcastChannel`/`Web Locks` (`DEC-12 SEC-05`) + Backend atomic `refresh_tokens.findOneAndUpdate({ tokenHash, tokenStatus: 'active' })` + `refresh_sessions.updatedAt` write-conflict serialization (`DEC-12` §6.2). Concurrent `T1` arrivals: 1st wins; 2nd observes `T1='used'` → Fail-Closed Reuse Detection. |
| **3. Logout (`POST /api/v1/auth/logout`)** | **ALLOWED (Bounded):** `TransientTransactionError` / `UnknownTransactionCommitResult` within `max 2` app retries (`3` total). | **ALLOWED (Idempotent):** Safe to retry on `503`/network failure. Converges to `revoked` state with **zero** duplicate `LOGOUT_REVOKED` audit events (`DEC-12` §7.2 #3). | • `403` (Origin/Referer or CSRF rejection)<br>• Retrying past client retry cap | Idempotent `findOneAndUpdate({ _id: sessionId, sessionStatus: 'active' })`; `0`-match commits no-op and skips duplicate audit. |
| **4. Reuse Detection Revocation (Internal Path)** | **ALLOWED (Bounded):** `TransientTransactionError` / `UnknownTransactionCommitResult` within `max 2` app retries (`3` total) to ensure atomic family revocation completes. | N/A (server-triggered inside Refresh Step 5). | • Never silently ignore failed revocation; never restore consumed tokens (`DEC-12` §7.2 #4) | Idempotent `updateOne`/`updateMany` on `tokenFamilyId`; if exhausted → `503` + critical security alert + zero tokens issued. |
| **5. `GET /api/v1/auth/csrf` (`DEC-12 SEC-06`)** | Read-only outside transaction; eligible for MongoDB `retryReads` (`DEC-01` §7.4 #2). | **ALLOWED (Bounded):** Idempotent `GET` (`Cache-Control: no-store`); bounded retry on transient `503`/network error only. | • `401` (missing/expired/revoked session) or `403` (Origin/Referer rejection) | Read-only decryption of immutable `refresh_sessions.csrfTokenEncrypted`; zero state mutation. |
| **6. Protected Admin APIs (Stateless JWT)** | Per-endpoint DB read/write policy (separate from auth retry). | **Conditional:** On `401` (expired Access Token), client executes **single-flight Refresh** (`DEC-12 SEC-05`) once and replays **idempotent** request with new Access Token. | • **NEVER** retry `401` with the same expired Access Token<br>• **NEVER** auto-retry non-idempotent CMS writes on ambiguous `503` without endpoint idempotency | Stateless JWT verification (`now <= exp + 30`); `BroadcastChannel` shares refreshed `accessToken` across tabs. |

### 6.2 Interaction Between Timeouts, Retries, `15-Minute` Access Token, and `7-Day` Refresh Token
1. **Zero TTL Erosion on Fresh Access Tokens:** Because JWT signing is strictly **post-commit** (`DEC-12` §7.2, `DEC-01` §7.4 C.6), `iat` and `exp = iat + 900` are stamped **after** all Login or Refresh retries finish and commit is confirmed. Even a worst-case `15s`–`23s` retry/failover window never reduces the newly minted Access Token's `15-minute` lifetime.
2. **Strict Preservation of `7-Day` Non-Sliding Absolute Lifetime:** `absoluteExpiresAt = $$NOW + 7 days` is written once at Login commit on MongoDB Primary. Retries, lease takeovers, recovery deliveries, and Refresh rotations **never** extend `absoluteExpiresAt`. If a Refresh retry crosses `absoluteExpiresAt` (`$$NOW >= absoluteExpiresAt`), the fresh-snapshot check fails closed with `401 UNAUTHORIZED` (`REFRESH_EXPIRED_SESSION`) + cookie clear.
3. **Strict Preservation of `15m + 30s` Stateless Access Token Bound:** Retry loops on protected APIs MUST NOT extend Access Token acceptance beyond `exp + 30s`. The `30s` leeway (`DEC-12 SEC-10`) absorbs bounded NTP skew only.
4. **No Retry Amplification Inside Transactions:** Individual CRUD operations inside a multi-document transaction are **never** individually retried regardless of `retryWrites`/`retryReads` (`DEC-01` §7.4 #1–#2 `[APPROVED BASELINE]`).

---

## 7. Error Handling & Recovery Behavior (`[PROPOSED — PENDING APPROVAL]`)

- **Sanitized Error Envelopes Only:** All timeout, retry exhaustion, clock/expiry, and conflict rejections MUST return sanitized `401` / `403` / `409` / `503` responses containing **zero** MongoDB URIs, credentials, token hashes, CSRF tokens, stack traces, or internal hostnames (`FR-039`, `NFR-022`).
- **Indeterminate Commit (`503 SERVICE_UNAVAILABLE`):** Never assume abort; never emit `accessToken` or `Set-Cookie`; for Login, transition to `INDETERMINATE_PENDING` and resolve via `F-12` takeover + `F-11` fencing; for Refresh, do **not** retry `T1` automatically — next `T1` use fails closed via Reuse Detection (`401` + re-login).
- **Clock-Skew Out-of-Compliance Handling:** If host clock-skew monitoring detects drift `>= 15s` (critical threshold), alert Ops immediately and drain/isolate the host before `30s` JWT leeway is breached. Never silently widen `DEC-12`'s `30s` leeway in code.

---

## 8. Failure Scenarios & Expected Outcomes

| Scenario ID | Failure Scenario | Expected Outcome |
|---|---|---|
| **FS-01** | App Server B's OS clock is `+40s` ahead of App Server A while App Server A holds an active `25s` Login lease | Because lease expiry is evaluated via MongoDB Primary `$$NOW` (`$expr: { $lte: ["$leaseExpiresAt", "$$NOW"] }`), App Server B's skewed clock is ignored; takeover matches `0` docs; healthy Login completes undisturbed. |
| **FS-02** | App Server B's OS clock is `-10 minutes` behind UTC when a `7-day`-expired Refresh Token is presented | MongoDB Primary evaluates `$expr: { $gt: ["$absoluteExpiresAt", "$$NOW"] }` as `false`; Refresh fails closed (`401` + cookie clear); zero extension of `7-day` lifetime. |
| **FS-03** | OS NTP daemon steps Backend wall clock backward by `60s` mid-Login retry loop | Monotonic clock (`process.hrtime.bigint()`) is unaffected; `overallLoginDeadlineMS` expires accurately without extending the retry window by `60s`. |
| **FS-04** | OS NTP daemon steps Backend wall clock forward by `60s` mid-Login | Monotonic clock is unaffected; healthy Login is not falsely aborted. |
| **FS-05** | Two concurrent Refresh requests with `T1` bypass client lock and hit Backend simultaneously | Atomic `findOneAndUpdate({ tokenHash, tokenStatus: 'active' })` succeeds for exactly `1` request (`T1 → T2`); 2nd request fails conditional match, reads `T1='used'`, fires `DEC-12` Reuse Detection → revokes entire `tokenFamilyId` (`401`). Zero duplicate rotation. |
| **FS-06** | Refresh `commitTransaction()` hits `UnknownTransactionCommitResult` after Primary stepdown | Backend retries **only `commitTransaction()`** (never reruns callback) within `max 2` aggregate retries and monotonic budget. If commit succeeds → issues `T2` + fresh post-commit JWT; if exhausted → `503`, zero JWT/cookie; any later `T1` triggers Reuse Detection (`401`). |
| **FS-07** | Refresh transaction hits `WriteConflict` against concurrent `DEC-13` account deactivation | Transaction aborts and retries on fresh snapshot (within `max 2` retries), observes `sessionStatus === 'revoked'` / `accountStatus !== 'active'`, aborts cleanly, returns `401` + cookie clear. |
| **FS-08** | Refresh transaction retries across exact `7-day` `absoluteExpiresAt` boundary | Retry re-evaluates `absoluteExpiresAt > $$NOW` on fresh snapshot; observes `$$NOW >= absoluteExpiresAt`; aborts cleanly, returns `401` + cookie clear. |
| **FS-09** | Login experiences `12s` transient election recovery before committing | Post-commit JWT minting stamps `iat` at commit completion (`exp = iat + 900`); Access Token retains full `15m` lifetime; `absoluteExpiresAt` stamped at MongoDB Primary `$$NOW + 7d`. |
| **FS-10** | Logout hits `UnknownTransactionCommitResult` and client retries Logout | Idempotent Logout converges to `sessionStatus: 'revoked'` with zero duplicate `LOGOUT_REVOKED` audit entries (`200`). |

---

## 9. Acceptance Criteria (`F12-AC-01` – `F12-AC-06`) `[PROPOSED — PENDING APPROVAL]`

- **`F12-AC-01` (Authoritative Persistence Clock):** All persisted auth/session/lease timestamps (`loginAt`, `absoluteExpiresAt`, `leaseExpiresAt`, `recoveryExpiresAt`, `usedAt`, `revokedAt`) and persistence expiry predicates use MongoDB Primary `$$NOW`, immune to Backend host clock skew.
- **`F12-AC-02` (Monotonic Timeout Budgets):** All in-process retry and timeout deadlines (`overallLoginDeadlineMS`, `takeoverDeadlineMS`, `fencingDeadlineMS`) use monotonic time (`process.hrtime.bigint()` / `performance.now()`), immune to NTP wall-clock jumps.
- **`F12-AC-03` (Bounded NTP Clock-Skew Governance):** Documented operational NTP/Chrony sync and alerting thresholds (`<= 2s` target, `> 5s` warning, `>= 15s` critical) protect `DEC-12 SEC-10`'s `30s` stateless JWT leeway without modifying `30s`.
- **`F12-AC-04` (Strict Retry Eligibility & Prohibition):** Server-side Core API retries strictly honor `DEC-12` `max 2` aggregate retries (`3` total attempts), commit-only retry on `UnknownTransactionCommitResult`, and zero client-side idempotent retry of Refresh Token `T1` (preserving Fail-Closed Reuse Detection).
- **`F12-AC-05` (Concurrency Safety):** Concurrent Refresh requests with `T1` never produce two valid successor tokens; concurrent Login lease takeovers never violate `fencingGeneration` or `$$NOW` lease boundaries.
- **`F12-AC-06` (Lifetime Integrity):** Access Token `iat`/`exp` (`exp - iat === 900`) are minted strictly post-commit, and `7-day` `absoluteExpiresAt` is never extended by retries, takeovers, or rotations.

---

## 10. Verification & Test Cases (`F12-TEST-01` – `F12-TEST-12`)

> **Execution Status:** All `12` test cases below are **`PENDING — NOT EXECUTED`** (`[UNVERIFIABLE WITHOUT IMPLEMENTATION]`).

| Test ID | Scenario | Expected DB & API Outcome | Status |
|---|---|---|---|
| `F12-TEST-01` | Skew Backend worker B clock `+60s` vs. worker A; attempt lease takeover during active `25s` Login lease | MongoDB Primary `$$NOW` rejects takeover (`0` match); worker A commits cleanly | `PENDING — NOT EXECUTED` |
| `F12-TEST-02` | Skew Backend clock `-10m`; present `7d`-expired Refresh Token | MongoDB Primary `$$NOW` rejects Refresh (`absoluteExpiresAt <= $$NOW`); `401` + cookie clear | `PENDING — NOT EXECUTED` |
| `F12-TEST-03` | Skew Backend clock `-5m`; attempt Login recovery past `recoveryExpiresAt` | MongoDB Primary `$$NOW` rejects recovery; transitions to `ORPHAN_RESOLVED` | `PENDING — NOT EXECUTED` |
| `F12-TEST-04` | Simulate `-60s` and `+60s` wall-clock jump during active Login retry loop | Monotonic deadline expires within configured `overallLoginDeadlineMS` without jump distortion | `PENDING — NOT EXECUTED` |
| `F12-TEST-05` | Verify `RS256` JWT `iat`/`exp` at `exp + 30s` (pass) vs. `exp + 31s` (`401`) and `iat - 30s` (pass) vs. `iat - 31s` (`401`) | Exact enforcement of `DEC-12 SEC-10` `30s` leeway and `exp - iat === 900` | `PENDING — NOT EXECUTED` |
| `F12-TEST-06` | Inject `10s` pre-commit election delay during Login; inspect minted JWT `iat` | `iat` equals post-commit UTC time (full `15m` remaining validity); zero pre-commit signing | `PENDING — NOT EXECUTED` |
| `F12-TEST-07` | Fire 2 concurrent `POST /api/v1/auth/refresh` requests with identical `T1` bypassing client lock | Exactly 1 rotation commits; 2nd observes `T1='used'` and triggers Reuse Detection (`401`, entire family revoked) | `PENDING — NOT EXECUTED` |
| `F12-TEST-08` | Inject `UnknownTransactionCommitResult` on Refresh commit; verify callback spy count | `commitTransaction()` retried up to `max 2` aggregate retries; callback invoked **exactly `1` time** | `PENDING — NOT EXECUTED` |
| `F12-TEST-09` | Refresh commits `T1 → T2`, drop HTTP response, client retries `T1` | `DEC-12` Reuse Detection revokes entire family (incl. `T2`), clears cookie, returns `401` | `PENDING — NOT EXECUTED` |
| `F12-TEST-10` | Inject `WriteConflict` on Refresh `1s` before `absoluteExpiresAt`; retry executes `1s` after `absoluteExpiresAt` | Retry fails closed on `absoluteExpiresAt <= $$NOW`; `401` + cookie clear; zero extension | `PENDING — NOT EXECUTED` |
| `F12-TEST-11` | Inject `UnknownTransactionCommitResult` on Logout; client retries Logout | Converges to `revoked`; `LOGOUT_REVOKED` audit count === `1` (idempotent) | `PENDING — NOT EXECUTED` |
| `F12-TEST-12` | Verify cookie `Expires` header on Login & Refresh responses under `+15s` app clock skew | Cookie `Expires` matches MongoDB Primary `refresh_sessions.absoluteExpiresAt` (non-sliding) | `PENDING — NOT EXECUTED` |

---

## 11. Traceability Matrix (`F-12`)

| F-12 Sub-Finding | DTD v0.4 Section | DEC-12 / DEC-01 Requirement | Proposed Resolution | Acceptance Criteria | Verification Tests |
|---|---|---|---|---|---|
| **`F-12A-1` Ambiguous Persistence Clock** | §9.1 (L165), §9.2 (L170–L180), §9.3 (L221) | `DEC-12` §5.1, §7.2 #2, `SEC-10`; `DEC-01` §7.4 | Designate MongoDB Primary `$$NOW` as Tier 1 Authoritative Persistence Clock for all timestamps & expiry predicates | `F12-AC-01`, `F12-AC-06` | `F12-TEST-01`, `02`, `03`, `12` |
| **`F-12A-2` Wall-Clock Timeout Budgets** | §8.4 (L136) | `DEC-01` §7.4 #4, #7 | Use monotonic process clock (`process.hrtime.bigint()`) for all in-process retry/timeout deadlines | `F12-AC-02` | `F12-TEST-04` |
| **`F-12A-3` Unbounded Host Clock Skew** | §9.1 (L165), §15 (`INF-11`) | `DEC-12` `SEC-03`, `SEC-10` (`30s` leeway) | Enforce OS NTP/Chrony sync & alerting policy (`<= 2s` target, `> 5s` warn, `>= 15s` critical) across App & DB hosts | `F12-AC-03` | `F12-TEST-05` + Ops NTP audit |
| **`F-12B-1` Refresh & Auth Retry Coverage** | §8.3, §9.2.B, §10, §11 | `DEC-12` `SEC-05`, §7.1–§7.2; `DEC-01` §7.4 | Normative 6-operation Retry Eligibility & Prohibition Matrix; commit-only Refresh retry; zero idempotent client Refresh retry | `F12-AC-04`, `F12-AC-05` | `F12-TEST-07`, `08`, `09`, `11` |
| **`F-12B-2` Retry vs. `15m` / `7d` Lifetime Interaction** | §8.4, §12 | `DEC-12` §3.1 #4–#5, `SEC-10`; `DEC-01` §7.4 C.6 | Strictly post-commit JWT `iat`/`exp` minting; `$$NOW` fresh-snapshot `7d` boundary enforcement on retry | `F12-AC-06` | `F12-TEST-06`, `10`, `12` |

---

## 12. Outstanding Assumptions & Decisions Requiring Project Owner Approval (`[REQUIRES PROJECT OWNER APPROVAL]`)

| Decision ID | Topic | Proposed Default | Owner | Status |
|---|---|---|---|---|
| **`F12-DEC-01`** | Acceptable Clock-Skew Operational Thresholds | Target `<= 2s`, Warning `> 5s`, Critical / Drain `>= 15s` (strictly `< 30s` `DEC-12 SEC-10` leeway) across all App & MongoDB hosts | Project Owner + Outsourcing Team | **`TBD — PENDING APPROVAL`** |
| **`F12-DEC-02`** | MongoDB Primary `$$NOW` Enforcement Scope | Mandate `$$NOW` (pipeline updates / `$expr`) for all `login_operations`, `refresh_sessions`, and `refresh_tokens` deadlines & expiry checks | Project Owner + Backend Lead | **`TBD — PENDING APPROVAL`** |
| **`F12-DEC-03`** | Consolidation Path into `DTD Addendum v0.5` | Merge `F-12` remediation into `ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.5.md` after independent review of `F-12`, `F-13`, and `F-14` | Project Owner | **`TBD — PENDING APPROVAL`** |
| **`F12-DEC-04`** | NTP/Chrony Host Verification Evidence (`INF-02`/`INF-11`) | Require Outsourcing Team NTP sync verification evidence prior to Production Approval (`DEC-01` Review §7.B) | Project Owner + Outsourcing Team | **`TBD — PENDING APPROVAL`** |

---

## 13. Governance Closure Notice
- **Baselines Modified:** **None.** `DEC-01 v1.1`, `DEC-12 v0.5`, `Requirements v0.5`, `DTD v0.1`, and `DTD Addendum v0.4` were NOT modified.
- **Scope Boundary:** Strictly **`F-12`** only. `F-13` and `F-14` were not remediated in this draft.
- **Implementation Authorization:** **`NOT GRANTED`**.
