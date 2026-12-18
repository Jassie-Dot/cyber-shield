/**
 * CYBER SHIELD — Local Development Server
 * Loads local .env (if present), serves static assets on http://localhost:3000,
 * and delegates /api/* requests to lib/groq.js.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

// Load local .env file without external dependencies
function loadLocalEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadLocalEnv();

const {
  getHealthPayload,
  handleQuizGeneration,
  handleExplain,
  handleStudyPlan,
  handleSimulator
} = require('./lib/groq');
const { checkUrlSafeBrowsing } = require('./lib/safe-browsing');
const {
  handleAdminLogin,
  handleAdminLogout,
  handleAdminVideo,
  handlePublicVideoStream
} = require('./lib/admin-service');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 64 * 1024) {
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

const server = http.createServer(async (req, res) => {
  const cleanUrl = (req.url || '/').split('?')[0];

  if (cleanUrl === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, getHealthPayload());
    return;
  }

  if (cleanUrl === '/api/admin/login') {
    await handleAdminLogin(req, res);
    return;
  }

  if (cleanUrl === '/api/admin/logout') {
    await handleAdminLogout(req, res);
    return;
  }

  if (cleanUrl === '/api/admin/video') {
    await handleAdminVideo(req, res);
    return;
  }

  if (cleanUrl === '/api/deepfake-video') {
    await handlePublicVideoStream(req, res);
    return;
  }

  if (cleanUrl === '/api/safe-browsing' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const result = await checkUrlSafeBrowsing(body);
      sendJson(res, 200, result);
    } catch (err) {
      const status = /required|invalid|supported/i.test(err.message || '') ? 400 : 500;
      sendJson(res, status, { error: err.message || 'Safe Browsing check failed' });
    }
    return;
  }

  if (cleanUrl.startsWith('/api/groq/') && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      if (cleanUrl === '/api/groq/quiz') {
        sendJson(res, 200, await handleQuizGeneration(body));
        return;
      }
      if (cleanUrl === '/api/groq/explain') {
        sendJson(res, 200, await handleExplain(body));
        return;
      }
      if (cleanUrl === '/api/groq/study-plan') {
        sendJson(res, 200, await handleStudyPlan(body));
        return;
      }
      if (cleanUrl === '/api/groq/simulator') {
        sendJson(res, 200, await handleSimulator(body));
        return;
      }
      sendJson(res, 404, { error: 'API endpoint not found' });
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Groq request failed' });
    }
    return;
  }

  let requestedPath = cleanUrl === '/' ? '/index.html' : cleanUrl;
  if (requestedPath === '/deepfake-detective') {
    requestedPath = '/deepfake-detective.html';
  } else if (requestedPath === '/admin' || requestedPath === '/admin/') {
    requestedPath = '/admin.html';
  }
  const filePath = path.normalize(path.join(ROOT_DIR, requestedPath));
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  if (ext === '.mp4' && req.headers.range) {
    fs.stat(filePath, (statErr, stats) => {
      if (statErr) {
        res.writeHead(statErr.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(statErr.code === 'ENOENT' ? '404 Not Found' : '500 Internal Server Error');
        return;
      }
      const rangeMatch = /bytes=(\d+)-(\d*)/.exec(req.headers.range);
      if (!rangeMatch) {
        res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` });
        res.end();
        return;
      }
      const start = parseInt(rangeMatch[1], 10);
      const end = rangeMatch[2] ? Math.min(parseInt(rangeMatch[2], 10), stats.size - 1) : stats.size - 1;
      if (start >= stats.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stats.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': contentType
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
    });
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 - Page Not Found</h1><p><a href="/index.html">Return to Cyber Shield Home</a></p>');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('500 Internal Server Error');
      }
      return;
    }

    const headers = { 'Content-Type': contentType };
    if (ext === '.mp4') {
      headers['Accept-Ranges'] = 'bytes';
      headers['Content-Length'] = data.length;
    }
    res.writeHead(200, headers);
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Cyber Shield server running at http://localhost:${PORT}`);
  console.log('Groq AI endpoints active at /api/groq/*');
});
