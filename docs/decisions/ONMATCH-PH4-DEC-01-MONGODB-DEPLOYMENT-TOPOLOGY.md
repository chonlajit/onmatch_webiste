# ONMATCH Phase 4 — Decision Record: DEC-01 (MongoDB Deployment Topology)

## 1. Document Metadata & Governance Status

- **Document ID:** `ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY`
- **Decision ID:** `DEC-01`
- **Decision Topic:** Production & Non-Production MongoDB Deployment Topology (Standalone vs. Replica Set vs. Sharded Cluster)
- **Version:** `1.1`
- **Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Date:** `2026-12-01`
- **Approval Date:** `2026-12-01`
- **Approver / Decision Authority:** `Project Owner` *(Production Hosting Infrastructure Pending Outsourcing Team Confirmation)*
- **Technical Recommendation:** **MongoDB Replica Set** *(3-node data-bearing Replica Set across independent failure domains for Production; 3-node Replica Set recommended for Staging; 1-node initialized Replica Set for Local Development)*
- **Implementation Readiness:** **`BLOCKED — PENDING OUTSOURCING INFRASTRUCTURE CONFIRMATION, DTD CONTROLLED ADDENDUM REMEDIATION & APPROVAL (F-12, F-13, F-14), AND FORMAL IMPLEMENTATION AUTHORIZATION`**
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Branch:** `main`

> [!IMPORTANT]
> **Governance Notice:** `DEC-01 v1.1` has been **approved by the Project Owner on `2026-12-01`** (`APPROVED — PROJECT OWNER APPROVED`) as the MongoDB Deployment Topology architecture decision. Approval of this architecture decision does **NOT** grant implementation authorization (`Implementation Authorization: NOT GRANTED`). Infrastructure and hosting details remain subject to Outsourcing Team confirmation (`TBD`). No cloud vendor lock-in is introduced, no Docker or automatic production deployment is authorized by this decision, and High Availability guarantees must **not** be inferred from configurations marked `TBD`. All verification and recovery test cases (§6.2 & §6.3) remain `PENDING — NOT EXECUTED`.

### 1.1 Revision History & Technical Review Remediation Notes

| Version | Date | Author | Summary | Status |
|---|---|---|---|---|
| `0.1` | `2026-12-01` | Database Architecture Team | Initial `DEC-01` Draft evaluating Standalone vs. Replica Set vs. Sharded Cluster, aligned with approved `DEC-12 v0.5` Path A ACID transaction requirements. | `DRAFT — PENDING TECHNICAL REVIEW` |
| `0.2` | `2026-12-01` | Database Architecture Team | Technical Review Remediation (`FIND-01`–`FIND-04`): removed unsupported zero-impact backup claims and specified point-in-time backup consistency, snapshot/oplog/PITR limitations, and mandatory restore verification (`FIND-01`); added Replica Set Internal Authentication (`Keyfile` vs. `X.509`), credential storage/rotation/access control, and clear separation from Client SCRAM-SHA-256 auth (`FIND-02`); added Production failure-domain distribution, majority quorum (`2/3`), election/failover behavior on 1-node vs. 2-node loss, and explicit non-guarantee of HA prior to infrastructure confirmation (`FIND-03`); clarified Local 1-node RS transaction-only parity (not HA), set 3-node RS as Staging recommendation with explicit test-coverage-gap rules for 1-node Staging, and defined mandatory Production-equivalent pre-approval tests (`FIND-04`). | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |
| `0.3` | `2026-12-01` | Database Architecture Team | Independent Technical Review Remediation (`DEC01-ITR-01`–`DEC01-ITR-04`): specified Transaction-level `readConcern: { level: "snapshot" }`, `writeConcern: { w: "majority" }`, and mandatory `readPreference: "primary"` with prohibition of per-operation write concerns inside transactions (`DEC01-ITR-01`); separated `retryWrites=true` from transaction retries, distinguished `TransientTransactionError` (full-callback retry) vs. `UnknownTransactionCommitResult` (commit-only retry), and mandated post-commit external side effects & Outbox Pattern for reliable external audit delivery (`DEC01-ITR-02`); clarified `mongodump --oplog` full-instance restriction (no `--db`), `backup` role on `admin`, version compatibility, restore sequence, and separation of Technical Backup Recommendation vs. Production-Approved Backup Policy (`TBD`) (`DEC01-ITR-03`); documented X.509 `sendKeyFile` → `preferX509` → `requireX509` migration and recommended X.509 long-term once PKI is ready (`DEC01-ITR-04`; Keyfile rotation statement subsequently corrected in `v0.4` per `DEC01-V03-01`). | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |
| `0.4` | `2026-12-01` | Database Architecture Team | Controlled Remediation of Final Independent Technical Verification (`DEC01-V03-01`–`DEC01-V03-03`): corrected §7.2 Keyfile rotation to document MongoDB's official multi-key YAML sequence and 2-pass rolling rotation with quorum, health-verification, rollback/escalation prerequisites, and no unconditional zero-downtime claim (`DEC01-V03-01` — HIGH); updated §2.2 and §7.4 to mandate MongoDB Node.js Driver Core Transaction API (`startTransaction`/`commitTransaction`/`abortTransaction`) for `DEC-12` bounded retry enforcement (`max 2`), separated `TransientTransactionError`, `UnknownTransactionCommitResult`, and indeterminate-commit/retry-exhaustion (`503` + idempotent client recovery) as a controlled DTD clarification preserving `DEC-12 v0.5` (`DEC01-V03-02` — MEDIUM); added `mongorestore --oplogReplay` namespace-filter prohibitions (`--db`, `--collection`, `--nsInclude`, `--nsExclude`, `--nsFrom`, `--nsTo`) and dedicated `anyAction`/`anyResource` Restore Operator governance in §7.3 (`DEC01-V03-03` — LOW). | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |
| `0.5` | `2026-12-01` | Database Architecture Team | Refined §7.4 (`C. Retry Exhaustion / Indeterminate Commit Handling`) as a Controlled DTD Clarification preserving `DEC-12 v0.5`: strengthened Login idempotency-based recovery (client correlation ID, atomic idempotency record, no hash-based token reconstruction, DTD-defined encrypted recovery material with bounded retention & fail-closed expiry), clarified Refresh Token Rotation as a deliberate Fail-Closed Security Recovery Policy (not an idempotent refresh response), reinforced Logout/Reuse idempotency, sanitized `503` handling, and External Side-Effect Isolation; added 10 verification test cases (`DEC01-REC-01`–`DEC01-REC-10`, `PENDING — NOT EXECUTED`) in §6.3. | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |
| `0.6` | `2026-12-01` | Database Architecture Team | Controlled Remediation of Independent Technical Review (`DEC01-V05-01`–`DEC01-V05-03`): strengthened §7.4 Login idempotency security guarantees (principal/request-context binding, cross-principal/payload rejection, concurrent-request convergence, defined lifecycle/retention/expiration, non-disclosure, and explicit DTD boundary for secure response recovery & orphan-session resolution without prematurely mandating a specific encrypted-storage design) (`DEC01-V05-01` — MEDIUM); disambiguated §7.4 MongoDB Core API commit retry semantics across application-level retries, driver-internal `commitTransaction()` retries, overall operation time budget, and indeterminate outcomes with explicit DTD verification requirements (`DEC01-V05-02` — MEDIUM); updated §7.3 Method A `mongodump --oplog` incompatible options list to explicitly include `--db`, `--collection`, `--dumpDbUsersAndRoles`, and `--query`, keeping dump-side and restore-side restrictions cleanly separated (`DEC01-V05-03` — LOW). | `DRAFT — PENDING FINAL TECHNICAL REVIEW` |
| `0.7` | `2026-12-01` | Database Architecture Team | Controlled Remediation of Independent Technical Review (`DEC01-V06-01`–`DEC01-V06-02`): corrected §6.3 `DEC01-REC-04` orphan-session resolution requirements, explicitly distinguished database commit acknowledgement loss (Scenario A) from confirmed commit with HTTP response loss (Scenario B) in §6.3 and §7.4 C.2, and added `DEC01-REC-11` through `DEC01-REC-14` (`PENDING — NOT EXECUTED`) for concurrent same-key requests, cross-principal reuse, request-context mismatch, and orphan-session recovery (`DEC01-V06-01` — MEDIUM); corrected §7.3 `mongodump --oplog` terminology to clarify that a full-instance dump from a single Replica Set member is required, not a dump of every Replica Set member, while keeping restore-side restrictions separate and unchanged (`DEC01-V06-02` — LOW). | `DRAFT — PENDING FINAL TECHNICAL REVIEW (NOT APPROVED)` |
| `0.8` | `2026-12-01` | Database Architecture Team | Controlled Remediation of Independent Technical Review (`DEC01-V07-01` — LOW): separated retryable single-statement writes outside transactions (Test A) from multi-document transaction recovery tests for Login and Refresh (Test B) in §6.2, clarifying that individual writes inside a multi-document transaction are not individually retryable regardless of `retryWrites` while `commitTransaction()` and `abortTransaction()` are retryable operations, preserving the approved `DEC-12 v0.5` retry policy and §7.4 DTD Verification Requirements. | `DRAFT — PENDING FINAL TECHNICAL REVIEW (NOT APPROVED)` |
| `0.9` | `2026-12-01` | Database Architecture Team | Comprehensive Technical Remediation & Final Review Preparation: completed four-way separation in §7.4 across `retryWrites` (eligible writes outside transactions), `retryReads` (independent config for eligible reads outside transactions; reads inside active transactions are not individually retryable), transaction-control operations (`commitTransaction()`/`abortTransaction()` retryable independently of `retryWrites`), and `DEC-12 v0.5` transaction recovery (`TransientTransactionError`/`UnknownTransactionCommitResult`, `max 2` app retries, DTD Verification Requirements); harmonized `GET /api/v1/health` (`FR-039`, `AC-12`) across §5, §6.2, §7.1, and §7.4 to distinguish basic connectivity (`ping`) from Primary/majority-write readiness without overclaiming ping guarantees or modifying approved baselines (marking exact readiness-check mechanics as a DTD Verification Requirement); refined §7.1 quorum-loss state transitions to distinguish a former Primary stepping down from an existing Secondary remaining Secondary unable to elect a new Primary; aligned Governance Notice status label and cross-section references. | `DRAFT — PENDING FINAL TECHNICAL REVIEW (NOT APPROVED)` |
| `1.0` | `2026-12-01` | Database Architecture Team | Final Remediation & Technical Consistency Gate: strictly separated approved `FR-039`/`AC-12` `GET /api/v1/health` connectivity contract from the proposed majority-write readiness operational concern across §5, §6.2, §7.1, §7.4, and §10, requiring a Controlled DTD Addendum and formal approval before changing approved DTD v0.1 health behavior (removed unsupported "DTD-verified readiness check" phrasing and restructured §6.2 item 3 into 3 distinct verification sub-items); corrected §7.4 C.2 Scenario A cross-reference to exact target items (`§7.4 Application Failover Contract items 3, 4, and 6` and `Subsection C.5`) and validated all document cross-references; enhanced §5 cloud-agnostic Mermaid diagram to explicitly depict Static Frontend hosting, Express 5 Backend runtime env vars, Outsourcing deployment boundary, no Docker / no auto-deploy, and proposed 3-node failure domains (HA unverified/TBD). | `DRAFT — PENDING FINAL TECHNICAL REVIEW (NOT APPROVED)` |
| `1.1` | `2026-12-01` | Database Architecture Team | Controlled Remediation of `DEC01-V09-01` (MEDIUM — Health Check vs. Readiness Reconciliation): aligned §6.2 item 3 into four explicit quorum-loss test dimensions (MongoDB reachability & approved `GET /api/v1/health` connectivity without forcing `503` solely on quorum loss if connectivity remains available; Primary eligibility/election state; majority-acknowledged write capability; and separate DTD-level readiness mechanism pending Controlled DTD Addendum), updated §7.3 restore verification step (7) so a `200` connectivity response from `GET /api/v1/health` is never treated alone as proof of Primary availability or majority-write capability on the isolated restore target, and confirmed in §7.4 that `DEC-01` does not invent any new public endpoint, API contract, or response schema. | `APPROVED — PROJECT OWNER APPROVED (2026-12-01)` |
| `1.1` *(Evidence Closure)* | `2026-12-02` | Project Governance Reviewer | Governance evidence closure only (zero changes to §§2–9 technical decisions, approval status, or `Implementation Readiness: BLOCKED`): closed §10 Checklist Item 4 using completed independent review report [ONMATCH-PH4-DEC-01-V11-INDEPENDENT-TECHNICAL-REVIEW.md](../reports/ONMATCH-PH4-DEC-01-V11-INDEPENDENT-TECHNICAL-REVIEW.md) (`PASS WITH CONDITIONS`; `0` BLOCKING / `1` HIGH / `2` MEDIUM / `2` LOW; §7.A Pre-Implementation Authorization and §7.B Pre-Production Approval conditions preserved; `Implementation Authorization: NOT GRANTED`). | `APPROVED — PROJECT OWNER APPROVED (2026-12-01); REVIEW PASS WITH CONDITIONS (2026-12-02)` |

### 1.2 Authoritative Baselines & Approved Decisions Referenced (Untouched / Immutable)

1. [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) — Version `0.5`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) (`FR-039`, `FR-040`, `NFR-001`, `NFR-018`, `NFR-019`, `NFR-021`, `ASM-01`, `ASM-02`, `ASM-05`, `DEC-01`)
2. [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`)
3. [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](../architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) (§2.1, §7.5, §8.3, §13–§14)
4. [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](../architecture/ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) — Version `0.1`, `APPROVED — PROJECT OWNER APPROVED` (`2026-11-30`) (§2–§8, §9.1 `#1`, §15.1)
5. [ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md](./ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md) — `DEC-03` (`Option A — Local Email + Password`, Business Confirmed `2026-11-30`)
6. [ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md](./ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md) — `DEC-04` (`Option A — Single Admin`, Business Confirmed `2026-11-30`)
7. [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](./ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) — **Version `0.5`, `APPROVED — PROJECT OWNER APPROVED` (`2026-12-01`)** *(Approved Security Architecture Baseline — establishes multi-document ACID transaction requirements)*
8. [ONMATCH-PH4-TECHNICAL-DISCOVERY.md](../reports/ONMATCH-PH4-TECHNICAL-DISCOVERY.md) — Phase 4.1 Audit (verified local MongoDB Community Server `8.2.0` and `mongodb ^7.9.0`) + §13 Current Roadmap Authority

---

## 2. MongoDB Driver & Approved Transaction Requirements

### 2.1 Verified Repository & Stack Constraints
- **Official Driver:** `mongodb ^7.9.0` (verified in root `package.json`; to be isolated exclusively inside standalone Express 5 Backend `server/` per Solution Architecture §5.2, zero browser bundling per `NFR-019`).
- **Local Discovery Baseline:** MongoDB Community Server `8.2.0` installed locally (Phase 4.1 Discovery).
- **Fixed Delivery Constraints:** **No Docker / Docker Compose**, **no automatic production deployment**, and **zero source-code modifications** by the Outsourcing Team (`FR-040`, `NFR-021`). All database connection parameters (`MONGODB_URI`, TLS options, pool timeouts) are injected strictly via Backend runtime environment variables (`NFR-001`).

### 2.2 Approved `DEC-12 v0.5` ACID Transaction Requirements & Transaction Options Contract (`DEC01-ITR-01`)
Approved [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](./ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) (`v0.5`, `2026-12-01`) defines **Path A (Replica Set / Sharded ACID Transactions)** as the strongly recommended architecture using official **MongoDB Node.js Driver `^7.9.0`**:

- **Mandatory Transaction API & Transaction-Level Options (`DEC01-ITR-01`, `DEC01-V03-02`):**
  - **Core Transaction API Required (`session.startTransaction(...)`, `session.commitTransaction()`, `session.abortTransaction()`):** Because `DEC-12 v0.5` (§7.2) mandates explicit bounded retry behavior (`max 2` retries on `TransientTransactionError` and `UnknownTransactionCommitResult`), the Express 5 Backend must use the MongoDB Node.js Driver `^7.9.0` **Core Transaction API** rather than the Callback API (`session.withTransaction(...)`), whose internal retry loop runs up to a driver-managed `120`-second window without a native `max 2` attempt cap. Do **not** use `withTransaction()` for this bounded-retry workflow unless it is formally demonstrated that its internal retry behavior satisfies every approved `DEC-12 v0.5` retry and latency requirement. *(Controlled DTD Clarification: `DEC-12 v0.5` §7.2 #1 parenthetically references `session.withTransaction(...)`, while §7.2 mandates `max 2` retries; selecting the Core API implements `DEC-12`'s approved `max 2` retry policy deterministically without modifying `DEC-12 v0.5`.)*
  - `readConcern: { level: "snapshot" }` *(Transaction level)*
  - `writeConcern: { w: "majority" }` *(Transaction commit level)*
  - `readPreference: "primary"` *(Mandatory for all multi-document transaction operations)*
- **Prohibition of Per-Operation Write Concerns:** Individual CRUD operations inside a multi-document transaction **must NEVER** specify their own `writeConcern` (MongoDB rejects per-operation write concerns inside transactions).
- **Mandatory Multi-Collection Transaction Operations (aligned with `DEC-12 v0.5`):**

1. **Login Session Creation (§7.2 #1, `IV-01`):** Atomically executes conditional write `admin_users.findOneAndUpdate({ _id: userId, accountStatus: 'active' }, { $set: { lastLoginAt: now } }, { session, returnDocument: 'after' })`, checks non-null result, and inserts `refresh_sessions` + `refresh_tokens`. Prevents Login-vs-Deactivation Snapshot Isolation Write Skew.
2. **Refresh Token Rotation (§7.2 #2, `ITR-01`):** Atomically marks old `refresh_tokens` `'used'`, writes `refresh_sessions.updatedAt = now`, verifies active `admin_users`, and inserts replacement `refresh_tokens`. Prevents Refresh-vs-Deactivation Write Skew and duplicate successor creation.
3. **Idempotent Logout Revocation (§7.2 #3):** Atomically transitions `refresh_sessions` (`'active' -> 'revoked'`) and revokes active `refresh_tokens` in `tokenFamilyId` with deduplicated `LOGOUT_REVOKED` auditing.
4. **Reuse Detection & Family Revocation (§7.2 #4):** Atomically revokes `refresh_sessions` and all active `refresh_tokens` in `tokenFamilyId` with zero partial state.
5. **`DEC-13` Account Deactivation Precondition (§6.2 — `DEC-13` Remains Unresolved):** Eventual `DEC-13` deactivation must update `admin_users.accountStatus = 'deactivated'` and revoke active `refresh_sessions` + `refresh_tokens` inside an ACID transaction so WiredTiger enforces deterministic write-write conflict serialization against concurrent Login (`admin_users`) and Refresh (`refresh_sessions`).

> [!WARNING]
> **Standalone MongoDB Restriction (`DEC-12 v0.5` §6.2):** MongoDB multi-document ACID transactions are **unsupported on a Standalone `mongod` instance**. `DEC-12 v0.5` explicitly declares Standalone (**Path B**) **NOT ELIGIBLE FOR SELECTION** unless the Project Owner separately approves both a `2,000`-rotation hard cap and a standalone `DEC-13` cross-collection TOCTOU race window.

---

## 3. Topology Alternatives Analysis

| Evaluation Criterion | Option 1: Standalone MongoDB | **Option 2: MongoDB Replica Set *(RECOMMENDED)*** | Option 3: Sharded Cluster |
|---|---|---|---|
| **Multi-Document ACID Transactions (`DEC-12 v0.5`)** | **NOT SUPPORTED.** Forces `DEC-12` Path B compromises (`2,000`-rotation cap + cross-collection `DEC-13` TOCTOU window). | **FULLY SUPPORTED** (`readConcern: 'snapshot'`, `writeConcern: 'majority'`). Satisfies 100% of `DEC-12 v0.5` Path A with zero compromises. | **SUPPORTED** (distributed two-phase commit transactions), with higher latency and complexity than single-RS transactions. |
| **Availability & Failover** | **Low (Single Point of Failure).** Any host crash, OS patch, or disk failure causes full CMS & public API downtime (`GET /api/v1/health` → `503`). | **Capable of HA (3-Node RS across separate failure domains).** Survives 1 member loss via automatic election; loses write quorum if 2 members fail (§7.1). Actual HA remains **unverified (`TBD`)** until infrastructure is confirmed. | **High**, but introduces additional failure modes (`mongos` routers, Config Server RS, balancer). |
| **Operational Complexity** | **Lowest**, but shifts complexity into application code (Path B workarounds) and creates maintenance downtime. | **Moderate & Well-Standardized.** Single connection string (`replicaSet=...` or `mongodb+srv://`); zero application sharding logic; requires internal member auth (§7.2) and oplog monitoring. | **High.** Requires Config Server RS (`3` nodes), `mongos` routers (`2+`), and multiple Shard Replica Sets (`6+` nodes), plus shard-key governance. |
| **Backup & Restore** | Direct single-node dump/snapshot only; no oplog for point-in-time consistency. | **Consistent Point-in-Time Options** via `mongodump --oplog` on a Secondary, crash-consistent volume snapshots, or managed PITR (§7.3). *(Backup still consumes Secondary I/O/CPU and must be verified via restore drills.)* | **Complex.** Requires cluster-wide coordinated consistent snapshots across Config Servers and all Shards. |
| **Scalability (`ASM-01`, `ASM-02`)** | Vertical only. | **Right-Sized.** Easily handles read-heavy corporate traffic (`ASM-01`) and `< 50` internal CMS editors (`ASM-02`); supports vertical scaling later without app refactoring. | **Over-Engineered for Release 1.** Designed for multi-terabyte datasets or extreme write throughput far beyond corporate CMS needs. |
| **Structural Infrastructure Cost** | Lowest raw compute, but highest outage risk and security-architecture compromise. | **Balanced & Predictable.** 3-node Replica Set is the standard production baseline for ACID + fault tolerance without sharding overhead. | **Highest.** Multiple times the compute, storage, and operational cost of a Replica Set with zero Release 1 benefit. |
| **Alignment with Approved Baselines** | **CONFLICTS with `DEC-12 v0.5` Path A** (requires explicit Project Owner exception). | **100% ALIGNED** with Requirements v0.5, Solution Architecture v0.1, DTD v0.1, and `DEC-12 v0.5`. | Technically compatible, but violates Release 1 simplicity (`ASM-01`, `ASM-02`). |

---

## 4. Technical Recommendation

**Primary Recommendation:** Select **Option 2 — MongoDB Replica Set** as the standard deployment topology for ONMATCH Phase 4:
- **Production:** **3-Node Data-Bearing Replica Set** (`1 Primary + 2 Secondaries`, voting majority = `2`), distributed across **3 independent failure domains** (§7.1). *(Avoid `2 Data + 1 Arbiter` unless explicitly constrained by hosting budget, because losing 1 data node in a 2-data+1-arbiter setup prevents `writeConcern: 'majority'` writes from committing until the failed data node recovers.)*
- **Staging:** **3-Node Replica Set** recommended (§6.2) for full failover, replication-lag, and backup/restore parity. A 1-node initialized Replica Set is permitted **only** under documented infrastructure constraints with an explicit Test Coverage Gap record and mandatory Production-equivalent pre-approval tests (§6.2).
- **Local Development:** **1-Node Initialized Replica Set** (`mongod --replSet rs0` + `rs.initiate()`) on the existing local MongoDB `8.2.0` installation — zero Docker required, validates **ACID transaction semantics** locally, **not** an HA test environment (§6.2).
- **Hosting Model (`TBD`):** Whether the Production Replica Set is provisioned as a **Managed MongoDB Service** or **Self-Hosted MongoDB Replica Set** on the Outsourcing Team's servers remains **`TBD`** pending Outsourcing Team & Project Owner confirmation. Both models are compatible with the Express 5 Backend via runtime `MONGODB_URI` configuration without changing source code (`FR-040`, `NFR-021`).

---

## 5. Cloud-Agnostic Logical Deployment Architecture (`[PROPOSED]`)

```mermaid
flowchart LR
    subgraph Edge["Outsourcing Deployment Boundary — Edge & Static Hosting (Provider & Domain TBD)"]
        Proxy["HTTPS Reverse Proxy\n• TLS Termination, Domain, DNS (TBD)\n• /api/* -> Express 5 Backend\n• SPA Fallback -> Static Frontend"]
        FE["Static Frontend Hosting (dist/)\n• React + Vite Static Assets\n• Zero DB Driver / Zero Secrets"]
    end

    subgraph AppZone["Application Runtime Zone (No Docker / No Auto-Deploy)"]
        BE["Express 5 Backend (Node.js 24.x)\n• Official mongodb driver ^7.9.0\n• Runtime Env Vars Only (MONGODB_URI + TLS)\n• Client Auth: SCRAM-SHA-256\n• GET /api/v1/health (FR-039 Connectivity;\n  Readiness Addendum TBD)"]
    end

    subgraph PrivateDB["Private Network Boundary — Proposed 3-Node MongoDB Replica Set (Hosting, Failure Domains & HA TBD / Unverified)"]
        P[("Failure Domain A (TBD)\nMongoDB Primary\n• Writes & ACID Tx\n• Oplog Source")]
        S1[("Failure Domain B (TBD)\nMongoDB Secondary 1\n• Async Oplog Sync\n• Failover Candidate")]
        S2[("Failure Domain C (TBD)\nMongoDB Secondary 2\n• Async Oplog Sync\n• Backup Target")]
        P <-->|"TLS 1.2+ & Internal Auth\n(Keyfile or X.509 TBD)"| S1
        P <-->|"TLS 1.2+ & Internal Auth\n(Keyfile or X.509 TBD)"| S2
        S1 <-->|"Election Heartbeats"| S2
    end

    Backup[("Off-Host Encrypted Backup Storage\n(Target, Method & Retention TBD)")]

    Proxy -->|"Static Routes"| FE
    Proxy -->|"Internal HTTP/HTTPS (/api/*)"| BE
    BE -->|"TLS 1.2+ + SCRAM-SHA-256\n(Private IP / Allowlist Only)"| P
    BE -.->|"Auto-Failover Discovery"| S1
    BE -.->|"Auto-Failover Discovery"| S2
    S2 -->|"Full-Instance Dump from Single Member\n(mongodump --oplog / Snapshot)"| Backup
```

---

## 6. Environment-Specific Requirements & Environment Parity (`FIND-04`)

### 6.1 Environment Comparison Matrix

| Requirement | Local Development | Staging | Production |
|---|---|---|---|
| **Topology** | 1-Node Initialized Replica Set (`rs0`) on local MongoDB `8.2.0` | **3-Node Replica Set (Recommended)** *(1-Node RS exception only with documented constraint & coverage gap)* | **3-Node Data-Bearing Replica Set** across 3 independent failure domains |
| **ACID Transactions (`DEC-12 v0.5`)** | Enabled (Path A transaction semantics parity) | Enabled (Path A mandatory) | Enabled (Path A mandatory: `readConcern: 'snapshot'`, `writeConcern: 'majority'`) |
| **HA / Failover Testing** | **NOT an HA environment** (single node only) | **Supported on 3-Node RS** *(untested if 1-Node exception used)* | **Required prior to Production Approval** (§6.2) |
| **Client Auth & Internal Auth** | Local dev credentials via `.env` (never committed) | **SCRAM-SHA-256** (client) + **Keyfile/X.509** (internal if 3-node) | **SCRAM-SHA-256** (client) + **Keyfile or X.509** (internal, `TBD`) |
| **TLS in Transit** | Optional (`localhost` only) | **Mandatory TLS 1.2+** (valid CA; no `tlsAllowInvalidCertificates`) | **Mandatory TLS 1.2+** (valid CA; no `tlsAllowInvalidCertificates`) |
| **Network Exposure** | `127.0.0.1` loopback only | Private network / strict IP allowlist only | **Private network / strict IP allowlist only** (zero `0.0.0.0/0` exposure) |
| **Backups & Restore Drills** | Not required (re-seedable) | Restore drill target | **Point-in-time consistent backups + off-host encrypted storage + periodic restore verification** (§7.3) |

### 6.2 Environment Parity Rules & Mandatory Pre-Production Tests (`FIND-04`)
- **Local Development Limitation:** A local 1-node initialized Replica Set faithfully exercises MongoDB **ACID transaction semantics** (`readConcern: 'snapshot'`, `writeConcern: 'majority'`, `WriteConflict` retries for `DEC-12 v0.5` Path A), **but is NOT an HA test environment** — it cannot validate Primary elections, replication lag, network partitions, or majority quorum loss.
- **Staging Recommendation & Constrained Exception:** A **3-Node Replica Set** is the recommended Staging topology. A **1-Node Staging Replica Set** is permitted **only** if the Outsourcing Team documents an explicit infrastructure constraint; in that case, the team **must record the resulting Test Coverage Gap** (untested elections, replication lag, quorum loss, and Secondary backup I/O impact) and execute the Production-equivalent tests below against a 3-node Production-equivalent environment before Production Approval.
- **Mandatory Production-Equivalent Pre-Approval Tests (`PENDING — NOT EXECUTED`):**
  1. **Test A — Single-Statement Retryable Writes Outside Transactions (`DEC01-V07-01`):**
     - Verify `retryWrites=true` behavior **only** for supported standalone single-statement CRUD operations executed **outside** multi-document transactions (individual writes inside a multi-document transaction are **not** individually retryable, regardless of `retryWrites`).
     - Verify supported retryable write behavior during transient network interruption or Primary election.
     - Verify no assumption that arbitrary multi-document business workflows become idempotent.
     - Verify no confusion between single-statement retryable writes and transaction-level retry handling.
  2. **Test B — Multi-Document Transaction Recovery (`DEC01-V07-01`):**
     - Test `DEC-12` Login and Refresh multi-document ACID transactions **independently from Test A** under Primary stepdown / failover or transaction failure.
     - Verify Core Transaction API usage (`startTransaction`, `commitTransaction`, `abortTransaction`), noting that `commitTransaction()` and `abortTransaction()` are retryable operations independent of single-statement `retryWrites`.
     - Verify `TransientTransactionError` full-transaction retry according to approved `DEC-12 v0.5`.
     - Verify `UnknownTransactionCommitResult` commit-only retry (`commitTransaction()` only).
     - Verify no rerunning the transaction workflow solely because commit acknowledgement was lost.
     - Verify no premature Access Token or Refresh Cookie issuance.
     - Verify no duplicate Refresh Session or Token Family.
     - Verify no partial session/token records after failover or transaction failure.
     - Verify application retry limits and driver-internal commit retry behavior remain subject to the existing DTD Verification Requirements in §7.4.
  3. **Quorum Loss, Primary Election & Health/Readiness Recovery (`DEC01-V09-01`):**
     - **(a) MongoDB Reachability & Approved `GET /api/v1/health` Connectivity Behavior (`FR-039`, `AC-12`):** Verify whether MongoDB remains reachable and that `GET /api/v1/health` behaves strictly per its approved liveness and MongoDB connectivity (`ping`) contract (`200` when service liveness and DB connectivity succeed; sanitized `503 SERVICE_UNAVAILABLE` when DB connectivity fails, with zero credential, URI, internal hostname, or stack-trace leakage). Do **not** force `GET /api/v1/health` to return `503` solely because majority quorum is lost if its approved connectivity contract still reaches a surviving node, and do **not** treat a `200` connectivity response alone as proof of Primary availability or majority-write capability.
     - **(b) Primary Eligibility & Election State:** Verify that during majority quorum loss (`2` of `3` voting members down), no eligible Primary exists and no new Primary can be elected (a surviving former Primary steps down to Secondary; a surviving existing Secondary remains Secondary), and that an eligible Primary is elected once majority quorum is restored.
     - **(c) Majority-Acknowledged Write Capability:** Verify that during quorum loss, primary-targeted operations and `writeConcern: 'majority'` writes / `DEC-12` ACID transactions fail gracefully within bounded timeouts with sanitized error envelopes, and succeed cleanly once majority quorum and Primary election recover.
     - **(d) Readiness Mechanism Behavior *(Pending Controlled DTD Addendum & Approval)*:** If a separate DTD-level readiness mechanism (or Controlled DTD Addendum) is approved before implementation (§7.4), verify that it accurately reports degraded/unready state during quorum loss and recovered/ready state only after majority quorum and Primary election complete, without disclosing secrets or internal topology details.
  4. **Backup & Isolated Restore Verification (`FIND-01`):** Execute full-instance backup from a single Replica Set member and restore into an isolated Replica Set, validating document integrity, indexes, and measured recovery time against `TBD` RPO/RTO.
  5. **Security Perimeter Verification:** Verify TLS 1.2+ certificate validation, Internal Member Auth (`Keyfile`/`X.509`), Client SCRAM-SHA-256 least privilege, and firewall rejection of external connections to port `27017`.

### 6.3 Indeterminate Transaction Commit & Login Recovery Tests

| Test ID | Scenario | Expected Result |
|---|---|---|
| `DEC01-REC-01` | **Scenario A (DB Commit Outcome Indeterminate):** Backend sends `commitTransaction()` for Login, but database acknowledgement is lost and commit outcome remains unresolved after bounded retries | Backend treats outcome as potentially committed; no premature Access Token or Refresh Cookie is issued; Client receives sanitized `503` without secret/internal disclosure |
| `DEC01-REC-02` | Retry Login using the same valid idempotency key, principal, and request context (after Scenario A indeterminate commit or Scenario B lost HTTP response) | Converges on the single logical Login operation; no additional Refresh Session or Token Family is created |
| `DEC01-REC-03` | **Scenario B (DB Commit Confirmed, HTTP Response Lost):** MongoDB confirms Login commit, HTTP response is lost before reaching Client, and Client retries using the same idempotency key, principal, and request context | Backend treats operation as a confirmed committed Login (not an indeterminate DB transaction), does not create a second independent session, and recovers the original response via the DTD-approved secure response-recovery mechanism with no plaintext token persistence |
| `DEC01-REC-04` | Login response-recovery material expires or is unavailable while the previous Login operation remains unresolved | Fail closed: (1) Backend MUST NOT issue a new Login response or create another Refresh Session while the previous Login operation remains unresolved; (2) Backend MUST first safely resolve the previous operation per the DTD-approved orphan-session policy (revocation, expiration, or another explicitly justified and approved policy); (3) only after safe resolution may the Client initiate a new Login operation with a new idempotency key; (4) Backend MUST NOT reconstruct the original Refresh Token from its SHA-256 hash; (5) Backend MUST NOT disclose any previous session or token information |
| `DEC01-REC-05` | Refresh commit succeeds but `T2` delivery fails | `T1` remains consumed; no premature `T2` delivery claim |
| `DEC01-REC-06` | Client retries `T1` after an unacknowledged successful Refresh commit | `DEC-12` Reuse Detection revokes the Token Family and requires re-authentication |
| `DEC01-REC-07` | Client attempts to reuse `T1` after Reuse Detection | Request is rejected; no token restoration or successor issuance |
| `DEC01-REC-08` | Logout commit succeeds but acknowledgement is lost | Repeated Logout converges to revoked state without duplicate audit events |
| `DEC01-REC-09` | Commit outcome remains indeterminate after bounded retries | Sanitized `503`; no assumption that the transaction aborted |
| `DEC01-REC-10` | External notification during a retried transaction | No notification occurs before successful commit |
| `DEC01-REC-11` | **Concurrent Login Requests with the Same Idempotency Key:** Two or more concurrent requests use the same valid idempotency key, principal, and request context | All requests converge on one logical Login operation; exactly one logical Refresh Session / Token Family is created; no duplicate Refresh Session or Token Family is created; no concurrent request receives an unauthorized or mismatched token response; recovery follows the DTD-approved secure response-recovery mechanism |
| `DEC01-REC-12` | **Same Idempotency Key Reused Across Different Principals:** A request attempts to reuse an idempotency key previously associated with a different principal | Request is rejected safely; no previous session or token information is disclosed; no additional Refresh Session or Token Family is created; the original operation remains bound to its original principal |
| `DEC01-REC-13` | **Same Idempotency Key Reused with a Different Request Context:** A request reuses an existing idempotency key but changes the materially relevant request context or payload | Request is rejected safely; no previous Login response, Refresh Token, or session information is disclosed; no duplicate Refresh Session or Token Family is created; the original idempotency record remains unchanged |
| `DEC01-REC-14` | **Expired or Unavailable Recovery Material with an Orphaned Session:** Login transaction may have committed successfully, but original HTTP response was lost and secure response-recovery material is unavailable or expired | Backend fails closed; original Refresh Token is not reconstructed from its hash; Backend resolves the potentially orphaned Refresh Session according to the DTD-approved policy; Backend does not permit a new Login operation with a new idempotency key until the previous operation is safely resolved; no duplicate Refresh Session or Token Family is created; no previous session or token information is disclosed |

**Execution Status:** `PENDING — NOT EXECUTED`.

These test cases define verification requirements only. They do not constitute implementation authorization.

---

## 7. Production Failure Domains, Security, Backup & Operational Specifications

### 7.1 Production Failure Domains, Majority Quorum & Failover (`FIND-03`)
- **Failure-Domain Isolation Recommendation:** Distribute the **3 data-bearing Replica Set members** across **3 independent failure domains** (distinct physical hosts, power/network racks, or availability zones — exact infrastructure topology **`TBD`** by Outsourcing Team). Co-locating all 3 members on a single physical host, hypervisor, or shared storage volume defeats fault tolerance and creates a Single Point of Failure.
- **Majority Quorum & Election Behavior (3 Voting Data-Bearing Members → Majority Quorum = `2`):**
  - **Loss of 1 Member (`2 / 3` healthy):** Majority quorum (`2`) is preserved. If a Secondary fails, the Primary continues committing `writeConcern: 'majority'` writes and `DEC-12` ACID transactions. If the Primary fails, the 2 surviving Secondaries hold an election and elect a new Primary automatically; during the brief election transition, primary-targeted operations pause or fail until the new Primary is elected.
  - **Loss of 2 Members (`1 / 3` healthy):** Majority quorum (`2`) is **lost**. Exact surviving-member state depends on its prior role:
    - If the surviving member **was previously Primary**, it detects loss of contact with a majority of voting members and **steps down to Secondary** to prevent split-brain.
    - If the surviving member **was already Secondary**, it **remains Secondary** and **cannot elect a new Primary** without a majority of voting members.
    In either case, **no Primary can exist**, **no new Primary can be elected**, and **no `writeConcern: 'majority'` writes or `DEC-12` ACID transactions can complete** until at least 2 voting data-bearing members are restored and elect a Primary. Health connectivity (`FR-039`/`AC-12`) versus the proposed majority-write readiness operational concern is governed by §7.4 (pending Controlled DTD Addendum where approved DTD v0.1 behavior would change).
- **Explicit Non-Guarantee of High Availability:** Because the Production hosting provider, physical/AZ separation, and network redundancy remain **`TBD`**, **this document does NOT guarantee High Availability**. HA is confirmed only after the Outsourcing Team verifies failure-domain separation and passes Production-equivalent failover tests (§6.2).

### 7.2 Separation of Client Authentication vs. Replica Set Internal Authentication (`FIND-02`)
Two distinct authentication boundaries must be enforced independently:
1. **Client-to-Database Authentication (Backend App → MongoDB):**
   - Express 5 Backend authenticates via **SCRAM-SHA-256** (or X.509 if outsourcing standard, `TBD`) using a dedicated least-privilege application user granted strictly `readWrite` on the single ONMATCH database (no `root`, `clusterAdmin`, or `dbAdminAnyDatabase`).
   - Separate administrative/backup credential for index creation and backups; credentials injected solely via Backend runtime env vars (`NFR-001`; never in Git, Frontend `dist/`, or `503` responses).
2. **Internal Replica Set Member Authentication (Primary ↔ Secondaries):**
   - Mandatory in Staging (3-node) and Production so unauthorized rogue nodes cannot join the Replica Set or replicate oplog data.

| Criterion | Internal Auth Option A: `Keyfile` (`security.keyFile`) | Internal Auth Option B: `X.509` Member Certificates (`clusterAuthMode: x509`) *(Long-Term Recommendation)* |
|---|---|---|
| **Mechanism** | Shared random base64 secret (`6`–`1024` chars, CSPRNG generated) identical across all members; also enables RBAC (`authorization: enabled`). | Per-member X.509 certificates signed by a trusted private internal CA over mandatory TLS 1.2+, with SAN/hostname validation and matching `O`/`OU`/`DC` attributes across members. |
| **Credential Storage & Access Control** | Stored strictly on host-restricted paths (`chmod 400`, owned solely by `mongod` service user); never committed to Git or exposed in logs. | Private keys stored per-host (`chmod 400`, `mongod` owner); CA private key kept offline / outside DB hosts; certificate expiry monitored proactively. |
| **Rotation & Migration Reality (`DEC01-V03-01`)** | **Supports multi-key YAML sequence & 2-pass rolling rotation** (does **not** necessarily require a full-cluster maintenance window; see rolling procedure & prerequisites below). | Supports rolling per-member certificate renewal. Rolling migration from Keyfile to X.509 follows MongoDB's supported sequence: **`sendKeyFile` → `preferX509` → `requireX509`** (requires TLS 1.2+ enabled and valid CA trust chain on all members). |
| **Selection Status** | **`TBD`** — Acceptable option if Outsourcing Team has no internal PKI yet. | **`TBD` (Recommended Long-Term)** — Preferred alternative once Outsourcing PKI or Managed MongoDB is confirmed. |

- **Keyfile Multi-Key YAML Sequence & Two-Pass Rolling Rotation Procedure (`DEC01-V03-01`, ref. `mongodb.com/docs/manual/tutorial/rotate-key-replica-set/`):**
  - A Replica Set member `security.keyFile` **can contain multiple keys using a YAML sequence** (e.g., `- "<oldKey>"` and `- "<newKey>"`, or YAML block scalar `- |` entries). Internal member authentication succeeds as long as communicating members share **at least one matching key**.
  - **Pass 1 (Introduce New Key):**
    1. Generate a new CSPRNG key (`6`–`1024` chars) and distribute keyfiles containing **both old and new keys** (YAML sequence, `chmod 400`, owned solely by `mongod`) to all Replica Set members.
    2. Restart **Secondaries one at a time** (graceful shutdown and restart).
    3. Verify each Secondary rejoins and is healthy (`rs.status()`, replication caught up) before proceeding to the next member.
    4. **Step down and restart the Primary** only after all Secondaries are verified healthy.
    5. Verify the entire Replica Set is healthy and replicating normally with both keys loaded.
  - **Pass 2 (Retire Old Key):**
    1. Distribute keyfiles containing **only the new key** (`chmod 400`, owned by `mongod`) to all members.
    2. Repeat the exact rolling restart procedure (Secondaries one at a time with health verification between restarts, then Primary stepdown and restart last).
    3. Verify all members authenticate using only the new key and Replica Set health is normal.
  - **Mandatory Operational Prerequisites & Safety Conditions:**
    - **Preserve majority quorum (`2/3`)** throughout the entire procedure; **never** restart multiple members simultaneously.
    - **Verify member health and replication state** between every single member restart before continuing.
    - **Rollback & Maintenance Escalation Conditions:** If any member fails to rejoin, exhibits authentication errors, suffers excessive replication lag, or threatens majority quorum, **halt rotation immediately**, roll back the affected member's keyfile to the last known-good state, and escalate to a controlled maintenance window if remediation cannot proceed safely online.
    - **No Unconditional Zero-Downtime Claim:** Rolling rotation minimizes disruption and avoids a mandatory full-cluster maintenance window, **but does NOT guarantee unconditional zero downtime** — Primary stepdown triggers a brief election transition whose application impact depends on infrastructure health and client retry behavior (§7.4).

### 7.3 Backup Consistency, Restore Sequence & Policy Separation (`FIND-01`, `DEC01-ITR-03`)
- **Separation of Technical Recommendation vs. Approved Backup Policy:** This section defines **Technical Backup Recommendations** only. The **Production-Approved Backup Policy** (exact backup method, schedule, RPO, RTO, and retention duration) remains **`TBD`** pending Project Owner and Outsourcing Team confirmation; no RPO, RTO, or retention numbers are approved here.
- **Workload Impact Qualification:** Executing backups against a Secondary (`readPreference=secondary`) avoids placing dump reads directly on the Primary, **but does NOT guarantee zero impact on Primary or Secondary performance**. Backups consume disk I/O, CPU, memory, and WiredTiger cache on the Secondary (which can increase replication lag or reduce failover headroom if undersized; actual impact must be measured on Staging/Production-equivalent hardware — `TBD`).
- **Point-in-Time Consistent Backup Approaches & Limitations:**
  - **Method A — Self-Hosted Full-Instance Logical Dump (`mongodump --oplog --gzip` on Secondary):**
    - **Strict Full-Instance Requirement & Dump-Side Incompatible Options (`DEC01-ITR-03`, `DEC01-V05-03`, `DEC01-V06-02`):** `mongodump --oplog` requires a **full-instance dump from a single Replica Set member** (executing against a Secondary is recommended; it does **not** mean that all Replica Set members must be dumped) and **cannot be combined with dump-side filtering/scope options**, specifically:
      - `--db`
      - `--collection`
      - `--dumpDbUsersAndRoles`
      - `--query`
      It requires a dedicated backup account granted the MongoDB built-in **`backup`** role on the **`admin`** database. *(Restore-side restrictions for `mongorestore --oplogReplay` are documented separately below.)*
    - **Oplog Window & Version Constraints:** The Replica Set oplog retention window must exceed total dump duration or consistency fails; `mongodump`/`mongorestore` (`MongoDB Database Tools`) versions must be compatible with the target MongoDB server major version. Provides point-in-time consistency *as of dump completion*, **not** arbitrary-second PITR between scheduled dumps unless paired with continuous oplog archiving.
  - **Method B — Crash-Consistent Storage Volume Snapshot (Self-Hosted):** Captures block-level snapshot of WiredTiger data + journal. Data files and WiredTiger journal **must** reside on the same atomic snapshot volume (otherwise requires `db.fsyncLock()` coordination); provides snapshot-time recovery only, not continuous PITR unless paired with oplog archival.
  - **Method C — Managed Provider Continuous Backup / PITR:** Automated snapshots + continuous oplog archiving managed by the DB provider (**`TBD`** depending on Managed vs. Self-Hosted decision).
- **Restore Sequence & Mandatory Isolated Restore Verification:**
  - Backups are considered **unverified** until restored cleanly into an **isolated non-production Replica Set** (never overwrite Production during drills).
  - **Standard Logical Restore Sequence, Restrictions & Privileges (`Method A` — `DEC01-V03-03`):**
    - **Full-Dump Precondition & Prohibited Namespace Filters:** `mongorestore --oplogReplay` requires a **full-instance dump from a single Replica Set member created with `mongodump --oplog`** and **cannot be combined with namespace filtering options**, including `--db`, `--collection`, `--nsInclude`, `--nsExclude`, `--nsFrom`, and `--nsTo`.
    - **Required Restore Role & Least-Privilege Governance (`applyOps`):** Because `mongorestore --oplogReplay` internally executes `applyOps`, it requires a **user-defined restore role granting `anyAction` on `anyResource`** on the isolated restore target. Mandatory security controls:
      1. Grant **only** to a dedicated **Restore Operator** identity.
      2. Use **only** against the **isolated restore target** (never on Production runtime databases for routine operations).
      3. **Never** grant to the Express 5 Backend application runtime identity (`readWrite` app user).
      4. Do **not** use the restore role as a general-purpose administrator credential.
      5. **Revoke or disable** the elevated restore credential immediately after the restore operation completes.
      6. **Record restore activity** (operator, timestamp, target, result) and **verify the restored deployment** completely before reconnecting it to any production network.
    - **Execution Sequence:** (1) Provision a clean, isolated target Replica Set with compatible MongoDB version; (2) verify `oplog.bson` exists in the full dump archive; (3) execute `mongorestore --oplogReplay --gzip` using the dedicated temporary Restore Operator credential (with zero namespace filters); (4) revoke/disable the elevated restore credential and record the restore audit entry; (5) confirm index build completion and Secondary oplog sync; (6) verify document counts & index integrity across Core CMS and Auth collections (`landing_pages`, `products`, `news_posts`, `media_assets`, `admin_users`); (7) confirm `GET /api/v1/health` returns `200` on the isolated target (verifying Backend liveness and MongoDB connectivity per `FR-039`/`AC-12`) **and separately verify** an elected Primary, healthy Secondary replication state, and successful `writeConcern: 'majority'` write capability on the isolated target *(never treat a `200` connectivity response alone as sufficient proof that the restored Replica Set is ready to accept majority writes)*; (8) record measured recovery time against `TBD` RTO/RPO targets before any network reconnection.

### 7.4 TLS, Network Access, Monitoring & Application Failover / Retry Contract (`DEC01-ITR-02`)
- **TLS 1.2+:** Mandatory for all client-to-DB and intra-Replica-Set connections in Staging & Production (`tls=true`, valid CA verification; `tlsAllowInvalidCertificates=true` strictly prohibited). Encryption at rest: **`TBD`** (storage-volume vs. managed KMS).
- **Network Isolation:** Port `27017` (or custom port) must be unreachable from the public internet; firewall/security-group allowlist permits connections strictly from Express 5 Backend host(s) and authorized backup/admin host(s) (`TBD` IPs/CIDRs).
- **Health Check, Readiness & Monitoring (`FR-039`, `AC-12`):**
  - **A. Existing Approved Health-Check Requirement (`FR-039`, `AC-12`, Solution Architecture v0.1, DTD v0.1 — Immutable Baseline):** Approved baselines define `GET /api/v1/health` as a lightweight, public, secret-free liveness and MongoDB connectivity check (`ping`), returning sanitized `200` (`ok`/`connected`) or `503 SERVICE_UNAVAILABLE` (zero credentials, DB URIs, internal hostnames, or stack traces). `FR-039` and `AC-12` do **not** currently mandate a majority-write readiness probe; `DEC-01` preserves the approved `GET /api/v1/health` contract unchanged.
  - **B. Additional Operational Readiness Concern *(Proposed Architectural Concern — Not Yet Approved)*:** A successful MongoDB `ping` alone verifies connectivity to a reachable `mongod` node, **but does NOT prove that the Replica Set has a Primary or that `writeConcern: 'majority'` writes can complete**. During majority quorum loss, the Backend may still reach a surviving Secondary even though primary-targeted writes and `DEC-12` ACID transactions cannot complete. Similarly, during a brief Primary election, primary-targeted operations pause or fail until a new Primary is elected.
  - **C. Controlled DTD Addendum Governance (`DEC01-V09-01`):** `DEC-01` does **not** invent a new public endpoint, API contract, or response schema, does **not** assert that the existing public `GET /api/v1/health` endpoint must return `503` solely because majority-write readiness is unavailable, and does **not** claim that a readiness mechanism has already been DTD-verified. If a separate readiness mechanism or modification to approved DTD v0.1 health behavior is needed, its exact mechanism, endpoint behavior, timeout bounds, and separation between liveness/connectivity and majority-write readiness are **DTD-level implementation requirements subject to a Controlled DTD Addendum and formal approval before implementation**. Any approved health or readiness response MUST remain secret-free and MUST NOT expose internal topology details.
  - **Operational Monitoring & Alerting:** Monitor Replica Set member states & elections, replication lag, oplog window headroom, connection pool utilization, disk space, slow queries, and `GET /api/v1/health` (`200` vs. `503`).
- **Application Failover, Core Transaction API Retry & Idempotency Contract (`mongodb ^7.9.0` — `DEC01-ITR-02`, `DEC01-V03-02`, `DEC01-V05-02`, `DEC01-V07-01`):**
  1. **Retryable Writes Outside Transactions (`retryWrites`):** `retryWrites` controls **only** eligible standalone single-statement write operations executed **outside** multi-document transactions (not every CRUD operation is retryable). `retryWrites=true` does **not** make arbitrary multi-document business workflows idempotent, and **individual write operations inside a multi-document transaction are NOT individually retryable, regardless of `retryWrites`**.
  2. **Retryable Reads Outside Transactions (`retryReads`):** `retryReads` is a **separate driver configuration** from `retryWrites`. It controls eligible read operations executed **outside** multi-document transactions according to MongoDB driver and server support (e.g., `find`, non-writing `aggregate`, `countDocuments`, `distinct`). **Individual read operations inside an active multi-document transaction are NOT individually retryable** (the driver executes reads once inside a transaction and propagates errors to transaction-level handling). `retryReads` is intentionally kept separate from §6.2 Test A, which specifically verifies retryable writes.
  3. **Transaction-Control Operations & Core Transaction API Mandate (`startTransaction` / `commitTransaction` / `abortTransaction`):**
     - `commitTransaction()` and `abortTransaction()` are **retryable transaction-control operations** whose retry behavior is **independent of `retryWrites`** (setting `retryWrites=false` does **not** disable `commitTransaction()` or `abortTransaction()` retries).
     - All `DEC-12 v0.5` multi-document transactions must use the **Core Transaction API** (not `withTransaction()`) so the Backend deterministically enforces `DEC-12`'s approved bounded application retry policy (`max 2` retries per `DEC-12 v0.5` §7.2) and tight HTTP request latency bounds. `withTransaction()` must **not** be used for this bounded-retry workflow unless formally proven to satisfy every approved `DEC-12 v0.5` retry and latency requirement.
  4. **Disambiguation of Retry Layers & Mandatory DTD Verification (`DEC01-V05-02` — Controlled DTD Clarification Preserving `DEC-12 v0.5`):**
     - To eliminate ambiguity across **(a) Backend application-level retry attempts**, **(b) MongoDB Node.js Driver internal retry behavior for `commitTransaction()`**, **(c) overall transaction/login operation timeout**, and **(d) indeterminate commit outcome handling**, `DEC-01` does **not** assume or hardcode unverified driver-internal retry counts.
     - Before implementation, the **Detailed Technical Design (DTD)** MUST explicitly verify and establish (marked as **DTD Verification Requirements** where pinned-version behavior must be confirmed directly against the exact installed driver):
       - The exact pinned MongoDB Node.js Driver version selected for implementation (within `^7.9.0`).
       - Whether and how that exact driver version internally retries `commitTransaction()` *(DTD Verification Requirement)*.
       - How driver-level retries interact with the Backend application's maximum retry policy (`DEC-12 v0.5` `max 2` retries).
       - The maximum total commit attempts (combining driver-internal and application-level attempts) and an overall transaction/login operation time budget.
       - How `UnknownTransactionCommitResult` is handled without accidentally rerunning the transaction callback.
       - How `TransientTransactionError` is handled, including the exact preconditions under which a complete transaction retry is safe.
       - Exact behavior when the commit result remains indeterminate after the retry/time budget is exhausted.
       - How the system prevents premature JWT issuance, duplicate Refresh Sessions, and duplicate Token Families across all retry layers.
       - How the Login idempotency mechanism (`DEC01-V05-01`, Subsection C.2 below) participates in post-exhaustion recovery.
  5. **A. `TransientTransactionError` Handling (Outer Loop — Full Transaction Retry):**
     - Abort the current transaction (`abortTransaction()`) as appropriate if still active.
     - Retry the **entire** transaction workflow against a fresh snapshot only when safe (zero non-idempotent external side effects).
     - Enforce the exact application retry limit specified by `DEC-12 v0.5` (`max 2` retries) within the DTD-defined overall time budget.
     - Ensure **zero external side effects** (no JWT signing/issuance, no emails, no webhooks) occur inside any retryable transaction attempt.
  6. **B. `UnknownTransactionCommitResult` Handling (Inner Loop — Commit-Only Retry):**
     - Retry **only `commitTransaction()`**; **never** rerun the transaction callback/workflow.
     - Enforce the bounded commit retry policy specified by `DEC-12 v0.5` (`max 2` application retries, coordinated with driver-internal commit retry behavior and overall time budget verified in DTD).
     - **Never** interpret exhausted commit retries as proof that the transaction aborted — the server may have already committed before the network connection dropped.
  7. **Connection Recovery & Timeout Bounds:** Configure bounded `serverSelectionTimeoutMS`, `connectTimeoutMS`, and `socketTimeoutMS` aligned with the DTD overall operation time budget so Primary elections recover cleanly within limits and hard outages fail fast with sanitized `503`/`500` envelopes (zero URI/credential/secret leakage).

#### C. Retry Exhaustion / Indeterminate Commit Handling
*(Controlled DTD Clarification — Preserves DEC-12 v0.5 Security Baseline)*

When `commitTransaction()` retry attempts are exhausted and the transaction outcome remains indeterminate, the Backend MUST treat the outcome as potentially committed. Retry exhaustion MUST NOT be interpreted as proof that the transaction aborted.

**1. No Premature Token Issuance**

- Never issue an Access Token or Refresh Cookie before the transaction commit is definitively confirmed.
- Never assume an indeterminate commit has been rolled back.
- Never rerun a transaction workflow solely because the commit acknowledgement was lost.

**2. Login — Idempotency-Based Recovery (`DEC01-V05-01`, `DEC01-V06-01`)**

- **Distinction Between Database Commit Uncertainty and HTTP Response Loss (`DEC01-V06-01`):** Login recovery MUST NOT conflate the following two distinct failure scenarios:
  - **Scenario A — Database Commit Outcome Indeterminate:** The Backend sends `commitTransaction()`, but the database acknowledgement is lost and the Backend cannot confirm whether MongoDB committed. Expected behavior: treat the outcome as potentially committed; do **not** issue JWTs or Refresh Cookies prematurely; follow the bounded commit retry and indeterminate-outcome policy (§7.4 Application Failover Contract items 3, 4, and 6 — Core Transaction API, Retry-Layer Disambiguation, and B. `UnknownTransactionCommitResult` Handling — together with Subsection C.5 Indeterminate Commit Response); return a sanitized `503 SERVICE_UNAVAILABLE` if the outcome remains unresolved.
  - **Scenario B — Database Commit Confirmed, HTTP Response Lost:** MongoDB confirms that the Login transaction committed, but the HTTP response containing the original Login result is lost before the Client receives it. Expected behavior: treat the operation as a **confirmed committed Login** (not an indeterminate database transaction); when the Client retries using the same idempotency key, principal, and request context, the Backend follows the DTD-approved secure response-recovery mechanism and MUST NOT create a second independent Login session; if secure recovery is unavailable or expired, apply the orphan-session resolution and fail-closed policy below.
- **Operation Correlation & Principal/Request Binding:** Each Login operation MUST carry a unique, unpredictable idempotency key / operation correlation identifier generated by the Client and retained across retries of the same logical Login request. The idempotency key MUST be strictly bound to the authenticated login attempt and the intended principal and request context.
- **Cross-Principal & Payload-Mismatch Rejection:** The same idempotency key MUST NOT be usable across different principals or materially different request payloads. Reuse of the same idempotency key with a different principal or materially different request context MUST be rejected safely without disclosing prior session or token state.
- **Atomic Persistence & Concurrent Convergence:** The Backend MUST persist an idempotency record atomically with the Login transaction, linking the operation identifier to the resulting Refresh Session / Token Family. Concurrent requests using the same idempotency key MUST converge on a single logical Login operation and MUST NOT create multiple independent Refresh Sessions or Token Families.
- **Lifecycle, Retention & Non-Disclosure:** The idempotency record MUST have a defined lifecycle, bounded retention, and a safe expiration policy, and MUST NOT contain plaintext passwords, plaintext Refresh Tokens, or private signing keys. A retry MUST NEVER recover or disclose a token response belonging to another principal or request.
- **Hash Non-Reconstructibility & Secure Response-Recovery Guarantee:** Because the approved `DEC-12 v0.5` Refresh Token storage design stores only a SHA-256 hash, SHA-256 token hashes alone cannot reconstruct the original Refresh Token, and the Backend MUST NOT attempt to reconstruct the original Refresh Token from its hash. `DEC-01` requires a secure response-recovery guarantee **without prematurely prescribing a specific encrypted-token-storage implementation**.
- **Mandatory Detailed Technical Design (DTD) Boundary & Approval Scope:** The **Detailed Technical Design (DTD)** MUST define and obtain controlled approval for:
  - Secure recovery of the original Login response after a successful transaction whose HTTP response was lost.
  - Encryption and key-management requirements *if* temporary encrypted response material is selected.
  - Access controls and principal/request-context binding.
  - Replay protection.
  - Expiration, bounded retention, and secure deletion after successful delivery or recovery expiry.
  - Behavior when recovery material is unavailable or expired.
  - Safe handling of a possibly committed Login operation and its associated Refresh Session — including orphan-session revocation, expiration, or another explicitly justified recovery policy — and how the system safely resolves the previous operation before permitting a new Login attempt.
- **Fail-Closed Recovery Rule:** If the original response cannot be securely recovered (or recovery material is unavailable/expired), the Backend MUST **fail closed**: it MUST NOT reconstruct a Refresh Token from its hash, issue an unbound token response, or silently create duplicate sessions under the same idempotency key. A new Login operation MUST use a new idempotency key after the previous operation is safely resolved per the DTD policy. *(Specification requirement only — not yet implemented or tested.)*

**3. Refresh Token Rotation — Fail-Closed Re-authentication Recovery**

- If the Refresh transaction committed successfully but the Backend did not successfully deliver the replacement Refresh Token (T2) to the Client, the previous Refresh Token (T1) remains consumed.
- A subsequent use of T1 MUST follow the approved DEC-12 v0.5 Reuse Detection procedure.
- The Backend MUST revoke the affected Token Family, record the required security event, clear the Refresh Cookie, and require the user to authenticate again.
- The Backend MUST NOT restore T1 to active status, issue another successor token from T1, or bypass Reuse Detection to recover T2.
- This behavior is a deliberate Fail-Closed Security Recovery Policy. It is NOT an idempotent successful Refresh response and MUST NOT be described as one.
- The Client MUST stop retrying the consumed Refresh Token after Reuse Detection and MUST redirect the user to Login.

**4. Logout and Reuse Revocation**

- Logout and Reuse Detection MUST retain the idempotent revocation behavior defined in DEC-12 v0.5.
- Repeated Logout requests MUST converge to the revoked state without duplicate `LOGOUT_REVOKED` audit events.
- Reuse Detection MUST revoke the complete affected Token Family and MUST NOT restore previously consumed tokens.

**5. Indeterminate Commit Response**

- When the commit outcome remains indeterminate after the approved bounded retry policy, return a sanitized `503 SERVICE_UNAVAILABLE`.
- The response MUST NOT disclose database connection strings, credentials, token material, internal transaction details, or sensitive infrastructure information.
- The Client MUST distinguish an indeterminate transaction response from a confirmed transaction abort.
- Client retry behavior MUST follow the operation-specific recovery policy above.

**6. External Side-Effect Isolation**

- JWT signing/issuance and external notifications MUST execute strictly after successful transaction commit.
- Database audit records that must be atomic with a business mutation MUST be written inside the same transaction.
- Reliable external event delivery MUST use the Outbox Pattern where required.
- No external side effect may occur inside a transaction attempt that may be retried.

---

## 8. Alignment with `DEC-12 v0.5` and `DEC-13`

- **`DEC-12 v0.5` (APPROVED `2026-12-01`):** MongoDB Replica Set directly satisfies all four Path A ACID transactions (Login conditional `admin_users` write + session/token insert, Refresh rotation + `refresh_sessions.updatedAt` write, Idempotent Logout revocation, Reuse Detection family revocation) and TTL cleanup (`cleanupAfter`) with zero rotation cap and zero Path B compromises.
- **`DEC-13` ACID Deactivation Precondition (`TBD — DEC-13`):** Replica Set provides the multi-document ACID transaction capability required by `DEC-12 v0.5` §6.2 so eventual `DEC-13` deactivation can atomically update `admin_users` and revoke active `refresh_sessions` + `refresh_tokens`, serializing cleanly against concurrent Login (`IV-01`) and Refresh (`ITR-01`).

---

## 9. Open Decisions & `TBD` Items Pending Confirmation

| Open Item | Owner | Current Status |
|---|---|---|
| **Managed Cloud MongoDB vs. Self-Hosted Replica Set** | Project Owner + Outsourcing Team | **`TBD`** *(No cloud vendor assumed)* |
| **Production Hosting Provider, Failure Domains, Network & IP Allowlist** | Outsourcing Team | **`TBD`** *(HA not guaranteed until confirmed)* |
| **Internal Replica Set Auth Method (`Keyfile` vs. `X.509`)** | Outsourcing Team + Security Lead | **`TBD`** |
| **Backup Method (`mongodump --oplog` vs. Snapshot vs. Managed PITR), Cadence, RPO/RTO & Retention** | Project Owner + Outsourcing Team | **`TBD`** |
| **Encryption-at-Rest Mechanism (Volume vs. Managed KMS)** | Outsourcing Team | **`TBD`** |
| **Staging Replica Set Node Count (`3-node` vs. `1-node` Exception) & Pool Sizing** | Project Owner + Outsourcing Team | **`TBD`** |
| **Companion Decisions (`DEC-02`, `DEC-05`–`DEC-11`, `DEC-13`–`DEC-17`)** | Project Owner | **`TBD` (`[UNRESOLVED]`)** *(Not decided by `DEC-01`)* |

---

## 10. Technical Review & Approval Readiness Checklist

> **Approval & Gate Boundary (`2026-12-01`):** Architecture decision `DEC-01 v1.1` is **`APPROVED — PROJECT OWNER APPROVED`** (`2026-12-01`). **`Implementation Authorization: NOT GRANTED`**. All verification and recovery test cases (§6.2 & §6.3 `DEC01-REC-01`–`DEC01-REC-14`) remain **`PENDING — NOT EXECUTED`**, Production hosting/infrastructure items (§9) remain **`TBD`**, and Controlled DTD Addendum findings (`F-12`, `F-13`, `F-14`) remain unresolved.

- [x] **Topology & `DEC-12 v0.5` Alignment Verified:** Confirmed MongoDB Replica Set satisfies all Path A ACID transactions and `DEC-13` ACID deactivation precondition without conflicting with approved baselines *(design alignment verified; runtime tests remain `PENDING — NOT EXECUTED`)*.
- [x] **Technical Review Findings Resolved (`FIND-01`–`FIND-04`, `DEC01-ITR-01`–`DEC01-ITR-04`, `DEC01-V03-01`–`DEC01-V03-03`, `DEC01-V05-01`–`DEC01-V05-03`, `DEC01-V06-01`–`DEC01-V06-02`, `DEC01-V07-01`, `DEC01-V09-01`, `v0.9`–`v1.1` Remediation):** Verified Transaction-level `readConcern`/`writeConcern`/`readPreference: "primary"`, four-way separation of `retryWrites`, `retryReads`, retryable transaction-control operations (`commitTransaction()`/`abortTransaction()`), and `DEC-12 v0.5` Core Transaction API recovery (Test A vs. Test B, DTD verification requirements, `C. Retry Exhaustion / Indeterminate Commit Handling`, Scenario A vs. Scenario B failure separation, Login idempotency principal/request binding & DTD response-recovery/orphan-session boundary, and `DEC01-REC-01`–`DEC01-REC-14` recovery test matrix), post-commit JWT/Outbox rules, strict separation of approved `FR-039`/`AC-12` `GET /api/v1/health` connectivity from proposed majority-write readiness (pending Controlled DTD Addendum) across §5, §6.2, §7.3, and §7.4, validated §5 cloud-agnostic diagram, `mongodump --oplog` (full-instance dump from a single Replica Set member; `--db`, `--collection`, `--dumpDbUsersAndRoles`, `--query` exclusions) & `mongorestore --oplogReplay` no-filter/`applyOps` Restore Operator governance, Keyfile multi-key YAML sequence 2-pass rolling rotation & X.509 migration, precise failure-domain/quorum state transitions, and environment parity *(specification remediation verified; all tests remain `PENDING — NOT EXECUTED`)*.
- [x] **Hosting-Agnostic & Outsourcing Boundary Verified:** Confirmed zero cloud-vendor lock-in, zero Docker requirement, and zero source-code edits required by Outsourcing Team *(architecture specification verified; actual Production hosting provider, failure domains, and infrastructure remain `TBD` pending Outsourcing Team confirmation)*.
- [x] **Final Technical Review Completed (`PASS WITH CONDITIONS` — `2026-12-02`):** Independent Senior Database & Solutions Architect review of `DEC-01 v1.1` archived at [docs/reports/ONMATCH-PH4-DEC-01-V11-INDEPENDENT-TECHNICAL-REVIEW.md](../reports/ONMATCH-PH4-DEC-01-V11-INDEPENDENT-TECHNICAL-REVIEW.md) with verdict **`PASS WITH CONDITIONS`** (`0` Confirmed Architectural Defects; `0` BLOCKING | `1` HIGH `DEC01-V11-01` | `2` MEDIUM `DEC01-V11-02`–`DEC01-V11-03` | `2` LOW `DEC01-V11-04`–`DEC01-V11-05`). All Pre-Implementation Authorization Conditions (§7.A) and Pre-Production Approval Conditions (§7.B) remain open; **`Implementation Authorization: NOT GRANTED`** (not an unconditional approval).
- [x] **Project Owner Formal Approval Recorded:** Explicit Project Owner approval of `DEC-01 v1.1` recorded on `2026-12-01` (`Approver: Project Owner`; **`Implementation Authorization: NOT GRANTED`**).
