/**
 * CYBER SHIELD — Shared Admin & Deepfake Video HTTP Handlers
 * Used by both Vercel Serverless Functions (api/*) and local Node server (server.js).
 */

const fs = require('fs');
const path = require('path');
const {
  getAdminPassword,
  verifyPassword,
  isAdminAuthenticated,
  setSessionCookie,
  clearSessionCookie
} = require('./admin-auth');
const {
  isMongoConfigured,
  getActiveVideoConfig,
  saveUploadChunk,
  finalizeChunkedUpload,
  setExternalVideoUrl,
  resetToDefaultVideo,
  streamGridFsVideo
} = require('./mongo');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 4 * 1024 * 1024) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return Promise.resolve(JSON.parse(req.body));
  }
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function handleAdminLogin(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }
  if (!getAdminPassword()) {
    sendJson(res, 500, { error: 'ADMIN_PASSWORD is not configured on the server' });
    return;
  }
  try {
    const body = await readJsonBody(req, 16 * 1024);
    if (!verifyPassword(body.password)) {
      sendJson(res, 401, { error: 'Invalid admin password' });
      return;
    }
    setSessionCookie(req, res);
    sendJson(res, 200, { ok: true, authenticated: true });
  } catch (err) {
    sendJson(res, 400, { error: err.message || 'Login failed' });
  }
}

async function handleAdminLogout(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }
  clearSessionCookie(req, res);
  sendJson(res, 200, { ok: true, authenticated: false });
}

async function handleAdminVideo(req, res) {
  if (!isAdminAuthenticated(req)) {
    sendJson(res, 401, {
      authenticated: false,
      adminConfigured: Boolean(getAdminPassword()),
      error: 'Authentication required'
    });
    return;
  }

  if (req.method === 'GET') {
    const config = await getActiveVideoConfig();
    sendJson(res, 200, {
      authenticated: true,
      mongoConfigured: isMongoConfigured(),
      config
    });
    return;
  }

  if (req.method === 'POST') {
    if (!isMongoConfigured()) {
      sendJson(res, 400, {
        error: 'MONGODB_URI is not configured yet. Add your full MongoDB Atlas connection string to .env / Vercel Environment Variables.'
      });
      return;
    }
    try {
      const body = await readJsonBody(req, 4 * 1024 * 1024);
      const action = body.action;

      if (action === 'upload-chunk') {
        sendJson(res, 200, await saveUploadChunk(body));
        return;
      }
      if (action === 'finalize-upload') {
        sendJson(res, 200, await finalizeChunkedUpload(body.uploadId));
        return;
      }
      if (action === 'set-url') {
        sendJson(res, 200, await setExternalVideoUrl(body.url));
        return;
      }
      if (action === 'reset-default') {
        sendJson(res, 200, await resetToDefaultVideo());
        return;
      }

      sendJson(res, 400, { error: 'Unknown admin video action' });
    } catch (err) {
      sendJson(res, 400, { error: err.message || 'Video update failed' });
    }
    return;
  }

  res.setHeader('Allow', 'GET, POST');
  sendJson(res, 405, { error: 'Method Not Allowed' });
}

function serveLocalDefaultVideo(req, res) {
  const defaultPath = path.join(__dirname, '..', 'videos', 'deepfake-emergency.mp4');
  if (!fs.existsSync(defaultPath)) {
    res.writeHead(302, {
      Location: '/videos/deepfake-emergency.mp4',
      'Cache-Control': 'no-store'
    });
    res.end();
    return;
  }

  fs.stat(defaultPath, (err, stats) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Default video not found');
      return;
    }
    const range = req.headers.range;
    if (range) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      if (!match) {
        res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` });
        res.end();
        return;
      }
      const start = parseInt(match[1], 10);
      const end = match[2] ? Math.min(parseInt(match[2], 10), stats.size - 1) : stats.size - 1;
      if (start >= stats.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stats.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': 'video/mp4',
        'Cache-Control': 'no-store'
      });
      fs.createReadStream(defaultPath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Accept-Ranges': 'bytes',
      'Content-Length': stats.size,
      'Content-Type': 'video/mp4',
      'Cache-Control': 'no-store'
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(defaultPath).pipe(res);
  });
}

async function handlePublicVideoStream(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }

  const config = await getActiveVideoConfig();

  if (config.mode === 'url' && config.externalUrl) {
    res.writeHead(302, {
      Location: config.externalUrl,
      'Cache-Control': 'no-store'
    });
    res.end();
    return;
  }

  if (config.mode === 'gridfs' && config.gridfsFileId) {
    try {
      const served = await streamGridFsVideo(req, res, config.gridfsFileId);
      if (served) return;
    } catch {
      // Fall back to default video if GridFS read fails
    }
  }

  if (process.env.VERCEL) {
    res.writeHead(302, {
      Location: '/videos/deepfake-emergency.mp4',
      'Cache-Control': 'no-store'
    });
    res.end();
    return;
  }

  serveLocalDefaultVideo(req, res);
}

module.exports = {
  handleAdminLogin,
  handleAdminLogout,
  handleAdminVideo,
  handlePublicVideoStream
};
