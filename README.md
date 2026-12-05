# ONMATCH Corporate Website & Admin CMS

เว็บไซต์หลักองค์กร (Corporate Website) และระบบจัดการเนื้อหา (Admin CMS) สำหรับ **ONMATCH** พัฒนาด้วย React + TypeScript + Vite (Frontend) และ Express 5 + TypeScript + MongoDB Replica Set (Backend)

---

## โครงสร้างโปรเจกต์

```text
onmatchweb/
├── src/                        # Frontend (React 19, TypeScript, Vite)
│   ├── admin/                  # Admin CMS UI (Login, Dashboard, Products, Landing, Company, News, Analytics)
│   ├── components/             # Public & Shared Components (รวม ProductTemplate)
│   ├── data/                   # Default Landing Page & CarMatch Template (รูป/วิดีโอเริ่มต้น)
│   ├── pages/                  # Public Pages
│   └── services/               # Live API Clients & Auth Client (In-Memory Access/CSRF + Single-Flight Refresh)
├── server/                     # Backend API (Node.js 24, Express 5, MongoDB Driver 7.9.0)
│   ├── src/auth/               # RS256 JWT Key Ring, CSRF, Approach B Durable Refresh Fencing, Audit Log
│   ├── src/cms/                # Public & Admin CMS APIs, LocalDiskMediaStorage, Zod Validation
│   ├── src/config/             # Fail-Closed Startup Environment Validation
│   ├── src/db/                 # MongoDB Replica Set Connection, 12 Collections & Indexes
│   └── src/__tests__/          # Vitest Unit & Live Replica Set Integration Tests (27 tests)
├── docs/                       # Architecture, Decision Records (DEC-01/09/12/13), Deployment Handover Guide
└── .github/workflows/ci.yml    # GitHub Actions CI (Frontend Build + Backend Build & MongoDB RS Tests)
```

> **พฤติกรรม Default Media:** หาก MongoDB ยังไม่มีข้อมูล หรือฟิลด์รูปภาพ/วิดีโอยังว่างอยู่ เว็บไซต์จะแสดงรูปภาพและวิดีโอเริ่มต้นของ Landing Page และ Product Template (`CAR MATCH`) จากโปรเจกต์โดยอัตโนมัติ และจะถูกทับด้วยข้อมูลใหม่ทันทีเมื่อมีการบันทึกผ่าน Admin CMS ลงฐานข้อมูล

---

## ความต้องการของระบบ (Prerequisites)

- **Node.js:** `v24.x` (รองรับ `--env-file` ในตัว)
- **npm:** `v10+` / `v11+`
- **MongoDB:** `v6.0+` (แนะนำ `v8.0+` / `v8.2`) ที่ทำงานในโหมด **Replica Set**
  - **Local:** 1-node Replica Set (`rs0`) สำหรับรองรับ ACID Transactions
  - **Staging / Production:** 3-node Replica Set ตาม [DEC-01](docs/decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md)

---

## 1. การติดตั้งและรันทดสอบบนเครื่อง Local

### ขั้นตอนที่ 1: ติดตั้ง Dependencies
```powershell
# Frontend (ที่ root)
npm ci

# Backend
cd server
npm ci
```

### ขั้นตอนที่ 2: เปิด MongoDB แบบ 1-Node Replica Set (`rs0`)
*(แนะนำใช้พอร์ต `27018` บน Windows เพื่อไม่ให้ชน MongoDB Windows Service แบบ Standalone ที่มักจองพอร์ต `27017` อยู่)*

**Terminal 1 (เปิดทิ้งไว้ตลอดเวลาที่ทดสอบ):**
```powershell
New-Item -ItemType Directory -Force -Path D:\mongo_local_rs_27018 | Out-Null
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --replSet rs0 --port 27018 --bind_ip 127.0.0.1 --dbpath D:\mongo_local_rs_27018
```

**Terminal 2 — Initiate Replica Set `rs0` (ทำครั้งเดียวต่อโฟลเดอร์ `dbpath`):**
```powershell
cd d:\onmatchweb\server
node -e "import('mongodb').then(async ({MongoClient}) => { const c = new MongoClient('mongodb://127.0.0.1:27018/?directConnection=true'); await c.connect(); try { await c.db('admin').command({ replSetInitiate: { _id: 'rs0', members: [{ _id: 0, host: '127.0.0.1:27018' }] } }); } catch {} await c.close(); console.log('RS0 READY'); })"
```

### ขั้นตอนที่ 3: ตั้งค่า `server/.env` (ทำครั้งแรกครั้งเดียว)
1. คัดลอก `server/.env.example` เป็น `server/.env` และแก้ `MONGODB_URI` ให้ตรงกับพอร์ตของ Replica Set:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27018/onmatch_dev?replicaSet=rs0
   MONGODB_DB_NAME=onmatch_dev
   ```
2. สร้างคีย์ Local Dev (RS256 JWT Key Pair + AES-256-GCM CSRF Key + ค่า Cookie สำหรับ `http://localhost`) ต่อท้ายลง `server/.env`:
   ```powershell
   cd d:\onmatchweb\server
   $genKeys = @'
   import { generateKeyPairSync, randomBytes } from 'node:crypto';
   import fs from 'node:fs';
   const { publicKey, privateKey } = generateKeyPairSync('rsa', {
     modulusLength: 2048,
     publicKeyEncoding: { type: 'spki', format: 'pem' },
     privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
   });
   const csrfHex = randomBytes(32).toString('hex');
   const lines = [
     '',
     '# Local Dev Auth Keys (NEVER commit server/.env)',
     'COOKIE_SECURE=false',
     'COOKIE_NAME=onmatch_rt_dev',
     'JWT_ACTIVE_KID=dev-kid-1',
     'JWT_PRIVATE_KEY_PEM="' + privateKey.replace(/\n/g, '\\n') + '"',
     'JWT_PUBLIC_KEYS_JSON=' + JSON.stringify({ 'dev-kid-1': publicKey }),
     'CSRF_ENC_ACTIVE_KEY_ID=csrf-dev-1',
     'CSRF_ENC_KEYS_JSON=' + JSON.stringify({ 'csrf-dev-1': csrfHex }),
   ].join('\n');
   fs.appendFileSync('.env', lines + '\n');
   console.log('Auth keys appended to server/.env');
   '@
   $genKeys | node --input-type=module
   ```

### ขั้นตอนที่ 4: Build Backend และสร้าง Admin User คนแรก
```powershell
cd d:\onmatchweb\server
npm run build

$env:ADMIN_EMAIL = "admin@onmatch.co.th"
$env:ADMIN_PASSWORD = "ChangeMeStrongPass123!"

$seed = @'
import { MongoClient } from 'mongodb';
import { hashPassword } from './dist/auth/crypto.js';
const c = new MongoClient(process.env.MONGODB_URI);
await c.connect();
const db = c.db(process.env.MONGODB_DB_NAME || 'onmatch_dev');
const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
const passwordHash = await hashPassword(process.env.ADMIN_PASSWORD);
const now = new Date();
await db.collection('admin_users').updateOne(
  { email },
  { $set: { passwordHash, role: 'admin', accountStatus: 'active', updatedAt: now }, $setOnInsert: { email, createdAt: now } },
  { upsert: true }
);
console.log('Admin ready:', email);
await c.close();
'@
$seed | node --env-file=.env --input-type=module
```

### ขั้นตอนที่ 5: รัน Backend และ Frontend

- **Terminal 2 (Backend — พอร์ต `4000`):**
  ```powershell
  cd d:\onmatchweb\server
  node --env-file=.env dist/index.js
  # หรือโหมด watch ระหว่างพัฒนา:
  # npx tsx watch --env-file=.env src/index.ts
  ```
- **Terminal 3 (Frontend — พอร์ต `5173`, มี Vite Proxy ส่ง `/api` และ `/uploads` ไปพอร์ต `4000` อัตโนมัติ):**
  ```powershell
  cd d:\onmatchweb
  npm run dev
  ```

### ทดสอบในเบราว์เซอร์
- **Public Website:** `http://localhost:5173`
- **Admin CMS Login:** `http://localhost:5173/admin`
- **Backend Health Check:** `http://localhost:4000/api/v1/health`

---

## 2. การรัน Automated Tests และ Build Verification

### Frontend Production Build
```powershell
cd d:\onmatchweb
npm run build
```

### Backend TypeScript Build & Unit Tests (ไม่ต้องเปิด MongoDB — 20 tests)
```powershell
cd d:\onmatchweb\server
npm run build
npm test
```

### Backend Full Test Suite (Unit + Live MongoDB Replica Set — 27 tests)
*(ต้องเปิด MongoDB Replica Set `rs0` ไว้ก่อน เช่น พอร์ต `27018`)*
```powershell
cd d:\onmatchweb\server
$env:RUN_MONGO_TESTS = "1"
$env:MONGODB_URI = "mongodb://127.0.0.1:27018/onmatch_int_test?replicaSet=rs0"
npm test
```

---

## 3. การ Deploy ครั้งแรก (Staging / Production)

ดูรายละเอียดสัญญาโครงสร้างพื้นฐานและ Outsource Pre-Go-Live Checklist ฉบับเต็มได้ที่ **[docs/deployment/ONMATCH-PH4-DEPLOYMENT-HANDOVER-GUIDE.md](docs/deployment/ONMATCH-PH4-DEPLOYMENT-HANDOVER-GUIDE.md)**

### ขั้นตอนสรุปสำหรับ First-Time Deployment

1. **เตรียม Infrastructure (ทีม Outsource / Infra)**
   - **HTTPS / TLS** ที่ Reverse Proxy (Nginx / Caddy / Cloudflare) บังคับ redirect HTTP → HTTPS
   - **MongoDB 3-Node Replica Set** (`FCV >= 6.0`, เปิด auth และ TLS)
   - **Release 1 Topology (`ASM-01`):** รัน Backend เป็น **Single Express Instance** (1 process) เพื่อให้ In-Memory Pre-DB Rate Limiter ทำงานถูกต้องตามขอบเขต Release 1
   - **Reverse Proxy Routing:**
     - `/api/v1/*` → proxy ไปยัง Backend (`http://127.0.0.1:4000`)
     - `/uploads/*` → proxy ไปยัง Backend (หรือเสิร์ฟ static จากโฟลเดอร์ `server/uploads` พร้อม header ป้องกัน script execution)
     - เส้นทางอื่นๆ ทั้งหมด (`/*`) → เสิร์ฟ Frontend static files จาก `dist/` พร้อม SPA fallback ไป `dist/index.html`

2. **ตั้งค่า Production Environment Variables (`server/.env` หรือ Secret Manager)**
   - `NODE_ENV=production`
   - `PORT=4000`
   - `MONGODB_URI=mongodb://<user>:<pass>@host1,host2,host3/onmatch_prod?replicaSet=<rsName>&tls=true`
   - `MONGODB_DB_NAME=onmatch_prod`
   - `CORS_ALLOWED_ORIGINS=https://your-domain.com` *(ห้ามใส่ `*` เด็ดขาด — startup fail-closed)*
   - `TRUST_PROXY_CONFIG=1` *(หรือระบุ IP/CIDR ของ Reverse Proxy ห้ามใส่ `true` เด็ดขาด — startup fail-closed)*
   - `COOKIE_SECURE=true` *(บังคับใน staging/production)*
   - `COOKIE_NAME=__Host-onmatch_rt`
   - `JWT_ACTIVE_KID`, `JWT_PRIVATE_KEY_PEM`, `JWT_PUBLIC_KEYS_JSON` *(RS256 key pair จริงสำหรับ Production — ห้ามใช้คีย์จาก dev)*
   - `CSRF_ENC_ACTIVE_KEY_ID`, `CSRF_ENC_KEYS_JSON` *(คีย์สุ่ม 32 bytes / 64 hex chars สำหรับ AES-256-GCM)*
   - ค่า Timeout & TTL ตาม `server/.env.example` (`OP_CLEANUP_TTL_MS >= 86400000`, `COMMIT_WTIMEOUT_MS < SOCKET_TIMEOUT_MS`, `MAX_ADAPTIVE_RETRIES >= 1`)

3. **Build Artifacts**
   ```bash
   # 1) Build Frontend -> ได้โฟลเดอร์ dist/
   npm ci
   npm run build

   # 2) Build Backend -> ได้โฟลเดอร์ server/dist/
   cd server
   npm ci
   npm run build
   ```

4. **Initialize Database Collections & Indexes (ครั้งแรก)**
   ```bash
   cd server
   node --env-file=.env dist/db/init-cli.js
   ```
   *(สร้าง 12 Collections และ Indexes ทั้งหมดรวมถึง 3 Indexes ของ Approach B บน `refresh_operations`)*

5. **สร้าง Production Admin User คนแรก**
   - รันสคริปต์สร้าง Admin User (เหมือนขั้นตอนที่ 4 ในหัวข้อ Local) โดยชี้ไปยัง Production `MONGODB_URI` และใช้รหัสผ่านที่ปลอดภัยสูง จากนั้นล้าง environment variables ชั่วคราวออก

6. **สตาร์ท Backend Service (ผ่าน systemd หรือ PM2)**
   ```bash
   cd server
   node --env-file=.env dist/index.js
   ```
   *(ควรกำหนด `server/uploads` ให้อยู่บน persistent volume และสำรองข้อมูลสม่ำเสมอ)*

7. **Post-Deploy Verification (Smoke Test)**
   - เรียก `GET https://<your-domain>/api/v1/health` → ต้องได้ HTTP `200` และสถานะ DB พร้อมใช้งาน
   - เปิดหน้าเว็บหลัก `https://<your-domain>/` → ตรวจสอบรูปภาพ/วิดีโอ default แสดงครบถ้วน
   - เปิด `https://<your-domain>/admin` → ทดสอบ Login, รีเฟรชหน้าเว็บ (session ต้องคงอยู่ผ่าน HttpOnly refresh cookie), แก้ไขข้อมูลและกดบันทึก (ตรวจสอบว่าข้อมูลใหม่ทับค่า default บนหน้าเว็บจริง), และทดสอบ Logout

---

## 4. การรันและ Deploy ครั้งต่อๆ ไป (Routine)

หลังจากตั้งค่าครั้งแรกเสร็จแล้ว ครั้งต่อๆ ไป **ไม่ต้อง** รัน `replSetInitiate`, ไม่ต้องสร้างคีย์ `.env` ใหม่ และไม่ต้องสร้าง Admin User ใหม่

### รันทดสอบบนเครื่อง Local (แค่ 3 คำสั่ง)
- **Terminal 1 (MongoDB Replica Set):**
  ```powershell
  & "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --replSet rs0 --port 27018 --bind_ip 127.0.0.1 --dbpath D:\mongo_local_rs_27018
  ```
- **Terminal 2 (Backend):**
  ```powershell
  cd d:\onmatchweb\server
  npx tsx watch --env-file=.env src/index.ts
  ```
- **Terminal 3 (Frontend):**
  ```powershell
  cd d:\onmatchweb
  npm run dev
  ```

### Deploy อัปเดตโค้ดขึ้น Production
1. ดึงโค้ดล่าสุด (`git pull`)
2. Build ใหม่เฉพาะส่วนที่มีการแก้ (หรือทั้งคู่):
   ```bash
   # Frontend -> นำโฟลเดอร์ dist/ ไปแทนที่ของเดิมบน Web Server
   npm run build

   # Backend -> ได้ server/dist/
   cd server
   npm run build
   ```
   *(รัน `npm ci` เฉพาะรอบที่มีการแก้ `package.json` / `package-lock.json` และรัน `node --env-file=.env dist/db/init-cli.js` เฉพาะรอบที่มีการเพิ่ม Collection หรือ Index ใหม่)*
3. รีสตาร์ท Backend process (PM2 / systemd)
4. ตรวจสอบ `GET https://<your-domain>/api/v1/health` และเปิดหน้าเว็บยืนยันว่าใช้งานได้ปกติ

---

## เอกสารอ้างอิงสำคัญ

- **Deployment & Outsource Handover Guide:** [docs/deployment/ONMATCH-PH4-DEPLOYMENT-HANDOVER-GUIDE.md](docs/deployment/ONMATCH-PH4-DEPLOYMENT-HANDOVER-GUIDE.md)
- **MongoDB Topology (`DEC-01`):** [docs/decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md](docs/decisions/ONMATCH-PH4-DEC-01-MONGODB-DEPLOYMENT-TOPOLOGY.md)
- **Audit Log & Retention (`DEC-09`):** [docs/decisions/ONMATCH-PH4-DEC-09-AUDIT-LOG-AND-RETENTION-POLICY.md](docs/decisions/ONMATCH-PH4-DEC-09-AUDIT-LOG-AND-RETENTION-POLICY.md)
- **Account Deactivation (`DEC-13`):** [docs/decisions/ONMATCH-PH4-DEC-13-ACCOUNT-DEACTIVATION-POLICY.md](docs/decisions/ONMATCH-PH4-DEC-13-ACCOUNT-DEACTIVATION-POLICY.md)
- **F-12 Approach B Design Specification:** [docs/architecture/ONMATCH-PH4-DTD-REMEDIATION-F12-v0.2.md](docs/architecture/ONMATCH-PH4-DTD-REMEDIATION-F12-v0.2.md)
- **Self-Hosted VPS Deployment & Atlas Migration Guide (Windows/Linux, No Docker):** [deploy/vps/README.md](deploy/vps/README.md)
- **CI Workflow:** [.github/workflows/ci.yml](.github/workflows/ci.yml)
- **VPS Auto-Deploy Workflow (Opt-In):** [.github/workflows/deploy-vps.yml](.github/workflows/deploy-vps.yml)
