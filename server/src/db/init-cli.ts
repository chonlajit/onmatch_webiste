import { parseConfig } from '../config/env.js';
import { connectMongo } from './mongo.js';
import { initializeDatabaseSchema } from './indexes.js';
import { logger } from '../utils/logger.js';

async function main(): Promise<void> {
  const config = parseConfig();
  const handle = await connectMongo(config);
  try {
    await initializeDatabaseSchema(handle.db);
    logger.info('db:init completed successfully');
  } finally {
    await handle.close();
  }
}

main().catch((err) => {
  logger.error('db:init failed', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
