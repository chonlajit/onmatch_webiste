# ONMATCH Phase 4 — Decision Record: DEC-13 (Account Deactivation & Protected Admin API Policy)

## 1. Document Metadata & Governance Status

- **Document ID:** `ONMATCH-PH4-DEC-13-ACCOUNT-DEACTIVATION-POLICY`
- **Decision ID:** `DEC-13`
- **Decision Topic:** Admin Account Deactivation ACID Transaction Contract & Protected Admin API Access Token Policy
- **Version:** `1.0`
- **Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Approval Date:** `2026-12-03`
- **Approver:** `Project Owner`
- **Implementation Readiness:** **`BLOCKED`** *(Pending remaining Phase 4.5 gates: `F12-DEC-01`–`F12-DEC-07`, `F-14`, Phase H Readiness Review, and Formal Implementation Authorization)*
- **Implementation Authorization:** **`NOT GRANTED`**
- **Referenced Baselines (Preserved Untouched):**
  - [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](./ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) (`v0.5`, `APPROVED`)
  - [ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](./ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md) (`v1.1`, `APPROVED`)
  - [ONMATCH-PH4-DTD-REMEDIATION-F12-v0.2.md](../architecture/ONMATCH-PH4-DTD-REMEDIATION-F12-v0.2.md) (`v0.2`, `F12-DEC-08` Approach B Approved `2026-12-03`)

---

## 2. Approved Decisions (`2026-12-03`)

### 2.1 Account Deactivation ACID Transaction Contract
- **Decision:** Admin account deactivation MUST execute inside a **Path A Multi-Document ACID Transaction** (`readConcern: "snapshot"`, `writeConcern: "majority"`, `readPreference: "primary"`, bounded retry `max 2` on `TransientTransactionError` / `UnknownTransactionCommitResult`) that atomically performs:
  1. Updates `admin_users` (`_id: userId`) setting `accountStatus = "deactivated"`, `deactivatedAt = "$$NOW"`, `updatedAt = "$$NOW"`.
  2. Revokes all active `refresh_sessions` for `userId` (`sessionStatus: "active"` → `"revoked"`, `revokedAt = "$$NOW"`, `updatedAt = "$$NOW"`).
  3. Revokes all active `refresh_tokens` belonging to those sessions/families (`tokenStatus: "active"` → `"revoked"`, `revokedAt = "$$NOW"`).
  4. Records a sanitized security audit event (`ACCOUNT_DEACTIVATED`, zero credentials/secrets).
- **Concurrency & Conflict Serialization (`DEC-12 v0.5` §6.2 & `F-12` Approach B):**
  - **Deactivation vs. Login (`admin_users._id`):** Shared write on `admin_users._id` (`DEC-12` §7.2 #1) guarantees WiredTiger `WriteConflict` serialization; if Login commits first, Deactivation retries on fresh snapshot and revokes the newly created session/token.
  - **Deactivation vs. Refresh Rotation (`refresh_sessions._id`):** Shared write on `refresh_sessions._id` (`DEC-12` §6.2 & `F-12` §14.2.C) guarantees WiredTiger `WriteConflict` serialization; if Refresh commits first, Deactivation retries on fresh snapshot and revokes the newly issued `T2`.
  - **Approach B Simplification:** Because Approach B stores zero encrypted `T2` recovery blobs, Deactivation requires **zero** `refresh_operations` ciphertext scrubbing.

### 2.2 Protected Admin API Policy Post-Deactivation (`Option A — Stateless JWT`)
- **Decision:** Retain **Option A — Stateless `RS256` JWT Verification** per approved `DEC-12 v0.5` (§3.1 #8 & §6.2).
- **Rules:**
  - Protected Admin APIs verify the `RS256` Access JWT statelessly without performing a live MongoDB `admin_users.accountStatus` lookup on every API request.
  - `DEC-12 v0.5` is **not** modified, and no `tokenVersion` or live DB status check is introduced.
  - Already-issued Access JWTs minted prior to deactivation remain cryptographically valid until **`exp + 30 seconds`** (maximum **`15 minutes 30 seconds`** from issuance), after which all Refresh attempts fail closed (`401 UNAUTHORIZED` + Cookie-Clearing `Max-Age=0`).
  - **Trade-Off Accepted by Project Owner:** Preserves zero per-request DB load and maximum API availability while bounding post-deactivation Access Token exposure to `<= 15m30s` and blocking all future refreshes immediately.

---

## 3. Verification & Governance Guardrails
- **Tests:** Concurrent Deactivation vs. Login (`DEC-12` Test `#35`) and Concurrent Deactivation vs. Refresh (`F12-TEST-65`, `DEC-12` §6.2) remain **`PENDING — NOT EXECUTED`** until authorized implementation.
- **Authorization Boundary:** Approving `DEC-13 v1.0` closes Phase E design only and does **NOT** grant Implementation Authorization (**`NOT GRANTED`**).
