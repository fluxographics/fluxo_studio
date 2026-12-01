const { sign, cookie, isOwnerToken, ownerId } = require('./_lib');
const DAYS = 365;
const hits = new Map();
// Visit once per device:  https://YOUR-SITE.vercel.app/api/owner?t=YOUR_OWNER_TOKEN
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 600000); arr.push(now); hits.set(ip, arr);
  if (arr.length > 8) { res.statusCode = 429; return res.end('Too many attempts.'); }
  const t = new URL(req.url, 'https://x').searchParams.get('t');
  if (!process.env.SESSION_SECRET || !isOwnerToken(t)) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }
  res.setHeader('Set-Cookie', cookie('fx_session', sign({ r: 'owner', o: ownerId(), exp: now + DAYS * 864e5 }), DAYS * 86400));
  res.statusCode = 302; res.setHeader('Location', '/'); res.end();
};
