# Daily MongoDB backup script for Windows Server VPS (No Docker)
# Schedule via Windows Task Scheduler (e.g. daily at 03:00):
#   powershell.exe -ExecutionPolicy Bypass -File C:\apps\onmatchweb\deploy\vps\backup-mongo-windows.ps1

param(
  [string]$BackupDir = "C:\onmatch-backups",
  [int]$RetentionDays = 14,
  [string]$DbName = "onmatch_prod",
  [string]$MongoUri = "mongodb://127.0.0.1:27017/onmatch_prod?replicaSet=rs0"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $BackupDir)) {
  New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$OutFile = Join-Path $BackupDir "$DbName-$Timestamp.archive.gz"

Write-Host "[$(Get-Date -Format o)] Starting MongoDB backup -> $OutFile"
mongodump --uri="$MongoUri" --archive="$OutFile" --gzip
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "[$(Get-Date -Format o)] Pruning backups older than $RetentionDays days"
$Cutoff = (Get-Date).AddDays(-$RetentionDays)
Get-ChildItem -Path $BackupDir -Filter "$DbName-*.archive.gz" |
  Where-Object { $_.LastWriteTime -lt $Cutoff } |
  Remove-Item -Force

$SizeMB = [Math]::Round((Get-Item $OutFile).Length / 1MB, 2)
Write-Host "[$(Get-Date -Format o)] Backup complete: ${SizeMB} MB"
