// A minimal, dependency-free JWT implementation (HS256) built on the
// browser's Web Crypto API. It exists to make the three parts of a JWT —
// header, payload, signature — concrete and inspectable, not to be a
// production auth library.
//
// IMPORTANT: in a real system the signing secret must live on the server
// only. Here it's bundled into client code so the whole flow can run
// without a backend, which means anyone can forge a token. Treat this as
// a teaching model of the JWT *shape* and *lifecycle*, not a security
// boundary. See README.md for how this maps onto a real deployment.

const encoder = new TextEncoder();

function base64urlEncode(bytesOrString) {
  const bytes = typeof bytesOrString === 'string' ? encoder.encode(bytesOrString) : bytesOrString;
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlDecodeToString(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(str.length + ((4 - (str.length % 4)) % 4), '=');
  return atob(padded);
}

async function hmacSha256(message, secret) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return base64urlEncode(new Uint8Array(signature));
}

/**
 * Issues a signed JWT. Adds standard `iat` (issued-at) and `exp`
 * (expiry) claims on top of whatever payload you pass in.
 */
export async function createToken(payload, secret, expiresInSeconds = 300) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const nowSeconds = Math.floor(Date.now() / 1000);

  const fullPayload = {
    ...payload,
    iat: nowSeconds,
    exp: nowSeconds + expiresInSeconds,
  };

  const encodedHeader = base64urlEncode(JSON.stringify(header));
  const encodedPayload = base64urlEncode(JSON.stringify(fullPayload));
  const signature = await hmacSha256(`${encodedHeader}.${encodedPayload}`, secret);

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Reads the header and payload of a token WITHOUT checking the
 * signature. This is safe to do on any JWT, even one you didn't issue,
 * because the header and payload are only base64url-encoded, not
 * encrypted — anyone can read them. It tells you nothing about whether
 * the token is genuine.
 */
export function decodeToken(token) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const header = JSON.parse(base64urlDecodeToString(parts[0]));
    const payload = JSON.parse(base64urlDecodeToString(parts[1]));
    return { header, payload };
  } catch {
    return null;
  }
}

/**
 * Recomputes the signature with the secret and checks it matches, then
 * checks the `exp` claim. This is the step that actually proves the
 * token is genuine and current — decoding alone does not.
 */
export async function verifyToken(token, secret) {
  const parts = token.split('.');
  if (parts.length !== 3) return { valid: false, reason: 'Malformed token.' };

  const [encodedHeader, encodedPayload, signature] = parts;
  const expectedSignature = await hmacSha256(`${encodedHeader}.${encodedPayload}`, secret);

  if (expectedSignature !== signature) {
    return { valid: false, reason: 'Signature does not match — token may have been tampered with.' };
  }

  const payload = JSON.parse(base64urlDecodeToString(encodedPayload));
  const nowSeconds = Math.floor(Date.now() / 1000);

  if (payload.exp && nowSeconds >= payload.exp) {
    return { valid: false, reason: 'Token has expired.', payload };
  }

  return { valid: true, payload };
}
