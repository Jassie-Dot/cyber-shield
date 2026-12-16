/**
 * CYBER SHIELD — Heuristic Suspicious URL & Anatomy Checker
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('url-form');
  const input = document.getElementById('url-input');
  const clearBtn = document.getElementById('url-clear');
  const resultsBox = document.getElementById('url-results');
  const badge = document.getElementById('url-verdict-badge');
  const title = document.getElementById('url-verdict-title');
  const summary = document.getElementById('url-verdict-summary');
  const anatomyBox = document.getElementById('url-anatomy');
  const findingsList = document.getElementById('url-findings-list');

  if (!form || !input) return;

  const SHORTENERS = [
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly',
    'is.gd', 'buff.ly', 'rb.gy', 'cutt.ly', 'shorturl.at'
  ];

  const SUSPICIOUS_TLDS = ['.xyz', '.top', '.club', '.work', '.click', '.tk', '.ml', '.ga', '.cf'];
  const PHISHING_KEYWORDS = ['login', 'verify', 'kyc', 'update', 'secure', 'banking', 'reward', 'claim', 'free'];

  document.querySelectorAll('.url-sample').forEach((btn) => {
    btn.addEventListener('click', () => {
      input.value = btn.getAttribute('data-url');
      analyzeUrl(input.value);
    });
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    resultsBox.classList.remove('show');
    input.focus();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    analyzeUrl(input.value);
  });

  function badgeForLevel(level) {
    if (level === 'danger') return '<span class="tag tag-danger" style="margin-bottom:0; flex-shrink:0;">Critical</span>';
    if (level === 'warning') return '<span class="tag tag-amber" style="margin-bottom:0; flex-shrink:0;">Caution</span>';
    return '<span class="tag tag-success" style="margin-bottom:0; flex-shrink:0;">Pass</span>';
  }

  function renderAnatomy(parsed) {
    const host = parsed.hostname;
    const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith('[');
    const parts = host.split('.');
    let rootDomain = host;
    let subdomain = '—';

    if (!isIp && parts.length >= 2) {
      const twoPartTld = ['co.in', 'gov.in', 'ac.in', 'co.uk', 'org.in'].includes(parts.slice(-2).join('.'));
      const rootCount = twoPartTld && parts.length >= 3 ? 3 : 2;
      rootDomain = parts.slice(-rootCount).join('.');
      const subParts = parts.slice(0, -rootCount);
      if (subParts.length) subdomain = subParts.join('.');
    }

    anatomyBox.style.display = 'flex';
    anatomyBox.innerHTML = `
      <div class="anatomy-part"><small>Protocol</small><span>${parsed.protocol.replace(':', '')}</span></div>
      <div class="anatomy-part"><small>Subdomain</small><span>${subdomain}</span></div>
      <div class="anatomy-part" style="border-color: var(--border-strong);"><small>True Root Domain</small><strong style="color: var(--accent-bright);">${rootDomain}</strong></div>
      <div class="anatomy-part"><small>Path</small><span>${parsed.pathname || '/'}</span></div>
    `;
  }

  function analyzeUrl(rawUrl) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      resultsBox.classList.add('show');
      anatomyBox.style.display = 'none';
      badge.className = 'tag tag-amber';
      badge.textContent = 'Input Required';
      title.textContent = 'Please enter a URL to inspect';
      summary.textContent = 'Paste a full link starting with http:// or https://.';
      findingsList.innerHTML = '';
      return;
    }

    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    let parsed;
    try {
      parsed = new URL(normalized);
    } catch {
      resultsBox.classList.add('show');
      anatomyBox.style.display = 'none';
      badge.className = 'tag tag-danger';
      badge.textContent = 'Malformed URL';
      title.textContent = 'Could not parse this web address';
      summary.textContent = 'Check for typos or malformed characters in the URL.';
      findingsList.innerHTML = '';
      return;
    }

    renderAnatomy(parsed);

    const findings = [];
    let riskPoints = 0;
    const host = parsed.hostname.toLowerCase();
    const fullLower = parsed.href.toLowerCase();

    if (parsed.protocol === 'http:') {
      riskPoints += 2;
      findings.push({ level: 'warning', text: 'Uses unencrypted HTTP instead of HTTPS. Traffic is exposed in transit.' });
    } else {
      findings.push({ level: 'ok', text: 'Uses HTTPS transport encryption (still verify the true root domain).' });
    }

    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith('[')) {
      riskPoints += 3;
      findings.push({ level: 'danger', text: `Uses a raw IP address (${host}) instead of a registered domain—a strong phishing signal.` });
    }

    if (SHORTENERS.some((s) => host === s || host.endsWith(`.${s}`))) {
      riskPoints += 2;
      findings.push({ level: 'warning', text: `Uses a URL shortener (${host}), masking the final destination.` });
    }

    const parts = host.split('.');
    if (parts.length >= 4 && !/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) {
      riskPoints += 2;
      findings.push({ level: 'warning', text: `Contains ${parts.length - 2} subdomain levels (${host}), often used to disguise the real root domain.` });
    }

    if (parsed.href.includes('@')) {
      riskPoints += 3;
      findings.push({ level: 'danger', text: 'Contains an "@" symbol in the URL, which can obscure the actual destination host.' });
    }
    if (host.includes('xn--')) {
      riskPoints += 3;
      findings.push({ level: 'danger', text: 'Uses Punycode ("xn--"), indicating potential lookalike international character spoofing.' });
    }
    if ((host.match(/-/g) || []).length >= 3) {
      riskPoints += 1;
      findings.push({ level: 'warning', text: 'Domain contains multiple hyphens, commonly seen in spoofed brand URLs.' });
    }

    if (SUSPICIOUS_TLDS.some((tld) => host.endsWith(tld))) {
      riskPoints += 2;
      findings.push({ level: 'warning', text: 'Uses a top-level domain frequently abused in phishing campaigns.' });
    }

    const matchedKeywords = PHISHING_KEYWORDS.filter((kw) => fullLower.includes(kw));
    if (matchedKeywords.length >= 2) {
      riskPoints += 2;
      findings.push({ level: 'warning', text: `Contains multiple urgency/credential keywords (${matchedKeywords.join(', ')}).` });
    }

    resultsBox.classList.add('show');
    if (riskPoints >= 4) {
      badge.className = 'tag tag-danger';
      badge.textContent = 'High-Risk Characteristics';
      title.textContent = 'High-risk phishing signals detected';
      summary.textContent = 'Do not enter passwords, OTPs, or payment details on this link without independent verification.';
    } else if (riskPoints >= 2) {
      badge.className = 'tag tag-amber';
      badge.textContent = 'Potentially Suspicious';
      title.textContent = 'Warning signs detected in URL';
      summary.textContent = 'Inspect the true root domain highlighted above and verify the sender before opening.';
    } else {
      badge.className = 'tag tag-success';
      badge.textContent = 'Low Heuristic Risk';
      title.textContent = 'No obvious heuristic red flags';
      summary.textContent = 'Structure appears normal, though you should always confirm domain spelling and message origin.';
    }

    findingsList.innerHTML = findings.map((f) => `
      <div class="url-finding">${badgeForLevel(f.level)}<span>${f.text}</span></div>
    `).join('');
  }
});
