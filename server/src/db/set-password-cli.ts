import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { MongoClient, ObjectId } from 'mongodb';
import { COLLECTIONS } from './indexes.js';
import { hashPassword } from '../auth/crypto.js';
import { recordSecurityAuditEvent } from '../auth/audit.js';
import { logger } from '../utils/logger.js';

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return undefined;
}

function loadLocalEnvFile(): void {
  const candidates = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), 'server/.env')
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
    break;
  }
}

async function main(): Promise<void> {
  loadLocalEnvFile();

  const rl = readline.createInterface({ input, output });
  try {
    let mongoUri = getArg('--uri')?.trim() || process.env.MONGODB_URI?.trim() || '';
    const dbName = getArg('--db')?.trim() || process.env.MONGODB_DB_NAME?.trim() || 'onmatch_prod';

    if (!mongoUri) {
      mongoUri = (await rl.question('MongoDB URI (จาก Render Environment -> MONGODB_URI): ')).trim();
    }
    if (!mongoUri) {
      throw new Error('MONGODB_URI is required.');
    }

    let email = getArg('--email')?.trim().toLowerCase();
    let newPassword = getArg('--password');

    if (!email) {
      email = (await rl.question('Admin email to update: ')).trim().toLowerCase();
    }
    if (!email) {
      throw new Error('Email is required.');
    }

    if (!newPassword) {
      newPassword = await rl.question('New password (min 8 characters): ');
    }
    if (!newPassword || newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const client = new MongoClient(mongoUri, {
      serverSelectionTimeoutMS: 10_000,
      connectTimeoutMS: 10_000
    });
    await client.connect();
    try {
      const db = client.db(dbName);
      const usersCol = db.collection(COLLECTIONS.ADMIN_USERS);
      const existing = await usersCol.findOne({ email });
      if (!existing) {
        throw new Error(`Admin user not found in database "${dbName}" for email: ${email}`);
      }

      const passwordHash = await hashPassword(newPassword);
      const userId = existing._id as ObjectId;

      await usersCol.updateOne(
        { _id: userId },
        [{ $set: { passwordHash, updatedAt: '$$NOW' } }]
      );

      // Revoke all active refresh sessions so old tokens cannot continue after password change
      const revokeRes = await db.collection(COLLECTIONS.REFRESH_SESSIONS).updateMany(
        { userId, sessionStatus: 'active' },
        [{ $set: { sessionStatus: 'revoked', revokedAt: '$$NOW', updatedAt: '$$NOW' } }]
      );

      await recordSecurityAuditEvent(db, 90, {
        eventType: 'ADMIN_PASSWORD_CHANGED_CLI',
        outcome: 'SUCCESS',
        userId,
        details: {
          email,
          revokedSessions: revokeRes.modifiedCount
        }
      });

      logger.info('Admin password updated via CLI', {
        dbName,
        email,
        revokedSessions: revokeRes.modifiedCount
      });
      console.log(
        `✅ เปลี่ยนรหัสผ่านสำเร็จสำหรับ ${email} ในฐานข้อมูล ${dbName} (ยกเลิก Session เดิม ${revokeRes.modifiedCount} รายการ)`
      );
    } finally {
      await client.close();
    }
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error('❌ admin:set-password failed:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
