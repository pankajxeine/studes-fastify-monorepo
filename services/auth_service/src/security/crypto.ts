import { randomBytes, createCipheriv, createDecipheriv, createHash } from 'node:crypto';
import { config } from '../config.js';

const key = Buffer.from(config.AUTH_ENCRYPTION_KEY_BASE64, 'base64');
if (key.length !== 32) throw new Error('AUTH_ENCRYPTION_KEY_BASE64 must decode to 32 bytes');

export function randomSecret(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}
export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
export function encrypt(value: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return [iv.toString('base64url'), cipher.getAuthTag().toString('base64url'), encrypted.toString('base64url')].join('.');
}
export function decrypt(value: string): string {
  const [iv, tag, data] = value.split('.');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(iv!, 'base64url'));
  decipher.setAuthTag(Buffer.from(tag!, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(data!, 'base64url')), decipher.final()]).toString('utf8');
}
