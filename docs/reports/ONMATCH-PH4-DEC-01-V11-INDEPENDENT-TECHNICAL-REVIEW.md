# ONMATCH Phase 4.5 — Independent Technical Review Report: DEC-01 v1.1 (MongoDB Deployment Topology)

## 1. Review Metadata

- **Document ID:** `ONMATCH-PH4-DEC-01-V11-INDEPENDENT-TECHNICAL-REVIEW`
- **Reviewed Document:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md)
- **Reviewed Version:** `v1.1` (Commit `1808949`, `403` lines, `71,744` bytes)
- **Reviewed Document Approval Status:** `APPROVED — PROJECT OWNER APPROVED` (`2026-12-01`)
- **Reviewer Role:** Independent Senior Database Architect and Solutions Architect
- **Review Date:** `2026-12-02`
- **Repository / Branch:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`, branch `main`)
- **Final Verdict:** **`PASS WITH CONDITIONS`**
- **Implementation Authorization Statement:** **IMPLEMENTATION AUTHORIZATION IS NOT GRANTED.** Neither Project Owner approval of `DEC-01 v1.1` (`2026-12-01`) nor this `PASS WITH CONDITIONS` technical review grants authorization to implement MongoDB, backend APIs, authentication, or infrastructure. Implementation remains **`BLOCKED`** pending satisfaction of all Pre-Implementation Authorization Conditions in §7.A, Outsourcing Team infrastructure confirmation, Controlled DTD Addendum final review & approval, and explicit formal Implementation Authorization from the Project Owner.

---

## 2. Review Methodology

This review was conducted strictly as a **read-only independent technical audit** of `DEC-01 v1.1` as an approved architecture baseline without modifying `DEC-01` or any other project file, without installing packages, and without executing runtime tests.

1. **Full-Text Technical Inspection:** Line-by-line review of all sections (§1–§10, L1–L403) of [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md) at commit `1808949`.
2. **Baseline & Cross-Document Verification:** Cross-checked against root [package.json](../../package.json), approved [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) (`v0.5`), historical `DEC-01` review/remediation records (`v0.2`, `v0.3`, `v0.3 → v0.4`), and draft [ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md](../architecture/ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md).
3. **External Authoritative Verification:** Checked MongoDB Node.js Driver `7.9.0` release/compatibility details (Node.js `>= 20.19.0`, security patch advisories) and official MongoDB Replica Set transaction, keyfile rotation, and `mongodump`/`mongorestore` semantics.
4. **Evidence Discipline:** Project Owner approval was not treated as proof of technical verification. Every item is explicitly classified as a **Confirmed Defect**, **Risk / Pre-Implementation Condition**, **Recommendation**, or **Cannot Be Verified (Pending Infrastructure / Runtime Execution)**.

---

## 3. Executive Summary

`DEC-01 v1.1` establishes a **technically sound, standards-compliant MongoDB Replica Set architecture** that aligns cleanly with approved `DEC-12 v0.5` Path A ACID transaction requirements and all ONMATCH governance boundaries (cloud-agnostic, no Docker requirement, no automatic production deployment, zero source edits by Outsourcing Team, and explicit `Implementation Authorization: NOT GRANTED`).

- **Confirmed Architectural Defects:** **`0` BLOCKING | `0` HIGH | `0` MEDIUM | `0` LOW** — No technical contradictions with MongoDB semantics or approved baselines were found in the approved `v1.1` topology decision.
- **Risks & Pre-Implementation Conditions Identified:** **`0` BLOCKING | `1` HIGH | `2` MEDIUM | `2` LOW** (`5` total findings).
- **Verdict Rationale (`PASS WITH CONDITIONS`):** An unconditional `PASS` cannot be issued because:
  1. All Production hosting, failure-domain separation, internal auth selection (`Keyfile` vs. `X.509`), backup/RPO/RTO policy, encryption-at-rest, and Staging topology sizing remain **`TBD`**, and all 19 pre-production verification/recovery test cases (§6.2 & §6.3) remain **`PENDING — NOT EXECUTED`** (`DEC01-V11-01` — HIGH).
  2. Implementation-critical transaction retry, timeout, Login recovery, and readiness contracts deferred by `DEC-01` §7.4 to the Controlled DTD Addendum remain in **`DRAFT — PENDING FINAL TECHNICAL REVIEW`** (`DEC01-V11-02` — MEDIUM).
  3. Specific runtime configuration safeguards — most notably prohibiting `directConnection=true` in multi-node Staging/Production `MONGODB_URI` (`DEC01-V11-03` — MEDIUM) and removing `mongodb` from root frontend `package.json` alongside exact patch pinning (`DEC01-V11-04` — LOW) — must be enforced prior to implementation.

---

## 4. Technical Verification Results (10-Area Scope Matrix)

| # | Review Scope Area | Classification | Status | Evidence & Technical Assessment |
|---|---|---|---|---|
| **1** | **Production Topology: 3-Node Replica Set** | Design Verified / Runtime Unverifiable | **DESIGN SOUND (RUNTIME UNVERIFIABLE)** | §4 (L96), §6.1 (L143), §7.1 (L205–L213) specify a 3-node data-bearing Replica Set (`1 Primary + 2 Secondaries`, voting majority `2`) across 3 independent failure domains, rightly rejecting `2 Data + 1 Arbiter` for `writeConcern: 'majority'` workloads and explicitly refusing to guarantee HA while hosting is `TBD`. Actual failure-domain isolation and failover **cannot be verified** until infrastructure is provisioned. |
| **2** | **Staging Topology: 3-Node Recommended; 1-Node Only When Constrained** | Design Verified | **PASS** | §4 (L97), §6.1 (L143), §6.2 (L153) establish 3-node RS as default Staging recommendation and require documented infrastructure constraint, explicit Test Coverage Gap record, and 3-node Production-equivalent pre-approval testing if 1-node Staging is used. |
| **3** | **Local Topology: 1-Node RS for Transaction Testing, Not HA** | Design Verified | **PASS** | §4 (L98), §6.1 (L143–L145), §6.2 (L152) correctly specify 1-node initialized RS (`rs0`) on local MongoDB `8.2.0` (no Docker) for ACID transaction parity while explicitly disqualifying it as an HA test environment. |
| **4** | **MongoDB Node.js Driver `^7.9.0` & Server-Side Usage** | Design Verified / Packaging Risk | **PASS WITH CONDITION** (`DEC01-V11-04`) | Root [package.json](../../package.json#L16) declares `"mongodb": "^7.9.0"`; §2.1 (L53) mandates isolation inside standalone Express 5 `server/` with zero browser bundling (`NFR-019`). However, `mongodb` currently resides in root frontend `dependencies`, `^7.9.0` is unpinned (patch advisories exist above `7.9.0`), and Driver `7.x` minimum Node.js requirement (`>= 20.19.0`) is not explicitly stated in §2.1. |
| **5** | **Runtime Configuration via `MONGODB_URI`** | Design Verified / Config Risk | **PASS WITH CONDITION** (`DEC01-V11-03`) | §2.1 (L55), §4 (L99), §5 (L113), §7.2 (L219) enforce runtime env-var injection (`FR-040`, `NFR-001`, `NFR-021`) with zero source edits by Outsourcing Team. Missing explicit prohibition of `directConnection=true` in multi-node Staging/Production URIs and pool-sizing bounds (`maxPoolSize`/`minPoolSize`/`maxIdleTimeMS`). |
| **6** | **Majority Write Concern** | Design Verified / Minor Precision Note | **PASS** (`DEC01-V11-05`) | §2.2 (L63, L65) mandates transaction-level `writeConcern: { w: "majority" }` and correctly prohibits per-operation write concerns inside multi-document transactions. Recommend confirming `writeConcernMajorityJournalDefault: true` and `wtimeoutMS` alignment in DTD. |
| **7** | **Snapshot Read Concern & Primary Read Preference** | Design Verified | **PASS** | §2.2 (L62, L64) mandates `readConcern: { level: "snapshot" }` and `readPreference: "primary"` for all multi-document transactions, matching MongoDB official requirements and `DEC-12 v0.5` Path A. |
| **8** | **Core Transaction API & Bounded Retry Strategy** | Design Verified / Deferred DTD Gate | **PASS WITH CONDITION** (`DEC01-V11-02`) | §2.2 (L61) and §7.4 (L283–L370) accurately mandate the Core Transaction API (`startTransaction`/`commitTransaction`/`abortTransaction`) over `withTransaction()` to enforce `DEC-12`'s `max 2` bounded retries, cleanly separate all 4 retry domains (`retryWrites`, `retryReads`, `commitTransaction`/`abortTransaction`, `DEC-12` recovery), distinguish Scenario A vs. Scenario B, and preserve Refresh Fail-Closed Reuse Detection. Execution depends on the unapproved Controlled DTD Addendum (`v0.4`). |
| **9** | **Security, Availability, Consistency, Operational Risks & Failure Scenarios** | Design Verified / Unverifiable Infrastructure | **PASS WITH CONDITION** (`DEC01-V11-01`) | §7.1–§7.4 accurately specify quorum-loss transitions, Client SCRAM-SHA-256 vs. Internal Keyfile (2-pass YAML rolling rotation) / X.509 (`sendKeyFile → preferX509 → requireX509`), TLS 1.2+ (no `tlsAllowInvalidCertificates`), private network isolation, `mongodump --oplog` / `mongorestore --oplogReplay` restrictions, and temporary `anyAction`/`anyResource` Restore Operator governance. All runtime security/HA/backup controls remain **unverifiable** until §9 `TBD` items are resolved and §6.2/§6.3 tests execute. |
| **10** | **Internal Consistency, Ambiguities & Governance Alignment** | Verified / Minor Traceability Note | **PASS** (`DEC01-V11-05`) | §1, §1.1, §8, §9, and §10 are internally consistent after commit `1808949` (`APPROVED — PROJECT OWNER APPROVED`, `2026-12-01`, `Implementation Readiness: BLOCKED`, `Implementation Authorization: NOT GRANTED`, Checklist Item 4 accurately held open `[ ]`). Intermediate review reports (`v0.5`–`v0.9`) referenced in §1.1 are not archived in `docs/reports/`. |

---

## 5. Detailed Findings (By Severity)

> **Confirmed Defects:** `0`  
> **Risks / Pre-Implementation Conditions & Governance Observations:** `1` HIGH, `2` MEDIUM, `2` LOW (`5` total)

### `DEC01-V11-01` — HIGH (Unverifiable Operational Risk / Pre-Implementation Gate)
- **Type:** Unverifiable Dependency & Operational Risk *(Not a defect in `DEC-01` text)*
- **References:** `DEC-01 v1.1` §6.2 (L154–L176), §6.3 (L178–L197), §7.1 (L213), §7.3 (L249), §9 (L381–L391)
- **Observation:** All 7 Production infrastructure and operational governance items in §9 — Managed vs. Self-Hosted hosting, physical/AZ failure-domain separation, Internal Auth method (`Keyfile` vs. `X.509`), Backup method/RPO/RTO/retention, Encryption-at-Rest mechanism, Staging node count/pool sizing, and companion decisions (`DEC-02`, `DEC-05`–`DEC-11`, `DEC-13`–`DEC-17`) — remain **`TBD`**. All 19 verification/recovery tests (§6.2 items 1–5 and §6.3 `DEC01-REC-01`–`DEC01-REC-14`) remain **`PENDING — NOT EXECUTED`**.
- **Risk:** High Availability, failover recovery bounds, backup/restore recoverability, and network/encryption perimeter compliance cannot be verified on paper. Co-locating 3 nodes on a single host/storage volume or deploying without verified restore drills would silently violate the architecture intent.
- **Required Condition:** Outsourcing Team must formally confirm all §9 `TBD` infrastructure items, and all §6.2 & §6.3 tests must pass on a 3-node Production-equivalent environment prior to Production Approval.

### `DEC01-V11-02` — MEDIUM (Deferred DTD Implementation Contract Gate)
- **Type:** Cross-Document Dependency Risk
- **References:** `DEC-01 v1.1` §1 (L14), §7.4 C (L281), §7.4 item 4 (L289–L300), §7.4 C.2 (L333–L341); [ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md](../architecture/ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001-v0.4.md#L8) (L8, L12–L13)
- **Observation:** `DEC-01 v1.1` properly delegates low-level implementation contracts to the Detailed Technical Design (exact pinned driver commit-retry interaction, aggregate retry & overall operation time budget, Login secure response recovery & orphan-session resolution, and any readiness mechanism separate from `GET /api/v1/health`). However, the Controlled DTD Addendum (`v0.4`) addressing these contracts remains **`DRAFT — PENDING FINAL TECHNICAL REVIEW`** (NOT APPROVED).
- **Risk:** Starting backend implementation before the Controlled DTD Addendum is independently reviewed and Project Owner approved would leave Login indeterminate-commit recovery, timeout budgeting, and readiness signaling underspecified.
- **Required Condition:** Complete independent technical review and Project Owner approval of the Controlled DTD Addendum before granting Implementation Authorization.

### `DEC01-V11-03` — MEDIUM (Multi-Node `MONGODB_URI` Misconfiguration & Connection Pool Risk)
- **Type:** Operational Configuration Risk
- **References:** `DEC-01 v1.1` §2.1 (L55), §6.1 (L143), §7.4 item 7 (L310), §9 (L390)
- **Observation:** `DEC-01 v1.1` mandates a 1-node Local RS and 3-node Staging/Production RS configured via `MONGODB_URI`, and notes `serverSelectionTimeoutMS`, `connectTimeoutMS`, and `socketTimeoutMS`, but does not explicitly prohibit `directConnection=true` in multi-node Staging/Production URIs or define connection-pool guardrails (`maxPoolSize`, `minPoolSize`, `maxIdleTimeMS`) and `replicaSet` URI validation.
- **Risk:** Developers frequently add `directConnection=true` for 1-node Local RS connectivity. If carried into Staging or Production `MONGODB_URI`, the driver bypasses Replica Set topology discovery and **completely breaks automatic Primary failover**. Unbounded pool settings can also exhaust `mongod` connection limits or cause socket churn during elections.
- **Required Condition:** In the Backend startup config validation (DTD/implementation phase), explicitly reject `directConnection=true` for non-local multi-node environments, require `tls=true` in Staging/Production, and document bounded pool sizing (`maxPoolSize`, `minPoolSize`, `maxIdleTimeMS`) alongside the §7.4 timeout bounds.

### `DEC01-V11-04` — LOW (Frontend/Backend Dependency Isolation & Driver Patch Pinning)
- **Type:** Packaging & Dependency Hygiene Risk
- **References:** `DEC-01 v1.1` §2.1 (L53), §5 (L113), §7.4 item 4 (L292); [package.json](../../package.json#L16) (L16)
- **Observation:** Root [package.json](../../package.json#L16) currently lists `"mongodb": "^7.9.0"` in root frontend `dependencies` alongside `react` and `react-dom`. Additionally, `^7.9.0` is a caret range rather than an exact pinned version, subsequent patch advisories exist above `7.9.0` (e.g., `7.9.1`), and Driver `7.x` requires Node.js `>= 20.19.0` (compatible with Node.js `24.x` in §5 L113, though not explicitly recorded in §2.1).
- **Risk:** Keeping `mongodb` in root frontend `package.json` increases the risk of accidental client-side import (`NFR-019` violation) and unpinned caret resolution can introduce unverified driver retry/security behavior changes between environments.
- **Required Condition:** When `server/` is initialized (after Implementation Authorization), remove `mongodb` from root frontend `package.json`, isolate and pin an exact vetted patch version (`>= 7.9.1` or latest vetted `7.9.x` via lockfile + `npm ci`) inside `server/package.json`, and enforce `"engines": { "node": ">=20.19.0" }` (or `24.x` LTS).

### `DEC01-V11-05` — LOW (Documentation Traceability & Minor Technical Precision)
- **Type:** Governance Traceability & Precision Observation *(Non-blocking)*
- **References:** `DEC-01 v1.1` §1.1 (L29–L35), §2.2 (L61–L63), §7.4 (L288, L304, L308), §10 (L400, L402)
- **Observation:**
  1. §1.1 and §10 reference remediation IDs `DEC01-V05-01`–`DEC01-V09-01`, whereas `docs/reports/` archives standalone review reports only for `v0.2` and `v0.3` (plus `v0.3 → v0.4` remediation). §10 Item 4 now transparently discloses this historical gap, and this `v1.1` report establishes the independent review baseline for `v1.1`.
  2. `DEC-01` repeats `max 2` retries without explicitly defining `"1 initial attempt + up to 2 retries = 3 max attempts"` (clarified in DTD Addendum `v0.4` §6 L64), and §2.2 specifies `writeConcern: { w: "majority" }` without explicitly stating `wtimeoutMS` alignment or confirming `writeConcernMajorityJournalDefault: true`.
- **Recommendation:** Preserve `DEC-01 v1.1` immutable; carry the `max 2 retries` = `3` total attempts definition, `wtimeoutMS`, and `writeConcernMajorityJournalDefault: true` verification in the Controlled DTD Addendum and pre-production checklist.

---

## 6. Items That Cannot Be Verified in This Review

The following items **cannot** be verified through document review alone and remain **`UNVERIFIED`** until infrastructure confirmation and runtime execution:

1. Physical/AZ failure-domain independence of the 3 Production MongoDB nodes (§7.1, §9).
2. Actual Primary election duration, failover impact, and `DEC-12` transaction recovery behavior under failover (`§6.2 Test A & Test B`, `§6.3 DEC01-REC-01`–`DEC01-REC-14`).
3. Secondary I/O, CPU, WiredTiger cache, and replication-lag impact during `mongodump --oplog` or snapshot backups (§7.3).
4. Isolated restore execution time against Production-Approved RTO/RPO targets (§6.2 #4, §7.3).
5. Production network firewall allowlists, TLS 1.2+ CA certificate chains, internal member auth (`Keyfile`/`X.509`), and encryption-at-rest configuration (§6.2 #5, §7.2, §7.4).
6. Exact internal `commitTransaction()` retry behavior of the eventually pinned `mongodb` `7.9.x` driver version (§7.4 item 4).

---

## 7. Conditions & Recommendations (Two-Stage Gate Separation)

To prevent sequencing ambiguity between design/governance approval and post-implementation verification, the conditions required to satisfy this **`PASS WITH CONDITIONS`** verdict are separated into two distinct gates:

### A. Pre-Implementation Authorization Conditions
*(Must be satisfied and approved **before** formal Implementation Authorization is granted)*

1. **Written Infrastructure & Dependency Confirmation (`DEC01-V11-01`):** Obtain written Outsourcing Team & Project Owner confirmation for all `DEC-01` §9 `TBD` infrastructure decisions and companion dependencies (Managed vs. Self-Hosted hosting model, 3 independent failure domains, Internal Auth method `Keyfile` vs. `X.509`, Backup policy/RPO/RTO/retention, Encryption-at-Rest mechanism, Staging topology, and required companion decisions).
2. **Controlled DTD Addendum Review & Approval (`DEC01-V11-02`, `DEC01-V11-05`):** Complete Independent Final Technical Review and Project Owner approval of the Controlled DTD Addendum (`ONMATCH-PH4-DTD-CONTROLLED-ADDENDUM-001`), resolving deferred transaction retry/timeout, Login recovery, readiness, `max 2 retries` (`3` total attempts), and `wtimeoutMS`/`writeConcernMajorityJournalDefault` specifications.
3. **Design-Level URI, TLS, Pool, Timeout & Retry Guardrails (`DEC01-V11-03`):** Approve design-level Backend configuration guardrails prohibiting `directConnection=true` in multi-node Staging/Production `MONGODB_URI`, mandating `tls=true` (with valid CA verification), and defining bounded connection-pool (`maxPoolSize`, `minPoolSize`, `maxIdleTimeMS`), timeout (`serverSelectionTimeoutMS`, `connectTimeoutMS`, `socketTimeoutMS`, `wtimeoutMS`), and retry parameters.
4. **Backend Dependency Isolation & Driver-Version Policy (`DEC01-V11-04`):** Approve the packaging and dependency policy requiring removal of `mongodb` from root frontend `package.json` upon `server/` initialization, pinning an exact vetted `mongodb` `7.9.x` (`>= 7.9.1`) patch version in `server/package.json` + lockfile (`npm ci`), and enforcing supported Node.js engine `>= 20.19.0` (`24.x` LTS).

### B. Pre-Production Approval Conditions
*(Must be executed and verified **after** authorized implementation and **before** Production Approval / go-live)*

1. **Backend Startup Configuration Verification (`DEC01-V11-03`):** Verify that Backend startup configuration validation actively enforces the approved URI, TLS, and connection-pool guardrails (rejecting `directConnection=true` on multi-node Staging/Production topologies and enforcing `tls=true` and bounded pool/timeout settings).
2. **Driver Isolation, Exact Version & Engine Verification (`DEC01-V11-04`):** Verify that `mongodb` is completely isolated from the frontend bundle and root frontend `package.json` (`NFR-019`), and that `server/` runs the approved exact pinned `mongodb` driver version on the supported Node.js engine.
3. **Full `DEC-01` Verification & Recovery Test Execution (`DEC01-V11-01`):** Execute and pass all `19` `DEC-01` verification and recovery test cases (§6.2 items 1–5 and §6.3 `DEC01-REC-01`–`DEC01-REC-14`) in a 3-node Production-equivalent Replica Set environment.
4. **Infrastructure, Backup/Restore, Encryption & Recovery Verification (`DEC01-V11-01`):** Verify physical/AZ failure-domain independence, private network firewall/IP allowlists, TLS 1.2+ CA chains, Internal Member Auth (`Keyfile`/`X.509`), Encryption-at-Rest, and isolated backup/restore drills meeting the confirmed RPO/RTO targets.

---

## 8. Final Verdict & Implementation Authorization Statement

- **Final Verdict:** **`PASS WITH CONDITIONS`**
- **Findings Summary:** `0` BLOCKING | `1` HIGH | `2` MEDIUM | `2` LOW *(0 Confirmed Architectural Defects; 5 Risks / Pre-Implementation Conditions & Governance Observations)*
- **Implementation Authorization:** **`NOT GRANTED`**. This report does **not** authorize implementation of MongoDB, backend APIs, authentication, or infrastructure, and does **not** modify `DEC-01 v1.1` or any approved project baseline.
