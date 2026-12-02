# ONMATCH Phase 4 — Controlled Detailed Technical Design (DTD) Addendum 001

## 1. Document Metadata

- **Document ID:** `ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001`
- **Document Title:** Controlled DTD Addendum 001 — Health vs. Topology-Based Readiness Indicator, MongoDB Node.js Driver `7.9.0` Commit Retry & Timeout Semantics, and Principal-Serialized Login Recovery, Fencing & Key Lifecycle
- **Version:** `0.4` *(Historical `v0.3` preserved untouched at [ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001.md](./ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001.md))*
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
| `0.1` | `2026-12-01` | Backend & Database Architecture Team | Initial Controlled DTD Addendum covering Scope A (Health vs. Readiness), Scope B (`mongodb@7.9.0` Core API Commit Retry Semantics), and Scope C (Login Secure Response Recovery, Orphan-Session Resolution, and Refresh Fail-Closed Preservation); 22-case Test Matrix (`PENDING — NOT EXECUTED`). | `DRAFT — PENDING FINAL TECHNICAL REVIEW (NOT APPROVED)` |
| `0.2` | `2026-12-01` | Backend & Database Architecture Team | Consolidated Technical Remediation (`F-01`–`F-10`): idempotent Login delivery state machine (`F-01`), Scenario A resolution (`F-02`), principal-wide Login serialization (`F-03`), 5-level Health/Readiness taxonomy with public SDAM events (`F-04`), single aggregate `DEC-12` `max 2` app retry budget (`F-05`), `v7.9.0` `commitTransaction()` error state machine (`F-06`), `ping` read-preference matrix (`F-07`), Logical Deletion vs. Cryptographic Erasure (`F-08`), `>= 128`-bit CSPRNG vs. `122`-bit UUIDv4 (`F-09`), `^7.9.0` semver vs. lockfile `7.9.0` + `npm ci` (`F-10`); 34-case Test Matrix. | `DRAFT — PENDING FINAL TECHNICAL REVIEW (NOT APPROVED)` |
| `0.3` | `2026-12-01` | Backend & Database Architecture Team | One-Pass Remediation (`F-11`–`F-15`): symmetric fencing retries (`F-11`), lease/owner-token/`fencingGeneration` stale `IN_PROGRESS` recovery (`F-12`), `mongodb@7.9.0` `@deprecated timeoutMS` composite deadline (`F-13`), `DEC-12 SEC-06` CSRF recovery lifecycle (`F-14`), 5-state KEK cryptographic erasure lifecycle (`F-15`); 48-case Test Matrix. *(Preserved untouched as historical baseline.)* | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |
| `0.4` | `2026-12-01` | Backend & Database Architecture Team | Comprehensive Technical Remediation (`F-12`, `F-13`, `F-14` + Revalidation of `F-11`, `F-15`): defined complete concurrency-safe lease takeover protocol including takeover `WriteConflict` bounded retries (`maxTakeoverRetries = 2` = `1` initial + `2` retries = `3` max attempts), ambiguous acquisition re-read verification, atomic stale-owner fencing, and complete normative state transition table (`F-12`); reclassified `overallLoginDeadlineMS` (`15s` candidate) honestly as a **Cooperative Application Target Budget with Documented Bounded Overrun** (not a hard 15s deadline), built stage-by-stage timeout budget, corrected `startTransaction({ maxCommitTimeMS })` vs. per-command `maxTimeMS` per `mongodb@7.9.0` `src/transactions.ts` L107–L109 & `src/operations/command.ts` L142–L143, and separated all 7 retry/timeout concepts (`F-13`); analyzed exact 4-step CSRF recovery vs. first-use HTTP delivery race, specified versioned claim + `DEC-12 SEC-05` client single-flight/cross-tab coordination + fail-closed Reuse Detection fallback without claiming HTTP delivery ordering proof (`F-14`); clarified `maxFencingRetries = 2` unambiguously as `2` retries after `1` initial attempt (`3` total attempts) (`F-11`); revalidated 5-state KEK lifecycle covering all 7 copy/escrow/DR/cache locations and kept `INF-13` & Production Security Sign-off blocked (`F-15`); upgraded Test Matrix to `57` cases (`DTD-ADD-01`–`DTD-ADD-57`) with DB/API/Security expected outcomes, all `PENDING — NOT EXECUTED`. | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |

---

## 3. Governance Status

> [!IMPORTANT]
> **Governance Notice:** This Controlled DTD Addendum is a **DRAFT** (`DRAFT — PENDING FINAL TECHNICAL REVIEW`). Three separate governance gates remain open: **(1) Formal Independent Final Technical Review**, **(2) Project Owner Approval**, and **(3) Formal Implementation Authorization**. A Technical Review `PASS` does **NOT** grant Project Owner Approval or Implementation Authorization. This document does **NOT** modify any approved baseline, does **NOT** introduce new public endpoints without approval, does **NOT** select a cloud/KMS/hosting provider, and does **NOT** introduce Docker or automated production deployment. All `57` test cases in §17 remain **`PENDING — NOT EXECUTED`**.

---

## 4. Purpose and Scope

Specifies implementation-level technical contracts deferred by `DEC-01 v1.1` and `DEC-12 v0.5` across three scopes without altering any approved baseline:
1. **Scope A (§7):** Five-level Health vs. Topology-Based Readiness Indicator & `GET /api/v1/health` (`FR-039`, `AC-12`) `ping` read-preference contract.
2. **Scope B (§8):** `mongodb@7.9.0` Core Transaction API retry semantics, single aggregate `DEC-12` `max 2` application retry budget, commit error state machine, and cooperative end-to-end timeout budget (`F-13`).
3. **Scope C (§9–§11):** Principal-serialized Login idempotency, concurrency-safe lease takeover & stale-owner fencing (`F-12`), symmetric fencing resolution (`F-11`), CSRF recovery & HTTP race protocol aligned with `DEC-12 SEC-06` (`F-14`), 5-state KEK cryptographic erasure lifecycle (`F-15`), and Refresh fail-closed Reuse Detection preservation.

---

## 5. Approved Baseline References (Verified Untouched / Immutable)

| Document ID / File | Version | Status in Repository | Key Baselines Preserved |
|---|---|---|---|
| [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) | `0.5` | `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) | `FR-039`, `FR-040`, `NFR-001`, `NFR-002`, `NFR-018`–`NFR-022`, `AC-11`, `AC-12` |
| [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) | `0.1` | `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) | Admin UI gate & clarification baseline |
| [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](../architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) | `0.1` | `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) | §5.2 Backend DB isolation, §6.3 `GET /api/v1/health` (`ping`, `200`/`503`), §11.3–§11.4 Outsourcing boundary |
| [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](./ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) | `0.1` | `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) | §9.1 `#1` `GET /api/v1/health`, §10.2 `503 SERVICE_UNAVAILABLE`, §10.3 Non-SPA-fallback |
| [ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md](../decisions/ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md) | `0.1` | Business Confirmed (`2026-11-30`, Impl Blocked) | `Option A — Local Email + Password` |
| [ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md](../decisions/ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md) | `0.1` | Business Confirmed (`2026-11-30`, Impl Blocked) | `Option A — Single Admin` |
| [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) | `0.5` | `APPROVED — PROJECT OWNER APPROVED` (`2026-12-01`) | `RS256` 15m Access Token (`+30s` leeway), 7d non-sliding Refresh Token, `__Host-` `Secure` `HttpOnly` `SameSite=Strict`, `SEC-04`/`SEC-05`/`SEC-06` (`csrfTokenEncrypted` + `GET /api/v1/auth/csrf` + `BroadcastChannel`), `Origin`/`Referer`, `max 2` app retries, Path A ACID `admin_users` `IV-01`, Reuse Detection, `SEC-09` audit |
| [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md) | `1.1` | Project Owner Approved (`2026-12-01`) *(on-disk header kept read-only)* | 3-node RS (`1` Primary + `2` Secondaries), Core Transaction API, `snapshot`/`majority`/`primary`, Keyfile YAML rotation, `mongodump --oplog` / `mongorestore --oplogReplay`, `DEC01-REC-01`–`DEC01-REC-14` |
| [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) | Phase 4.1 | Committed Reference | Local MongoDB `8.2.0`, `mongodb ^7.9.0` |

---

## 6. Terminology & Retry Count Convention

- **Unambiguous Retry Terminology:** Throughout this Addendum, **`max N retries`** strictly means **`N` retry attempts after `1` initial attempt = `N + 1` maximum total attempts** (e.g., `max 2 retries` = `1` initial attempt + up to `2` retries = **`3` maximum total attempts**).
- **Cooperative Application Target Budget:** An application-checked time budget (`remainingMS = deadline - Date.now()`) enforced before starting each operation or retry; because `mongodb@7.9.0` lacks a functional hard CSOT cutoff, an already in-flight socket wait may overrun up to `socketTimeoutMS`.
- **Fencing Generation (`fencingGeneration`):** Monotonically increasing `Int64` incremented atomically on every lease takeover; every state-mutating write checks `(leaseOwnerId, fencingGeneration)` atomically.
- **Logical Deletion vs. Cryptographic Erasure:** `$unset`/TTL removes live ciphertext only; **Cryptographic Erasure** requires verified `DESTROYED` state of the wrapping KEK across all copies (KMS, replicas, backups, escrow, exported material, caches, DR copies).

---

## 7. Scope A — Health Check vs. Topology-Based Readiness Indicator (`F-04`, `F-07`)

### 7.1 Five-Level Health & Readiness Taxonomy

| Level | Concept | Signal & Provenance | Proves Majority Write Succeeds? |
|---|---|---|---|
| **1** | **Application Liveness** | Express 5 HTTP handler executes *(App Design)* | **No** |
| **2** | **MongoDB Connectivity (`FR-039`)** | Bounded `db.command({ ping: 1 })` succeeds *(Approved Baseline)* | **No** |
| **3** | **Primary Availability** | Public SDAM events report `TopologyType.ReplicaSetWithPrimary` *(Verified `mongodb@7.9.0` `src/mongo_client.ts` L417)* | **No** |
| **4** | **Replica Set Topology / Quorum Indicator** | Public SDAM events (`topologyDescriptionChanged`, `serverDescriptionChanged`) report `RSPrimary` + reachable `RSSecondary` count *(`client.topology` is `@internal` L456–L459 and MUST NOT be used; `hello`/SDAM does not expose full `members[i].votes`)* | **No** — strictly a **Topology-Based Readiness Indicator** |
| **5** | **Actual Majority Write Acknowledgement** | Live write/transaction commits with `writeConcern: { w: "majority" }` *(Verified MongoDB Server Behavior)* | **Yes** (never via synthetic Production writes without separate approval) |

### 7.2 Approved Public `GET /api/v1/health` Contract (`F-07`)
Preserves `FR-039`, `AC-12`, `Solution Architecture v0.1` (§6.3, §11.3), and `DTD v0.1` (§9.1 `#1`, §10.2) unchanged — no new public endpoint is introduced. Open decision **`DTD-DEC-A1`** selects `ping` `readPreference`:
- **Option A1-1 (`readPreference: 'primaryPreferred'`):** Pure connectivity — `200` during transient election or quorum loss if a Secondary is reachable; `503` on complete MongoDB connectivity loss.
- **Option A1-2 (`readPreference: 'primary'` — Driver Default):** Primary connectivity — `503` during quorum loss or election exceeding bounded `ping` timeout (`2–3s`); `503` on complete connectivity loss.
- Under **neither** option does `GET /api/v1/health` prove majority-write readiness.

---

## 8. Scope B — MongoDB Node.js Driver `7.9.0` Commit Retry & Timeout Semantics (`F-05`, `F-06`, `F-10`, `F-13`)

### 8.1 Dependency Range vs. Lockfile Resolution (`F-10`)
- **`package.json`:** `"mongodb": "^7.9.0"` *(caret semver range — NOT an exact version pin)*.
- **`package-lock.json`:** Resolved **`7.9.0`** (`https://registry.npmjs.org/mongodb/-/mongodb-7.9.0.tgz`).
- **Build & Upgrade Policy:** CI and Outsourcing handover MUST run **`npm ci`** to install exact `7.9.0`. Any upgrade within `^7.9.0` requires re-verifying `src/sessions.ts` & `src/transactions.ts` and re-running §17 driver tests.

### 8.2 Verified `mongodb@7.9.0` Source Behavior (`https://github.com/mongodb/node-mongodb-native/tree/v7.9.0`)
1. **`src/connection_string.ts` (L889, L977–L980, L1185, L1192, L1239, L1334):** `maxAdaptiveRetries` defaults to `2` (`uint`); per-stage options `connectTimeoutMS`, `serverSelectionTimeoutMS`, `socketTimeoutMS`, `wtimeoutMS` are supported.
2. **`src/mongo_client.ts` (L417, L456–L459):** `client.topology` is `@internal`; `MongoClientEvents` is the public SDAM API.
3. **`src/transactions.ts` (L107–L109):** `startTransaction(options)` reads **`options.maxCommitTimeMS`** and assigns `this.options.maxTimeMS = options.maxCommitTimeMS` *(passing `maxTimeMS` directly into `startTransaction()` is ignored!)*.
4. **`src/operations/command.ts` (L39–L41, L142–L143):** Individual CRUD operations accept per-operation `options.maxTimeMS`, which sets `command.maxTimeMS` on that server command.
5. **`src/sessions.ts` (L64, L96, L144, L428–L432):** `@deprecated timeoutMS has no effect and will be removed in a future release.`
6. **`src/sessions.ts` — `commitTransaction()` (L430–L552):** Propagates `this.transaction.options.maxTimeMS` (from `maxCommitTimeMS`) onto `commitTransaction` command (L484–L486); sets `operation.maxAttempts = maxAdaptiveRetries + 1` (default `3`, L497); on `isRetryableWriteError`, applies SPEC-1185 (`w: 'majority'`, `wtimeoutMS: 10000`), unpins session, and retries internally up to `remainingAttempts` regardless of `retryWrites` (L506–L538); unconditionally transitions `TxnState.TRANSACTION_COMMITTED` in `finally` even on throw (L549–L551).
7. **`src/sessions.ts` — `abortTransaction()` (L562–L639):** Throws `MongoTransactionError` if called in `TRANSACTION_COMMITTED` state (L577–L584); executes `1` initial + up to `1` internal retry (`2` max wire attempts) on `isRetryableWriteError` regardless of `retryWrites` (L607–L630).

### 8.3 Seven-Way Retry & Timeout Distinction & Commit Error State Machine (`F-05`, `F-06`, `F-13`)
The Backend strictly separates **(1) Application-level retries**, **(2) Driver-internal commit/abort retries**, **(3) Transaction callback/workflow execution**, **(4) Commit-only retry**, **(5) Server-side execution timeout (`maxTimeMS` / `maxCommitTimeMS` / `wtimeoutMS` / `transactionLifetimeLimitSeconds`)**, **(6) Client-side waiting timeout (`connectTimeoutMS` / `serverSelectionTimeoutMS` / `socketTimeoutMS`)**, and **(7) Indeterminate commit outcome**:
- **Single Aggregate Application Retry Budget (`DEC-12 v0.5`):** **`max 2` application retries** (`1` initial + up to `2` retries = **`3` max application attempts**) shared across outer `TransientTransactionError` retries and inner `UnknownTransactionCommitResult` commit retries (never `2 + 2 = 4`).
- **Wire-Attempt Multiplication:** Up to `3` app `commitTransaction()` calls × `3` driver attempts (`maxAdaptiveRetries + 1`) = up to **`9` wire commit attempts**, bounded by the cooperative timeout budget (§8.4).
- **Commit Error State Machine:**
  - *Body `TransientTransactionError`* (`TRANSACTION_IN_PROGRESS`): call `abortTransaction()` (guarded by `session.inTransaction()`), decrement aggregate budget, start fresh tx (`startTransaction()`).
  - *Commit-Time `TransientTransactionError` without `UnknownTransactionCommitResult`* (`TRANSACTION_COMMITTED` via `finally` L550): **do NOT call `abortTransaction()`**; decrement aggregate budget, start fresh tx (`startTransaction()`).
  - *`UnknownTransactionCommitResult`* (`TRANSACTION_COMMITTED`): **do NOT call `abortTransaction()`**, **never** rerun callback; decrement aggregate budget, retry **only `commitTransaction()`**.
  - *Exhausted / Indeterminate:* **do NOT call `abortTransaction()`**, issue zero JWT/Cookie, transition to `INDETERMINATE_PENDING`, return sanitized `503`.

### 8.4 Exact Timeout Semantics & Cooperative End-to-End Budget (`F-13`)

> [!WARNING]
> **Explicit Non-Guarantee of Hard 15-Second Cutoff:** Because `timeoutMS` is deprecated and has **no effect** in `mongodb@7.9.0`, **`overallLoginDeadlineMS` (`15,000 ms` candidate, `DTD-DEC-B1`) is a Cooperative Application Target Budget with a Documented Bounded Overrun — NOT a hard end-to-end wall-clock deadline.** An already in-flight network socket call can overrun `overallLoginDeadlineMS` by up to `socketTimeoutMS` (candidate `8,000 ms`). Retries MUST NEVER restart the full budget.

#### A. Per-Control Timeout Semantics Matrix

| Control | Enforced By | Operation Bounded | Includes Conn / Selection / Socket / Server / Response? | Applies Inside Tx? | Can Be Exceeded Across Retries/Sequential Ops? | Expiry Behavior |
|---|---|---|---|---|---|---|
| **`connectTimeoutMS`** *(cand. `5s`, `TBD`)* | Driver | TCP + TLS handshake only | Conn only | No (pool connect) | Yes (per new socket) | `MongoNetworkTimeoutError` |
| **`serverSelectionTimeoutMS`** *(cand. `5s`, `TBD`)* | Driver | Finding eligible `RSPrimary` | Server selection only | Yes (before first tx cmd & unpinned commit retry) | Yes (per selection) | `ServerSelectionTimeoutError` |
| **`socketTimeoutMS`** *(cand. `8s`, `TBD`)* | Driver | Silence on an active socket after write | Socket wait only (NOT end-to-end request) | Yes (per wire command) | Yes (per wire attempt) | Closes socket; `MongoNetworkTimeoutError` → `UnknownTransactionCommitResult` on commit! |
| **`maxTimeMS`** *(per-command option)* | MongoDB Server | Server execution of that single CRUD command (`command.ts` L142) | Server execution only (NOT client TCP blackhole) | Yes (individual inner CRUD cmds; capped by server tx lifetime) | Yes (per command) | `MaxTimeMSExpired` (aborts tx) |
| **`maxCommitTimeMS`** *(`startTransaction` option)* | MongoDB Server | Server execution of `commitTransaction` ONLY (`transactions.ts` L108 → `sessions.ts` L485) | Server commit execution only | Commit command only | Yes (per commit attempt) | `MaxTimeMSExpired` → `UnknownTransactionCommitResult` |
| **`wtimeoutMS`** *(`writeConcern`)* | MongoDB Server | Server majority replication wait on commit (`sessions.ts` L478, L513 default `10s`) | Replication wait only (NOT full Login workflow) | Commit command only | Yes (per commit retry) | `WriteConcernError` (commit succeeded on Primary, replication unconfirmed!) |
| **`transactionLifetimeLimitSeconds`** *(Server param, default `60s`)* | MongoDB Server | Total open lifespan of one server-side transaction | Server tx lifecycle | Entire server tx | No (hard server cap per tx) | Server aborts tx (`NoSuchTransaction`) |
| **`timeoutMS`** *(Deprecated in `v7.9.0`)* | **None** | **No effect** (`sessions.ts` L431) | None | No | N/A | **MUST NOT be used** |

#### B. Stage-by-Stage Cooperative Login Timeout Budget (`overallLoginDeadlineMS = 15,000 ms` Candidate, `TBD`)
Compute once at request entry: `deadlineEpochMS = Date.now() + overallLoginDeadlineMS`. Before **every** stage and **every** retry, compute `remainingMS = deadlineEpochMS - Date.now()`. If `remainingMS <= minOpFloorMS` (`500 ms`), stop immediately without issuing further DB calls:

| Workflow Stage | Budget Allocation Rule |
|---|---|
| 1. Request Validation, CSRF/Origin Check & Password Verification | Consumes from shared `deadlineEpochMS` (target `< 500 ms`) |
| 2. Idempotency Lookup (`login_operations` primary read) | `maxTimeMS: Math.min(remainingMS, 2000)` |
| 3. Lease Acquisition / Takeover (`§9.2`) | Bounded by `Math.min(remainingMS, takeoverDeadlineMS)` |
| 4. Login ACID Transaction Inner CRUD (`admin_users`, `refresh_sessions`, `refresh_tokens`, `login_operations`, `audit`) | Per-command `maxTimeMS: Math.max(500, remainingMS)` |
| 5. `commitTransaction()` (Initial + Aggregate Retries) | `startTransaction({ maxCommitTimeMS: Math.max(500, remainingMS) })`; `wtimeoutMS: Math.min(remainingMS, 10000)` |
| 6. Fencing / Orphan Resolution (`§10.1`) | Uses remaining budget (or separate `fencingDeadlineMS` for async sweeper) |
| 7. Post-Commit JWT Signing & HTTP Response Construction | Strictly after confirmed commit; `< 100 ms` |

- **Failure Handling Matrix (`F-13` §4.F):**
  - *Deadline expires before tx start:* Do not start tx; release `IN_PROGRESS` lease cleanly (if owned) or fail closed; return sanitized `503`.
  - *Deadline expires during tx body (before commit):* Call `abortTransaction()` (if `session.inTransaction()`), mark `ABORTED_RESOLVED` (owner+gen verified), return sanitized `503`.
  - *Socket timeout / `wtimeoutMS` / `maxCommitTimeMS` / deadline expiry during `commitTransaction()`:* **Outcome is INDETERMINATE** — transition to `INDETERMINATE_PENDING`, **never** issue JWT/Refresh Cookie, return sanitized `503` (never create a second session!).
  - *Server selection failure:* Fail within `serverSelectionTimeoutMS` → sanitized `503` (zero credentials issued).
  - *Driver retry consumes remaining budget:* Next `remainingMS <= 500 ms` check halts further app retries immediately → `INDETERMINATE_PENDING` + sanitized `503`.
  - *Reverse Proxy Alignment (`INF-12` `TBD`):* Reverse-proxy upstream timeout should exceed `overallLoginDeadlineMS + socketTimeoutMS` (`>= 25s` candidate). A proxy `504` MUST NEVER be interpreted by the Client as proof of transaction abort.

---

## 9. Scope C — Lease Takeover, Principal Serialization, CSRF Recovery & KEK Lifecycle (`F-01`, `F-03`, `F-08`, `F-09`, `F-12`, `F-14`, `F-15`)

### 9.1 Idempotency Key Entropy & Principal-Wide Indexes (`F-03`, `F-09`)
- **Entropy (`F-09`):** Require CSPRNG `X-Idempotency-Key` with **`>= 128` random bits** (`16`–`32` random bytes base64url/hex). *(UUIDv4 has **`122` random bits**, requiring explicit `DTD-DEC-C3` approval if chosen.)*
- **`login_operations` Indexes (MongoDB 5.0+ `$in` Partial Unique Index Verified Compatible with Local MongoDB `8.2.0`):**
  1. `ux_login_op_key`: `{ idempotencyKeyHash: 1 }` (`unique: true`).
  2. `ux_login_op_active_principal`: `{ principalBindingHash: 1 }` (`unique: true`, `partialFilterExpression: { state: { $in: ["IN_PROGRESS", "INDETERMINATE_PENDING", "COMMITTED_RECOVERABLE"] } }`).
- **Authoritative Fields:** `{ _id, idempotencyKeyHash, principalBindingHash, requestContextHash, state, leaseOwnerId, fencingGeneration (Int64), leaseExpiresAt (UTC), sessionId, tokenFamilyId, encryptedRecoveryBlob, wrappedDek, keyId, recoveryCount, recoveryExpiresAt (UTC), createdAt, resolvedAt, expiresAt }`. All timestamps use server UTC clock only.

### 9.2 Concurrency-Safe Lease Takeover & Fencing Protocol (`F-12`)

#### A. Lease Acquisition & Ambiguous Result Verification
- **Initial Claim (New Login):** Atomic `insertOne` into `login_operations` with `{ state: "IN_PROGRESS", leaseOwnerId: workerId, fencingGeneration: 1, leaseExpiresAt: now + loginLeaseDurationMS }` (`writeConcern: { w: 'majority' }`). `E11000` on `ux_login_op_key` triggers same-key classification; `E11000` on `ux_login_op_active_principal` checks whether existing record is expired-lease eligible for takeover or actively owned (if active → sanitized `409`/`503`).
- **Stale Lease Takeover Eligibility:** ONLY when `state ∈ ["IN_PROGRESS", "INDETERMINATE_PENDING"]` AND `leaseExpiresAt <= now` (server UTC).
- **Atomic Takeover Write:**
  ```js
  login_operations.findOneAndUpdate(
    { _id: opId, state: { $in: ["IN_PROGRESS", "INDETERMINATE_PENDING"] }, leaseExpiresAt: { $lte: now } },
    { $set: { state: "INDETERMINATE_PENDING", leaseOwnerId: recoveryWorkerId, leaseExpiresAt: now + recoveryLeaseDurationMS }, $inc: { fencingGeneration: 1 } },
    { returnDocument: "after", writeConcern: { w: "majority" } }
  )
  ```
- **Proving Ownership & Handling Ambiguous Acquisition:** A worker proves ownership ONLY when `findOneAndUpdate` returns a non-null document with `doc.leaseOwnerId === recoveryWorkerId` (capturing `myGen = doc.fencingGeneration`). If `findOneAndUpdate` throws a network/timeout/ambiguous error, the worker MUST **NOT** assume ownership — it performs a **fresh `readPreference: 'primary', readConcern: 'majority'` read** of `_id: opId`: if `doc.leaseOwnerId === recoveryWorkerId` and `doc.leaseExpiresAt > now`, ownership succeeded (`myGen = doc.fencingGeneration`); otherwise follow Takeover Conflict rules below.

#### B. Takeover `WriteConflict` & Concurrency Handling
`findOneAndUpdate` on `login_operations` **CAN** encounter `WriteConflict` when another concurrent transaction modifies the same document!

| Takeover Conflict Condition | Retryable? | Required Behavior |
|---|---|---|
| **`WriteConflict` / `TransientTransactionError`** | **Yes** | Perform fresh primary majority read to re-verify eligibility (`leaseExpiresAt <= now` and non-terminal state); retry takeover up to **`maxTakeoverRetries = 2`** (`1` initial + `2` retries = **`3` max attempts**) within **`takeoverDeadlineMS`** (`5,000 ms` candidate, `DTD-DEC-B5`) and remaining overall budget. |
| **Concurrent Lease Renewal** *(fresh read shows `leaseExpiresAt > now`, same owner)* | **No** | Original owner is still alive; abort takeover immediately; return sanitized `409`/`503`. |
| **Concurrent Login Completion** *(fresh read shows `COMMITTED_RECOVERABLE` or terminal state)* | **No** | Stop takeover immediately; if same key + `COMMITTED_RECOVERABLE`, route to §9.3 recovery; if terminal, permit new Login with new key. |
| **Concurrent Takeover by Another Recovery Worker** *(fresh read shows `leaseOwnerId !== self`, higher `fencingGeneration`, `leaseExpiresAt > now`)* | **No** | Another worker won ownership; exit cleanly without mutating state. |
| **Ambiguous DB Result** | **Verify First** | Primary majority read to check `leaseOwnerId === self`; if not owned and still eligible, consume 1 takeover retry within budget. |
| **Takeover Retry / Deadline Exhaustion** | **Stop** | Worker MUST NOT proceed without confirmed ownership; principal remains safely blocked (`IN_PROGRESS`/`INDETERMINATE_PENDING`) for next cycle; return sanitized `503`. |

#### C. Stale Owner Protection & Lease Expiry During In-Flight Operations
- **Mandatory Atomic Fencing Filter:** **Every** state-changing write on `login_operations` (completion, renewal, abort, orphan resolution) MUST atomically match `{ _id: opId, leaseOwnerId: myWorkerId, fencingGeneration: myGen, state: { $nin: ["RETIRED_USED", "ORPHAN_RESOLVED", "ABORTED_RESOLVED"] } }`.
- **In-Flight Lease Expiry / Delayed Write / Renewal Crash:**
  - *Lease expiry alone NEVER proves the old worker stopped.* If the old worker finishes or its delayed DB write arrives after a recovery worker incremented `fencingGeneration`, the old worker's conditional filter matches `0` documents → **aborts its transaction cleanly** (zero overwrite of newer generation, zero duplicate session, zero reversal of terminal state).
  - *Crash immediately before lease renewal:* Lease expires → next worker takes over (`gen++`) → runs `F-11` fencing.
  - *Crash immediately after lease renewal:* Extended lease expires after `recoveryLeaseDurationMS` → next worker takes over (`gen++`) → runs `F-11` fencing. No permanent `IN_PROGRESS` lock is possible!

#### D. Complete Normative Login Operation State Transition Table (`F-12`)

| From State | Trigger / Actor | Atomic Preconditions | Atomic DB Write | Next State | Failure Behavior |
|---|---|---|---|---|---|
| *(none)* | New Login (`ownerId`) | No active `ux_login_op_key` or `ux_login_op_active_principal` | `insertOne` (`gen=1`, `leaseExpiresAt`) | `IN_PROGRESS` | `E11000` → classify same-key vs. active-principal (`409`/`503`) |
| `IN_PROGRESS` | Login ACID Tx Commits (`ownerId`, `gen=1`) | `admin_users` active (`IV-01`) + `login_operations` matches `(ownerId, gen=1, IN_PROGRESS)` | Commit `admin_users` + `refresh_sessions` + `refresh_tokens` + `login_operations` (`COMMITTED_RECOVERABLE`, AEAD blob) + audit | `COMMITTED_RECOVERABLE` | `0` match (stale gen) → abort tx; `UnknownTransactionCommitResult` → `INDETERMINATE_PENDING` |
| `IN_PROGRESS` | Pre-Commit Auth Fail / Confirmed Body Abort (`ownerId`, `gen=1`) | Matches `(ownerId, gen=1, IN_PROGRESS)` | `$set: { state: 'ABORTED_RESOLVED', resolvedAt: now }` | `ABORTED_RESOLVED` | `0` match → exit (ownership already lost) |
| `IN_PROGRESS` | Commit Ack Lost (`ownerId`) OR Expired Lease Takeover (`recoveryWorker`) | `leaseExpiresAt <= now` (on takeover) | Takeover: `$set: { state: 'INDETERMINATE_PENDING', leaseOwnerId, leaseExpiresAt }, $inc: { fencingGeneration: 1 }` | `INDETERMINATE_PENDING` | `WriteConflict` → §9.2.B bounded retry; exhausted → stay blocked (`503`) |
| `INDETERMINATE_PENDING` | `F-11` Fencing Finds Committed Session Within TTL (Authorized Recovery) | Matches `(recoveryWorker, gen)` + `admin_users` fencing write | Commit `state: 'COMMITTED_RECOVERABLE'` | `COMMITTED_RECOVERABLE` | Conflict → `F-11` retry; exhausted → remain `INDETERMINATE_PENDING` |
| `INDETERMINATE_PENDING` | `F-11` Fencing Finds Expired/Orphan Session | Matches `(recoveryWorker, gen)` + `admin_users` fencing write | Atomically revoke `refresh_sessions` + `refresh_tokens`, `$set: { state: 'ORPHAN_RESOLVED' }`, `$unset` blob, audit | `ORPHAN_RESOLVED` | Conflict → `F-11` retry; exhausted → remain `INDETERMINATE_PENDING` |
| `INDETERMINATE_PENDING` | `F-11` Fencing Commits With No Session Present | Matches `(recoveryWorker, gen)` + `admin_users` fencing write | `$set: { state: 'ABORTED_RESOLVED' }`, `$unset` blob, audit | `ABORTED_RESOLVED` | Conflict → `F-11` retry; exhausted → remain `INDETERMINATE_PENDING` |
| `COMMITTED_RECOVERABLE` | Authorized Recovery Retry | `now < recoveryExpiresAt`, `recoveryCount < max`, credentials + AAD valid, `T0` still `'active'` | Atomic `$inc: { recoveryCount: 1 }` | `COMMITTED_RECOVERABLE` | Cap/TTL exceeded → trigger `ORPHAN_RESOLVED` |
| `COMMITTED_RECOVERABLE` | First Valid `T0` Use (Refresh / Logout) | Inside Refresh/Logout ACID tx (`sessionId`, `COMMITTED_RECOVERABLE`) | `$set: { state: 'RETIRED_USED', resolvedAt: now }, $unset: { encryptedRecoveryBlob, wrappedDek }` | `RETIRED_USED` | Tx abort → remains `COMMITTED_RECOVERABLE` |
| `COMMITTED_RECOVERABLE` | TTL Expired / Cap Exceeded / `DEC-13` Deactivation | Atomic orphan revocation tx | Revoke `refresh_sessions` + `refresh_tokens`, `$set: { state: 'ORPHAN_RESOLVED' }`, `$unset` blob, audit | `ORPHAN_RESOLVED` | Retry per `F-11`; principal stays fenced until resolved |
| `RETIRED_USED` / `ORPHAN_RESOLVED` / `ABORTED_RESOLVED` | *(Terminal)* | **No transitions out** (immutable terminal states; TTL cleanup after retention) | None | *(Terminal)* | Any attempted mutation fails closed (`0` match) |

### 9.3 CSRF Recovery Lifecycle, HTTP Race Analysis & Delivery Protocol (`F-14`)

#### A. Lifecycle & Binding (`DEC-12 v0.5` `SEC-04`, `SEC-05`, `SEC-06`)
- **Creation & Storage:** `>= 256-bit` CSPRNG Synchronizer CSRF Token is generated at Login and stored encrypted in **`refresh_sessions.csrfTokenEncrypted`** (`{ iv, ciphertext, authTag, keyId }`, AES-256-GCM, `>= 7d` key retention per `DEC-12` `ITR-06`). It is **NOT** duplicated in `encryptedRecoveryBlob`.
- **Binding & Eligibility:** Permanently bound to `refresh_sessions._id` (`sessionId`) and `tokenFamilyId`. Recovery is eligible ONLY while `login_operations.state === 'COMMITTED_RECOVERABLE'`, `now < recoveryExpiresAt`, `recoveryCount < maxRecoveryDeliveries`, `refresh_sessions.sessionStatus === 'active'`, and `T0` has `tokenStatus === 'active'` in `refresh_tokens`.

#### B. Explicit 4-Step Race Timeline Analysis (`F-14` §5.B)
Consider the exact race:
1. **Request A** begins Login recovery, atomically increments `recoveryCount`, reads `T0` (`encryptedRecoveryBlob`) and `csrfToken` (`refresh_sessions.csrfTokenEncrypted`).
2. **Request B** (e.g., from another tab that already received the original response) executes Refresh Rotation (`T0 → T1`) using `T0` + `csrfToken` (or executes Logout).
3. **Request B** atomically retires `login_operations` (`COMMITTED_RECOVERABLE → RETIRED_USED`, `$unset` blob).
4. **Request A's HTTP response** arrives at the browser **after** Request B completed.

**Honest Technical Truth:** An atomic database update does **NOT** guarantee HTTP response delivery ordering! Request A's delayed HTTP response **can** arrive after Request B completed:
- **Case 1 (Request B was Refresh Rotation `T0 → T1`):** Under `DEC-12 v0.5` §9.1, `csrfToken` is **stable per active Refresh Session** across rotations, so the `csrfToken` in Request A's response is still valid for the session — **HOWEVER**, Request A's `Set-Cookie: __Host-onmatch_rt=T0` can overwrite the browser's newer `T1` cookie with the already-consumed `T0`! If the Client subsequently attempts Refresh with consumed `T0`, **`DEC-12` Fail-Closed Reuse Detection deterministically fires** → revokes the entire Token Family, clears the cookie, returns `401`, and redirects to Login (**zero security bypass, zero token substitution!**).
- **Case 2 (Request B was Logout):** The session is already `revoked`; both `T0` and `csrfToken` from Request A's delayed response are immediately rejected with `401 UNAUTHORIZED` + cookie clear.

#### C. Concrete Delivery, Client Coordination & First-Use Protocol
1. **Server-Side Versioned Pre-Check:** Recovery requires `login_operations.state === 'COMMITTED_RECOVERABLE'` AND `refresh_tokens(T0).tokenStatus === 'active'` AND atomic `$inc: { recoveryCount: 1 }` (`recoveryCount < maxRecoveryDeliveries`). Server **explicitly does NOT claim** it can prove browser receipt from `res.on('finish')` or `$inc recoveryCount`.
2. **Implicit Proof of Receipt & Atomic Retirement:** First valid use of `T0` (Refresh or Logout) atomically retires `login_operations` (`RETIRED_USED`, `$unset` blob) inside the same ACID transaction.
3. **Client Single-Flight & Cross-Tab Coordination (`DEC-12 SEC-05`):** Browser tabs coordinate Login/Refresh/Logout via `BroadcastChannel` / `Web Locks API` (`DEC-12` §8) so a tab does **not** run Login recovery concurrently with Refresh/Logout on the same session; if a delayed recovery response arrives after another tab broadcast `AUTH_REFRESHED` or `AUTH_LOGOUT`, the Client discards the stale response.
4. **Reload & Stale-Token Recovery (`DEC-12 SEC-06`):** After page reload (with active `__Host-onmatch_rt`), Client calls `GET /api/v1/auth/csrf` (`DEC-12` §9.2, `Cache-Control: no-store`) to obtain the active `csrfToken`. If the token/session is stale or revoked (`401`/`403`), Client clears memory and redirects to Login.
5. **Trade-Off Disclosure:** This design maximizes **security** (strict fail-closed Reuse Detection, zero unapproved ack endpoints, zero CSRF substitution) with a narrow, self-healing usability edge case (a delayed recovery packet overwriting a rotated cookie triggers safe re-login rather than silent insecurity).
6. **Zero Secret Exposure:** Neither `T0` nor `csrfToken` ever appears in URLs, logs, telemetry, or error responses.

### 9.4 AEAD Cryptography & Revalidated 5-State KEK Lifecycle (`F-08`, `F-15`)
- **AEAD:** `AES-256-GCM`, per-record 256-bit CSPRNG DEK, unique 96-bit CSPRNG IV (NIST SP 800-38D), full 128-bit auth tag, **unambiguous length-prefixed AAD** (`uint32_be(len) || utf8Bytes`).
- **5-State KEK Lifecycle (`LOGIN_RECOVERY_KEK` — strictly separate from JWT, CSRF & DB keys):**
  - **`ACTIVE`:** Wrap new DEKs + unwrap existing DEKs within TTL.
  - **`DISABLED`:** All wrap & unwrap blocked (emergency containment).
  - **`RETIRED`:** Cannot wrap new DEKs; unwrap permitted **only** for unexpired blobs during explicit bounded grace period (`<= 120s + grace`, `DTD-DEC-C1`).
  - **`PENDING_DESTRUCTION`:** All cryptographic operations permanently prohibited; initiates complete copy inventory across **(1) provider-managed KMS/HSM copies**, **(2) multi-region replicas**, **(3) key backups**, **(4) escrow copies**, **(5) any exported key material (prohibited)**, **(6) runtime memory caches (flushed)**, and **(7) disaster recovery copies**, subject to provider retention/deletion guarantees (`INF-13` `TBD`).
  - **`DESTROYED`:** Irreversible terminal state entered **ONLY** upon independently audited, provider-signed destruction attestation confirming permanent destruction of all 7 copy categories (executed solely by authorized Security/KMS Admin, never the Express 5 runtime identity). Missing/unverifiable evidence retains `PENDING_DESTRUCTION` and prohibits claiming cryptographic erasure; post-destruction audit retains only non-secret metadata (`keyId`, timestamps, actor, attestation ID).
- **`INF-13` & Production Security Sign-Off remain BLOCKED** while KMS provider, retention policy, and destruction evidence are `TBD` (or Project Owner selects zero-encrypted-blob option `DTD-DEC-C2`).

---

## 10. Scope C — Revalidated Symmetric Fencing Resolution (`F-11`)

- **Unambiguous Retry Budget (`DTD-DEC-B3`):** **`maxFencingRetries = 2` means `2` retries after `1` initial attempt = `3` maximum total fencing attempts**, bounded by **`fencingDeadlineMS`** (`15,000 ms` candidate) and distinct from the original Login's `DEC-12` `max 2` budget.
- **Symmetric Conflict Protocol:** Every fencing attempt starts a fresh Core API ACID transaction (`snapshot` / `majority` / `primary`), verifies `(leaseOwnerId, fencingGeneration)`, re-reads `refresh_sessions`, and writes `admin_users.lastAuthFenceAt` (preserving `DEC-12` `IV-01` without modifying `accountStatus`).
  - If **prior Login wins** `WriteConflict`: fencing transaction aborts (body) or skips abort (commit-time `F-06`), waits jittered backoff, and retries on a **fresh snapshot** where it observes and atomically revokes the committed session (`ORPHAN_RESOLVED`).
  - If **fencing wins**: commits `ABORTED_RESOLVED` (any still-open prior Login aborts with `WriteConflict` when writing `admin_users.lastLoginAt`).
  - If **fencing budget (`3` total attempts) or `fencingDeadlineMS` exhausts** (or non-retryable error / generation mismatch occurs): retains `INDETERMINATE_PENDING` and principal lock (`ux_login_op_active_principal`), issues zero JWT/Refresh Token, returns sanitized `503`.

---

## 11. Scope C — Refresh Failure Recovery (Preserving `DEC-12 v0.5` Fail-Closed Policy)

Unchanged from `DEC-12 v0.5`: if Refresh rotation (`T1 → T2`) commits (`T1='used'`, `T2='active'`) but HTTP delivery of `T2` fails, retrying `T1` triggers `DEC-12` Reuse Detection → atomically revokes entire `tokenFamilyId` (including `T2`), logs `REFRESH_TOKEN_REUSE_DETECTED`, clears `__Host-onmatch_rt` (`SameSite=Strict`, `Secure`, `HttpOnly`, `Path=/`), returns `401`, and requires full re-login.

---

## 12. Transaction Boundaries and Side Effects

- **Inside Core API Transaction:** Pure MongoDB writes (`admin_users`, `refresh_sessions`, `refresh_tokens`, `login_operations`), atomic `SEC-09` DB audit records, and atomic Outbox records (`DEC-09`/`DEC-10`). Zero per-operation `writeConcern`.
- **Strictly Post-Commit:** `RS256` 15m JWT signing, `__Host-onmatch_rt` `Set-Cookie`, `csrfToken` response delivery, and Outbox external notifications. Zero external side effects inside any retryable attempt.

---

## 13. Security Controls Summary

- **Cryptography:** `SHA-256` Refresh Token hashing (`DEC-12`); `RS256` 15m JWT (`+30s` leeway); `AES-256-GCM` (96-bit unique CSPRNG IV, 128-bit tag, length-prefixed AAD) + per-record DEK + 5-state `LOGIN_RECOVERY_KEK`; `>= 256-bit` CSPRNG `csrfTokenEncrypted` (`DEC-12 SEC-04`/`SEC-06`); `>= 128-bit` CSPRNG `X-Idempotency-Key` (or `122-bit` UUIDv4 via `DTD-DEC-C3`).
- **Atomicity & Hygiene:** `ux_login_op_key` + `ux_login_op_active_principal` (`$in` partial unique index); atomic `(leaseOwnerId, fencingGeneration)` fencing; atomic `$inc recoveryCount`; server UTC timestamps only; zero secrets in URLs, logs (`NFR-022`), or sanitized errors (`503`/`500`/`409`/`401`).

---

## 14. Failure Mode and Recovery Matrix

| Failure Mode | Backend Action | Client Action |
|---|---|---|
| **Complete MongoDB Loss** | `GET /api/v1/health` → `503`; SDAM → `NOT_READY` | Backoff & degraded UX (`NFR-023`) |
| **Quorum Loss (`1/3`, Secondary reachable)** | `GET /api/v1/health` per `DTD-DEC-A1`; SDAM → `NOT_READY`; writes/ACID tx → `503` | Do not assume abort on in-flight tx |
| **Body vs. Commit-Time `TransientTransactionError`** | Body: `abortTransaction()` + retry; Commit-Time: **no abort** (`TRANSACTION_COMMITTED`) + new tx; both share aggregate `max 2` budget (`3` total attempts) & cooperative deadline | Transparent if succeeds; `503` if exhausted |
| **`UnknownTransactionCommitResult` / Socket Timeout on Commit** | **No abort**, commit-only retry within aggregate budget & cooperative deadline; if exhausted → `INDETERMINATE_PENDING`, zero JWT/cookie, `503` | Retry with same key → `F-11` Fencing |
| **Takeover `WriteConflict` (`F-12`)** | Fresh primary majority read + bounded retry (`maxTakeoverRetries = 2` = `3` total attempts, `takeoverDeadlineMS`); stop on concurrent renewal/completion/higher gen | Retry safely; zero duplicate sessions |
| **Fencing `WriteConflict` (`F-11`)** | Bounded fencing retry (`maxFencingRetries = 2` = `3` total attempts, `fencingDeadlineMS`) on fresh snapshot; retain `INDETERMINATE_PENDING` & lock on exhaustion | Retry safely; zero duplicate sessions |
| **Delayed Recovery Response After First `T0` Use (`F-14`)** | First `T0` Refresh/Logout already retired record (`RETIRED_USED`); if stale `T0` later presented, `DEC-12` Reuse Detection revokes family (`401`) | Cross-tab `BroadcastChannel` discards stale response; on `401` redirect to Login |
| **Unverifiable KEK Destruction (`F-15`)** | Retain `PENDING_DESTRUCTION`; prohibit cryptographic erasure claim; alert security | Ops/Security governance gate (`INF-13`) |

---

## 15. Infrastructure Dependency Register (`INF-01` – `INF-13`, All `TBD`)

| Dep ID | Required Information / Decision | Why Required | Owner | Blocking Scope | Required Evidence | Status |
|---|---|---|---|---|---|---|
| `INF-01` | Managed vs. Self-Hosted MongoDB | Governs provisioning, backups & internal auth | PO + Outsourcing | Prod Deploy | Signed infra decision | `TBD (OPEN)` |
| `INF-02` | Cloud / Hosting Provider | Governs network, TLS & runbooks | Outsourcing | Prod Deploy | Hosting confirmation | `TBD (OPEN)` |
| `INF-03` | Prod 3-Node & Staging Node Count (`3` vs `1` exception) | Failover parity & test coverage gap | PO + Outsourcing | Pre-Prod Test / Prod Approval | Topology confirmation & gap record | `TBD (OPEN)` |
| `INF-04` | 3 Independent Failure Domains | Prevents SPOF; HA unguaranteed until confirmed | Outsourcing | HA Claim / Prod Approval | Host/rack/AZ separation evidence | `TBD (OPEN)` |
| `INF-05` | Network Topology & Port `27017` IP Allowlist | Isolates DB from public internet | Outsourcing | Staging & Prod Deploy | Firewall ruleset & probe test | `TBD (OPEN)` |
| `INF-06` | Member Auth (`Keyfile` YAML vs. `X.509`) | Secures internal Replica Set replication | Outsourcing + Security | 3-Node Staging/Prod Deploy | Auth config & rotation runbook | `TBD (OPEN)` |
| `INF-07` | Backup Method, Cadence, RPO/RTO & Retention | Governs recovery & backup-ciphertext window | PO + Outsourcing | Prod Approval | Approved backup policy & restore drill | `TBD (OPEN)` |
| `INF-08` | Encryption at Rest (Volume vs. Managed KMS) | Storage-layer compliance | Outsourcing | Prod Deploy | Storage encryption evidence | `TBD (OPEN)` |
| `INF-09` | Connection Pool Sizing (`maxPoolSize`) | Prevents pool exhaustion | Outsourcing + BE Lead | Staging Load Test | Load/failover test report | `TBD (OPEN)` |
| `INF-10` | Runtime Env / Secret Store (`NFR-001`) | Secret-free handover (`MONGODB_URI`, JWT, CSRF keys) | Outsourcing | Staging & Prod Deploy | Secret scan & handover dry-run | `TBD (OPEN)` |
| `INF-11` | Non-Docker Node.js `24.x` OS & Process Manager | Required by `FR-040`/`NFR-021` | Outsourcing | Handover | Runtime runbook | `TBD (OPEN)` |
| `INF-12` | Reverse Proxy TLS, Domain, DNS, Proxy Upstream Timeout & DB CA Certs | HTTPS, `__Host-` cookies, DB TLS 1.2+, `F-13` timeout alignment | Outsourcing | Staging & Prod Deploy | TLS & proxy timeout config evidence | `TBD (OPEN)` |
| `INF-13` | **KMS Provider, Key Backup/Replica/Escrow/DR Policy & Verifiable Destruction Attestation (`F-15`)** | Required to reach `DESTROYED` & claim cryptographic erasure (else select `DTD-DEC-C2`) | Outsourcing + Security | **Prod Security Sign-Off** | Provider destruction attestation spec & audit log sample | **`BLOCKED / TBD (OPEN)`** |

---

## 16. Cross-Document & Finding (`F-11`–`F-15`) Traceability Matrix

| Finding / Baseline | Revised Section | Key Mechanism / Transition | Test IDs | Open Dependency |
|---|---|---|---|---|
| **`F-11`** (Symmetric Fencing) | §6, §10 | `maxFencingRetries = 2` (`3` total attempts), fresh snapshot, `INDETERMINATE_PENDING` retained on exhaustion | `DTD-ADD-28`, `DTD-ADD-35`–`36` | `DTD-DEC-B3` |
| **`F-12`** (Takeover & Stale Lock) | §9.2 | Atomic takeover `findOneAndUpdate`, `WriteConflict` bounded retry (`maxTakeoverRetries = 2` = `3` total), `(leaseOwnerId, fencingGeneration)` filter, state table | `DTD-ADD-37`–`41`, `DTD-ADD-49`–`52` | `DTD-DEC-B4`, `DTD-DEC-B5` |
| **`F-13`** (Timeout & Deadline) | §8.2, §8.4 | Cooperative `overallLoginDeadlineMS` + `socketTimeoutMS` overrun bound, `maxCommitTimeMS` vs. per-cmd `maxTimeMS`, `@deprecated timeoutMS` | `DTD-ADD-34`, `DTD-ADD-42`–`44`, `DTD-ADD-53`–`54` | `DTD-DEC-B1`, `INF-12` |
| **`F-14`** (CSRF Race & Recovery) | §9.3 | `refresh_sessions.csrfTokenEncrypted`, 4-step HTTP race analysis, `DEC-12 SEC-05` cross-tab coordination, fail-closed Reuse Detection, `GET /api/v1/auth/csrf` | `DTD-ADD-15`, `DTD-ADD-45`–`46`, `DTD-ADD-55`–`57` | `DEC-12` `GET /api/v1/auth/csrf` |
| **`F-15`** (KEK Destruction) | §9.4 | 5-state KEK lifecycle, 7-copy inventory, provider attestation, `PENDING_DESTRUCTION` safe state | `DTD-ADD-29`, `DTD-ADD-31`, `DTD-ADD-47`–`48` | `INF-13`, `DTD-DEC-C1`/`C2` |
| **Prior `F-01`–`F-10` & Baselines** | §7–§12 | 5-level Health/Readiness, Core API aggregate `max 2`, `v7.9.0` commit state machine, Refresh fail-closed | `DTD-ADD-01`–`27`, `DTD-ADD-30`, `DTD-ADD-32`–`33` | `DTD-DEC-A1`, `DTD-DEC-C3`, `INF-01`–`12` |

---

## 17. Test Strategy and Test Matrix (`57` Cases — All `PENDING — NOT EXECUTED`)

> **Governance Rule:** Every test case below is **`PENDING — NOT EXECUTED`**. No test has been executed and no `PASS` result is claimed.

| Test ID | Req / Finding | Preconditions | Action / Scenario | Expected DB State | Expected API Behavior | Expected Security Behavior | Execution Status |
|---|---|---|---|---|---|---|---|
| `DTD-ADD-01` | `FR-039`, `AC-12` | Backend connected to RS | Sever DB network; call `GET /api/v1/health` | No DB writes | `503 SERVICE_UNAVAILABLE` within timeout | Zero secrets, URIs, hostnames, stack traces | `PENDING — NOT EXECUTED` |
| `DTD-ADD-02` | `DEC-01`, `F-04` | 3-node RS (`3/3`) | Trigger `rs.stepDown()` during traffic | New Primary elected | Transient errors recover cleanly | No credential/topology leakage | `PENDING — NOT EXECUTED` |
| `DTD-ADD-03` | `DEC-01`, `F-04` | 3-node RS (`3/3`) | Stop 2 of 3 members (`1/3`) | No Primary; majority writes fail | Primary-targeted writes → sanitized `503` | Zero split-brain writes or leaked URIs | `PENDING — NOT EXECUTED` |
| `DTD-ADD-04` | `F-04` | 3-node RS; `readWrite` app user | Observe public SDAM events across `3/3`, `2/3`, `1/3` | Zero synthetic writes | Internal indicator `NOT_READY` on `1/3` | No `@internal client.topology` access | `PENDING — NOT EXECUTED` |
| `DTD-ADD-05` | `FR-039`, `F-07` | `1/3` quorum loss, Secondary reachable | Call `GET /api/v1/health` + attempt majority write | Majority write fails | Health matches approved `DTD-DEC-A1`; write → `503` | Health never claims majority-write readiness | `PENDING — NOT EXECUTED` |
| `DTD-ADD-06` | `DEC-01`, `F-05` | 3-node RS; Core API | Inject transient commit error with `retryWrites=false` & `true` | Tx commits once | Commit retries internally regardless of `retryWrites` | Inner tx writes/reads never individually retried | `PENDING — NOT EXECUTED` |
| `DTD-ADD-07` | `REC-01`, `F-02` | 3-node RS; drop commit ack | Drop DB ack after Login commits | Session committed; `login_operations` `INDETERMINATE_PENDING` | Sanitized `503` if retries exhaust | Zero premature JWT or `Set-Cookie` | `PENDING — NOT EXECUTED` |
| `DTD-ADD-08` | `DEC-12`, `F-06` | 3-node RS | Inject body `WriteConflict` pre-commit | Aborted tx leaves 0 partial writes; retry commits cleanly | `200` on retry within aggregate `max 2` | Zero duplicate external side effects | `PENDING — NOT EXECUTED` |
| `DTD-ADD-09` | `DEC-12`, `F-06` | 3-node RS | Inject `UnknownTransactionCommitResult` on commit | Single committed session; callback NOT rerun | Retries `commitTransaction()` only | No `abortTransaction()` called post-commit | `PENDING — NOT EXECUTED` |
| `DTD-ADD-10` | `DEC-12`, `F-05` | 3-node RS | Trigger 1 body `TransientTransactionError` + 2 commit failures | Stops after `2` aggregate app retries (`3` total) | Sanitized `503` | Never allows `2+2=4` app retries; zero JWT | `PENDING — NOT EXECUTED` |
| `DTD-ADD-11` | `REC-02`, `F-09` | Active user; `>= 128`-bit key | Commit Login, drop HTTP response, retry same key+principal+ctx | Exactly `1` `refresh_sessions` & `1` `tokenFamilyId` | Recovers original response (`200`) | No duplicate session; key entropy `>= 128` bits | `PENDING — NOT EXECUTED` |
| `DTD-ADD-12` | `REC-11`, `F-03` | Active user | 3 concurrent Logins with identical key+principal+ctx | `ux_login_op_key` enforces `1` session/family | Converges cleanly | Zero duplicate sessions or mismatched tokens | `PENDING — NOT EXECUTED` |
| `DTD-ADD-13` | `REC-12`, §9.1 | Key bound to User A | User B submits Login with User A's key | User A record unchanged; 0 new sessions | Sanitized `409`/`400` | Zero disclosure of User A state/tokens | `PENDING — NOT EXECUTED` |
| `DTD-ADD-14` | `REC-13`, §9.1 | Key bound to Context 1 | Same user retries same key with different context | Original record unchanged | Sanitized `409` | AAD/context mismatch fails closed; 0 disclosure | `PENDING — NOT EXECUTED` |
| `DTD-ADD-15` | `REC-03`, `F-01`, `F-14` | `COMMITTED_RECOVERABLE` within TTL | Retry with valid creds + same key, then Refresh with `T0` | Recovery `$inc`s `recoveryCount`; first Refresh sets `RETIRED_USED` & `$unset`s blob | Returns same `T0` cookie + original `csrfToken` + fresh 15m JWT | Re-verifies password; replay after `RETIRED_USED` rejected | `PENDING — NOT EXECUTED` |
| `DTD-ADD-16` | `REC-04`, §9.3 | Past `recoveryExpiresAt` | Retry with same key | Transitions to `ORPHAN_RESOLVED` via §10 | Sanitized fail-closed response | Never reconstructs `T0` from SHA-256 hash | `PENDING — NOT EXECUTED` |
| `DTD-ADD-17` | `REC-04`, `REC-14`, §10 | Active orphaned session | Execute orphan resolution | `refresh_sessions` & `refresh_tokens` revoked; `ORPHAN_RESOLVED`; audit written | Releases principal lock only post-commit | Zero cross-user disclosure | `PENDING — NOT EXECUTED` |
| `DTD-ADD-18` | `REC-14`, `F-03` | Unresolved Login for Principal A | Attempt new Login before resolution commits | `ux_login_op_active_principal` blocks insert | Sanitized `409`/`503` | Zero duplicate unresolved sessions | `PENDING — NOT EXECUTED` |
| `DTD-ADD-19` | `REC-05`, `DEC-12` | Active session (`T1`) | Rotate `T1 → T2` (commit succeeds), drop HTTP response | `T1='used'`, `T2='active'` | Client sees network failure | Zero premature `T2` delivery claim | `PENDING — NOT EXECUTED` |
| `DTD-ADD-20` | `REC-06`–`07`, `DEC-12` | State after `DTD-ADD-19` | Retry Refresh with `T1`, then retry `T1` again | Entire `tokenFamilyId` (incl. `T2`) revoked; audit written | `401` + clear `__Host-` cookie | Fail-closed Reuse Detection; no restoration | `PENDING — NOT EXECUTED` |
| `DTD-ADD-21` | `REC-01`, `DEC-12` | Fault before/during commit | Execute Login & Refresh with commit failure | No unconfirmed active session exposed | Sanitized `503` | Zero JWT signed & zero `Set-Cookie` emitted | `PENDING — NOT EXECUTED` |
| `DTD-ADD-22` | `REC-08`, `REC-10`, §12 | Retryable fault then commit & forced abort | Execute Login & Logout | Audit/Outbox rows exist iff tx committed; `0` duplicate `LOGOUT_REVOKED` | Idempotent Logout `200` | Zero external notifications on retried attempts | `PENDING — NOT EXECUTED` |
| `DTD-ADD-23` | `F-01` | `COMMITTED_RECOVERABLE` within TTL | Crash process mid-recovery, restart, client retries | Remains `COMMITTED_RECOVERABLE`; `1` session | Recovery succeeds (`200`) | No `DELIVERING` deadlock; same `T0` returned | `PENDING — NOT EXECUTED` |
| `DTD-ADD-24` | `F-01` | `COMMITTED_RECOVERABLE` within TTL | Sever TCP after headers flushed (`res.on('finish')` fires), retry | Blob NOT retired on `finish` | Recovery succeeds within TTL | Retired only on first `T0` use or expiry | `PENDING — NOT EXECUTED` |
| `DTD-ADD-25` | `F-01` | `COMMITTED_RECOVERABLE` | Retry recovery up to `maxRecoveryDeliveries`, then exceed | Atomic `$inc recoveryCount`; cap triggers `ORPHAN_RESOLVED` | Bounded retries succeed; excess fails closed | No unbounded replay | `PENDING — NOT EXECUTED` |
| `DTD-ADD-26` | `F-03` | `key1` active/recoverable for Principal A | Concurrent Login for Principal A with `key2` | `E11000` on `ux_login_op_active_principal`; `key1` intact | Sanitized `409`/`503` | Zero duplicate session; zero disclosure | `PENDING — NOT EXECUTED` |
| `DTD-ADD-27` | `F-03` | Expired `COMMITTED_RECOVERABLE` (`key1`) | Race orphan resolution (`key1`) vs. new Login (`key2`) | `key2` succeeds ONLY after `key1` commits `ORPHAN_RESOLVED` | Serialized cleanly | Old session revoked before new session created | `PENDING — NOT EXECUTED` |
| `DTD-ADD-28` | `F-11` | `INDETERMINATE_PENDING` + open prior Login | Test Case 1 (Prior Login wins conflict) & Case 2 (Fencing wins conflict) | Case 1: fencing retries on fresh snapshot & revokes committed session (`ORPHAN_RESOLVED`); Case 2: `ABORTED_RESOLVED`, prior Login aborts | Resolves deterministically | Symmetric conflict safety; zero duplicate sessions | `PENDING — NOT EXECUTED` |
| `DTD-ADD-29` | `F-15` | `KEK-v1` `ACTIVE` → `RETIRED` / `DISABLED`; `KEK-v2` `ACTIVE` | Encrypt new blob; decrypt unexpired `KEK-v1` blob; test `DISABLED` | New blobs use `KEK-v2` | `RETIRED` decrypts within grace only; `DISABLED` blocks all | Old/disabled keys cannot encrypt new records | `PENDING — NOT EXECUTED` |
| `DTD-ADD-30` | Security Review | Valid AEAD recovery blob | Flip 1 bit in ciphertext/tag or alter length-prefixed AAD boundary | No state corruption; audit logged | Sanitized error | 128-bit GCM tag fails closed; 0 plaintext leaked | `PENDING — NOT EXECUTED` |
| `DTD-ADD-31` | `F-08`, `F-15` | Backup taken while blob exists; blob `$unset` | Inspect live DB vs. backup before/after KEK destruction | Live blob removed (logical deletion); backup ciphertext persists | N/A (backup audit) | Cryptographic erasure claimed ONLY after verified `DESTROYED` | `PENDING — NOT EXECUTED` |
| `DTD-ADD-32` | `F-06` | 3-node RS | Inject commit-time `TransientTransactionError` (no `UnknownTransactionCommitResult`) | Starts new tx without calling `abortTransaction()` | Succeeds on retry within aggregate budget | Avoids `MongoTransactionError` from `TRANSACTION_COMMITTED` | `PENDING — NOT EXECUTED` |
| `DTD-ADD-33` | `F-05` | 3-node RS + wire monitor | Inject retryable commit errors across aggregate app retries | Wire attempts `<= 3 × (maxAdaptiveRetries + 1)` | Terminates within cooperative budget | Callback executed `1` time on commit-only retries | `PENDING — NOT EXECUTED` |
| `DTD-ADD-34` | `F-13` | Blackholed Primary during commit | Execute Login commit under TCP blackhole | Transitions to `INDETERMINATE_PENDING` | Terminates on `socketTimeoutMS` → sanitized `503` | Zero JWT/Cookie issued on timeout | `PENDING — NOT EXECUTED` |
| `DTD-ADD-35` | `F-11` | `INDETERMINATE_PENDING` | Inject `WriteConflict` on fencing attempt 1; clear on attempt 2 | Attempt 1 aborts; attempt 2 reads fresh snapshot & commits | Succeeds within `maxFencingRetries = 2` (`3` total) | No stale snapshot reuse | `PENDING — NOT EXECUTED` |
| `DTD-ADD-36` | `F-11` | `INDETERMINATE_PENDING` | Inject persistent `WriteConflict` across all `3` fencing attempts | Retains `INDETERMINATE_PENDING` & `ux_login_op_active_principal` | Sanitized `503` | Blocks new independent Login; 0 JWT/Refresh Token | `PENDING — NOT EXECUTED` |
| `DTD-ADD-37` | `F-12` | Process claims `IN_PROGRESS` | Crash immediately after claim / before tx start; wait `leaseExpiresAt` | Takeover (`gen=2`, `INDETERMINATE_PENDING`) → `F-11` → `ABORTED_RESOLVED` | Principal unblocked after fencing commits | Never deleted by timestamp alone | `PENDING — NOT EXECUTED` |
| `DTD-ADD-38` | `F-12` | Process mid-tx / post-commit pre-update | Crash mid-tx and post-commit before updating `login_operations` | `F-11` detects & revokes committed orphan (`ORPHAN_RESOLVED`) or fences aborted tx | Safe resolution | Zero unrevoked orphan sessions | `PENDING — NOT EXECUTED` |
| `DTD-ADD-39` | `F-12` | Old owner paused past `leaseExpiresAt` | Recovery takes over (`gen=2`); old owner resumes & tries state transition | Old owner filter `(ownerId, gen=1)` matches `0` docs → aborts tx | Old owner rejected; `gen=2` intact | Zero overwrite of newer gen; zero duplicate session | `PENDING — NOT EXECUTED` |
| `DTD-ADD-40` | `F-12` | Expired `IN_PROGRESS` lease | Launch 2 concurrent recovery workers | Atomic `findOneAndUpdate` grants `gen=2` to exactly `1` worker | Loser exits cleanly | Zero dual owners for same generation | `PENDING — NOT EXECUTED` |
| `DTD-ADD-41` | `F-12` | Recovery worker owns `gen=2` | Kill recovery worker mid-fencing | Remains `INDETERMINATE_PENDING` until `recoveryLeaseDurationMS` expires | Principal safely blocked; next worker recovers (`gen=3`) | Fail-closed safety preserved | `PENDING — NOT EXECUTED` |
| `DTD-ADD-42` | `F-13` | Primary partitioned pre-Login | Attempt Login while no Primary exists | No session created | Fails within `serverSelectionTimeoutMS` → sanitized `503` | Zero credentials issued | `PENDING — NOT EXECUTED` |
| `DTD-ADD-43` | `F-13` | Slow server / post-commit delay | Delay past `overallLoginDeadlineMS` (a) pre-tx, (b) mid-tx, (c) post-commit pre-response | (a)/(b) aborted & `ABORTED_RESOLVED`; (c) `INDETERMINATE_PENDING` | Sanitized `503`; no retries restart full budget | Zero credentials issued on uncertain outcome | `PENDING — NOT EXECUTED` |
| `DTD-ADD-44` | `F-13` | Injected `wtimeoutMS` & `maxCommitTimeMS` | Trigger `wtimeoutMS` and `maxCommitTimeMS` on `commitTransaction` | `UnknownTransactionCommitResult` / `WriteConcernError` handled as indeterminate | Bounded by cooperative deadline + `socketTimeoutMS` (not p99 proxy) | Zero premature JWT/Cookie | `PENDING — NOT EXECUTED` |
| `DTD-ADD-45` | `F-14` | `COMMITTED_RECOVERABLE` (`T0`, `csrfToken`) | Race 2 recovery requests; race recovery against first `T0` Refresh | Concurrent recoveries share immutable `csrfTokenEncrypted`; Refresh atomically sets `RETIRED_USED` | Identical `(T0, original csrfToken)` returned; post-retirement recovery fails closed | Zero divergent CSRF tokens | `PENDING — NOT EXECUTED` |
| `DTD-ADD-46` | `F-14` | Active recovered session | Present Session A's `csrfToken` with Session B cookie; reload & call `GET /api/v1/auth/csrf` | Session B untouched | Cross-session → `403`; reload `GET /api/v1/auth/csrf` → `200` same `csrfToken` (`no-store`) | Zero CSRF/token in URLs, logs, or telemetry | `PENDING — NOT EXECUTED` |
| `DTD-ADD-47` | `F-15` | `KEK-v1` in `PENDING_DESTRUCTION` | Complete 7-copy inventory, destroy via KMS Admin, attempt decrypt | `KEK-v1` transitions to `DESTROYED`; non-secret audit saved | Decrypt permanently fails | Attestation recorded; zero key/recovery secrets in audit | `PENDING — NOT EXECUTED` |
| `DTD-ADD-48` | `F-15` | `KEK-v1` in `PENDING_DESTRUCTION` | Omit/fail replica or backup purge attestation | Remains `PENDING_DESTRUCTION` (never `DESTROYED`) | Security alert raised; decrypt remains blocked | Cryptographic erasure NOT claimed | `PENDING — NOT EXECUTED` |
| `DTD-ADD-49` | **`F-12`** | Expired `IN_PROGRESS` + active concurrent tx on `login_operations` | Inject `WriteConflict` during takeover `findOneAndUpdate` | Fresh primary majority read + bounded retry (`maxTakeoverRetries = 2` = `3` total) | Succeeds on retry; if exhausted → `503` without proceeding | Worker never proceeds without confirmed ownership | `PENDING — NOT EXECUTED` |
| `DTD-ADD-50` | **`F-12`** | Expired `IN_PROGRESS` | Race original owner lease renewal vs. recovery worker takeover | Only one succeeds; if renewal wins, takeover sees `leaseExpiresAt > now` & aborts | Loser exits cleanly | Zero split-brain ownership | `PENDING — NOT EXECUTED` |
| `DTD-ADD-51` | **`F-12`** | `IN_PROGRESS` nearing expiry | Crash worker (a) immediately before lease renewal and (b) immediately after lease renewal | Lease expires in both cases → next worker takes over (`gen++`) → `F-11` resolves | Principal recovers without permanent lock | Zero timestamp-only deletion | `PENDING — NOT EXECUTED` |
| `DTD-ADD-52` | **`F-12`** | `IN_PROGRESS` nearing expiry | Race Login completion (`COMMITTED_RECOVERABLE`) vs. recovery takeover | If completion wins, takeover sees `COMMITTED_RECOVERABLE` & stops; if takeover wins, Login aborts (`gen` mismatch) | Single consistent outcome | Zero duplicate sessions or terminal reversal | `PENDING — NOT EXECUTED` |
| `DTD-ADD-53` | **`F-13`** | Slow inner CRUD op in tx | Pass per-command `maxTimeMS` on inner `findOneAndUpdate` & `maxCommitTimeMS` on `startTransaction` | Inner op aborts on `MaxTimeMSExpired` (`command.ts` L142); commit receives `command.maxTimeMS` (`transactions.ts` L108) | Clean abort / indeterminate handling | Verifies exact `v7.9.0` option propagation | `PENDING — NOT EXECUTED` |
| `DTD-ADD-54` | **`F-13`** | Commit retry with callback spy | Inject `UnknownTransactionCommitResult` twice, then succeed on 3rd attempt | `commitTransaction()` called 3 times; callback executed **exactly `1` time** | `200` on 3rd commit attempt | Proves commit-only retry never reruns callback | `PENDING — NOT EXECUTED` |
| `DTD-ADD-55` | **`F-14`** | `COMMITTED_RECOVERABLE` (`T0`) | Request A reads `T0`+`csrfToken`; Request B rotates `T0→T1` & retires record; Request A HTTP response arrives late | DB has `T0='used'`, `T1='active'`, `RETIRED_USED` | If stale `T0` later sent, `DEC-12` Reuse Detection revokes family (`401`) | Zero CSRF/token bypass despite out-of-order HTTP | `PENDING — NOT EXECUTED` |
| `DTD-ADD-56` | **`F-14`** | Two browser tabs on same session | Tab 1 recovers Login while Tab 2 reloads / attempts Refresh | Single session & `csrfTokenEncrypted` | `BroadcastChannel` coordinates tabs; reload uses `GET /api/v1/auth/csrf` | Zero cross-tab token corruption | `PENDING — NOT EXECUTED` |
| `DTD-ADD-57` | **`F-14`** | Stale/revoked `csrfToken` after failed recovery | Client presents stale token; then recovers cleanly | Revoked session stays revoked | `401`/`403` rejection → client clears memory & redirects to Login | Stale/retired records never bypass CSRF | `PENDING — NOT EXECUTED` |

---

## 18. Technical References & Open Decisions

### 18.1 Authoritative Source References
- **MongoDB Node.js Driver `v7.9.0` Source** (`https://github.com/mongodb/node-mongodb-native/tree/v7.9.0`, verified locally in `node_modules/mongodb/src/`):
  - `src/transactions.ts` (L107–L109): `options.maxCommitTimeMS` → `this.options.maxTimeMS` (commit command only).
  - `src/operations/command.ts` (L39–L41, L142–L143): per-command `options.maxTimeMS` → `command.maxTimeMS`.
  - `src/sessions.ts` (L64, L96, L144, L428–L432: `@deprecated timeoutMS` no-op; L430–L552: `commitTransaction` `maxAttempts`, `maxTimeMS` propagation, SPEC-1185, unconditional `finally` `TRANSACTION_COMMITTED`; L562–L639: `abortTransaction`).
  - `src/connection_string.ts` (L889, L977–L980 `maxAdaptiveRetries=2`, L1185, L1192, L1239, L1334).
  - `src/mongo_client.ts` (L417 public SDAM `MongoClientEvents`; L456–L459 `@internal topology`).
- **MongoDB Official Manual:** `core/transactions-in-applications/`, `core/retryable-writes/`, `core/retryable-reads/`, `core/index-partial/` (`$in` supported in MongoDB 5.0+ partial unique indexes), `reference/parameters/#mongodb-parameter-param.transactionLifetimeLimitSeconds` (default `60s`).
- **OWASP & NIST:** OWASP Cross-Site Request Forgery Prevention Cheat Sheet (Synchronizer Token + SameSite + Fetch Metadata); NIST SP 800-38D (AES-GCM 96-bit IV & 128-bit auth tag).

### 18.2 Open Technical Decisions Requiring Approval (`TBD`)
- **`DTD-DEC-A1` (PO + Outsourcing):** `GET /api/v1/health` `ping` `readPreference` (`primaryPreferred` vs. `primary`).
- **`DTD-DEC-B1`–`B5` (BE Lead + Outsourcing):** `overallLoginDeadlineMS` (cand. `15s`), `maxTimeMS`/`transactionLifetimeLimitSeconds` alignment, `maxFencingRetries` (cand. `2` = `3` total) & `fencingDeadlineMS` (cand. `15s`), `loginLeaseDurationMS` (`25s`) / `recoveryLeaseDurationMS` (`20s`), and `maxTakeoverRetries` (cand. `2` = `3` total) & `takeoverDeadlineMS` (`5s`).
- **`DTD-DEC-C1`–`C3` (PO + Security Lead):** Recovery TTL (`60`–`120s`) + KEK destruction (`C1`) **vs.** zero-encrypted-blob option (`C2`); `>= 128`-bit CSPRNG key vs. `122`-bit UUIDv4 (`C3`).

---

## 19. Implementation Readiness Assessment

| Governance Gate | Current Status |
|---|---|
| **1. Technical Specification Review** | **`DRAFT — PENDING FINAL TECHNICAL REVIEW`** *(Author self-review completed; formal Independent Final Technical Review pending)* |
| **2. Project Owner Approval** | **`PENDING`** *(NOT APPROVED)* |
| **3. Infrastructure & Provider Dependencies** | **`UNRESOLVED`** (`INF-01`–`INF-13`, with `INF-13` KMS destruction explicitly **BLOCKED**) |
| **4. Test Execution** | **`PENDING — NOT EXECUTED`** (`57/57` Addendum tests, `14/14` `DEC-01` tests, `35/35` `DEC-12` tests) |
| **5. Formal Implementation Authorization** | **`BLOCKED`** *(Not Granted)* |

---

## 20. Approval Section

> All checkboxes and approval fields below remain **unfilled** pending Formal Independent Final Technical Review and Project Owner Approval.

- [ ] **Formal Independent Final Technical Review Completed:** Verified `F-01`–`F-15` resolutions, `mongodb@7.9.0` source accuracy, baseline compliance, and security controls.
- [ ] **Project Owner Formal Approval Recorded:** Explicit Project Owner approval of `ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001` (`v0.4`) and `DTD-DEC-*` options (separate from Implementation Authorization).
- **Approved Version:** `TBD`
- **Approval Status:** `PENDING`
- **Approver:** `Project Owner`
- **Approval Date:** `TBD`
