# ONMATCH Phase 4 — Decision Record: DEC-09 (Audit Log Scope & Post-Expiry Retention Policy)

## 1. Document Metadata & Governance Status

- **Document ID:** `ONMATCH-PH4-DEC-09-AUDIT-LOG-AND-RETENTION-POLICY`
- **Decision ID:** `DEC-09`
- **Decision Topic:** Security Audit Log Scope, Retention & Post-Expiry Session Retention (`postExpiryRetention`)
- **Version:** `1.0`
- **Status:** **`APPROVED — PROJECT OWNER APPROVED`**
- **Approval Date:** `2026-12-03`
- **Approver:** `Project Owner`
- **Implementation Readiness:** **`BLOCKED`** *(Pending Phase H Implementation Readiness Review & Formal Implementation Authorization)*
- **Implementation Authorization:** **`NOT GRANTED`**
- **Referenced Baselines (Preserved Untouched):** `Requirements v0.5` (`FR-034`, `FR-035`, `AC-09`), `DEC-12 v0.5` (`SEC-09`, §5.1 L146/L162), `DEC-01 v1.1`.

---

## 2. Approved Decisions (`2026-12-03`)

1. **Refresh Session & Token Post-Expiry Retention (`postExpiryRetention`):**
   - Set **`postExpiryRetention = 24 hours` (`86,400,000 ms`)** for `refresh_sessions` and `refresh_tokens`.
   - `refresh_sessions.cleanupAfter = absoluteExpiresAt + 24 hours` (and `refresh_tokens.cleanupAfter` inherits parent `refresh_sessions.cleanupAfter`), satisfying `DEC-12 v0.5` §5.1 (L146, L162) & §6.1 (`7-day` replay retention + `24h` post-expiry audit/cleanup buffer).
2. **Security Audit Events Recording (`DEC-12 SEC-09` & `FR-034`):**
   - Record immutable, sanitized Security Audit Events (auth login, refresh reuse, logout, account deactivation, origin/CSRF/rate-limit rejections; zero secrets/PII per `NFR-022`) in MongoDB with a **`90-day` retention** TTL policy.
3. **Admin Audit Log Viewer UI (`FR-035`):**
   - **Deferred to Release 2** (not built in Release 1 Admin CMS UI).

---

## 3. Authorization Boundary
- Approving `DEC-09 v1.0` closes the retention and audit-scope gate only and does **NOT** grant Implementation Authorization (**`NOT GRANTED`**).
