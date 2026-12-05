#!/usr/bin/env bash
# Bare-metal VPS deploy script (No Docker — uses Node 24 + PM2 + Nginx)
set -euo pipefail

APP_DIR="${APP_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
cd "${APP_DIR}"

echo "[deploy] Pulling latest main..."
git fetch origin main
git reset --hard origin/main

echo "[deploy] Building Frontend SPA..."
npm ci --include=dev
npm run build

echo "[deploy] Building Backend Server..."
cd "${APP_DIR}/server"
npm ci --include=dev
npm run build

echo "[deploy] Reloading PM2 process..."
cd "${APP_DIR}"
if pm2 describe onmatch-web >/dev/null 2>&1; then
  pm2 reload deploy/vps/ecosystem.config.cjs --update-env
else
  pm2 start deploy/vps/ecosystem.config.cjs
fi
pm2 save

echo "[deploy] Done!"
