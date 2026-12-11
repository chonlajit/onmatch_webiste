import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { ObjectId } from 'mongodb';
import { parseConfig } from '../config/env.js';
import { connectMongo } from './mongo.js';
import { COLLECTIONS, initializeDatabaseSchema } from './indexes.js';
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

async function main(): Promise<void> {
  const rl = readline.createInterface({ input, output });
  try {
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

    const config = parseConfig();
    const handle = await connectMongo(config);
    try {
      await initializeDatabaseSchema(handle.db);
      const usersCol = handle.db.collection(COLLECTIONS.ADMIN_USERS);
      const existing = await usersCol.findOne({ email });
      if (!existing) {
        throw new Error(`Admin user not found for email: ${email}`);
      }

      const passwordHash = await hashPassword(newPassword);
      const userId = existing._id as ObjectId;

      await usersCol.updateOne(
        { _id: userId },
        [{ $set: { passwordHash, updatedAt: '$$NOW' } }]
      );

      // Revoke all active refresh sessions so old tokens cannot continue after password change
      const revokeRes = await handle.db.collection(COLLECTIONS.REFRESH_SESSIONS).updateMany(
        { userId, sessionStatus: 'active' },
        [{ $set: { sessionStatus: 'revoked', revokedAt: '$$NOW', updatedAt: '$$NOW' } }]
      );

      await recordSecurityAuditEvent(handle.db, config.retention.auditLogRetentionDays, {
        eventType: 'ADMIN_PASSWORD_CHANGED_CLI',
        outcome: 'SUCCESS',
        userId,
        details: {
          email,
          revokedSessions: revokeRes.modifiedCount
        }
      });

      logger.info('Admin password updated via CLI', {
        email,
        revokedSessions: revokeRes.modifiedCount
      });
      console.log(`Password updated successfully for ${email} (revoked ${revokeRes.modifiedCount} active session(s)).`);
    } finally {
      await handle.close();
    }
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error('admin:set-password failed:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
