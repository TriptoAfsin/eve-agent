// The web app's sign-in cookie, shared by the Next.js app (apps/web) and the agent's auth (channels/eve.ts).
// Value: "<expiry ms>.<signature>", the signature an HMAC-SHA256 of the expiry. The key is SESSION_SECRET plus
// ADMIN_PASSWORD, so changing either one signs every browser out. Web Crypto only: it runs in Node and in Next's proxy.

export const SESSION_COOKIE = "eve_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const encoder = new TextEncoder();
const keys = new Map<string, Promise<CryptoKey>>();

export function adminUsername(): string {
  return process.env.ADMIN_USERNAME?.trim() || "admin";
}

export function adminPassword(): string | undefined {
  return process.env.ADMIN_PASSWORD?.trim() || undefined;
}

function signingKey(): Promise<CryptoKey> | undefined {
  const password = adminPassword();
  if (password === undefined) return undefined;
  const material = `${process.env.SESSION_SECRET?.trim() ?? ""}\n${password}`;
  let key = keys.get(material);
  if (key === undefined) {
    keys.clear();
    key = crypto.subtle.importKey("raw", encoder.encode(material), { name: "HMAC", hash: "SHA-256" }, false, [
      "sign",
      "verify",
    ]);
    keys.set(material, key);
  }
  return key;
}

function toBase64Url(bytes: ArrayBuffer): string {
  return Buffer.from(bytes).toString("base64url");
}

/** A fresh cookie value, or undefined when ADMIN_PASSWORD isn't set. */
export async function createSessionToken(now = Date.now()): Promise<string | undefined> {
  const key = await signingKey();
  if (key === undefined) return undefined;
  const expiry = String(now + SESSION_MAX_AGE_SECONDS * 1000);
  return `${expiry}.${toBase64Url(await crypto.subtle.sign("HMAC", key, encoder.encode(expiry)))}`;
}

export async function verifySessionToken(token: string | undefined, now = Date.now()): Promise<boolean> {
  if (token === undefined) return false;
  const [expiry, signature, ...rest] = token.split(".");
  if (expiry === undefined || signature === undefined || rest.length > 0 || !/^\d{13,16}$/.test(expiry)) return false;
  if (Number(expiry) <= now) return false;
  const key = await signingKey();
  if (key === undefined) return false;
  // verify() compares in constant time.
  return crypto.subtle.verify("HMAC", key, Buffer.from(signature, "base64url"), encoder.encode(expiry));
}

/** Compares a typed password with ADMIN_PASSWORD without leaking how much of it matched. */
export async function checkPassword(candidate: string): Promise<boolean> {
  const password = adminPassword();
  if (password === undefined) return false;
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(candidate)),
    crypto.subtle.digest("SHA-256", encoder.encode(password)),
  ]);
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i]! ^ y[i]!;
  return diff === 0;
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (header === null) return undefined;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    // No decoding: a token is only digits, "." and base64url, and decodeURIComponent throws on a bad "%" (a 500).
    if (index !== -1 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return undefined;
}
