/**
 * CYBER SHIELD — Google Safe Browsing API v4 Integration
 * Used by both local Node server (server.js) and Vercel Serverless Functions (api/safe-browsing.js).
 */

const SAFE_BROWSING_ENDPOINT = 'https://safebrowsing.googleapis.com/v4/threatMatches:find';

const THREAT_TYPES = [
  'MALWARE',
  'SOCIAL_ENGINEERING',
  'UNWANTED_SOFTWARE',
  'POTENTIALLY_HARMFUL_APPLICATION'
];

function getSafeBrowsingApiKey() {
  return process.env.GOOGLE_SAFE_BROWSING_API_KEY || process.env.SAFE_BROWSING_API_KEY || '';
}

function normalizeAndValidateUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('URL is required');
  }
  const trimmed = rawUrl.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  let parsed;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Invalid URL format');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are supported');
  }
  return parsed.href;
}

async function checkUrlSafeBrowsing(body = {}) {
  const checkedUrl = normalizeAndValidateUrl(body.url);
  const apiKey = getSafeBrowsingApiKey();

  if (!apiKey) {
    return {
      configured: false,
      safe: null,
      checkedUrl,
      matches: [],
      message: 'GOOGLE_SAFE_BROWSING_API_KEY is not configured on the server; local heuristic inspection still ran.'
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${SAFE_BROWSING_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client: {
          clientId: 'cyber-shield',
          clientVersion: '2.0.0'
        },
        threatInfo: {
          threatTypes: THREAT_TYPES,
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url: checkedUrl }]
        }
      }),
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data?.error?.message || `Google Safe Browsing HTTP ${response.status}`);
    }

    const matches = Array.isArray(data.matches) ? data.matches : [];
    return {
      configured: true,
      safe: matches.length === 0,
      checkedUrl,
      matches: matches.map((m) => ({
        threatType: m.threatType || 'UNKNOWN',
        platformType: m.platformType || 'ANY_PLATFORM',
        threatEntryType: m.threatEntryType || 'URL',
        cacheDuration: m.cacheDuration || null
      }))
    };
  } catch (err) {
    const message =
      err && err.name === 'AbortError'
        ? 'Google Safe Browsing request timed out'
        : (err && err.message) || 'Google Safe Browsing lookup failed';
    return {
      configured: true,
      safe: null,
      checkedUrl,
      matches: [],
      error: message
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = {
  getSafeBrowsingApiKey,
  checkUrlSafeBrowsing
};
