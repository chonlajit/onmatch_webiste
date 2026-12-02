# ONMATCH Phase 4 — Independent Technical Review Report: DEC-01 v0.2 (MongoDB Deployment Topology)

## 1. Review Metadata

- **Report ID:** `ONMATCH-PH4-DEC-01-INDEPENDENT-TECHNICAL-REVIEW`
- **Target Document Reviewed:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md) (`Version 0.2`, `DRAFT — PENDING FINAL TECHNICAL REVIEW`, `213` lines, `28,043` bytes)
- **Review Date:** `2026-12-01`
- **Reviewer Role:** Independent Senior MongoDB Architect & Technical Reviewer
- **Repository / Branch:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`, branch `main`)
- **Review Mode:** Strictly Read-Only against `DEC-01 v0.2` and all Approved Baselines (only this independent review report was created; zero existing files modified).

---

## 2. Executive Verdict

**Final Verdict:** **`NEEDS REVISION`**

- **Findings Summary:** **`0` BLOCKING | `2` HIGH | `2` MEDIUM | `0` LOW**
- **Rationale:** `DEC-01 v0.2` correctly recommends a **3-Node Data-Bearing MongoDB Replica Set** aligned with `DEC-12 v0.5` Path A, properly protects all approved baselines, and resolves the major `v0.1` gaps on failure domains and environment parity. However, independent MongoDB specialist verification uncovered **2 HIGH** and **2 MEDIUM** technical defects:
  1. **`DEC01-ITR-01` (HIGH):** Missing mandatory MongoDB transaction-level semantics (`readPreference: 'primary'`, transaction-level `readConcern`/`writeConcern`, and prohibition of per-operation write concerns inside transactions).
  2. **`DEC01-ITR-02` (HIGH):** Incomplete application failover/retry semantics — fails to distinguish `retryWrites=true` (single-statement) from multi-document transaction retries, omits `TransientTransactionError` vs. `UnknownTransactionCommitResult` retry/idempotency rules, and omits the post-commit external side-effect rule.
  3. **`DEC01-ITR-03` (MEDIUM):** Omits `mongodump --oplog` full-instance requirement (incompatible with `--db`), restore preconditions/sequence, and clear separation between draft Backup Recommendation vs. Production-Approved Backup Policy.
  4. **`DEC01-ITR-04` (MEDIUM):** Technically inaccurate `"dual-keyfile"` rolling rotation claim for `security.keyFile` (MongoDB `keyFile` holds a single secret; zero-downtime rotation requires a maintenance window or migration to `X.509` via `transitionToAuth` / `sendKeyFile` → `preferX509` → `requireX509`).

---

## 3. Seven-Area Verification Summary

| # | Audit Area | Result | Summary |
|---|---|---|---|
| **1** | **Transaction Semantics** | **FAIL (`DEC01-ITR-01` — HIGH)** | Missing `readPreference: 'primary'`, transaction-level scoping of `readConcern: 'snapshot'` / `writeConcern: 'majority'`, and explicit prohibition of per-operation write concerns inside transactions. |
| **2** | **Backup and Restore** | **FAIL (`DEC01-ITR-03` — MEDIUM)** | `mongodump --oplog` full-instance restriction (`--db` incompatibility) omitted; restore sequence/preconditions and draft-vs-approved policy separation incomplete. |
| **3** | **Internal Authentication** | **FAIL (`DEC01-ITR-04` — MEDIUM)** | Client (`SCRAM-SHA-256`) vs. Member auth separation is clear, but `"dual-keyfile"` rolling rotation claim for `security.keyFile` is inaccurate in MongoDB. |
| **4** | **Replica Set Availability** | **PASS** | Majority quorum (`2/3`), 1-node vs. 2-node failure behavior, election limits, and explicit non-guarantee of HA prior to infrastructure confirmation are accurately documented (§7.1). |
| **5** | **Application Failover Behavior** | **FAIL (`DEC01-ITR-02` — HIGH)** | Conflates `retryWrites=true` with transaction retries; lacks `TransientTransactionError` vs. `UnknownTransactionCommitResult` idempotency and post-commit side-effect rules (§7.4 L180). |
| **6** | **Environment Parity** | **PASS** | Local 1-node RS transaction-only parity (not HA), Staging 3-node recommendation, 1-node Staging coverage-gap rule, and 4 Production-equivalent tests are well defined (§6.1–§6.2). |
| **7** | **Baseline Integrity** | **PASS** | All 7 approved/confirmed baselines (`Requirements v0.5`, `Clarification 001`, `Solution Architecture v0.1`, `DTD v0.1`, `DEC-03`, `DEC-04`, `DEC-12 v0.5`), source code, and `package.json` verified 100% unchanged. |

---

## 4. Detailed Findings Register

### `DEC01-ITR-01` — HIGH: Incomplete MongoDB Transaction Semantics (`readPreference: 'primary'` & Transaction-Level Concerns)
- **Severity:** **HIGH**
- **Exact Evidence:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L48) (§2.2 L48, §6.1 L124, §7.4 L180)
- **Technical Explanation:** `DEC-01 v0.2` cites `readConcern: 'snapshot'` and `writeConcern: 'majority'`, but fails to specify three mandatory MongoDB `^7.9.0` multi-document transaction rules:
  1. `readConcern: { level: 'snapshot' }` and `writeConcern: { w: 'majority' }` **must be configured at the Transaction level** (`startTransaction` / `withTransaction` options) — `writeConcern: 'majority'` applies at **transaction commit**, and individual CRUD operations inside a transaction **must NOT** set per-operation write concerns (MongoDB rejects per-operation write concerns inside transactions with a server error).
  2. **`readPreference: 'primary'` is strictly mandatory** for all multi-document transaction operations (MongoDB rejects non-primary read preferences inside transactions).
- **Required Correction:** Add an explicit **MongoDB Transaction Contract (`mongodb ^7.9.0`)** subsection in §2.2 specifying transaction-level `readConcern: 'snapshot'`, commit-level `writeConcern: 'majority'`, mandatory `readPreference: 'primary'`, and explicit prohibition of per-operation write concerns inside transactions.

### `DEC01-ITR-02` — HIGH: Incomplete Application Failover, Transaction Retry & Idempotency Rules
- **Severity:** **HIGH**
- **Exact Evidence:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L180) (§7.4 L180)
- **Technical Explanation:** §7.4 L180 combines `retryWrites=true`, `retryReads=true`, and `DEC-12` bounded retries into one sentence without critical MongoDB driver distinctions:
  1. `retryWrites=true` applies **only to single-statement write operations** (e.g., CMS Draft Save) and does **not** retry operations inside a multi-document transaction.
  2. Inside multi-document transactions, **`TransientTransactionError`** requires aborting and retrying the **entire transaction callback** against a fresh snapshot (bounded `max 2` retries per `DEC-12 v0.5`), whereas **`UnknownTransactionCommitResult`** indicates the commit may have already succeeded on the server — requiring retrying **`commitTransaction` only** (not blindly re-running non-idempotent side effects!).
  3. **Idempotency & Side-Effect Isolation:** Never assume every retry is safe without idempotency verification. External side effects (signing/returning JWTs, writing external audit/notification calls) **must execute only after `commitTransaction` succeeds**; connection-pool timeout handling (`serverSelectionTimeoutMS`, `connectTimeoutMS`, `maxPoolSize`) must fail fast with sanitized `503`/`500` responses without leaking credentials.
- **Required Correction:** Expand §7.4 with an explicit **Application Failover & Retry Idempotency Contract** separating single-statement `retryWrites`, `TransientTransactionError` full-callback retry, `UnknownTransactionCommitResult` commit-only retry, post-commit external side-effect isolation, and connection recovery/timeout bounds.

### `DEC01-ITR-03` — MEDIUM: `mongodump --oplog` Full-Instance Constraint, Restore Sequence & Policy Separation
- **Severity:** **MEDIUM**
- **Exact Evidence:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L169-L174) (§7.3 L169–L174)
- **Technical Explanation:**
  1. In MongoDB, `mongodump --oplog` **requires a full-instance dump** and **fails if combined with `--db` or `--collection`** (requiring a user with the `backup` built-in role on `admin`, which may be unavailable on shared/restricted hosts).
  2. §7.3 omits the explicit restore preconditions & sequence (clean/isolated target Replica Set, preserving `oplog.bson` from dump directory, executing `mongorestore --oplogReplay --gzip`, rebuilding/verifying indexes, and verifying Secondary sync).
  3. §7.3 should explicitly distinguish this document's **Backup Recommendation** from the **Production-Approved Backup Policy** (which remains `TBD` pending Project Owner & Outsourcing confirmation of RPO/RTO, retention, and hosting model).
- **Required Correction:** Add the `mongodump --oplog` full-instance/`backup`-role constraint, explicit restore preconditions/sequence, and explicit separation of Backup Recommendation vs. Production-Approved Backup Policy (`TBD`).

### `DEC01-ITR-04` — MEDIUM: Inaccurate `Keyfile` `"dual-keyfile"` Rolling Rotation Claim
- **Severity:** **MEDIUM**
- **Exact Evidence:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L163) (§7.2 L163)
- **Technical Explanation:** §7.2 L163 states `Keyfile` rotation uses a `(transition / dual-keyfile or rolling restart sequence)`. MongoDB's `security.keyFile` holds a **single** shared secret per file — MongoDB does **not** support dual-keyfile rolling rotation. Rotating a `keyFile` requires either a coordinated brief maintenance window across all members or migrating to **`X.509` Member Certificates** via MongoDB's documented `sendKeyFile` → `preferX509` → `requireX509` rolling transition!
- **Required Correction:** Remove `"dual-keyfile"` from §7.2 L163; accurately state that `keyFile` rotation requires a coordinated maintenance window (or rolling migration to `X.509` via `sendKeyFile` → `preferX509` → `requireX509`), whereas `X.509` supports zero-downtime rolling certificate renewal.

---

## 5. Acceptable `TBD` Items to Retain
The following items depend on Outsourcing Team infrastructure or separate Project Owner decisions and are properly retained as `TBD`:
- Managed Cloud MongoDB vs. Self-Hosted Replica Set (no cloud vendor invented)
- Production Hosting Provider, Failure Domains, Private Network & IP Allowlist
- Internal Member Auth final choice (`Keyfile` vs. `X.509`)
- Production-Approved Backup Policy (method, cadence, RPO/RTO, retention)
- Encryption-at-Rest mechanism (storage volume vs. managed KMS)
- Staging Replica Set node count (`3-node` vs. `1-node` exception) & Connection Pool sizing
- Companion unresolved decisions (`DEC-02`, `DEC-05`–`DEC-11`, `DEC-13`–`DEC-17`)

---

## 6. Mandatory Pre-Production Tests Required Before Production Approval (`PENDING — Not Executed`)
1. Primary stepdown / failover during active `DEC-12` Login & Refresh ACID transactions (`TransientTransactionError` / `UnknownTransactionCommitResult` recovery + zero partial writes).
2. Majority quorum loss (`2 / 3` nodes down) → graceful `503` on `GET /api/v1/health` (zero secret leakage) and clean `200` recovery on quorum restoration.
3. Full backup execution + isolated Replica Set restore verification (`mongorestore --oplogReplay` or snapshot mount, document/index integrity, measured duration vs. `TBD` RPO/RTO).
4. Security perimeter verification: TLS 1.2+ CA verification, Internal Member Auth (`Keyfile`/`X.509`), Client SCRAM-SHA-256 least privilege, and firewall rejection of external port `27017` probes.

---

## 7. Baseline Integrity & Git Status
- **Protected Baselines (Byte-for-Byte Verified Unchanged):** `Requirements v0.5` (`71,537` B), `Clarification 001` (`3,992` B), `Solution Architecture v0.1` (`93,375` B), `DTD v0.1` (`145,708` B), `DEC-03` (`9,521` B), `DEC-04` (`13,847` B), `DEC-12 v0.5` (`69,659` B), `DEC-01 v0.2` (`28,043` B).
- **Source Code, `package.json`, Configuration:** Zero modifications.
- **`git diff --check`:** Exit code `0` (`0` whitespace errors).
- **Governance Confirmation:** `DEC-01` remains `DRAFT — PENDING FINAL TECHNICAL REVIEW` *(NOT APPROVED)*; zero commits, pushes, or implementation actions performed.
