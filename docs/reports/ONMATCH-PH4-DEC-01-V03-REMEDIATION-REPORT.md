# ONMATCH Phase 4 — DEC-01 v0.3 Controlled Remediation Report (Version 0.3 → 0.4)

## 1. Remediation Metadata

- **Report ID:** `ONMATCH-PH4-DEC-01-V03-REMEDIATION-REPORT`
- **Target Document Remediated:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md)
- **Prior Baseline:** Version `0.3` (`232` lines, `33,012` bytes)
- **Updated Version:** Version `0.4` (`277` lines, status: **`DRAFT — PENDING FINAL TECHNICAL REVIEW`** — *NOT APPROVED*)
- **Source Verification Report:** [ONMATCH-PH4-DEC-01-V03-INDEPENDENT-TECHNICAL-REVIEW.md](./ONMATCH-PH4-DEC-01-V03-INDEPENDENT-TECHNICAL-REVIEW.md)
- **Remediation Date:** `2026-12-01`
- **Governance Notice:** This remediation is strictly documentation-only. It does **not** claim Technical Review `PASS`, does **not** grant Project Owner approval, does **not** authorize implementation, and preserves all approved baselines and `TBD` infrastructure decisions unchanged.

---

## 2. Finding-to-Section Remediation Traceability Matrix

| Finding ID | Severity | Target Sections Updated in `DEC-01 v0.4` | Authoritative Evidence Used | Remediation Summary |
|---|---|---|---|---|
| **`DEC01-V03-01`** | **HIGH** | [§1.1 L26–L27](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L26-L27), [§7.2 L173–L192](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L173-L192), [§10 L274](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L274) | MongoDB Manual — Rotate Keyfiles for a Replica Set (`https://www.mongodb.com/docs/manual/tutorial/rotate-key-replica-set/`) | Removed the inaccurate claim that `security.keyFile` has no multi-key mode and requires a full-cluster maintenance window. Documented MongoDB's official multi-key **YAML sequence** keyfile format and **two-pass rolling rotation procedure** (Pass 1: old + new keys across all members, rolling restart Secondaries one-by-one with health checks, then step down & restart Primary; Pass 2: new key only, repeat rolling restart and verify auth). Added mandatory operational prerequisites (preserve `2/3` majority quorum, never restart multiple members simultaneously, verify health/replication between restarts, rollback & maintenance escalation conditions, and explicit non-claim of unconditional zero downtime). Retained **X.509** (`sendKeyFile` → `preferX509` → `requireX509`) as long-term alternative. |
| **`DEC01-V03-02`** | **MEDIUM** | [§1.1 L27](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L27), [§2.2 L52–L56](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L52-L56), [§7.4 L220–L244](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L220-L244), [§10 L274](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L274) | MongoDB Manual — Transactions in Applications (`https://www.mongodb.com/docs/manual/core/transactions-in-applications/`), MongoDB Node.js Driver — Transactions (`https://www.mongodb.com/docs/drivers/node/current/crud/transactions/`), and Approved `DEC-12 v0.5` (§7.2 L243–L251) | Mandated the MongoDB Node.js Driver `^7.9.0` **Core Transaction API** (`startTransaction`, `commitTransaction`, `abortTransaction`) for `DEC-12` bounded retry workflows (`max 2` retries), prohibiting `withTransaction()` unless formally proven to satisfy every approved `DEC-12 v0.5` requirement. Separated **(A) `TransientTransactionError`** (abort & retry full workflow up to `DEC-12` `max 2`, zero external side effects), **(B) `UnknownTransactionCommitResult`** (commit-only retry up to `DEC-12` `max 2`, never rerun callback, never assume abort on exhaustion), and **(C) Retry Exhaustion / Indeterminate Commit** (no Access Token before confirmed commit, zero duplicate sessions/tokens/audit events, sanitized `503 SERVICE_UNAVAILABLE`, and idempotent client recovery handling server-committed-without-ack across Login, Refresh, and Logout/Reuse). Explicitly labeled implementation details not spelled out in `DEC-12 v0.5` as a **Controlled DTD Clarification** without modifying `DEC-12 v0.5`. |
| **`DEC01-V03-03`** | **LOW** | [§1.1 L27](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L27), [§7.3 L205–L214](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L205-L214), [§10 L274](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L274) | MongoDB Database Tools — `mongorestore` (`https://www.mongodb.com/docs/database-tools/mongorestore/`), Privilege Actions (`https://www.mongodb.com/docs/manual/reference/privilege-actions/`), `applyOps` Command (`https://www.mongodb.com/docs/manual/reference/command/applyops/`) | Documented that `mongorestore --oplogReplay` requires a full Replica Set dump created with `mongodump --oplog` and **cannot be combined with namespace filters** (`--db`, `--collection`, `--nsInclude`, `--nsExclude`, `--nsFrom`, `--nsTo`). Documented the required user-defined restore role (`anyAction` on `anyResource` for `applyOps`) with 6 mandatory security controls: dedicated Restore Operator only, isolated restore target only, never granted to application runtime identity, not a general-purpose admin credential, revoke/disable immediately post-restore, and record restore activity + verify restored deployment prior to any production network reconnection. |

---

## 3. Baseline Preservation & Consistency Verification

- **Previously Resolved `DEC-01` Content Retained Intact:**
  - `DEC01-ITR-01` transaction-level `readConcern: { level: "snapshot" }`, commit-level `writeConcern: { w: "majority" }`, mandatory `readPreference: "primary"`, and prohibition of per-operation write concerns inside transactions (§2.2 L54–L57).
  - Post-commit-only JWT issuance, atomic MongoDB audit events, and Outbox Pattern for reliable external delivery (§7.4 L240–L243).
  - Production failure-domain separation, `2/3` majority quorum, 1-node vs. 2-node loss behavior, and explicit non-guarantee of HA (§7.1 L154–L159).
  - Existing X.509 migration sequence (`sendKeyFile` → `preferX509` → `requireX509`) (§7.2 L173).
  - Existing backup workload-impact caveats, Technical Recommendation vs. Production-Approved Backup Policy (`TBD`) separation, and isolated restore requirements (§7.3 L194–L204).
- **Zero Contradictions Check:** Full read-through of `DEC-01 v0.4` (`277` lines) confirmed zero internal contradictions and 100% alignment with approved `DEC-12 v0.5`.
- **Protected Approved Baselines & Source Code:** Zero modifications to `Requirements v0.5` (`71,537` B), `Clarification 001` (`3,992` B), `Solution Architecture v0.1` (`93,375` B), `DTD v0.1` (`145,708` B), `DEC-03` (`9,521` B), `DEC-04` (`13,847` B), `DEC-12 v0.5` (`69,659` B), application source code, `package.json`, or runtime configuration.

---

## 4. Next Step

`DEC-01 v0.4` (`DRAFT — PENDING FINAL TECHNICAL REVIEW`) is ready for **Independent Verification** to confirm resolution of `DEC01-V03-01` (HIGH), `DEC01-V03-02` (MEDIUM), and `DEC01-V03-03` (LOW).
