const crypto = require('crypto');

function verifySlackSignature(req, res, next) {
  const signingSecret = process.env.SLACK_SIGNING_SECRET;
  if (!signingSecret) {
    return res.status(500).json({ message: 'Slack signing secret is not configured.' });
  }

  const timestamp = req.headers['x-slack-request-timestamp'];
  const signature = req.headers['x-slack-signature'];

  if (!timestamp || !signature) {
    return res.status(400).json({ message: 'Missing Slack request headers.' });
  }

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (age > 300) {
    return res.status(400).json({ message: 'Slack request timestamp is too old.' });
  }

  const base = `v0:${timestamp}:${req.rawBody}`;
  const hmac = crypto.createHmac('sha256', signingSecret);
  hmac.update(base);
  const computed = `v0=${hmac.digest('hex')}`;

  const signatureBuf = Buffer.from(signature, 'utf8');
  const computedBuf = Buffer.from(computed, 'utf8');

  if (signatureBuf.length !== computedBuf.length || !crypto.timingSafeEqual(signatureBuf, computedBuf)) {
    return res.status(400).json({ message: 'Invalid Slack signature.' });
  }

  next();
}

module.exports = verifySlackSignature;
