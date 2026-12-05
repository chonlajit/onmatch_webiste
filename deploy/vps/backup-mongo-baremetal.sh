#!/usr/bin/env bash
# Daily MongoDB backup script for Bare-Metal VPS (No Docker)
# Example crontab (runs daily at 03:00):
#   0 3 * * * /opt/onmatchweb/deploy/vps/backup-mongo-baremetal.sh >> /var/log/onmatch-backup.log 2>&1

set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/opt/onmatch-backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
DB_NAME="${MONGO_DB:-onmatch_prod}"
MONGO_URI="${MONGODB_URI:-mongodb://127.0.0.1:27017/${DB_NAME}?replicaSet=rs0}"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
OUT_FILE="${BACKUP_DIR}/${DB_NAME}-${TIMESTAMP}.archive.gz"

mkdir -p "${BACKUP_DIR}"

echo "[$(date -Is)] Starting MongoDB backup -> ${OUT_FILE}"
mongodump --uri="${MONGO_URI}" --archive="${OUT_FILE}" --gzip
chmod 600 "${OUT_FILE}"

echo "[$(date -Is)] Pruning backups older than ${RETENTION_DAYS} days"
find "${BACKUP_DIR}" -type f -name "${DB_NAME}-*.archive.gz" -mtime +"${RETENTION_DAYS}" -delete

echo "[$(date -Is)] Backup complete: $(du -h "${OUT_FILE}" | cut -f1)"
