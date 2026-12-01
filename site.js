const fs = require('fs');
const path = require('path');
const { verify, cookies, keyStillValid, ownerStillValid } = require('./_lib');

const read = (f) => fs.readFileSync(path.join(process.cwd(), 'private', f), 'utf8');

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  const session = verify(cookies(req).fx_session);
  const ok = session && (session.r === 'owner' ? ownerStillValid(session.o) : keyStillValid(session.k));
  if (!ok) {
    const configured = process.env.SESSION_SECRET && (process.env.ACCESS_KEYS || process.env.OWNER_TOKEN);
    res.statusCode = 401;
    return res.end(read('gate.html').replace('__MSG__', configured ? '' : 'Site is not configured yet.'));
  }
  res.end(read('index.html'));
};
