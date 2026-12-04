import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual
} from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

export interface EncryptedPayload {
  iv: string;
  ciphertext: string;
  authTag: string;
  keyId: string;
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex');
}

export function generateOpaqueToken(numBytes = 32): string {
  // >= 256-bit CSPRNG opaque token (DEC-12 SEC-04)
  return randomBytes(numBytes).toString('base64url');
}

export function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function encryptCsrfToken(
  plaintextCsrf: string,
  activeKeyId: string,
  keyRing: Record<string, Buffer>
): EncryptedPayload {
  const key = keyRing[activeKeyId];
  if (!key || key.length !== 32) {
    throw new Error(`Invalid or missing AES-256-GCM CSRF key for keyId=${activeKeyId}`);
  }
  const iv = randomBytes(12); // 96-bit random IV (DEC-12 SEC-04)
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintextCsrf, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return {
    iv: iv.toString('base64url'),
    ciphertext: ciphertext.toString('base64url'),
    authTag: authTag.toString('base64url'),
    keyId: activeKeyId
  };
}

export function decryptCsrfToken(
  payload: EncryptedPayload,
  keyRing: Record<string, Buffer>
): string {
  const key = keyRing[payload.keyId];
  if (!key || key.length !== 32) {
    throw new Error(`CSRF_KEY_UNAVAILABLE:${payload.keyId}`);
  }
  const iv = Buffer.from(payload.iv, 'base64url');
  const ciphertext = Buffer.from(payload.ciphertext, 'base64url');
  const authTag = Buffer.from(payload.authTag, 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plain.toString('utf8');
}
