# Bare-metal Windows Server VPS deploy script (No Docker — Node 24 + PM2)
param(
  [string]$AppDir = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
)

$ErrorActionPreference = "Stop"

Set-Location $AppDir

Write-Host "[deploy] Pulling latest main..."
git fetch origin main
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git reset --hard origin/main
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "[deploy] Building Frontend SPA..."
npm ci --include=dev
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "[deploy] Building Backend Server..."
Set-Location (Join-Path $AppDir "server")
npm ci --include=dev
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "[deploy] Reloading PM2 process..."
Set-Location $AppDir
pm2 describe onmatch-web *> $null
if ($LASTEXITCODE -eq 0) {
  pm2 reload deploy/vps/ecosystem.config.cjs --update-env
} else {
  pm2 start deploy/vps/ecosystem.config.cjs
}
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
pm2 save

Write-Host "[deploy] Windows VPS deploy complete!"
