import { httpClient } from '../services/api/httpClient';

let cachedKey: CryptoKey | null = null;

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function getServerPublicKey(): Promise<CryptoKey | null> {
  if (cachedKey) return cachedKey;
  if (typeof window === 'undefined' || !window.crypto?.subtle) return null;

  try {
    const { data } = await httpClient.get<{ algorithm: string; publicKeySpkiBase64: string }>(
      '/auth/public-key'
    );
    if (!data?.publicKeySpkiBase64) return null;
    const key = await window.crypto.subtle.importKey(
      'spki',
      base64ToArrayBuffer(data.publicKeySpkiBase64),
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['encrypt']
    );
    cachedKey = key;
    return key;
  } catch {
    return null;
  }
}

/**
 * Encrypts a password using the backend's RSA-OAEP-256 public key so plaintext
 * passwords never appear in browser network payloads.
 */
export async function encryptPasswordForTransport(
  plainPassword: string
): Promise<{ encryptedPassword?: string; clientProtected: boolean }> {
  const key = await getServerPublicKey();
  if (key && typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(plainPassword);
    const cipher = await window.crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, encoded);
    return {
      encryptedPassword: arrayBufferToBase64(cipher),
      clientProtected: true,
    };
  }
  return { clientProtected: false };
}
