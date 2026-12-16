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
  '.ico': 'image/x-icon'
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

  const requestedPath = cleanUrl === '/' ? '/index.html' : cleanUrl;
  const filePath = path.normalize(path.join(ROOT_DIR, requestedPath));
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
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

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Cyber Shield server running at http://localhost:${PORT}`);
  console.log('Groq AI endpoints active at /api/groq/*');
});
