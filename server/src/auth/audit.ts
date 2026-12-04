import { ClientSession, Db, ObjectId } from 'mongodb';
import { COLLECTIONS } from '../db/indexes.js';

export interface AuditEventInput {
  eventType: string;
  outcome: string;
  userId?: ObjectId | string | null;
  sessionId?: ObjectId | string | null;
  tokenFamilyId?: string | null;
  clientIp?: string | null;
  requestId?: string | null;
  details?: Record<string, unknown>;
}

export async function recordSecurityAuditEvent(
  db: Db,
  retentionDays: number,
  event: AuditEventInput,
  session?: ClientSession
): Promise<void> {
  const retentionMs = retentionDays * 86_400_000;
  // Use pipeline update upsert on fresh _id so $$NOW is evaluated on MongoDB Primary (F12-DEC-02)
  await db.collection(COLLECTIONS.SECURITY_AUDIT_EVENTS).updateOne(
    { _id: new ObjectId() },
    [
      {
        $set: {
          eventType: event.eventType,
          outcome: event.outcome,
          userId: event.userId ?? null,
          sessionId: event.sessionId ?? null,
          tokenFamilyId: event.tokenFamilyId ?? null,
          clientIp: event.clientIp ?? null,
          requestId: event.requestId ?? null,
          details: event.details ?? {},
          timestamp: '$$NOW',
          cleanupAfter: { $dateAdd: { startDate: '$$NOW', unit: 'millisecond', amount: retentionMs } }
        }
      }
    ],
    { upsert: true, session }
  );
}
