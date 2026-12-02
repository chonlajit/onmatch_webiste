# ONMATCH Phase 4 — Technical Review Report: DEC-12 v0.3 (Final Technical Review Candidate)

## 1. Review Metadata

- **Report ID:** `ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT`
- **Target Document:** [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md)
- **Target Version & Status:** Version `0.3` — **`DRAFT — FINAL TECHNICAL REVIEW CANDIDATE`** *(NOT APPROVED)*
- **Review Date:** `2026-11-30`
- **Review Scope:** Documentation-only revision verification (`v0.2` → `v0.3`) covering `FIND-01`–`FIND-11`, operational security improvements (`SEC-02`, `SEC-09`, `SEC-10`), cross-document consistency, and governance compliance.
- **Repository / Branch:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`, branch `main`)

> [!IMPORTANT]
> `DEC-12 v0.3` remains a **DRAFT** (`DRAFT — FINAL TECHNICAL REVIEW CANDIDATE`). Project Owner formal approval is still required, and **no implementation authorization** has been granted. Documentation checks below do **not** prove runtime security; all `22` pre-Production compatibility tests remain **`PENDING — Not Executed`**.

---

## 2. Files Inspected

1. [ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) (`500` lines, `51,117` bytes) — **Revised from v0.2 to v0.3**
2. [ONMATCH-PH4-REQUIREMENTS-DRAFT.md](../requirements/ONMATCH-PH4-REQUIREMENTS-DRAFT.md) (`71,537` bytes) — **Untouched Approved Baseline**
3. [ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md](../requirements/ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001.md) (`3,992` bytes) — **Untouched Approved Baseline**
4. [ONMATCH-PH4-SOLUTION-ARCHITECTURE.md](../architecture/ONMATCH-PH4-SOLUTION-ARCHITECTURE.md) (`93,375` bytes) — **Untouched Approved Baseline**
5. [ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md](../architecture/ONMATCH-PH4-DETAILED-TECHNICAL-DESIGN.md) (`145,708` bytes) — **Untouched Approved Baseline**
6. [ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md](../decisions/ONMATCH-PH4-DEC-03-ADMIN-IDENTITY-PROVIDER.md) (`9,521` bytes) — **Untouched Confirmed Decision**
7. [ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md](../decisions/ONMATCH-PH4-DEC-04-RBAC-ROLES-PERMISSION-MATRIX.md) (`13,847` bytes) — **Untouched Confirmed Decision**

---

## 3. Files Created or Modified

- **Modified (Draft Only):** [docs/decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md](../decisions/ONMATCH-PH4-DEC-12-JWT-SECURITY-ARCHITECTURE.md) (`v0.2` → `v0.3`)
- **Created (Review Report Only):** [docs/reports/ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT.md](./ONMATCH-PH4-DEC-12-TECHNICAL-REVIEW-REPORT.md)
- **Approved Baselines, `DEC-03`, `DEC-04`, Source Code, `package.json`, CI/CD:** **Zero modifications.**

---

## 4. Findings Register & Final Status (`FIND-01` – `FIND-11` + Operational Security)

| Finding ID | Category | Final Status | Verified Evidence in `DEC-12 v0.3` |
|---|---|---|---|
| **FIND-01** | CSRF Storage & Retrieval | **RESOLVED** | §4 (`SEC-04`), §5.1, §9.1: Synchronizer CSRF Token stored encrypted-at-rest (`csrfTokenEncrypted`, AES-256-GCM, dedicated Backend runtime key), decrypted only inside Backend for `GET /api/v1/auth/csrf [PROPOSED]` and constant-time validation. |
| **FIND-02** | Schema Separation & Atomicity | **RESOLVED** | §5.1–§5.2, §6.2: Separated `refresh_sessions` and `refresh_tokens` (unique `_id` per token generation); defined `DEC-01`-gated Path A (Replica Set ACID Tx) and Path B (Single-Doc conditional `findOneAndUpdate`). |
| **FIND-03** | Cross-Tab Refresh Coordination | **RESOLVED** | §8.1, §10.2.3: Defined in-tab single-flight, `navigator.locks` + `BroadcastChannel` memory-only distribution (zero `localStorage`/`sessionStorage`), Web Locks fallback, and explicit lost-response → Reuse Detection → forced re-login trade-off. |
| **FIND-04** | DTD v0.1 Contract Reconciliation | **RESOLVED** | §10.1: Cataloged all 4 Auth endpoint deltas (`POST /login`, `POST /refresh`, `POST /logout` Access-Token→Refresh-Cookie+CSRF delta, `GET /csrf [PROPOSED]`) and session/token schema deltas requiring a controlled DTD v0.1 addendum after formal `DEC-12` approval. |
| **FIND-05** | Login CSRF Protection | **RESOLVED** | §9.3, §10.2.1: Enforced `Origin` allowlist (`Referer` fallback only if `Origin` absent; `403` if both absent; valid `Referer` never overrides invalid `Origin`) and strict `Content-Type: application/json` on `POST /api/v1/auth/login`. |
| **FIND-06** | Access Token TTL Validation | **RESOLVED** | §4 (`SEC-03`, `SEC-10`), §15 (`#3`–`#5`): Explicit `exp - iat === 900` seconds check + independent TTL, Expiration, and Clock Skew tests; `15m30s` max acceptance window preserved. |
| **FIND-07** *(Blocking)* | Refresh Token Reuse Evidence Retention | **RESOLVED (with `DEC-01` Trade-Off Gate)** | §6.1–§6.2: Prohibited FIFO eviction of consumed hashes while family is active; Path A (Replica Set) retains 100% of consumed token docs until `cleanupAfter` TTL (`absoluteExpiresAt + postExpiryRetention`). Path B (Standalone) is **only** viable if `DEC-01` selects standalone MongoDB **and** Project Owner explicitly approves a hard `2,000`-rotation cap (`< 200 KB` BSON, zero eviction, revokes session at cap); otherwise Path B **must not** be selected. |
| **FIND-08** *(Blocking)* | Atomic Refresh Failure Classification | **RESOLVED** | §7.1–§7.2, §10.2.3–§10.2.4: Defined deterministic 7-state transition table, Path A `TransientTransactionError`/retry + post-failure read classification, Path B conditional `findOneAndUpdate` + post-failure read classification, and identical generic `401 UNAUTHORIZED` caller responses (zero oracle leakage). |
| **FIND-09** | Cross-Tab Logout Synchronization | **RESOLVED** | §8.2, §10.2.5: Defined `AUTH_LOGOUT` `BroadcastChannel` sync clearing peer tab memory and redirecting to `/admin/login`, fallback without `BroadcastChannel`, and explicit warning that client sync does **not** revoke stateless Access Tokens on the server (`exp + 30s`). |
| **FIND-10** | `GET /api/v1/auth/csrf` Origin Policy | **RESOLVED** | §9.2, §10.2.6: Allows legitimate same-origin `GET` without `Origin` when `Sec-Fetch-Site: same-origin` (or valid `Referer`), rejects `Sec-Fetch-Site: cross-site`, invalid `Origin`, or missing `Origin`+`Referer`+`Sec-Fetch-Site` with `403`, enforces `Cache-Control: no-store`, and requires active Refresh Session (`401` otherwise). |
| **FIND-11** | Idempotent Logout Behavior | **RESOLVED** | §9.4, §10.2.5: Unconditional `Origin`/`Referer` check (`403`); mandatory `X-CSRF-Token` when active session exists (`403` on failure); idempotent `200 { loggedOut: true }` + matching cookie-clearing header for repeated/multi-tab/expired/missing sessions; atomic `'active' -> 'revoked'` transition prevents duplicate `LOGOUT_REVOKED` audit logs; client warns user on network/`5xx` failure without falsely claiming server revocation succeeded. |
| **SEC-02 / SEC-09 / SEC-10** | Operational Security Hardening | **RESOLVED** | §4 (`SEC-02`, `SEC-10`), §12, §14: Added CI/CD/shell-history/crash-dump key hygiene + emergency `kid` removal; prohibited `app.set('trust proxy', true)` in favor of explicit proxy IP/CIDR allowlist for both audit IP and `NFR-002` rate limiting; mandated RFC 7519 `NumericDate` integer validation for `iat`/`exp`. |

---

## 5. Remaining Blockers & Technical Trade-Offs Requiring Project Owner Decisions

1. **Formal Project Owner Approval of `DEC-12`:** Required before any controlled DTD addendum or auth implementation planning.
2. **`DEC-01` — Production MongoDB Topology (Path A vs. Path B Trade-Off):**
   - **Recommended:** Provision a MongoDB Replica Set (**Path A**) so multi-document ACID transactions support unlimited rotations with zero rotation ceiling.
   - **Trade-Off If Standalone Selected:** **Path B** requires explicit Project Owner approval of the `2,000`-rotation hard cap per `7-day` session (revoking and forcing re-login if reached); if unapproved, Path B **must not** be selected.
3. **`DEC-13` (Admin Account Lifecycle):** Unresolved — must define external provisioning, deactivation, and whether immediate deactivation requires live `admin_users.accountStatus` checks on normal API calls.
4. **`DEC-14` (Account Recovery):** Unresolved — must define Local Login password reset/recovery without `Super Admin` role assumptions.
5. **`DEC-09` (Audit Log Scope & Retention):** Unresolved — governs `SEC-09` storage access controls, retention duration, and `cleanupAfter` post-expiry window.
6. **Deployment Topology & Pre-Production Security Compatibility Tests (§15):** Unresolved — all `22` real-browser HTTPS compatibility tests must be executed and passed before Production approval.
7. **Controlled DTD v0.1 Addendum (§10.1):** Required after formal `DEC-12` approval and before Backend implementation.
8. **Accepted Security Trade-Offs Documented:** (a) Lost Refresh Response after DB commit triggers Reuse Detection → forced re-login (no unrestricted grace period); (b) Logout revokes Refresh Session immediately while existing stateless Access Tokens remain valid up to `exp + 30s` (`15m30s` max from issuance).

---

## 6. Verification Commands & Actual Results (Documentation-Only)

- **Python Structure & Baseline Integrity Check:**
  - `DEC-12 v0.3`: `500` lines, `51,117` bytes, `17` top-level `H2` sections, `6` Mermaid diagrams, `22 / 22` Test Matrix rows marked `PENDING — Not Executed`, `5 / 5` checklist items unchecked (`0` checked), `0` trailing whitespace, `0` tabs, zero real secret values (`BEGIN PRIVATE KEY` absent).
  - All 6 referenced documents (`Requirements v0.5`, `Clarification 001 v0.1`, `Solution Architecture v0.1`, `DTD v0.1`, `DEC-03`, `DEC-04`): **100% unchanged** (exact byte counts verified identical).
- **`git diff --check`:** Exit code `0` (`0` whitespace errors).
- **`git status --short --branch -uall`:** Confirmed only untracked Phase 4 decision records (`DEC-03`, `DEC-04`, `DEC-12`) and this technical review report exist in the working tree; zero tracked files modified.

*(Note: These documentation checks verify structural, textual, and governance integrity only; they do **not** prove runtime security.)*

---

## 7. Governance & Scope Confirmations

- Confirmed **zero** application source code, `package.json`, database implementation, CI/CD workflows, or approved baseline documents were modified.
- Confirmed **zero** Git write operations (`git add`, `commit`, `push`, or branch creation/switching) were performed.
- **`DEC-12 v0.3` remains a draft (`DRAFT — FINAL TECHNICAL REVIEW CANDIDATE`). Project Owner approval is still required. No implementation authorization has been granted.**
