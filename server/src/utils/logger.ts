const REDACTED_KEYS = new Set([
  'password',
  'passwordhash',
  'authorization',
  'cookie',
  'set-cookie',
  'refreshtoken',
  'accesstoken',
  'csrftoken',
  'x-csrf-token',
  'secret',
  'privatekey',
  'token'
]);

export function sanitizeLogMeta(input: Record<string, unknown> = {}): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      out[key] = '[REDACTED]';
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      out[key] = sanitizeLogMeta(value as Record<string, unknown>);
    } else {
      out[key] = value;
    }
  }
  return out;
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>): void {
    console.log(JSON.stringify({ level: 'info', timestamp: new Date().toISOString(), message, ...sanitizeLogMeta(meta) }));
  },
  warn(message: string, meta?: Record<string, unknown>): void {
    console.warn(JSON.stringify({ level: 'warn', timestamp: new Date().toISOString(), message, ...sanitizeLogMeta(meta) }));
  },
  error(message: string, meta?: Record<string, unknown>): void {
    console.error(JSON.stringify({ level: 'error', timestamp: new Date().toISOString(), message, ...sanitizeLogMeta(meta) }));
  }
};
