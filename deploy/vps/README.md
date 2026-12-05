# ONMATCH VPS Deployment & Atlas Migration Guide (No Docker — Windows Server / Linux)

คู่มือฉบับสมบูรณ์สำหรับย้ายระบบ **ONMATCH Corporate Website + Admin CMS** จาก Render + MongoDB Atlas มาลง **VPS แบบไม่ใช้ Docker** พร้อมขั้นตอน **Migrate ข้อมูลจริง (ข้อความ, ผลิตภัณฑ์, ข่าวสาร, รูปภาพ และวิดีโอทั้งหมดใน GridFS)** จาก MongoDB Atlas แบบครบทุกขั้นตอน

> ระบบ Render + MongoDB Atlas ปัจจุบันยังคงใช้งานได้ตามปกติ ไม่ได้รับผลกระทบจากไฟล์ในโฟลเดอร์นี้

---

## 1. Tech Stack & Required Versions (ส่งให้ผู้ดูแล VPS)

| Component | Version ที่ต้องการ | หมายเหตุ |
| --- | --- | --- |
| **OS** | **Windows Server `2019` / `2022`** (64-bit) *(หรือ Ubuntu 22.04/24.04)* | ไม่ต้องใช้ Docker |
| **Node.js** | `24.x` (LTS) + `npm 11.x` | Build Frontend (`React 19` / `Vite 8`) และรัน Backend (`Express 5`) |
| **Git** | Git for Windows `2.40+` | ใช้ดึงโค้ดและอัปเดต |
| **MongoDB Server** | MongoDB Community Server `8.0` *(ขั้นต่ำ `>= 6.0`)* | ต้องเปิด **1-node Replica Set (`replSetName: rs0`)** ใน `mongod.cfg` |
| **MongoDB Tools** | MongoDB Database Tools (`mongodump`, `mongorestore`) + `mongosh` | ใช้ย้ายข้อมูลจาก Atlas และสำรองข้อมูลรายวัน |
| **Web Server / SSL** | **IIS (ARR + URL Rewrite)** + **win-acme** (Let's Encrypt SSL) *หรือ* **Nginx for Windows** | เสิร์ฟ Static `dist/` + reverse proxy `/api/` และ `/uploads/` ไป `127.0.0.1:4000` (ตั้ง max upload `60MB`) |
| **Process Manager** | `PM2` (`npm i -g pm2`) หรือ Windows Service (`NSSM`) | รัน `server/dist/index.js` และ auto-restart |

---

## 2. ติดตั้งสภาพแวดล้อมบน Windows Server (ทำครั้งเดียว)

### 2.1 เปิด 1-node Replica Set บน MongoDB
1. เปิดไฟล์ `C:\Program Files\MongoDB\Server\8.0\bin\mongod.cfg` (สิทธิ์ Administrator) แล้วเพิ่มด้านล่าง:
   ```yaml
   replication:
     replSetName: "rs0"
   ```
2. รีสตาร์ต Windows Service ชื่อ **MongoDB Server (MongoDB)**:
   ```powershell
   Restart-Service MongoDB
   ```
3. เปิด `mongosh` แล้วสั่ง Initiate Replica Set ครั้งเดียว:
   ```javascript
   rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "127.0.0.1:27017" }] })
   ```
   ตรวจสอบว่าขึ้น `"ok": 1` และสถานะเป็น `PRIMARY` (`rs.status().myState === 1`)

### 2.2 Clone โค้ดและตั้งค่า `server\.env`
```powershell
git clone https://github.com/chonlajit/onmatch_webiste.git C:\apps\onmatchweb
Copy-Item C:\apps\onmatchweb\deploy\vps\.env.example C:\apps\onmatchweb\server\.env
notepad C:\apps\onmatchweb\server\.env
```
ค่าสำคัญที่ต้องตั้งใน `C:\apps\onmatchweb\server\.env`:
- `NODE_ENV=production`
- `PORT=4000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/onmatch_prod?replicaSet=rs0`
- `TRUST_PROXY_CONFIG=1`
- `CORS_ALLOWED_ORIGINS=https://your-domain.com,https://www.your-domain.com`
- `COOKIE_NAME=__Host-onmatch_rt` *(สำหรับ HTTPS)*
- `JWT_*` และ `CSRF_*`: สามารถคัดลอกค่าเดิมจากหน้า Render → Environment Variables มาใช้ต่อได้เลย

---

## 3. วิธี Migrate ข้อมูลทั้งหมดจาก MongoDB Atlas → VPS (ข้อมูล + รูป + วิดีโอครบ 100%)

ข้อมูลทั้งหมดที่สร้าง/ทดลองไว้บน Render + Atlas (ผลิตภัณฑ์, Landing Page, ข้อมูลบริษัท, ข่าวสาร, ผู้ใช้ Admin, Analytics และไฟล์รูป/วิดีโอทั้งหมดใน GridFS `media_uploads.files` / `media_uploads.chunks`) อยู่ในฐานข้อมูล `onmatch_prod` ก้อนเดียว สามารถย้ายได้ครบใน 4 ขั้นตอน:

### ขั้นตอนที่ 1: เปิดสิทธิ์ IP ของ VPS ใน MongoDB Atlas ชั่วคราว
1. เข้า [MongoDB Atlas](https://cloud.mongodb.com/) → เลือกโปรเจกต์ → **Network Access**
2. กด **+ Add IP Address** → ใส่ IP ของเครื่อง VPS (หรือ `0.0.0.0/0` ชั่วคราวระหว่างย้าย) → กด Confirm

### ขั้นตอนที่ 2: Dump ข้อมูลจาก Atlas ลงเครื่อง VPS
เปิด PowerShell บนเครื่อง VPS (แทน `<USER>`, `<PASS>`, `<CLUSTER_HOST>` ด้วยค่าจาก `MONGODB_URI` บน Render — **หมายเหตุ:** ถ้ารหัสผ่านมี `@` ให้เขียนเป็น `%40`):

```powershell
New-Item -ItemType Directory -Path C:\temp -Force | Out-Null

mongodump `
  --uri="mongodb+srv://<USER>:<PASS>@<CLUSTER_HOST>/onmatch_prod?retryWrites=true&w=majority" `
  --archive=C:\temp\atlas-onmatch_prod.archive.gz `
  --gzip
```

ตรวจสอบขนาดไฟล์ (ควรเห็นขนาดหลาย MB ตามรูปและวิดีโอที่อัปโหลดไว้):
```powershell
Get-Item C:\temp\atlas-onmatch_prod.archive.gz | Select-Object Name, Length
```

### ขั้นตอนที่ 3: Restore เข้า MongoDB บนเครื่อง VPS
```powershell
mongorestore `
  --uri="mongodb://127.0.0.1:27017/onmatch_prod?replicaSet=rs0" `
  --archive=C:\temp\atlas-onmatch_prod.archive.gz `
  --gzip `
  --drop
```
> `--drop` จะแทนที่ collection เดิมใน `onmatch_prod` บน VPS ด้วยข้อมูลล่าสุดจาก Atlas ทั้งหมดแบบสะอาด (รวมทั้งบัญชี Admin, สินค้า, ข่าว, และไฟล์รูป/วิดีโอทั้งหมดใน GridFS)

### ขั้นตอนที่ 4: ตรวจสอบความครบถ้วนของข้อมูลหลัง Restore
รันคำสั่งเช็กจำนวนเอกสารใน `mongosh`:
```powershell
mongosh "mongodb://127.0.0.1:27017/onmatch_prod?replicaSet=rs0" --eval "
  print('products:', db.products.countDocuments());
  print('landing_pages:', db.landing_pages.countDocuments());
  print('company_info:', db.company_info.countDocuments());
  print('news_posts:', db.news_posts.countDocuments());
  print('admin_users:', db.admin_users.countDocuments());
  print('media_assets:', db.media_assets.countDocuments());
  print('gridfs_files:', db.getCollection('media_uploads.files').countDocuments());
"
```
เมื่อตัวเลขครบตรงกับบน Atlas แล้ว ให้ลบไฟล์ dump ชั่วคราวและปิด IP ชั่วคราวใน Atlas:
```powershell
Remove-Item C:\temp\atlas-onmatch_prod.archive.gz -Force
```

---

## 4. Build และรันเว็บด้วย PM2 (ไม่ใช้ Docker)

```powershell
npm install -g pm2
powershell -ExecutionPolicy Bypass -File C:\apps\onmatchweb\deploy\vps\deploy-windows.ps1
```

ตรวจสอบว่า Backend พร้อมใช้งาน:
```powershell
Invoke-RestMethod http://127.0.0.1:4000/api/v1/health
```
ต้องได้ `status: "ok"` และ `database.status: "ready"`, `replicaSet: "rs0"`

จากนั้นตั้ง Reverse Proxy (IIS ARR หรือ Nginx โดยใช้ตัวอย่าง [nginx.conf](./nginx.conf)) ให้:
- เสิร์ฟ Static `C:\apps\onmatchweb\dist` (SPA fallback ไป `index.html`)
- Proxy `/api/` และ `/uploads/` ไป `http://127.0.0.1:4000`
- ตั้งขนาดอัปโหลดสูงสุดอย่างน้อย `60MB` (รองรับวิดีโอ 50MB)
- ติดตั้ง SSL (HTTPS) ด้วย `win-acme` หรือ Certbot

---

## 5. เช็กลิสต์ทดสอบหลังย้ายขึ้น VPS
1. เปิดหน้าแรก `https://your-domain.com` — ตรวจว่าข้อความ, รูปภาพ, การ์ดสินค้า และข่าวสารมาครบเหมือนตอนอยู่บน Render
2. เปิดหน้าผลิตภัณฑ์ (เช่น `/job-match`) — ตรวจว่ารูป How It Works, โพสต์หลายรูป, และวิดีโอเล่นได้ปกติ (แสดงว่า GridFS `/uploads/...` ทำงานครบ)
3. เปิด `/admin` — Login ด้วยบัญชี Admin เดิม, กด F5 รีเฟรช 1 ครั้ง (ต้องไม่หลุด Login), และลองอัปโหลดรูป 1 ใบเพื่อยืนยันการเขียนลง MongoDB บน VPS

---

## 6. ตั้ง Auto Backup รายวัน (Windows Task Scheduler)

ตั้ง Task ใน Windows Task Scheduler ให้รันทุกวันเวลา `03:00`:
- **Program/script:** `powershell.exe`
- **Add arguments:** `-ExecutionPolicy Bypass -File C:\apps\onmatchweb\deploy\vps\backup-mongo-windows.ps1`

ไฟล์ Backup จะเก็บใน `C:\onmatch-backups\` (รวมข้อมูล + รูป + วิดีโอ GridFS) และลบไฟล์เก่ากว่า 14 วันอัตโนมัติ  
*(แนะนำให้ sync โฟลเดอร์ `C:\onmatch-backups\` ออกนอกเครื่อง เช่น Google Drive / OneDrive / R2 เผื่อกรณีดิสก์ VPS มีปัญหา)*

วิธี Restore จากไฟล์ Backup:
```powershell
mongorestore `
  --uri="mongodb://127.0.0.1:27017/onmatch_prod?replicaSet=rs0" `
  --archive=C:\onmatch-backups\onmatch_prod-YYYYMMDD-HHMMSS.archive.gz `
  --gzip `
  --drop
```

---

## 7. เปิด Auto-Deploy จาก GitHub Actions (เมื่อพร้อมย้ายจาก Render)

เปิด OpenSSH Server บน Windows VPS แล้วตั้งค่าใน GitHub Repo → **Settings → Secrets and variables → Actions**:
1. แท็บ **Secrets**:
   - `VPS_HOST` = IP หรือโดเมน VPS
   - `VPS_USER` = ชื่อผู้ใช้ SSH
   - `VPS_SSH_KEY` = Private SSH Key
   - `VPS_PORT` = `22` (ไม่ใส่ก็ได้)
   - `VPS_APP_DIR` = `C:\apps\onmatchweb`
2. แท็บ **Variables**:
   - `VPS_DEPLOY_ENABLED` = `true`
   - `VPS_OS` = `windows` *(ค่าเริ่มต้น; ถ้าใช้ Linux ให้ตั้ง `linux`)*

> ตราบใดที่ยังไม่ตั้ง `VPS_DEPLOY_ENABLED=true` workflow `deploy-vps.yml` จะไม่รันอัตโนมัติและไม่กระทบ Render ปัจจุบันครับ
