# ONMATCH Phase 4 — Controlled Detailed Technical Design (DTD) Addendum 001

## 1. Document Metadata

- **Document ID:** `ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001`
- **Document Title:** Controlled DTD Addendum 001 — Health vs. Topology-Based Readiness Indicator, MongoDB Node.js Driver `7.9.0` Commit Retry & Timeout Semantics, and Principal-Serialized Login Recovery, Fencing & Key Lifecycle
- **Version:** `0.3`
- **Status:** **`DRAFT — PENDING FINAL TECHNICAL REVIEW`** *(NOT APPROVED)*
- **Date:** `2026-12-01`
- **Parent Baseline Document:** [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](./ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) (`v0.1`, `APPROVED — PROJECT OWNER APPROVED`)
- **Triggering Approved Decisions:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md) (`v1.1`, Project Owner Approved `2026-12-01`) & [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) (`v0.5`, Project Owner Approved `2026-12-01`)
- **Approval Status:** `PENDING` *(Project Owner Approval: Pending; Formal Implementation Authorization: Not Granted)*
- **Implementation Readiness:** **`BLOCKED — PENDING FINAL TECHNICAL REVIEW, PROJECT OWNER APPROVAL, OPEN DEPENDENCIES, AND FORMAL IMPLEMENTATION AUTHORIZATION`**
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Branch:** `main`

---

## 2. Version History

| Version | Date | Author | Summary | Status |
|---|---|---|---|---|
| `0.1` | `2026-12-01` | Backend & Database Architecture Team | Initial Controlled DTD Addendum covering Scope A (Health vs. Readiness), Scope B (`mongodb@7.9.0` Core API Commit Retry Semantics), and Scope C (Login Secure Response Recovery, Orphan-Session Resolution, and Refresh Fail-Closed Preservation), plus Infrastructure Dependency Register, Traceability Matrix, and 22-case Test Matrix (`PENDING — NOT EXECUTED`). | `DRAFT — PENDING FINAL TECHNICAL REVIEW (NOT APPROVED)` |
| `0.2` | `2026-12-01` | Backend & Database Architecture Team | Consolidated Technical Remediation (`F-01`–`F-10`): redesigned Login delivery state machine (`F-01`), Scenario A indeterminate resolution (`F-02`), principal-wide Login serialization (`F-03`), 5-level Health/Readiness taxonomy using public SDAM events (`F-04`), single aggregate `DEC-12` `max 2` app retry budget (`F-05`), `v7.9.0` `commitTransaction()` error state machine (`F-06`), `GET /api/v1/health` `ping` read-preference matrix (`F-07`), Logical Deletion vs. Cryptographic Erasure (`F-08`), `>= 128`-bit CSPRNG vs. `122`-bit UUIDv4 (`F-09`), `^7.9.0` semver vs. lockfile `7.9.0` + `npm ci` (`F-10`), and expanded Test Matrix to `34` cases. | `DRAFT — PENDING FINAL TECHNICAL REVIEW (NOT APPROVED)` |
| `0.3` | `2026-12-01` | Backend & Database Architecture Team | One-Pass Remediation (`F-11`–`F-15`) & Whole-Document Consistency Audit: redesigned symmetric `F-11` fencing resolution with bounded retries, fresh snapshot re-evaluation, and fail-closed lock retention (`F-11` — BLOCKING); added `F-12` lease/owner-token/monotonic `fencingGeneration` stale `IN_PROGRESS` recovery preventing permanent principal lockouts without timestamp-only deletion (`F-12` — BLOCKING); documented exact `mongodb@7.9.0` `@deprecated timeoutMS` limitation and composite per-stage timeout + remaining-budget propagation (`F-13` — HIGH); defined complete `DEC-12 SEC-06`-aligned CSRF recovery lifecycle using `refresh_sessions.csrfTokenEncrypted`, concurrent recovery convergence, and atomic retirement on first `T0` use (`F-14` — HIGH); defined 5-state KEK cryptographic erasure lifecycle (`ACTIVE`, `DISABLED`, `RETIRED`, `PENDING_DESTRUCTION`, `DESTROYED`) with copy inventory and independent destruction attestation (`F-15` — HIGH); verified MongoDB 5.0+ `$in` partial unique index compatibility; expanded Test Matrix to `48` cases (`DTD-ADD-01`–`DTD-ADD-48`, all `PENDING — NOT EXECUTED`). | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |

---

## 3. Governance Status

> [!IMPORTANT]
> **Governance Notice:** This Controlled DTD Addendum is a **DRAFT** (`DRAFT — PENDING FINAL TECHNICAL REVIEW`). Three separate governance gates remain open: **(1) Formal Independent Final Technical Review**, **(2) Project Owner Approval**, and **(3) Formal Implementation Authorization**. This document does **NOT** modify any approved baseline, does **NOT** introduce new public endpoints without approval, does **NOT** select a cloud/KMS/hosting provider, and does **NOT** introduce Docker or automated production deployment. All `48` test cases in §17 remain **`PENDING — NOT EXECUTED`**.

- **Additive & Non-Destructive Rule:** Clarifications operate strictly as a Controlled Addendum to `DTD v0.1` without altering `Requirements v0.5`, `Clarification 001 v0.1`, `Solution Architecture v0.1`, `DTD v0.1`, `DEC-01 v1.1`, or `DEC-12 v0.5`.
- **Evidence Provenance Standard:** Throughout this document, every material claim is explicitly categorized as *(a) Verified `mongodb@7.9.0` Driver Behavior*, *(b) Verified MongoDB Server Behavior*, *(c) Proposed Application-Level Design*, *(d) Infrastructure/Provider-Dependent Behavior (`TBD`)*, or *(e) Integration-Test Verification Requirement*.

---

## 4. Purpose and Scope

Resolves the pre-implementation technical design items deferred by `DEC-01 v1.1` and `DEC-12 v0.5` across three scopes:
1. **Scope A (§7):** Five-level Health vs. Topology-Based Readiness Indicator & `GET /api/v1/health` (`FR-039`, `AC-12`) `ping` read-preference contract.
2. **Scope B (§8):** `mongodb@7.9.0` Core Transaction API retry semantics, single aggregate `DEC-12` `max 2` application retry budget, commit error state machine, and composite end-to-end deadline enforcement (`F-13`).
3. **Scope C (§9–§11):** Principal-serialized Login idempotency, stale `IN_PROGRESS` lease/fencing recovery (`F-12`), symmetric fencing resolution (`F-11`), idempotent recovery delivery with `DEC-12 SEC-06`-aligned CSRF lifecycle (`F-14`), 5-state KEK cryptographic erasure lifecycle (`F-15`), and Refresh fail-closed Reuse Detection preservation.

---

## 5. Approved Baseline References (Verified Untouched / Read-Only)

| Document ID / File | Version | Status in Repository | Key Baselines Preserved |
|---|---|---|---|
| [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) | `0.5` | `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) | `FR-039`, `FR-040`, `NFR-001`, `NFR-002`, `NFR-018`–`NFR-022`, `AC-11`, `AC-12` |
| [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) | `0.1` | `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) | Admin UI gate & clarification baseline |
| [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](../architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) | `0.1` | `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) | §5.2 Backend DB isolation, §6.3 `GET /api/v1/health` (`ping`, `200`/`503`), §11.3–§11.4 Outsourcing boundary |
| [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](./ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) | `0.1` | `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) | §9.1 `#1` `GET /api/v1/health`, §10.2 `503 SERVICE_UNAVAILABLE` sanitized envelope, §10.3 Non-SPA-fallback |
| [ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md](../decisions/ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md) | `0.1` | Business Confirmed (`2026-11-30`, Impl Blocked) | `Option A — Local Email + Password` |
| [ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md](../decisions/ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md) | `0.1` | Business Confirmed (`2026-11-30`, Impl Blocked) | `Option A — Single Admin` |
| [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) | `0.5` | `APPROVED — PROJECT OWNER APPROVED` (`2026-12-01`) | `RS256` 15m Access Token (`+30s` leeway), 7d non-sliding Refresh Token, `__Host-` `Secure` `HttpOnly` `SameSite=Strict` cookie, `SEC-04`/`SEC-06` `csrfTokenEncrypted` + `GET /api/v1/auth/csrf`, `Origin`/`Referer`, `max 2` app retries, Path A ACID `admin_users` `IV-01` conditional write, Reuse Detection, `SEC-09` audit |
| [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md) | `1.1` | Project Owner Approved (`2026-12-01`) *(on-disk header kept read-only)* | 3-node RS (`1` Primary + `2` Secondaries), Core Transaction API, `snapshot`/`majority`/`primary`, Keyfile YAML rotation, `mongodump --oplog` / `mongorestore --oplogReplay`, `DEC01-REC-01`–`DEC01-REC-14` |
| [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) | Phase 4.1 | Committed Reference | Local MongoDB `8.2.0`, `mongodb ^7.9.0` |

---

## 6. Terminology

- **Application Liveness:** Express 5 / Node.js process responsiveness only.
- **MongoDB Connectivity:** Successful `ping` command to a reachable `mongod` node (`FR-039`, `AC-12`).
- **Topology-Based Readiness Indicator:** Read-only assessment from public `MongoClient` SDAM events (`topologyDescriptionChanged`, `serverDescriptionChanged`). Does **not** expose voting weights or prove `writeConcern: 'majority'` commit success.
- **Fencing Generation (`fencingGeneration`):** Monotonically increasing integer (`Int64`) on `login_operations` incremented atomically upon every ownership takeover so stale/crashed owners cannot mutate state after losing ownership.
- **Logical Deletion vs. Cryptographic Erasure (`F-08`, `F-15`):** Logical deletion (`$unset`/TTL) removes ciphertext from live MongoDB documents only; **Cryptographic Erasure** is achieved **only** when the wrapping KEK enters verified `DESTROYED` state across all copies (primary KMS, replicas, backups, escrow, caches, DR copies).

---

## 7. Scope A — Health Check vs. Topology-Based Readiness Indicator (`F-04`, `F-07`)

### 7.1 Five-Level Health & Readiness Taxonomy

| Level | Concept | Signal & Provenance | Proves Majority Write Succeeds? |
|---|---|---|---|
| **1** | **Application Liveness** | Express 5 HTTP handler executes *(App Design)* | **No** |
| **2** | **MongoDB Connectivity (`FR-039`)** | Bounded `db.command({ ping: 1 })` succeeds *(Approved Baseline)* | **No** |
| **3** | **Primary Availability** | Public SDAM events report `TopologyType.ReplicaSetWithPrimary` *(Verified `mongodb@7.9.0` `src/mongo_client.ts` L417)* | **No** |
| **4** | **Replica Set Topology / Quorum Indicator** | Public SDAM events (`topologyDescriptionChanged`, `serverDescriptionChanged`) report `RSPrimary` + reachable `RSSecondary` count *(Note: `client.topology` is `@internal` in `src/mongo_client.ts` L456–L459 and MUST NOT be used; `hello`/SDAM does not expose full `members[i].votes`)* | **No** — strictly a **Topology-Based Readiness Indicator** |
| **5** | **Actual Majority Write Acknowledgement** | Live write/transaction commits with `writeConcern: { w: "majority" }` *(Verified MongoDB Server Behavior)* | **Yes** (never via synthetic Production writes without separate approval) |

### 7.2 Approved Public `GET /api/v1/health` Contract & Read Preference Resolution (`F-07`)
Preserves `FR-039`, `AC-12`, `Solution Architecture v0.1` (§6.3, §11.3), and `DTD v0.1` (§9.1 `#1`, §10.2) unchanged — no new public endpoint is introduced. Because `DTD v0.1` did not specify `readPreference` on the `ping` command, **`DTD-DEC-A1`** records the required sign-off between:

| Failure Condition | Option A1-1: `readPreference: 'primaryPreferred'` *(Pure Connectivity)* | Option A1-2: `readPreference: 'primary'` *(Driver Default)* | Internal SDAM Readiness Indicator | Live Majority Writes / `DEC-12` Auth Tx |
|---|---|---|---|---|
| **Primary Election (`2/3` healthy)** | `200` | `503` if election exceeds bounded `ping` timeout (`2–3s`), else `200` | `DEGRADED_NO_PRIMARY` | Scope B Core API retries (§8) |
| **Quorum Loss (`1/3`, Secondary reachable)** | `200` (connectivity intact, NOT write-ready) | `503` (`ServerSelectionTimeoutError`) | `NOT_READY` | Fail fast → sanitized `503` |
| **Reachable Secondary, No Primary** | `200` | `503` | `NOT_READY` | Fail fast → sanitized `503` |
| **Complete MongoDB Loss** | `503 SERVICE_UNAVAILABLE` | `503 SERVICE_UNAVAILABLE` | `NOT_READY` | Fail fast → sanitized `503` |

---

## 8. Scope B — MongoDB Node.js Driver `7.9.0` Commit Retry & Timeout Semantics (`F-05`, `F-06`, `F-10`, `F-13`)

### 8.1 Dependency Range vs. Lockfile Resolution (`F-10`)
- **`package.json`:** `"mongodb": "^7.9.0"` *(caret semver range — NOT an exact version pin)*.
- **`package-lock.json`:** Resolved **`7.9.0`** (`https://registry.npmjs.org/mongodb/-/mongodb-7.9.0.tgz`).
- **Build & Upgrade Policy:** CI and Outsourcing handover MUST run **`npm ci`** to install exact `7.9.0`. Any future minor/patch update within `^7.9.0` requires re-verifying `src/sessions.ts` commit/abort/timeout behavior and re-running §17 driver integration tests.

### 8.2 Verified `mongodb@7.9.0` Source Behavior (`https://github.com/mongodb/node-mongodb-native/tree/v7.9.0`)
1. **`src/connection_string.ts` (L977–L980):** `maxAdaptiveRetries` defaults to **`2`** (`uint`).
2. **`src/mongo_client.ts` (L417, L456–L459):** `client.topology` is `@internal`; `MongoClientEvents` (`topologyDescriptionChanged`, `serverDescriptionChanged`) is the public SDAM API.
3. **`src/sessions.ts` — `commitTransaction()` (L430–L552):**
   - **L64, L96, L144, L428–L432:** `@deprecated timeoutMS has no effect and will be removed in a future release.` *(CRITICAL for `F-13` — global/session `timeoutMS` does NOT enforce a deadline in `v7.9.0`!)*
   - **L484–L486:** Propagates `this.transaction.options.maxTimeMS` onto the `commitTransaction` command (`command.maxTimeMS`).
   - **L497–L538:** Sets `operation.maxAttempts = maxAdaptiveRetries + 1` (default **`3`**); on `isRetryableWriteError`, applies SPEC-1185 (`w: 'majority'`, `wtimeoutMS: 10000`), unpins session, and retries internally up to `remainingAttempts` **independently of `retryWrites`**.
   - **L549–L551 (`finally`):** Unconditionally transitions `this.transaction.transition(TxnState.TRANSACTION_COMMITTED)` **even when `commitTransaction()` throws an error**.
4. **`src/sessions.ts` — `abortTransaction()` (L562–L639):**
   - **L577–L584:** Throws `MongoTransactionError('Cannot call abortTransaction after calling commitTransaction')` in `TRANSACTION_COMMITTED` state.
   - **L607–L630:** Executes `1` initial attempt + up to `1` internal retry on `isRetryableWriteError` (**up to `2` wire attempts**) independently of `retryWrites`.

### 8.3 Aggregate Application Retry Budget & Commit Error State Machine (`F-05`, `F-06`)
- **Single Aggregate Application Retry Budget (`DEC-12 v0.5`):** One aggregate budget **`appRetriesRemaining = 2`** shared across outer `TransientTransactionError` retries AND inner `UnknownTransactionCommitResult` commit retries (never `2 + 2 = 4`).
- **Wire-Attempt Multiplication:** Across `1` initial call + up to `2` aggregate app commit retries (`3` calls to `commitTransaction()`), `mongodb@7.9.0` can issue up to **`3 × (maxAdaptiveRetries + 1) = 9` wire commit attempts** (subject to integration verification `DTD-ADD-33`).
- **Four-Way Retry Separation:** `retryWrites` (eligible writes outside tx) and `retryReads` (eligible reads outside tx) are independent configs; inner transaction reads and writes are **never** individually retryable; `commitTransaction()`/`abortTransaction()` remain retryable regardless of `retryWrites`.

| Error Source & Type | `session.transaction.state` | Call `abortTransaction()`? | Required Backend Action |
|---|---|---|---|
| **Transaction-Body `TransientTransactionError`** | `TRANSACTION_IN_PROGRESS` | **Yes** *(guarded by `session.inTransaction()`)* | Abort; if `appRetriesRemaining > 0` & deadline remains, decrement budget & start new tx (`startTransaction()`). |
| **Commit-Time `TransientTransactionError`** *(without `UnknownTransactionCommitResult`)* | **`TRANSACTION_COMMITTED`** *(L550)* | **NO** *(throws `MongoTransactionError`)* | Server definitively aborted before commit; if `appRetriesRemaining > 0` & deadline remains, decrement budget & start new tx (`startTransaction()`). |
| **`UnknownTransactionCommitResult`** | **`TRANSACTION_COMMITTED`** | **NO** | **NEVER** rerun workflow; if `appRetriesRemaining > 0` & deadline remains, decrement budget & retry **only `commitTransaction()`**. |
| **Non-Retryable Body Error** | `TRANSACTION_IN_PROGRESS` | **Yes** *(if `session.inTransaction()`)* | Abort cleanly; return sanitized error (`401`/`409`/`503`). |
| **Budget / Deadline Exhausted on `UnknownTransactionCommitResult`** | **`TRANSACTION_COMMITTED`** | **NO** | Transition to `INDETERMINATE_PENDING` (Scenario A); zero JWT/Cookie; sanitized `503`. |

### 8.4 End-to-End Wall-Clock Deadline & `mongodb@7.9.0` Timeout Controls (`F-13`)

> [!WARNING]
> **Honest Driver Limitation (`mongodb@7.9.0` `src/sessions.ts` L64, L428–L432):** Because `timeoutMS` (CSOT) is **deprecated and has NO EFFECT** in `mongodb@7.9.0`, the driver does **NOT** guarantee a single hard client-side wall-clock cutoff across an already in-flight socket write. Therefore, the Backend enforces the **strongest achievable composite bound** using per-stage timeouts + remaining-budget propagation, and handles overruns fail-closed.

| Timeout Control | Layer Bounded | Behavior in `mongodb@7.9.0` / MongoDB Server | Candidate Role (`TBD` Final Tuning) |
|---|---|---|---|
| **`overallLoginDeadlineMS`** *(App Design)* | Logical Login workflow | Computed once at request start (`deadline = Date.now() + overallLoginDeadlineMS`). Checked before every DB command and every aggregate app retry (`remainingMS = deadline - Date.now()`). Stops retries when `remainingMS <= minOpFloorMS` (e.g., `500 ms`). | Candidate `15,000 ms` (`DTD-DEC-B1`, `TBD` vs. proxy) |
| **`connectTimeoutMS`** *(Driver)* | TCP/TLS handshake | Bounds initial socket connection setup only; does not bound command execution. | Candidate `5,000 ms` (`TBD`) |
| **`serverSelectionTimeoutMS`** *(Driver)* | Primary discovery | Bounds waiting for an eligible `RSPrimary` before throwing `ServerSelectionTimeoutError`. | Candidate `5,000 ms` (`TBD`) |
| **`socketTimeoutMS`** *(Driver)* | Active socket wait | Bounds network silence on an active socket (e.g., TCP blackhole). Tripping during `commitTransaction()` raises `MongoNetworkTimeoutError` → `UnknownTransactionCommitResult`! | Candidate `8,000`–`10,000 ms` (`TBD`; bounds worst-case overrun on an in-flight call) |
| **`maxTimeMS`** *(Server)* | Server-side execution | Passed on every inner command AND via `startTransaction({ maxTimeMS: remainingMS })` (`src/sessions.ts` L484–L486 propagates to `commitTransaction`). Bounds server CPU/lock wait, **not** client-side TCP blackholes. | Dynamically set to `Math.max(minOpFloorMS, remainingMS)` |
| **`wtimeoutMS`** *(Server)* | Majority replication wait | Bounds server-side `w: 'majority'` ack wait; `mongodb@7.9.0` applies `wtimeoutMS: 10000` on internal commit retries (`src/sessions.ts` L478, L513). | Bounded by `Math.min(remainingMS, 10000)` where applicable |
| **`transactionLifetimeLimitSeconds`** *(Server)* | Open transaction ceiling | MongoDB server parameter (default `60s`) that automatically aborts open transactions exceeding lifetime. | Server ceiling (`DTD-DEC-B2`) |
| **`timeoutMS`** *(Driver — Deprecated)* | **NONE in `v7.9.0`** | `@deprecated` — has **no effect** in `mongodb@7.9.0` (`src/sessions.ts` L431). **MUST NOT be relied upon.** | Do not use |

- **Deadline Expiring During `commitTransaction()`:** If `overallLoginDeadlineMS` elapses while `commitTransaction()` is in-flight (or `socketTimeoutMS` trips), the Backend MUST transition `login_operations.state` to `INDETERMINATE_PENDING`, **never** issue JWTs or Refresh Cookies, and return sanitized `503 SERVICE_UNAVAILABLE`.
- **Reverse Proxy & Client Alignment:** Outsourcing reverse-proxy upstream timeout (`TBD`) should exceed `overallLoginDeadlineMS + socketTimeoutMS` headroom. If a proxy returns `504` earlier, the Client MUST **never** treat `504` as proof of transaction abort — it retries with the same `X-Idempotency-Key` under Scope C.

---

## 9. Scope C — Principal-Serialized Login Idempotency, Stale Lock Recovery, CSRF & KEK Lifecycle (`F-01`, `F-03`, `F-08`, `F-09`, `F-12`, `F-14`, `F-15`)

### 9.1 Idempotency Key Entropy & Principal-Wide Serialization (`F-03`, `F-09`)
- **Entropy (`F-09`):** Require a Client-generated CSPRNG `X-Idempotency-Key` with **`>= 128` random bits** (`16`–`32` random bytes base64url/hex). *(Note: UUIDv4 provides **`122` random bits**, not `128`, due to 6 fixed version/variant bits; selecting UUIDv4 requires explicit Security/PO sign-off under `DTD-DEC-C3`.)*
- **Collection `login_operations` & Verified Indexes (MongoDB 5.0+ `$in` Partial Index Support Verified on Local MongoDB `8.2.0`):**
  1. `ux_login_op_key`: `{ idempotencyKeyHash: 1 }` (`unique: true`).
  2. `ux_login_op_active_principal`: `{ principalBindingHash: 1 }` (`unique: true`, `partialFilterExpression: { state: { $in: ["IN_PROGRESS", "INDETERMINATE_PENDING", "COMMITTED_RECOVERABLE"] } }`) — atomically enforces **at most ONE unresolved/recoverable Login per principal across all idempotency keys**.
  - **Fields:** `{ _id, idempotencyKeyHash, principalBindingHash, requestContextHash, state, ownerId, fencingGeneration (Int64), leaseExpiresAt (UTC Date), sessionId, tokenFamilyId, encryptedRecoveryBlob, wrappedDek, keyId, recoveryCount, recoveryExpiresAt (UTC Date), createdAt, resolvedAt, expiresAt }`. All timestamps use authoritative server UTC clock only (never untrusted client clocks).
  - **Compatibility with `DEC-12 v0.5` `IV-01`:** Inside the Login Core API ACID transaction, `admin_users.findOneAndUpdate({ _id: userId, accountStatus: 'active' }, { $set: { lastLoginAt: now } }, { session })` executes unchanged, preserving 100% write-conflict serialization with `DEC-13` Account Deactivation.

### 9.2 Stale `IN_PROGRESS` Lock Recovery & Atomic Ownership Fencing (`F-12`)
> **Critical Rule:** NEVER delete or reset a stale `IN_PROGRESS` record by timestamp alone — a timeout alone is NOT proof that the transaction did not commit!

- **Distinguishing Operation States:**
  1. **Active Login:** `state === 'IN_PROGRESS'` AND `now < leaseExpiresAt` → actively owned by `(ownerId, fencingGeneration)`; concurrent requests for the same principal fail with `E11000` on `ux_login_op_active_principal` → sanitized `409`/`503`.
  2. **Suspected Crashed Owner (Expired Lease):** `state === 'IN_PROGRESS'` AND `now >= leaseExpiresAt` → original process may have crashed immediately after claim, before tx start, mid-tx, or after commit before state update. Outcome is **UNCERTAIN** and MUST undergo `F-11` Fencing Resolution (§10.1).
  3. **Indeterminate Outcome:** `state === 'INDETERMINATE_PENDING'` → awaiting `F-11` Fencing Resolution.
- **Lease Configuration (`DTD-DEC-B4`):** Candidate `loginLeaseDurationMS = 25,000 ms` (strictly greater than `overallLoginDeadlineMS` + `socketTimeoutMS` headroom so a healthy in-flight Login does not lose its lease prematurely; recovery lease `recoveryLeaseDurationMS = 20,000 ms`; final tuning `TBD` per infrastructure latency).
- **Atomic Ownership Takeover (Preventing Concurrent Worker & Old-Owner Races):**
  - Recovery worker (triggered on-demand by a subsequent Login for that principal or by a background recovery sweeper) executes one atomic `findOneAndUpdate`:
    - Filter: `{ _id: opId, state: { $in: ["IN_PROGRESS", "INDETERMINATE_PENDING"] }, leaseExpiresAt: { $lte: now } }`
    - Update: `{ $set: { state: "INDETERMINATE_PENDING", ownerId: recoveryWorkerId, leaseExpiresAt: now + recoveryLeaseDurationMS }, $inc: { fencingGeneration: 1 } }`
  - **Concurrent Recovery Workers:** Only ONE worker matches `leaseExpiresAt <= now` and receives the incremented `newGen`; any racing worker receives `null` and exits cleanly.
  - **Old Owner Fencing:** The original Login transaction MUST include `{ _id: opId, ownerId: originalOwnerId, fencingGeneration: 1 }` in its conditional update of `login_operations` inside the Login ACID transaction. If the old owner wakes up after losing its lease (`fencingGeneration` is now `>= 2`), its conditional update matches `0` documents → **aborts its transaction cleanly**, preventing any duplicate session!
  - **Recovery Failure Safety:** If the recovery worker crashes or fails `F-11` fencing, `state` stays `INDETERMINATE_PENDING` (principal stays safely blocked) until `leaseExpiresAt` expires again and another recovery attempt succeeds.

### 9.3 Idempotent Delivery State Machine & `DEC-12 SEC-06` CSRF Recovery Lifecycle (`F-01`, `F-14`)

```mermaid
stateDiagram-v2
    [*] --> IN_PROGRESS: Atomic Claim (ownerId, gen=1, leaseExpiresAt)
    IN_PROGRESS --> COMMITTED_RECOVERABLE: Login ACID Tx Committed (fencingGeneration=1 verified)
    IN_PROGRESS --> ABORTED_RESOLVED: Confirmed Auth Fail / Pre-Commit Abort (ownerId+gen verified)
    IN_PROGRESS --> INDETERMINATE_PENDING: Scenario A Commit Ack Lost OR Stale Lease Takeover (gen++)
    INDETERMINATE_PENDING --> COMMITTED_RECOVERABLE: F-11 Fencing Finds Committed Session Within TTL
    INDETERMINATE_PENDING --> ORPHAN_RESOLVED: F-11 Fencing Revokes Committed Orphan (gen verified)
    INDETERMINATE_PENDING --> ABORTED_RESOLVED: F-11 Fencing Commits With No Session Present (gen verified)
    INDETERMINATE_PENDING --> INDETERMINATE_PENDING: F-11 Fencing Exhausted / Lease Re-Takeover (gen++)
    COMMITTED_RECOVERABLE --> COMMITTED_RECOVERABLE: Authorized Recovery Retry (atomic $inc recoveryCount <= max)
    COMMITTED_RECOVERABLE --> RETIRED_USED: First Valid T0 Use (Refresh/Logout per DEC-12)
    COMMITTED_RECOVERABLE --> ORPHAN_RESOLVED: TTL Expired / Max Retries Exceeded / Deactivation
    RETIRED_USED --> [*]
    ORPHAN_RESOLVED --> [*]
    ABORTED_RESOLVED --> [*]
```

- **Complete CSRF Token Recovery Lifecycle (`F-14`, Strictly Aligned with `DEC-12 v0.5` `SEC-04` & `SEC-06`):**
  1. **Authoritative Server-Side Storage (`DEC-12 v0.5` §5.1, §9.1):** The `>= 256-bit` CSPRNG Synchronizer CSRF Token is generated at Login and stored encrypted at rest in **`refresh_sessions.csrfTokenEncrypted`** (`{ iv, ciphertext, authTag, keyId }`, AES-256-GCM) — it is **NOT** duplicated inside `encryptedRecoveryBlob` and is permanently bound to `sessionId` / `tokenFamilyId`.
  2. **Exact Original CSRF Token Returned on Recovery:** When an authorized Login recovery executes (`state === 'COMMITTED_RECOVERABLE'`, `now < recoveryExpiresAt`, re-verified current password + `accountStatus === 'active'`, matching `principalBindingHash` & `requestContextHash`, atomic `recoveryCount < maxRecoveryDeliveries` increment), the Backend decrypts `encryptedRecoveryBlob` (for `T0`) AND decrypts `refresh_sessions.csrfTokenEncrypted` (failing closed on missing/corrupt `keyId` per `DEC-12` `ITR-06`), mints a fresh `15-minute` `RS256` Access Token post-commit, sets `__Host-onmatch_rt` (`Secure`, `HttpOnly`, `Path=/`, `SameSite=Strict`, non-sliding `Expires=<absoluteExpiresAt>`), and returns the **exact original `csrfToken`** — never issuing a divergent CSRF token!
  3. **Cross-Session Substitution Prevention:** `csrfTokenEncrypted` is bound to `refresh_sessions._id` (`sessionId`); `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, and `GET /api/v1/auth/csrf` validate `X-CSRF-Token` strictly against the session matched by `SHA-256(__Host-onmatch_rt)` (`DEC-12` §7.1, §9.2), preventing cross-session CSRF reuse.
  4. **Concurrent Recovery & Race with First `T0` Use:**
     - Two concurrent recovery requests atomically increment `recoveryCount` (enforcing `maxRecoveryDeliveries`, e.g., `3`, via `findOneAndUpdate({ _id: opId, state: 'COMMITTED_RECOVERABLE', recoveryExpiresAt: { $gt: now }, recoveryCount: { $lt: maxRecoveryDeliveries } }, { $inc: { recoveryCount: 1 } })`) and read the immutable `encryptedRecoveryBlob` + `refresh_sessions.csrfTokenEncrypted`, returning identical `(T0, original csrfToken)` — zero divergence, zero duplicate sessions.
     - **First Valid `T0` Use Racing with Recovery:** Inside the first Refresh Rotation or Logout ACID transaction, the Backend atomically transitions `login_operations` (`{ sessionId, state: 'COMMITTED_RECOVERABLE' }` → `$set: { state: 'RETIRED_USED', resolvedAt: now }, $unset: { encryptedRecoveryBlob: "", wrappedDek: "" }`). Because MongoDB serializes document writes on `login_operations`, any concurrent recovery request either completes before `T0` rotation or sees `state !== 'COMMITTED_RECOVERABLE'` and fails closed (`409`/no blob).
  5. **Reload Consistency (`DEC-12 SEC-06`):** After the browser receives the recovered cookie and `csrfToken`, any subsequent reload uses `GET /api/v1/auth/csrf` (`DEC-12` §9.2: `Sec-Fetch-Site` + `Origin`/`Referer` + cookie checks before DB access, `Cache-Control: no-store`) to retrieve the exact same `csrfToken` from `refresh_sessions.csrfTokenEncrypted`. Neither `T0` nor `csrfToken` ever appears in URLs, logs, telemetry, or error responses.

### 9.4 AEAD Cryptography & 5-State KEK Cryptographic Erasure Lifecycle (`F-08`, `F-15`)
- **AEAD Construction:** `AES-256-GCM`, per-record 256-bit CSPRNG DEK, unique 96-bit CSPRNG IV (NIST SP 800-38D), full 128-bit auth tag, and **unambiguous length-prefixed AAD** (`uint32_be(len) || utf8Bytes` over `["ONMATCH-LOGIN-REC-V1", keyId, idempotencyKeyHash, principalBindingHash, requestContextHash, sessionId]`).
- **Five-State KEK Lifecycle (`LOGIN_RECOVERY_KEK` — Strictly Separate from JWT Signing Keys, `csrfTokenEncrypted` Keys, and DB Credentials):**

| KEK State | Allowed Operations | Transition Rules & Controls |
|---|---|---|
| **`ACTIVE`** | Wrap (encrypt) new DEKs + Unwrap (decrypt) existing DEKs within recovery TTL | Only one KEK version is `ACTIVE` for new encryptions at a time; rotated on schedule (`TBD` per Security/Outsourcing policy). |
| **`DISABLED`** | **None** (both wrap and unwrap blocked) | Emergency containment or pre-retirement hold; cannot encrypt new records. |
| **`RETIRED`** | Unwrap (decrypt) **only** for still-unexpired recovery blobs during bounded TTL + grace window (`<= 120s + grace`) | Immediately replaces old `ACTIVE` key upon rotation; cannot encrypt new records; decryption blocked once window elapses. |
| **`PENDING_DESTRUCTION`** | **None** (wrap & unwrap permanently blocked) | Entered after `RETIRED` grace window expires. Triggers copy inventory across **primary KMS/HSM, KMS multi-region replicas, runtime memory caches (flushed), key backups, escrow, and DR copies**, and schedules provider destruction waiting period (`TBD`). |
| **`DESTROYED`** | **None** (irreversible terminal state) | Entered **ONLY** upon receiving **independent, verifiable destruction attestation** from the KMS/provider confirming permanent destruction of all inventoried copies. Only **then** is **Cryptographic Erasure** of backup-retained ciphertext achieved! |

- **Destruction Governance & Unverifiable Destruction Safe State (`F-15`):**
  - **Prohibition of Unmanaged Key Copies:** Raw KEK material MUST NEVER be exported to Git, application logs, or unmanaged disk files.
  - **Authorization & Audit:** Destruction is authorized **solely** for a dedicated Security / KMS Administrator (never the Express 5 app runtime identity). Provider destruction attestation (key version `keyId`, KMS event ID, UTC timestamp, actor ID, replica/backup purge confirmation — exact mechanism **`TBD`** pending Outsourcing KMS provider) MUST be audited and independently verified.
  - **Missing/Unverifiable Evidence Rule:** If destruction attestation cannot be verified across all copies (or if provider lacks verifiable key destruction), the key MUST remain in **`PENDING_DESTRUCTION`**, **Cryptographic Erasure MUST NOT be claimed**, and a security governance alert is raised.
  - **Retained Non-Secret Audit Metadata:** After verified `DESTROYED`, retain only non-secret metadata (`keyId`, state transition timestamps, actor ID, attestation reference) — zero key bytes or recovery secrets.
  - **Alternative Zero-Encrypted-Blob Option (`DTD-DEC-C2`):** If Outsourcing infrastructure cannot provide verifiable KMS key destruction, Project Owner / Security Lead may select `DTD-DEC-C2` (storing zero encrypted recovery blobs; all Scenario B retries immediately trigger §10 Orphan-Session Resolution).

---

## 10. Scope C — Symmetric Fencing Resolution & Orphan-Session Policy (`F-11`, `F-12`)

### 10.1 Symmetric Fencing Resolution Protocol (`F-11`)
Triggered when `login_operations.state === 'INDETERMINATE_PENDING'` (from Scenario A commit ack loss OR `F-12` stale `IN_PROGRESS` lease takeover) by the worker holding verified `(recoveryWorkerId, newGen)`:

1. **Bounded Fencing Retry Loop:** Uses a dedicated fencing retry budget (**`maxFencingRetries = 2`** candidate, plus overall fencing deadline **`fencingDeadlineMS = 15,000 ms`** candidate, `DTD-DEC-B3`), distinct from the original Login's `DEC-12` `max 2` budget.
2. **Each Fencing Attempt (Fresh Snapshot — Core Transaction API `snapshot` / `majority` / `primary`):**
   - **(a) Verify Ownership:** Read `login_operations` (`_id: opId`); verify `ownerId === recoveryWorkerId` AND `fencingGeneration === newGen`. If ownership was lost → **abort immediately** (non-retryable; do NOT release lock).
   - **(b) Re-Evaluate State on Fresh Snapshot:** Query `refresh_sessions` for `sessionId` (and `login_operations.state`).
   - **(c) Symmetric `admin_users` Fencing Write:** Execute `admin_users.findOneAndUpdate({ _id: userId }, { $set: { lastAuthFenceAt: now } }, { session })`. *(Preserves `DEC-12 v0.5` `IV-01` completely: does NOT modify `accountStatus` and serializes symmetrically with concurrent `admin_users.lastLoginAt` Login writes and `DEC-13` Deactivation writes!)*
   - **(d) Branch on Observed Session State:**
     - *Prior Login Committed Before or During Previous Attempt (`refresh_sessions` exists):* If within `recoveryExpiresAt` AND triggered by authorized recovery retry with valid credentials, may transition to `COMMITTED_RECOVERABLE`; otherwise (expired, stale crash, or fail-closed policy) **atomically revoke** `refresh_sessions` (`sessionStatus: 'revoked'`, `revokedReason: 'LOGIN_ORPHAN_RESOLVED'`, `revokedAt: now`, `updatedAt: now`) + all active `refresh_tokens` in `tokenFamilyId`, transition `login_operations` to `ORPHAN_RESOLVED`, `$unset` `encryptedRecoveryBlob`/`wrappedDek`, and write atomic `SEC-09` audit event `LOGIN_ORPHAN_SESSION_RESOLVED`.
     - *Prior Login Absent (`refresh_sessions` does not exist):* Transition `login_operations` to `ABORTED_RESOLVED`, `$unset` any blob, and write atomic `LOGIN_INDETERMINATE_ABORTED_RESOLVED` audit event. Because our `admin_users` write holds a WiredTiger write lock on `admin_users._id`, any still-open prior Login transaction that had not yet committed is **guaranteed** to fail with `WriteConflict` when it writes `admin_users.lastLoginAt` (and if it committed *before* our snapshot, our `admin_users` write loses with `WriteConflict` and retries onto a fresh snapshot where Branch 1 sees and revokes it!).
   - **(e) Commit & Symmetric Conflict Error Handling:**
     - **Fencing Transaction Loses `WriteConflict` / Body `TransientTransactionError`:** Abort if `session.inTransaction()`, wait brief jittered backoff, and retry on a **fresh snapshot** (up to `maxFencingRetries` within `fencingDeadlineMS`).
     - **Commit-Time `TransientTransactionError`:** Do **NOT** call `abortTransaction()` (`F-06`); retry on fresh snapshot within fencing budget/deadline.
     - **`UnknownTransactionCommitResult` on Fencing Commit:** Retry **only `commitTransaction()`** within fencing budget/deadline; never rerun callback.
     - **Immediate Fail-Closed Errors (Non-Retryable):** Ownership/generation mismatch, auth/permission error, or schema error → stop immediately without releasing `ux_login_op_active_principal`.
     - **Fencing Budget / Deadline Exhausted:** Retain `state: 'INDETERMINATE_PENDING'`, **do NOT release `ux_login_op_active_principal`**, issue zero JWT/Refresh Token, return sanitized `503 SERVICE_UNAVAILABLE`, and require a subsequent recovery cycle.

---

## 11. Scope C — Refresh Failure Recovery (Preserving `DEC-12 v0.5` Fail-Closed Policy)

Unchanged from `DEC-12 v0.5`: if Refresh rotation (`T1` → `T2`) commits in MongoDB (`T1='used'`, `T2='active'`) but HTTP delivery of `T2` fails, retrying with `T1` triggers `DEC-12` Reuse Detection → atomically revokes the entire `tokenFamilyId` (including `T2`), logs `REFRESH_TOKEN_REUSE_DETECTED`, clears `__Host-onmatch_rt` (`SameSite=Strict`, `Secure`, `HttpOnly`, `Path=/`), returns `401`, and forces full re-login. Deliberate Fail-Closed Security Recovery Policy — NOT an idempotent refresh.

---

## 12. Transaction Boundaries and Side Effects

- **Inside Core API Transaction:** Pure MongoDB writes (`admin_users`, `refresh_sessions`, `refresh_tokens`, `login_operations`), atomic `SEC-09` DB audit records, and atomic Outbox records (`DEC-09`/`DEC-10`). Zero per-operation `writeConcern`.
- **Strictly Post-Commit:** `RS256` 15m JWT signing, `__Host-onmatch_rt` `Set-Cookie` delivery, `csrfToken` response delivery, and external notifications (via post-commit Outbox worker). Zero external side effects inside any retryable transaction attempt.

---

## 13. Security Controls Summary

- **Cryptography:** `SHA-256` Refresh Token hashing (`DEC-12 v0.5`); `RS256` 15m Access Token (`+30s` leeway); `AES-256-GCM` (96-bit unique CSPRNG IV, 128-bit tag, length-prefixed AAD) + per-record 256-bit DEK wrapped by 5-state `LOGIN_RECOVERY_KEK`; `>= 256-bit` CSPRNG `csrfTokenEncrypted` (`DEC-12 SEC-04`/`SEC-06`); `>= 128-bit` CSPRNG `X-Idempotency-Key` (or `122-bit` UUIDv4 via `DTD-DEC-C3`).
- **Concurrency & Anti-TOCTOU:** `ux_login_op_key` + `ux_login_op_active_principal` (`$in` partial unique index supported on MongoDB `5.0+` / `8.2.0`); monotonic `fencingGeneration` checked atomically inside every mutation; atomic `$inc` on `recoveryCount`; authoritative server UTC timestamps only.
- **Secret Hygiene & Sanitization:** Passwords, JWTs, Refresh Tokens, CSRF secrets, KEKs, DEKs, raw `X-Idempotency-Key`, and `encryptedRecoveryBlob` NEVER appear in URLs, logs (`NFR-022`), telemetry, or sanitized error envelopes (`503`/`500`/`409`/`401`).

---

## 14. Failure Mode and Recovery Matrix

| Failure Mode | Layer | Backend Action | Client Action |
|---|---|---|---|
| **Complete MongoDB Loss** | Health / Runtime | `GET /api/v1/health` → sanitized `503`; SDAM readiness → `NOT_READY` | Backoff & degraded UX (`NFR-023`) |
| **Quorum Loss (`1/3`, Secondary reachable)** | Replica Set | `GET /api/v1/health` per `DTD-DEC-A1`; SDAM readiness → `NOT_READY`; writes/ACID tx → sanitized `503` | Do not assume abort on in-flight tx |
| **Body `TransientTransactionError`** | Core API Outer | `abortTransaction()` + retry using aggregate `max 2` budget & `overallLoginDeadlineMS` | Transparent if succeeds; sanitized `503` if exhausted |
| **Commit-Time `TransientTransactionError`** | Core API Outer | **No `abortTransaction()`** (`TRANSACTION_COMMITTED`); start new tx within aggregate budget & deadline | Transparent if succeeds; sanitized `503` if exhausted |
| **`UnknownTransactionCommitResult` / Deadline Expiry on Commit** | Core API Inner | **No `abortTransaction()`**; commit-only retry within aggregate budget & deadline; if exhausted → `INDETERMINATE_PENDING`, zero JWT/cookie, sanitized `503` | Retry with same key → `F-11` Fencing Resolution |
| **Process Crash Leaving Stale `IN_PROGRESS`** | Lease / Fencing (`F-12`) | After `leaseExpiresAt`, atomic takeover (`gen++`, `INDETERMINATE_PENDING`) → `F-11` Fencing Resolution; old owner fenced out | Retry after lease window → safe resolution |
| **Fencing Tx Loses `WriteConflict`** | Fencing (`F-11`) | Bounded fencing retry (`maxFencingRetries = 2`) on fresh snapshot; if exhausted → retain `INDETERMINATE_PENDING` & lock | Retry safely; zero duplicate sessions |
| **Lost HTTP Response / Crash During Recovery** | Delivery (`F-01`, `F-14`) | Stays `COMMITTED_RECOVERABLE`; re-verify credentials + AAD → resend same `T0` + original `csrfToken` from `refresh_sessions.csrfTokenEncrypted` + fresh 15m JWT; retired on first `T0` use or expiry | Retry with same key; reload uses `GET /api/v1/auth/csrf` |
| **Unverifiable KEK Destruction** | Key Lifecycle (`F-15`) | Retain `PENDING_DESTRUCTION`; do NOT claim cryptographic erasure; raise security alert | N/A (Ops/Security governance gate) |

---

## 15. Infrastructure Dependency Register (`TBD` — Outsourcing Team / Project Owner)

> No hosting provider, KMS provider, KMS capabilities, network topology, backup retention, RPO/RTO, production timeouts, or key escrow policy are invented below.

| Dep ID | Missing Decision / Information | Responsible Party | Why It Matters | Blocked Design / Test | Blocks Impl? |
|---|---|---|---|---|---|
| `INF-01` | Managed vs. Self-Hosted MongoDB | PO + Outsourcing | Governs provisioning, backups & internal auth | Prod topology & runbooks | Prod Deploy |
| `INF-02` | Cloud / Hosting Provider | Outsourcing | Governs network, TLS & operational tooling | §15 runbooks | Prod Deploy |
| `INF-03` | Prod 3-Node & Staging Node Count (`3` vs `1` exception) | PO + Outsourcing | Failover parity & coverage gap | §17 multi-node tests | Pre-Prod Test |
| `INF-04` | 3 Independent Failure Domains | Outsourcing | Prevents SPOF; HA unguaranteed until confirmed | HA claim | Prod Approval |
| `INF-05` | Network Topology & Port `27017` IP Allowlist | Outsourcing | Isolates DB from public internet | Security perimeter test | Staging/Prod |
| `INF-06` | Member Auth (`Keyfile` YAML vs. `X.509`) | Outsourcing + Security | Secures internal replication | 3-node RS deploy | Staging/Prod |
| `INF-07` | Backup Method, Cadence, RPO/RTO & Retention | PO + Outsourcing | Defines recovery & backup-ciphertext exposure window | `DTD-ADD-31`, restore drills | Prod Approval |
| `INF-08` | Encryption at Rest (Volume vs. Managed KMS) | Outsourcing | Storage-layer data protection | Compliance sign-off | Prod Deploy |
| `INF-09` | Connection Pool Sizing (`maxPoolSize`) | Outsourcing + BE Lead | Prevents pool exhaustion | Staging load test | Staging Test |
| `INF-10` | Runtime Env / Secret Store (`NFR-001`) | Outsourcing | Secret-free deployment (`MONGODB_URI`, JWT, CSRF keys) | Handover dry-run | Staging/Prod |
| `INF-11` | Non-Docker Node.js `24.x` OS & Process Manager | Outsourcing | Required by `FR-040`/`NFR-021` | Handover runbook | Handover |
| `INF-12` | Reverse Proxy TLS, Domain, DNS, Proxy Upstream Timeout & DB CA Certs | Outsourcing | Required for HTTPS, `__Host-` cookies, DB TLS 1.2+, and `F-13` timeout alignment | `DTD-ADD-34`, `DTD-ADD-43` | Staging/Prod |
| `INF-13` | **KMS Provider, Key Backup/Replica/Escrow Policy & Verifiable Destruction Attestation (`F-15`)** | Outsourcing + Security | Required to reach `DESTROYED` state and claim cryptographic erasure (else select `DTD-DEC-C2`) | `DTD-ADD-29`, `DTD-ADD-31`, `DTD-ADD-47`–`48` | Prod Security Sign-Off |

---

## 16. Cross-Document & Finding (`F-11`–`F-15`) Traceability Matrix

| Finding / Requirement | Revised Design Section | State Transition / Config | Test Case IDs | Outstanding Dependency |
|---|---|---|---|---|
| **`F-11`** (Symmetric Fencing & Bounded Retries) | §10.1 | `INDETERMINATE_PENDING` → `ORPHAN_RESOLVED` / `ABORTED_RESOLVED` / retained `INDETERMINATE_PENDING` | `DTD-ADD-28`, `DTD-ADD-35`–`36` | `DTD-DEC-B3` |
| **`F-12`** (Stale `IN_PROGRESS` Lease & Ownership Fencing) | §9.2 | `IN_PROGRESS` (expired lease) → atomic `gen++` → `INDETERMINATE_PENDING` → `F-11` | `DTD-ADD-37`–`41` | `DTD-DEC-B4` |
| **`F-13`** (Composite End-to-End Deadline & `@deprecated timeoutMS`) | §8.2, §8.4 | `overallLoginDeadlineMS` + `maxTimeMS` + `socketTimeoutMS` + `serverSelectionTimeoutMS` | `DTD-ADD-34`, `DTD-ADD-42`–`44` | `DTD-DEC-B1`, `INF-12` |
| **`F-14`** (`DEC-12 SEC-06` CSRF Recovery Lifecycle) | §9.3 | `refresh_sessions.csrfTokenEncrypted` + `COMMITTED_RECOVERABLE` → `RETIRED_USED` on first `T0` use | `DTD-ADD-15`, `DTD-ADD-45`–`46` | `DEC-12` `GET /api/v1/auth/csrf` |
| **`F-15`** (5-State KEK Destruction Lifecycle & Evidence) | §9.4 | `ACTIVE` → `RETIRED` / `DISABLED` → `PENDING_DESTRUCTION` → `DESTROYED` | `DTD-ADD-29`, `DTD-ADD-31`, `DTD-ADD-47`–`48` | `INF-13`, `DTD-DEC-C1`/`C2` |
| **Prior `F-01`–`F-10` & Approved Baselines (`DEC-01`, `DEC-12`, `FR-039`, `AC-12`)** | §7–§12 | 5-level Health/Readiness, Core API aggregate `max 2`, `v7.9.0` commit state machine, `ux_login_op_active_principal`, Refresh fail-closed | `DTD-ADD-01`–`27`, `DTD-ADD-30`, `DTD-ADD-32`–`33` | `DTD-DEC-A1`, `DTD-DEC-C3`, `INF-01`–`12` |

---

## 17. Test Strategy and Test Matrix (`48` Cases — All `PENDING — NOT EXECUTED`)

> **Governance Rule:** All `48` test cases below remain **`PENDING — NOT EXECUTED`**. Evidence Reference is `N/A — Not Executed`.

| Test ID | Req / Finding | Scenario | Expected Result | Priority | Execution Status | Evidence Ref |
|---|---|---|---|---|---|---|
| `DTD-ADD-01` | `FR-039`, `AC-12` | Sever Backend-to-MongoDB network; call `GET /api/v1/health` | Sanitized `503` within bounded timeout; zero secrets/URIs/stack traces | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-02` | `DEC-01` §7.1, `F-04` | Trigger `rs.stepDown()` on 3-node RS during traffic | New Primary elected; public SDAM indicator `DEGRADED_NO_PRIMARY` → `READY`; traffic recovers | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-03` | `DEC-01` §7.1, `F-04` | Shut down 2 of 3 members (`1/3`) | Former Primary steps down (or Secondary remains Secondary); no Primary; majority writes fail → sanitized `503` | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-04` | `F-04`, §7.1 | Observe public SDAM events (`topologyDescriptionChanged`) across `3/3`, `2/3`, `1/3` without `client.topology` | Uses public SDAM API only; zero synthetic Prod writes; `NOT_READY` on `1/3` | P1 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-05` | `FR-039`, `F-07` | Quorum loss (`1/3`, Secondary reachable); test `GET /api/v1/health` per `DTD-DEC-A1` vs. SDAM & writes | Health matches approved `DTD-DEC-A1`; SDAM `NOT_READY`; majority writes fail cleanly | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-06` | `DEC-01` §7.4, `F-05` | Inject transient commit error with `retryWrites=false` and `retryWrites=true` | `commitTransaction()` retries internally regardless of `retryWrites`; inner tx reads/writes NOT individually retried | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-07` | `REC-01`, `F-02` | Drop DB commit ack after Login commits on server | Commit-only retry (zero workflow rerun); if exhausted → `INDETERMINATE_PENDING`, sanitized `503`, zero JWT | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-08` | `DEC-12`, `F-06` | Inject `WriteConflict` in transaction body before commit | `abortTransaction()` called (active state); aggregate budget decremented (`max 2`); workflow retries cleanly | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-09` | `DEC-12`, `F-06` | Inject `UnknownTransactionCommitResult` on commit | Does NOT call `abortTransaction()`; retries ONLY `commitTransaction()` within aggregate budget & deadline | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-10` | `DEC-12`, `F-05` | Trigger 1 body `TransientTransactionError` + 2 commit `UnknownTransactionCommitResult` | Stops after `2` aggregate app retries (NOT `4`); sanitized `503`, zero JWT | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-11` | `REC-02`, `F-09` | Commit Login (`>= 128`-bit key), drop HTTP response, retry with same key + principal + context | Converges on single logical Login; `1` `refresh_sessions` & `1` `tokenFamilyId` | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-12` | `REC-11`, `F-03` | 3 concurrent Logins with identical key, principal & context | `ux_login_op_key` serializes; `1` Refresh Session / Token Family; zero duplicates | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-13` | `REC-12`, §9.1 | User B submits Login using User A's `X-Idempotency-Key` | Rejected safely; zero disclosure of User A state; User A record unchanged | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-14` | `REC-13`, §9.1 | Same user retries same key with different request context/payload | Rejected safely; AAD/context mismatch; zero disclosure; original record unchanged | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-15` | `REC-03`, `F-01`, `F-14` | Retry committed Login (`COMMITTED_RECOVERABLE`) with valid credentials + same key, then Refresh with `T0` | Returns same `T0` cookie + exact original `csrfToken` (from `refresh_sessions.csrfTokenEncrypted`) + fresh 15m JWT; first `T0` Refresh atomically transitions to `RETIRED_USED` & `$unset`s blob | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-16` | `REC-04`, §9.3 | Retry Login after `recoveryExpiresAt` | Fails closed; never reconstructs token from SHA-256 hash; triggers §10 Orphan Resolution | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-17` | `REC-04`, `REC-14`, §10 | Resolve committed orphan session via §10 | Atomically revokes orphaned `refresh_sessions` + `refresh_tokens`, sets `ORPHAN_RESOLVED`, logs audit, releases principal lock | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-18` | `REC-14`, `F-03` | Attempt new Login while prior unresolved operation exists | Blocked by `ux_login_op_active_principal` until prior operation conclusively resolves | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-19` | `REC-05`, `DEC-12` | Rotate `T1` → `T2` (commit succeeds), drop HTTP response | `T1='used'`, `T2='active'` in DB; zero premature `T2` claim | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-20` | `REC-06`–`07`, `DEC-12` | Retry Refresh with `T1` after `DTD-ADD-19`, then retry `T1` again | First retry triggers Reuse Detection → revokes family (incl. `T2`), clears `__Host-` cookie, `401`; second retry rejected | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-21` | `REC-01`, `DEC-12` | Inject commit failure on Login & Refresh | Zero JWT signed and zero `Set-Cookie` emitted without confirmed commit | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-22` | `REC-08`, `REC-10`, §12 | Run Login/Logout with retryable error then commit, and forced abort | Zero external notifications on retried attempts; atomic DB audit/Outbox committed iff tx commits; `0` duplicate `LOGOUT_REVOKED` | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-23` | `F-01` | Process crash mid-recovery response, restart, client retries with same key + credentials | Succeeds cleanly (no `DELIVERING` deadlock); same `T0` & `csrfToken` returned; zero duplicate session | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-24` | `F-01` | Sever TCP socket after cookie headers flushed (`res.on('finish')` fires), client retries | Blob NOT prematurely retired on `finish`; idempotent recovery succeeds within TTL; retired on first `T0` use or expiry | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-25` | `F-01` | Retry recovery up to `maxRecoveryDeliveries`, then exceed cap | Bounded retries return same `T0` (atomic `$inc`); exceeding cap fails closed & triggers orphan resolution | P1 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-26` | `F-03` | Concurrent Login for Principal A with `key2` while `key1` is active/recoverable | Rejected via `ux_login_op_active_principal` (`E11000`); zero duplicate session; zero disclosure | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-27` | `F-03` | Race orphan resolution for `key1` against new Login (`key2`) | Serialized atomically; `key2` succeeds ONLY after `key1` commits `ORPHAN_RESOLVED` | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-28` | **`F-11`** | **Symmetric Fencing — Prior Login Wins vs. Fencing Wins:** Run `F-11` fencing while prior Login is still open on `admin_users` | Case 1 (Prior Login wins): fencing loses `WriteConflict`, retries on fresh snapshot, observes & revokes committed session. Case 2 (Fencing wins): fencing commits `ABORTED_RESOLVED`, prior Login aborts with `WriteConflict` | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-29` | **`F-15`** | **KEK Rotation & State Enforcement:** Rotate `KEK-v1` (`ACTIVE` → `RETIRED`) to `KEK-v2` (`ACTIVE`), test `DISABLED` state | `DISABLED`/`RETIRED` keys cannot encrypt new records; `RETIRED` decrypts only unexpired blobs during grace window; `KEK-v2` encrypts new blobs | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-30` | Security Review | Flip 1 bit in AEAD ciphertext/tag or swap field boundary in length-prefixed AAD | `AES-256-GCM` 128-bit tag fails closed; zero plaintext returned; sanitized error & audit event | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-31` | `F-08`, **`F-15`** | Take backup while blob exists; logically `$unset` blob; then verify KEK destruction vs. backup | Live DB blob removed (logical deletion); backup ciphertext remains undecryptable ONLY after verified `DESTROYED` attestation across all copies | P1 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-32` | `F-06` | Inject commit-time `TransientTransactionError` (without `UnknownTransactionCommitResult`) | Wrapper does NOT call `abortTransaction()`; starts new tx attempt within aggregate budget | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-33` | `F-05` | Command/wire monitoring on `mongodb@7.9.0` during retryable commit errors | Verify exact wire attempts (`<= 3 × (maxAdaptiveRetries + 1)`) and clean deadline termination | P1 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-34` | `F-13` | Blackholed Primary during commit (`overallLoginDeadlineMS` + `socketTimeoutMS`) | Terminates cleanly within composite bound; transitions to `INDETERMINATE_PENDING`; sanitized `503`; zero JWT/Cookie | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-35` | **`F-11`** | **Fencing Loses First Attempt, Succeeds on Retry:** Inject `WriteConflict` on first fencing attempt | Fencing aborts, waits jittered backoff, obtains fresh snapshot, re-evaluates state, and succeeds on retry | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-36` | **`F-11`** | **Repeated Fencing Conflicts Exhaust Budget:** Inject persistent `WriteConflict` across `maxFencingRetries` | Retains `INDETERMINATE_PENDING` and principal lock; blocks new independent Login; zero JWT/Refresh Token issued | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-37` | **`F-12`** | **Crash After Claim / Before Tx Start:** Kill process immediately after claiming `IN_PROGRESS` | After `leaseExpiresAt`, recovery worker atomically increments `fencingGeneration`, runs `F-11`, resolves to `ABORTED_RESOLVED`, releases principal lock | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-38` | **`F-12`** | **Crash Mid-Transaction & Post-Commit Before State Update:** Kill process during tx and immediately after commit | Never deleted by timestamp alone; `F-11` fencing detects committed session (revokes → `ORPHAN_RESOLVED`) or fences aborted tx (`ABORTED_RESOLVED`) | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-39` | **`F-12`** | **Lease Expiration While Original Owner Still Active:** Pause original owner past `leaseExpiresAt`; recovery takes over (`gen=2`); old owner resumes | Old owner's conditional update (`gen=1`) matches `0` docs → aborts cleanly; zero duplicate session | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-40` | **`F-12`** | **Two Recovery Workers Racing:** Trigger 2 concurrent workers on expired `IN_PROGRESS` | Atomic `findOneAndUpdate` grants `gen++` to exactly ONE worker; loser exits cleanly | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-41` | **`F-12`** | **Recovery Worker Failure:** Kill recovery worker mid-fencing | State stays `INDETERMINATE_PENDING`; principal remains safely blocked until next lease expiry & successful recovery | P1 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-42` | **`F-13`** | **Primary Unavailable During Server Selection:** Partition Primary before Login | Fails within `serverSelectionTimeoutMS`; sanitized `503`; zero credentials issued | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-43` | **`F-13`** | **Pending Driver Op Beyond App Deadline & Post-Commit Deadline Expiry:** Delay response past `overallLoginDeadlineMS` (both pre-commit and post-commit before response) | Enforces `maxTimeMS`/`socketTimeoutMS` composite bound; post-commit timeout transitions to `INDETERMINATE_PENDING` without issuing credentials | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-44` | **`F-13`** | **Wall-Clock Bound Verification:** Measure p99 Login latency under injected commit blackhole | Respects configured composite bound (`overallLoginDeadlineMS + socketTimeoutMS` ceiling) cleanly within test environment | P1 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-45` | **`F-14`** | **Concurrent CSRF Recovery & First `T0` Use Race:** Race 2 recovery requests against each other, and race recovery against first Refresh (`T0`) | Concurrent recoveries return identical `(T0, original csrfToken)` bound to session; first `T0` Refresh atomically retires `COMMITTED_RECOVERABLE` → `RETIRED_USED`; late recovery fails closed | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-46` | **`F-14`** | **CSRF Cross-Session Isolation & Reload (`DEC-12 SEC-06`):** Present Session A's recovered `csrfToken` with Session B's cookie; reload page and call `GET /api/v1/auth/csrf` | Cross-session CSRF rejected (`403`); reload `GET /api/v1/auth/csrf` returns exact same `csrfToken` with `Cache-Control: no-store`; zero token in URLs/logs | P0 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-47` | **`F-15`** | **Verified KEK Destruction & Post-Destruction Decrypt:** Complete copy inventory, destroy `KEK-v1` via authorized KMS admin, attempt decrypt | Provider destruction attestation recorded; decryption fails permanently; audit metadata contains zero key/recovery secrets | P1 | `PENDING — NOT EXECUTED` | N/A |
| `DTD-ADD-48` | **`F-15`** | **Missing / Unverifiable Destruction Evidence:** Simulate missing KMS replica/backup purge attestation | Key remains `PENDING_DESTRUCTION` (never marked `DESTROYED`); cryptographic erasure NOT claimed; security alert raised | P1 | `PENDING — NOT EXECUTED` | N/A |

---

## 18. Technical References & Open Decisions

### 18.1 Verified Technical References
- **MongoDB Node.js Driver `v7.9.0` Source** (`https://github.com/mongodb/node-mongodb-native/tree/v7.9.0` — verified locally in `node_modules/mongodb/src/`):
  - `src/sessions.ts`: L64, L96, L144, L428–L432 (`@deprecated timeoutMS` no-op); L430–L552 (`commitTransaction` `maxAttempts`, SPEC-1185, unconditional `finally` `TRANSACTION_COMMITTED`); L562–L639 (`abortTransaction`).
  - `src/connection_string.ts`: L889 (`connectTimeoutMS`), L977–L980 (`maxAdaptiveRetries` default `2`), L1185 (`serverSelectionTimeoutMS`), L1192 (`socketTimeoutMS`), L1239 (`timeoutMS`), L1334 (`wtimeoutMS`).
  - `src/mongo_client.ts`: L417 (`MongoClientEvents` public SDAM events), L456–L459 (`@internal topology`).
- **MongoDB Official Manual:** `core/transactions-in-applications/`, `core/retryable-writes/`, `core/retryable-reads/`, `core/replica-set-elections/`, `core/replica-set-write-concern/`, `core/index-partial/` (`$in` supported in MongoDB 5.0+ partial unique indexes).
- **Cryptography:** NIST SP 800-38D (AES-GCM 96-bit IV & 128-bit auth tag).

### 18.2 Open Decisions Requiring Formal Approval (`TBD`)
- **`DTD-DEC-A1` (PO + Outsourcing):** `GET /api/v1/health` `ping` `readPreference` (`primaryPreferred` vs. `primary`).
- **`DTD-DEC-B1` / `B2` / `B3` / `B4` (BE Lead + Outsourcing):** Exact `overallLoginDeadlineMS` (candidate `15s`), `maxTimeMS` / `transactionLifetimeLimitSeconds` alignment, `maxFencingRetries` (candidate `2`) + `fencingDeadlineMS` (candidate `15s`), and `loginLeaseDurationMS` (candidate `25s`) / `recoveryLeaseDurationMS` (candidate `20s`).
- **`DTD-DEC-C1` / `C2` / `C3` (PO + Security Lead):** Ephemeral recovery TTL (`60`–`120s`) + KEK destruction schedule (`C1`) **vs.** zero-encrypted-blob fail-closed-only option (`C2`); `>= 128`-bit CSPRNG key vs. `122`-bit UUIDv4 (`C3`).

---

## 19. Implementation Readiness Assessment

| Governance Gate | Current Status |
|---|---|
| **1. Technical Specification Review** | **`DRAFT — PENDING FINAL TECHNICAL REVIEW`** *(Author self-review completed; formal Independent Final Technical Review pending)* |
| **2. Project Owner Approval** | **`PENDING`** *(NOT APPROVED)* |
| **3. Infrastructure Dependencies** | **`UNRESOLVED`** (`13` consolidated `INF-01`–`INF-13` `TBD` items in §15) |
| **4. Test Execution** | **`PENDING — NOT EXECUTED`** (`48/48` Addendum tests, `14/14` `DEC-01` tests, `35/35` `DEC-12` tests) |
| **5. Formal Implementation Authorization** | **`BLOCKED`** *(Not Granted)* |

---

## 20. Approval Section

> All checkboxes and approval fields below remain **unfilled** pending Formal Independent Final Technical Review and Project Owner Approval.

- [ ] **Formal Independent Final Technical Review Completed:** Verified `F-01`–`F-15` resolutions, `mongodb@7.9.0` source accuracy, baseline compliance, and security controls.
- [ ] **Project Owner Formal Approval Recorded:** Explicit Project Owner approval of `ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001` (`v0.3`) and `DTD-DEC-*` options (separate from Implementation Authorization).
- **Approved Version:** `TBD`
- **Approval Status:** `PENDING`
- **Approver:** `Project Owner`
- **Approval Date:** `TBD`
