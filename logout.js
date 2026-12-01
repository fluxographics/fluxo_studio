const { cookie } = require('./_lib');
module.exports = (req, res) => {
  res.setHeader('Set-Cookie', cookie('fx_session', '', 0));
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = 302; res.setHeader('Location', '/'); res.end();
};
