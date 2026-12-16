/**
 * CYBER SHIELD — Shared Vercel Serverless Function Adapter
 */

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

function createPostHandler(handlerFn) {
  return async (req, res) => {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      sendJson(res, 405, { error: 'Method Not Allowed' });
      return;
    }
    try {
      const body = await parseJsonBody(req);
      const result = await handlerFn(body);
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Groq request failed' });
    }
  };
}

module.exports = { sendJson, createPostHandler };
