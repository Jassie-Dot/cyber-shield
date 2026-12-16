const { getHealthPayload } = require('../lib/groq');
const { sendJson } = require('../lib/vercel-handler');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }
  sendJson(res, 200, getHealthPayload());
};
