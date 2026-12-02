# ONMATCH Phase 4 — Final Independent Technical Verification Report: DEC-01 v0.3 (MongoDB Deployment Topology)

## 1. Review Metadata

- **Report ID:** `ONMATCH-PH4-DEC-01-V03-INDEPENDENT-TECHNICAL-REVIEW`
- **Target Document Reviewed:** [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md) (`Version 0.3`, `Status: DRAFT — PENDING FINAL TECHNICAL REVIEW`, `232` lines, `33,012` bytes)
- **Prior Review Referenced:** [ONMATCH-PH4-DEC-01-INDEPENDENT-TECHNICAL-REVIEW.md](./ONMATCH-PH4-DEC-01-INDEPENDENT-TECHNICAL-REVIEW.md) (Review of `DEC-01 v0.2`)
- **Review Date:** `2026-12-01`
- **Reviewer Role:** Independent Senior MongoDB Architect & Technical Reviewer
- **Repository / Branch:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`, branch `main`)
- **Review Mode:** Strictly Read-Only against `DEC-01 v0.3`, all Approved Baselines, application source code, and configuration (only this independent verification report was created; zero existing files modified; zero Git write operations).
- **Authoritative Official References Verified Against:**
  1. MongoDB Manual — Rotate Keyfiles for a Replica Set: `https://www.mongodb.com/docs/manual/tutorial/rotate-key-replica-set/`
  2. MongoDB Manual — Transactions: `https://www.mongodb.com/docs/manual/core/transactions/`
  3. MongoDB Node.js Driver — Transactions (Callback API vs. Core API): `https://www.mongodb.com/docs/drivers/node/current/crud/transactions/`
  4. MongoDB Database Tools — `mongodump` / `mongorestore`: `https://www.mongodb.com/docs/database-tools/mongodump/`

---

## 2. Executive Verdict

**Final Verdict:** **`NEEDS REVISION`**

- **Findings Summary:** **`0` BLOCKING | `1` HIGH | `1` MEDIUM | `1` LOW**
- **Rationale:** `DEC-01 v0.3` successfully resolved `DEC01-ITR-01` (Transaction-level `readConcern`/`writeConcern`/`readPreference: "primary"`), substantially resolved `DEC01-ITR-03` (`mongodump --oplog` full-instance restriction, `backup` role, restore sequence, and policy separation), and preserved 100% baseline integrity. However, direct independent verification against **MongoDB Official Documentation** identified:
  1. **`DEC01-V03-01` (HIGH — Re-opens/Supersedes `DEC01-ITR-04`):** A **factual error** in §1.1 (L26) and §7.2 (L171) stating that `security.keyFile` has no multi-key mode and requires a coordinated maintenance window to rotate. Per MongoDB Official Documentation (`rotate-key-replica-set`), MongoDB **does** support **multiple keys in a single `keyFile` using YAML sequence syntax** for **zero-downtime rolling key rotation**. *(Note: This factual error originated in the prior v0.2 review report's `DEC01-ITR-04` guidance and is transparently corrected here based on official MongoDB documentation.)*
  2. **`DEC01-V03-02` (MEDIUM — Refinement of `DEC01-ITR-02`):** §2.2 (L51) and §7.4 (L193–L194) conflate the MongoDB Node.js Driver `^7.9.0` **Callback API (`session.withTransaction`)** (automatic retries for both `TransientTransactionError` and `UnknownTransactionCommitResult` up to an internal `120`s retry window, with no native `max 2` attempt cap) with the **Core API (`startTransaction` / `commitTransaction` / `abortTransaction`)** (manual retry loops required to enforce bounded `max 2` retries), and omit explicit handling when `UnknownTransactionCommitResult` remains unresolved after retries exhaust (post-commit connection loss uncertainty).
  3. **`DEC01-V03-03` (LOW — Precision Enhancement to `DEC01-ITR-03`):** §7.3 (L185) should explicitly note that `mongorestore --oplogReplay` cannot be combined with namespace filters (`--db`, `--collection`, `--nsInclude`, `--nsExclude`) and internally invokes `applyOps` (requiring elevated restore privileges / custom `anyAction` on `anyResource` role on the isolated restore target).

`DEC-01 v0.3` must be revised to **`v0.4`** before Technical Review can be closed or submitted for Project Owner review.

---

## 3. Reassessment of Prior Findings (`DEC01-ITR-01` – `DEC01-ITR-04`)

| Prior Finding | Prior Severity | v0.3 Verification Result | Notes & Cross-Reference |
|---|---|---|---|
| **`DEC01-ITR-01`** | HIGH | **RESOLVED** | §2.2 (L51–L55) specifies transaction-level `readConcern: { level: "snapshot" }`, commit-level `writeConcern: { w: "majority" }`, mandatory `readPreference: "primary"`, and explicit prohibition of per-operation write concerns inside transactions. |
| **`DEC01-ITR-02`** | HIGH | **PARTIALLY RESOLVED → `DEC01-V03-02` (MEDIUM)** | §7.4 (L191–L199) correctly separates `retryWrites=true`, `TransientTransactionError` vs. `UnknownTransactionCommitResult`, post-commit JWT issuance, atomic DB audit events, and Outbox Pattern, **but** conflates Callback API (`withTransaction`) vs. Core API (`startTransaction`) retry mechanics and omits exhausted-`UnknownTransactionCommitResult` handling. |
| **`DEC01-ITR-03`** | MEDIUM | **RESOLVED (with 1 LOW note → `DEC01-V03-03`)** | §7.3 (L174–L185) accurately specifies `mongodump --oplog` full-instance constraint (no `--db`/`--collection`), `backup` role on `admin`, oplog window & version compatibility, 7-step restore sequence, and Technical Recommendation vs. Approved Backup Policy (`TBD`) separation. Minor `mongorestore --oplogReplay` filter & `applyOps` role note logged as `DEC01-V03-03` (LOW). |
| **`DEC01-ITR-04`** | MEDIUM | **UNRESOLVED / FACTUAL DEFECT → `DEC01-V03-01` (HIGH)** | §1.1 (L26) and §7.2 (L171) contain a factually incorrect statement that `security.keyFile` has no dual/multiple-key mode and requires a maintenance window. Must be corrected to document MongoDB's official **YAML sequence multiple-key keyfile** and 2-pass **zero-downtime rolling key rotation** (`rotate-key-replica-set`). X.509 migration sequence (`sendKeyFile` → `preferX509` → `requireX509`) is accurate. |

---

## 4. Eight-Point Special Verification Matrix

| # | Verification Area | Result | Direct Evidence & Official MongoDB Doc Verification |
|---|---|---|---|
| **1** | **Transaction Options & `mongodb ^7.9.0`** | **PASS** | `DEC-01 v0.3` §2.2 (L51–L55) sets `readConcern: { level: "snapshot" }`, `writeConcern: { w: "majority" }`, `readPreference: "primary"` at transaction level and prohibits per-operation `writeConcern`. Matches `mongodb.com/docs/manual/core/transactions/` (`snapshot` guarantees consistency only when committed with `w: "majority"`, and multi-document transactions require `readPreference: "primary"`). |
| **2** | **Callback API vs. Core API Retry Semantics** | **FAIL (`DEC01-V03-02` — MEDIUM)** | `DEC-01 v0.3` §2.2 (L51) & §7.4 (L193–L194) cite `withTransaction` / `startTransaction` alongside `"bounded max 2 retries"` without distinguishing that Callback API (`withTransaction`) auto-retries both error labels up to a `120`s internal window (no native `max 2` attempt cap), whereas Core API (`startTransaction`/`commitTransaction`) requires manual retry loops for strict attempt bounds. Matches `mongodb.com/docs/drivers/node/current/crud/transactions/`. |
| **3** | **`UnknownTransactionCommitResult` & Post-Commit Connection Loss** | **PARTIAL (`DEC01-V03-02` — MEDIUM)** | §7.4 (L194) correctly mandates commit-only retry (never re-running the callback), **but** does not specify behavior when connection loss persists until commit retries exhaust (outcome remains uncertain: server may have committed despite error; must NOT issue JWTs and must return sanitized error so client re-authenticates or retries safely). |
| **4** | **JWT Issuance, Atomic Audit Event, Outbox Pattern & Idempotency** | **PASS** | §7.4 (L195–L198) correctly requires JWT signing/issuance strictly post-commit, atomic DB audit events written inside the same transaction, zero emails/webhooks inside transaction callbacks, and Outbox Pattern for reliable external event delivery (`DEC-09`/`DEC-10`). |
| **5** | **`mongodump --oplog` / `--oplogReplay` / `backup` Role / Restore Constraints** | **PASS (with `DEC01-V03-03` — LOW)** | §7.3 (L178–L185) accurately documents full-instance dump (no `--db`/`--collection`), `backup` role on `admin`, oplog retention window, Database Tools version compatibility, and `mongorestore --oplogReplay --gzip` restore steps. Minor addition needed for `--oplogReplay` no-filter rule & `applyOps` restore privilege (`DEC01-V03-03`). |
| **6** | **Keyfile Multiple-Key YAML Sequence & Rolling Rotation** | **FAIL (`DEC01-V03-01` — HIGH)** | §1.1 (L26) & §7.2 (L171) falsely state `security.keyFile` has no dual-key mode and requires a maintenance window. Directly contradicted by `mongodb.com/docs/manual/tutorial/rotate-key-replica-set/`, which documents storing multiple keys in a single keyfile as a **YAML sequence** for **zero-downtime 2-pass rolling rotation**. |
| **7** | **X.509 Migration (`sendKeyFile` → `preferX509` → `requireX509`) & Trust/SAN/Expiry** | **PASS** | §7.2 (L169–L172) accurately documents per-member X.509 certificates over TLS 1.2+, trusted private internal CA, SAN/hostname validation, matching `O`/`OU`/`DC`, offline CA key, proactive expiry monitoring, and rolling migration sequence `sendKeyFile` → `preferX509` → `requireX509`. |
| **8** | **Production Failover & Majority Quorum (`2/3`)** | **PASS** | §7.1 (L152–L157) accurately documents 3 independent failure domains, voting majority = `2`, 1-node loss continuity/election vs. 2-node loss stepdown to read-only Secondary, and explicit non-guarantee of HA prior to infrastructure confirmation & failover tests. |

---

## 5. Detailed Findings Register (`DEC-01 v0.3`)

### `DEC01-V03-01` — HIGH: Factual Error Regarding `security.keyFile` Multiple-Key YAML Sequence & Rolling Key Rotation
- **Severity:** **HIGH** *(Re-opens and supersedes `DEC01-ITR-04`)*
- **Exact Evidence in `DEC-01 v0.3`:**
  - [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L26) (§1.1 L26)
  - [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L171) (§7.2 L171):
    > **`security.keyFile` has NO dual-keyfile mode in a single file.** Rotating a keyfile requires either a coordinated brief maintenance window restarting members with the new keyfile, or zero-downtime migration to `X.509`.
- **Official MongoDB Documentation Evidence:**
  - Reference: `https://www.mongodb.com/docs/manual/tutorial/rotate-key-replica-set/`
  - MongoDB **officially supports multiple keys inside a single `security.keyFile` using YAML sequence syntax** (e.g., `- "<oldKey>"` and `- "<newKey>"`, or YAML block scalar `- |` entries).
  - Replica Set internal member authentication succeeds as long as communicating members share **at least one common key**.
  - **Official Zero-Downtime Rolling Key Rotation Procedure (2-Pass):**
    1. **Pass 1 (Add New Key):** Generate a new CSPRNG base64 key (`6`–`1024` chars, e.g., `openssl rand -base64 756`), update the keyfile on every member as a **YAML sequence containing both the old key and the new key** (`chmod 400`, owned by `mongod`), then perform a rolling restart (**Secondaries first** one-by-one via graceful shutdown/restart verifying `rs.status()`, **Primary last** via stepdown/shutdown).
    2. **Pass 2 (Remove Old Key):** After all members are running with both keys, remove the old key from each member's keyfile (leaving only the new key) and perform a second rolling restart (**Secondaries first**, **Primary last**).
- **Required Correction for `DEC-01 v0.4`:**
  - Remove the false `"has NO dual-keyfile mode"` / `"requires a coordinated brief maintenance window"` statement from §7.2 (L171) and note the correction in §1.1 Revision History.
  - Document the official **YAML sequence multiple-key keyfile** and **2-pass zero-downtime rolling key rotation** (Secondaries first → Primary last, `chmod 400`, `mongod` owner), while retaining the long-term recommendation for **X.509** (`sendKeyFile` → `preferX509` → `requireX509`) once Outsourcing PKI or Managed MongoDB is confirmed.

---

### `DEC01-V03-02` — MEDIUM: Conflation of Node.js Driver Callback API vs. Core API Retry Semantics & Exhausted `UnknownTransactionCommitResult` Handling
- **Severity:** **MEDIUM** *(Refinement of `DEC01-ITR-02`)*
- **Exact Evidence in `DEC-01 v0.3`:**
  - [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L51) (§2.2 L51)
  - [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L193-L194) (§7.4 L193–L194)
- **Official MongoDB Documentation Evidence:**
  - Reference: `https://www.mongodb.com/docs/drivers/node/current/crud/transactions/` and `https://www.mongodb.com/docs/manual/core/transactions/`
  - MongoDB Node.js Driver (`^7.9.0`) provides two distinct transaction APIs with different retry behavior:
    1. **Callback API (`session.withTransaction(fn, options)`):** Automatically retries BOTH `TransientTransactionError` (re-executing `fn`) AND `UnknownTransactionCommitResult` (retrying `commitTransaction` only) internally up to the driver's internal retry timeout (`120` seconds, aligned with default `transactionLifetimeLimitSeconds`). It does **not** natively accept a `maxRetries: 2` option.
    2. **Core API (`session.startTransaction(options)` / `commitTransaction()` / `abortTransaction()`):** Provides **zero** automatic retry; the application must explicitly loop on `err.hasErrorLabel("TransientTransactionError")` (outer loop, enforcing `DEC-12`'s strict `max 2` retries) and `err.hasErrorLabel("UnknownTransactionCommitResult")` (inner commit-only loop, bounded by time/attempts).
  - **Post-Commit Connection Loss Uncertainty:** If network loss/failover persists until `UnknownTransactionCommitResult` retries exhaust, the application **cannot know** whether the Primary committed the transaction before disconnecting.
- **Required Correction for `DEC-01 v0.4`:**
  - Explicitly distinguish **Callback API (`withTransaction`)** vs. **Core API (`startTransaction` / `commitTransaction` / `abortTransaction`)** in §7.4:
    - Specify that if **Core API** is used (recommended when enforcing `DEC-12`'s deterministic `max 2` retry cap and tight HTTP latency bounds), the app implements explicit outer (`TransientTransactionError`, `max 2`) and inner (`UnknownTransactionCommitResult`, commit-only) retry loops within bounded timeouts.
    - Specify that if **Callback API (`withTransaction`)** is used, the team must account for its internal `120`s retry loop (and enforce an explicit attempt guard or bounded timeout so HTTP requests do not hang for 2 minutes).
  - Explicitly document the **Exhausted `UnknownTransactionCommitResult` Rule**: when commit-only retries exhaust without confirmation, **do NOT issue JWTs or execute post-commit side effects**; return a sanitized `503`/`500` error and rely on idempotent client recovery (re-login / safe retry).

---

### `DEC01-V03-03` — LOW: `mongorestore --oplogReplay` No-Filter Constraint & `applyOps` Privilege Note
- **Severity:** **LOW** *(Precision Enhancement to `DEC01-ITR-03`)*
- **Exact Evidence in `DEC-01 v0.3`:**
  - [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](../decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md#L185) (§7.3 L185)
- **Official MongoDB Documentation Evidence:**
  - Reference: `https://www.mongodb.com/docs/database-tools/mongodump/` (and `mongorestore` `--oplogReplay`)
  - `mongorestore --oplogReplay` requires a **full restore** and **cannot be combined with `--db`, `--collection`, `--nsInclude`, or `--nsExclude`**.
  - Internally, `--oplogReplay` executes `applyOps`, which requires elevated privileges on the isolated restore target (MongoDB recommends a dedicated restore role granting `anyAction` on `anyResource` for `--oplogReplay`, rather than assuming minimal client credentials suffice).
- **Required Correction for `DEC-01 v0.4`:**
  - Add a brief 1–2 line clarification in §7.3 (L185) stating that `mongorestore --oplogReplay` cannot be combined with `--db`/`--collection`/`--nsInclude`/`--nsExclude` and requires elevated `applyOps`-capable restore privileges on the isolated restore target.

---

## 6. Baseline Integrity & Exact Git Status Verification

### 6.1 Protected Baselines (Verified 100% Untouched)

| File | Verified Size (Bytes) | Status |
|---|---|---|
| `docs/requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md` | `71,537` | Untouched (`APPROVED — v0.5`) |
| `docs/requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md` | `3,992` | Untouched (`APPROVED — v0.1`) |
| `docs/architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md` | `93,375` | Untouched (`APPROVED — v0.1`) |
| `docs/architecture/ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md` | `145,708` | Untouched (`APPROVED — v0.1`) |
| `docs/decisions/ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md` | `9,521` | Untouched (`Business Confirmed`) |
| `docs/decisions/ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md` | `13,847` | Untouched (`Business Confirmed`) |
| `docs/decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md` | `69,659` | Untouched (`APPROVED — v0.5`) |
| `docs/decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md` | `33,012` | Untouched (`v0.3 — DRAFT — PENDING FINAL TECHNICAL REVIEW`) |

- **Application Source Code, `package.json`, Configuration:** Zero modifications.
- **Governance Confirmation:** `DEC-01 v0.3` remains `DRAFT — PENDING FINAL TECHNICAL REVIEW` *(NOT APPROVED)*; zero commits, pushes, merges, or implementation actions performed.

### 6.2 `git status --short --branch -uall` (Prior to Creating This Report)
```text
## main...origin/main [ahead 1]
?? docs/decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md
?? docs/decisions/ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md
?? docs/decisions/ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md
?? docs/decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md
?? docs/reports/ONMATCH-PH4-DEC-01-INDEPENDENT-TECHNICAL-REVIEW.md
?? docs/reports/ONMATCH-PH4-DEC-12-INDEPENDENT-TECHNICAL-REVIEW.md
?? docs/reports/ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT.md
?? docs/reports/ONMATCH-PH4-DEC-12-V04-REVISION-VERIFICATION.md
```
*(After creating this report, only `?? docs/reports/ONMATCH-PH4-DEC-01-V03-INDEPENDENT-TECHNICAL-REVIEW.md` is added.)*
