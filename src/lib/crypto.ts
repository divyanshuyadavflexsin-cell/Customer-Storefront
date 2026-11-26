import AES from 'crypto-js/aes';
import Utf8 from 'crypto-js/enc-utf8';
import { env } from '@/config/env';

/**
 * Encodes a value for use in a route param (e.g. /verify-email/:token).
 *
 * Output is byte-compatible with the Angular app's `crypto-ts` CryptoService,
 * so tokens created by either app decode in the other. This only obscures
 * the value; the key ships to the browser, so never treat it as a secret.
 */
export function encodeParam(data: unknown): string {
  return AES.encrypt(JSON.stringify(data), env.requestEncodeKey).toString();
}

/** Returns `null` when the token is missing, tampered with or not JSON. */
export function decodeParam<T>(token: string | null | undefined): T | null {
  if (!token) return null;
  try {
    const json = AES.decrypt(safeDecodeURIComponent(token), env.requestEncodeKey).toString(Utf8);
    return json ? (JSON.parse(json) as T) : null;
  } catch {
    return null;
  }
}

function safeDecodeURIComponent(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
