# ONMATCH Phase 4 — Deployment & Outsource Handover Guide (Release 1)

**Target Audience:** Outsourcing Infrastructure Team & Release Operations  
**Date:** `2026-12-03`  
**Ownership Boundary:** Development Team delivers Production Builds (`dist/`, `server/dist/`), Environment Specifications, and Verification Suites; Outsourcing Team owns Production/Staging Server Provisioning, MongoDB Replica Set, Reverse Proxy, DNS, and HTTPS/TLS. *(Zero Docker or automated production deploy scripts included per approved agreement.)*

---

## 1. Production Build Artifacts

1. **Frontend SPA (`dist/`):**
   ```bash
   # Set production build-time API mode (default is mock if VITE_USE_MOCK is omitted)
   VITE_USE_MOCK=false VITE_API_BASE_URL=/api/v1 npm run build
   ```
   - Output: `dist/` (static HTML/CSS/JS assets served by Reverse Proxy with SPA fallback `try_files $uri /index.html`).
2. **Backend API (`server/dist/`):**
   ```bash
   cd server
   npm ci
   npm run build
   ```
   - Runtime requirement: **Node.js `24.x`** (verified on `v24.19.0`).
   - Database pre-initialization (mandatory before first request per `F12-DEC-07`):
     ```bash
     cd server && npm run db:init
     ```
   - Start command: `node dist/index.js`.

---

## 2. Mandatory Outsource Pre-Go-Live Checklist (`INF-01`, `INF-02`, `INF-11`, `INF-12`)

| Gate | Requirement | Verification |
|---|---|---|
| **MongoDB Topology (`DEC-01 v1.1`, `F12-DEC-07`)** | Production: **3-node Replica Set** (`Server >= 6.0` & `FCV >= 6.0`, TLS 1.2+); Staging: 3-node (or 1-node RS if constrained). | `db.adminCommand({ hello: 1 })` returns `setName`; `getParameter: { featureCompatibilityVersion: 1 }` `>= 6.0`; `npm run db:init` creates all `12` collections & indexes cleanly. |
| **Time Sync (`F12-DEC-01`, `F12-DEC-04`)** | Chrony/NTP configured on Express host & all 3 MongoDB nodes (`|offset| <= 2s` target; alerts at `>2s`, `>5s`, `>=15s` with Express drain & Primary `rs.stepDown()` runbook). | Outsource delivers Chrony source/auth status and offset telemetry before Production Approval. |
| **Reverse Proxy & TLS (`INF-12`, `DEC-12 SEC-08/09`)** | Strict HTTPS (`__Host-onmatch_rt` `Secure` `HttpOnly` `SameSite=Strict`), explicit `TRUST_PROXY_CONFIG` IP/CIDR allowlist or exact hop count (**NEVER `true`**), **Edge IP rate limiting** in front of Express, and **Upstream proxy timeout `>= 50s`** (exceeding `REFRESH_LEASE_DURATION_MS=45000`). | Verify `X-Forwarded-For` spoofing rejected; verify `/api/v1/health` returns `200 { status: "ok" }`; verify `/uploads/*` serves with `X-Content-Type-Options: nosniff`. |
| **Express Instance Count (`ASM-01`, Phase D)** | Release 1 runs **1 Express instance** with bounded in-memory Pre-DB rate limiter (`30/min` IP, `10/min` Cookie-Hash, strict `503` fail-closed). Scaling to `> 1` instance requires prior approval of a shared rate-limit store. | Confirm single Express worker process in Release 1. |
| **Secrets & Key Ring (`DEC-12 SEC-01/02`)** | Inject `JWT_PRIVATE_KEY_PEM` (RSA `>= 2048`-bit), `JWT_PUBLIC_KEYS_JSON`, `CSRF_ENC_KEYS_JSON` (32-byte hex AES-256-GCM), and `MONGODB_URI` strictly via runtime environment variables (never committed to Git). | Verify zero secrets in repo, logs, or frontend `dist/`. |

---

## 3. Reverse Proxy Routing Contract (`FR-040`, `AC-12`)

- `/api/*` → proxy to Express `http://127.0.0.1:4000` (preserve `Origin`, `Referer`, `Cookie`, `Authorization`, `X-CSRF-Token`, set trusted `X-Forwarded-For`, upstream timeout `>= 50s`).
- `/uploads/*` → proxy to Express `http://127.0.0.1:4000` (ensure `X-Content-Type-Options: nosniff`, SVG uploads are blocked at API layer).
- `/*` → serve Frontend `dist/` with SPA fallback to `/index.html`.

---

## 4. Environment Variable Reference

See [server/.env.example](../../server/.env.example) for the complete validated variable list. Startup validation in `server/src/config/env.ts` **fails closed** on unsafe configurations (`TRUST_PROXY_CONFIG=true`, `CORS_ALLOWED_ORIGINS=*`, `MAX_ADAPTIVE_RETRIES=0`, `OP_CLEANUP_TTL_MS < 86400000`, `COMMIT_WTIMEOUT_MS >= SOCKET_TIMEOUT_MS`, or `COOKIE_SECURE=false` in staging/production).
