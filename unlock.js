const { sign, cookie, matchKey, keyId, validKeys, isOwnerToken, ownerId } = require('./_lib');
const OWNER_DAYS = 365;

const DAYS = 7;                 // how long a key stays unlocked in a browser
const MAX_TRIES = 8;            // attempts per IP ...
const WINDOW_MS = 10 * 60e3;    // ... per 10 minutes (best-effort: memory is per serverless instance)
const hits = new Map();

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const send = (res, code, obj) => {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
};
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > MAX_TRIES;
}
function readBody(req) {
  let b = req.body;
  if (Buffer.isBuffer(b)) b = b.toString();
  if (typeof b === 'string') {
    try { b = JSON.parse(b); } catch { b = Object.fromEntries(new URLSearchParams(b)); }
  }
  return b && typeof b === 'object' ? b : {};
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'Method not allowed.' });
  if (!process.env.SESSION_SECRET || (!validKeys().length && !process.env.OWNER_TOKEN)) {
    return send(res, 500, { ok: false, error: 'Site is not configured yet.' });
  }
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (limited(ip)) return send(res, 429, { ok: false, error: 'Too many attempts.' });

  const input = readBody(req).key;
  if (isOwnerToken(input)) {
    const s = sign({ r: 'owner', o: ownerId(), exp: Date.now() + OWNER_DAYS * 864e5 });
    res.setHeader('Set-Cookie', cookie('fx_session', s, OWNER_DAYS * 86400));
    return send(res, 200, { ok: true });
  }
  const key = matchKey(input);
  if (!key) { await wait(700); return send(res, 401, { ok: false, error: 'Invalid key.' }); }

  const session = sign({ k: keyId(key), exp: Date.now() + DAYS * 864e5 });
  res.setHeader('Set-Cookie', cookie('fx_session', session, DAYS * 86400));
  send(res, 200, { ok: true });
};
