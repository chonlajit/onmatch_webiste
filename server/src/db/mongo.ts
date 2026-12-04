import { Db, MongoClient, MongoClientOptions } from 'mongodb';
import { AppConfig } from '../config/env.js';
import { logger } from '../utils/logger.js';

export interface MongoHandle {
  client: MongoClient;
  db: Db;
  replicaSetName: string;
  fcvVersion: string;
  close(): Promise<void>;
  checkReadiness(): Promise<{ ok: boolean; replicaSet?: string; error?: string }>;
}

function parseMajorMinor(versionStr: string): { major: number; minor: number } {
  const parts = versionStr.split('.').map((p) => Number.parseInt(p, 10));
  return { major: parts[0] ?? 0, minor: parts[1] ?? 0 };
}

export async function connectMongo(config: AppConfig): Promise<MongoHandle> {
  const options: MongoClientOptions = {
    serverSelectionTimeoutMS: config.mongoTimeouts.serverSelectionTimeoutMS,
    connectTimeoutMS: config.mongoTimeouts.connectTimeoutMS,
    waitQueueTimeoutMS: config.mongoTimeouts.waitQueueTimeoutMS,
    socketTimeoutMS: config.mongoTimeouts.socketTimeoutMS,
    maxAdaptiveRetries: config.mongoTimeouts.maxAdaptiveRetries,
    retryReads: true,
    retryWrites: true,
    writeConcern: { w: 'majority' }
  };

  const client = new MongoClient(config.mongodbUri, options);
  await client.connect();

  try {
    const adminDb = client.db('admin');

    // 1. Verify Replica Set topology (DEC-01 v1.1 — required for Path A ACID transactions)
    const hello = await adminDb.command({ hello: 1 });
    const replicaSetName = typeof hello.setName === 'string' ? hello.setName : '';
    if (!replicaSetName) {
      throw new Error('MongoDB deployment is not a Replica Set (hello.setName missing). Path A ACID transactions require a Replica Set (DEC-01 v1.1).');
    }

    // 2. Verify MongoDB Server >= 6.0 and FCV >= 6.0 (F12-DEC-07)
    // Atlas Free/Shared tiers restrict `getParameter`, so fall back to `buildInfo.version` when restricted.
    let fcvVersion = '0.0';
    try {
      const fcvRes = await adminDb.command({ getParameter: 1, featureCompatibilityVersion: 1 });
      fcvVersion =
        typeof fcvRes.featureCompatibilityVersion === 'string'
          ? fcvRes.featureCompatibilityVersion
          : String(fcvRes.featureCompatibilityVersion?.version ?? '0.0');
    } catch {
      const buildInfo = await adminDb.command({ buildInfo: 1 });
      fcvVersion = typeof buildInfo.version === 'string' ? buildInfo.version : '0.0';
      logger.warn('getParameter(featureCompatibilityVersion) restricted on this MongoDB tier; verified via buildInfo.version', {
        serverVersion: fcvVersion
      });
    }

    const { major } = parseMajorMinor(fcvVersion);
    if (major < 6) {
      throw new Error(`MongoDB version/FCV ${fcvVersion} is unsupported. MongoDB >= 6.0 is required for $in partial unique indexes and pipeline updates (F12-DEC-07).`);
    }

    const db = client.db(config.mongodbDbName);
    logger.info('MongoDB Replica Set connected and verified', {
      dbName: config.mongodbDbName,
      replicaSetName,
      fcvVersion
    });

    return {
      client,
      db,
      replicaSetName,
      fcvVersion,
      async close() {
        await client.close();
      },
      async checkReadiness() {
        try {
          const res = await client.db('admin').command({ hello: 1 });
          const hasPrimary = Boolean(res.isWritablePrimary || res.primary);
          if (!res.setName || !hasPrimary) {
            return { ok: false, error: 'Replica Set primary unavailable' };
          }
          return { ok: true, replicaSet: String(res.setName) };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Database readiness check failed' };
        }
      }
    };
  } catch (err) {
    await client.close().catch(() => undefined);
    throw err;
  }
}
