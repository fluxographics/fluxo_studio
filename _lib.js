const crypto = require('crypto');

const SECRET = () => process.env.SESSION_SECRET || '';
const b64 = (b) => Buffer.from(b).toString('base64url');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

// ---- Signed session cookie -------------------------------------------------
function sign(payload) {
  const body = b64(JSON.stringify(payload));
  const mac = crypto.createHmac('sha256', SECRET()).update(body).digest('base64url');
  return body + '.' + mac;
}
function verify(token) {
  if (!token || !SECRET()) return null;
  const [body, mac] = token.split('.');
  if (!body || !mac) return null;
  const good = crypto.createHmac('sha256', SECRET()).update(body).digest('base64url');
  const a = Buffer.from(mac), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return p.exp && p.exp > Date.now() ? p : null;
  } catch { return null; }
}
function cookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach((c) => {
    const i = c.indexOf('=');
    if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim());
  });
  return out;
}
const cookie = (name, val, maxAge) =>
  `${name}=${encodeURIComponent(val)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

// ---- Access keys -----------------------------------------------------------
// ACCESS_KEYS = comma-separated list, e.g.  ACCESS_KEYS=ahmed-7Kq9xT,studio-Lm42Zp
function validKeys() {
  return (process.env.ACCESS_KEYS || '')
    .split(',').map((k) => k.trim()).filter(Boolean);
}
// Short, non-reversible id of a key (stored in the session so that removing a key revokes its sessions)
const keyId = (key) => sha(key).toString('hex').slice(0, 16);

// Constant-time comparison against every configured key. Returns the matching key or null.
function matchKey(input) {
  const given = sha(String(input || '').trim());
  let found = null;
  for (const k of validKeys()) {
    if (crypto.timingSafeEqual(given, sha(k))) found = k;
  }
  return found;
}
const keyStillValid = (id) => validKeys().some((k) => keyId(k) === id);

// ---- Owner ----------------------------------------------------------------
// OWNER_TOKEN = one long secret that only you know. Grants the "owner" role (no ACCESS_KEYS needed).
const ownerToken = () => (process.env.OWNER_TOKEN || '').trim();
function isOwnerToken(input) {
  const t = ownerToken();
  if (!t) return false;
  return crypto.timingSafeEqual(sha(String(input || '').trim()), sha(t));
}
const ownerId = () => keyId(ownerToken());
const ownerStillValid = (id) => !!ownerToken() && id === ownerId();

module.exports = { sign, verify, cookies, cookie, validKeys, keyId, matchKey, keyStillValid, isOwnerToken, ownerId, ownerStillValid };
