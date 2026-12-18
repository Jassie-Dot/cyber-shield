/**
 * CYBER SHIELD — Google Safe Browsing API & Heuristic URL Anatomy Checker
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('url-form');
  const input = document.getElementById('url-input');
  const clearBtn = document.getElementById('url-clear');
  const submitBtn = document.getElementById('url-submit-btn');
  const resultsBox = document.getElementById('url-results');
  const badge = document.getElementById('url-verdict-badge');
  const title = document.getElementById('url-verdict-title');
  const summary = document.getElementById('url-verdict-summary');
  const sbStatusBox = document.getElementById('url-sb-status');
  const anatomyBox = document.getElementById('url-anatomy');
  const findingsList = document.getElementById('url-findings-list');

  if (!form || !input) return;

  const SHORTENERS = [
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly',
    'is.gd', 'buff.ly', 'rb.gy', 'cutt.ly', 'shorturl.at'
  ];

  const SUSPICIOUS_TLDS = ['.xyz', '.top', '.club', '.work', '.click', '.tk', '.ml', '.ga', '.cf'];
  const PHISHING_KEYWORDS = ['login', 'verify', 'kyc', 'update', 'secure', 'banking', 'reward', 'claim', 'free'];

  const THREAT_LABELS = {
    SOCIAL_ENGINEERING: 'Phishing / Social Engineering',
    MALWARE: 'Malware Distribution',
    UNWANTED_SOFTWARE: 'Unwanted Software',
    POTENTIALLY_HARMFUL_APPLICATION: 'Potentially Harmful App'
  };

  let activeRequestSeq = 0;

  document.querySelectorAll('.url-sample').forEach((btn) => {
    btn.addEventListener('click', () => {
      input.value = btn.getAttribute('data-url') || '';
      analyzeUrl(input.value);
    });
  });

  clearBtn?.addEventListener('click', () => {
    activeRequestSeq += 1;
    input.value = '';
    resultsBox.classList.remove('show');
    if (sbStatusBox) sbStatusBox.style.display = 'none';
    input.focus();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    analyzeUrl(input.value);
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function badgeForLevel(level) {
    if (level === 'danger') return '<span class="tag tag-danger" style="margin-bottom:0; flex-shrink:0;">Critical</span>';
    if (level === 'warning') return '<span class="tag tag-amber" style="margin-bottom:0; flex-shrink:0;">Caution</span>';
    return '<span class="tag tag-success" style="margin-bottom:0; flex-shrink:0;">Pass</span>';
  }

  function renderFindings(findings) {
    findingsList.innerHTML = findings.map((f) => `
      <div class="url-finding">${badgeForLevel(f.level)}<span>${escapeHtml(f.text)}</span></div>
    `).join('');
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
      <div class="anatomy-part"><small>Protocol</small><span>${escapeHtml(parsed.protocol.replace(':', ''))}</span></div>
      <div class="anatomy-part"><small>Subdomain</small><span>${escapeHtml(subdomain)}</span></div>
      <div class="anatomy-part" style="border-color: var(--border-strong);"><small>True Root Domain</small><strong style="color: var(--accent-bright);">${escapeHtml(rootDomain)}</strong></div>
      <div class="anatomy-part"><small>Path</small><span>${escapeHtml(parsed.pathname || '/')}</span></div>
    `;
  }

  function setHeuristicVerdict(riskPoints) {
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
  }

  function renderSafeBrowsingBanner(state) {
    if (!sbStatusBox) return;
    sbStatusBox.style.display = 'block';

    if (state.loading) {
      sbStatusBox.style.borderColor = 'var(--border)';
      sbStatusBox.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <strong style="font-size:13.5px; color: var(--text-main);">Google Safe Browsing API</strong>
          <span class="tag tag-amber" style="margin-bottom:0;">Checking Threat Feed…</span>
        </div>
        <p class="mb-0" style="font-size:13px; color:var(--text-muted); margin-top:4px;">Querying Google Safe Browsing v4 for known phishing, malware, and unwanted software threats.</p>
      `;
      return;
    }

    if (state.safe === false) {
      const threatNames = (state.matches || [])
        .map((m) => THREAT_LABELS[m.threatType] || m.threatType)
        .join(', ');
      sbStatusBox.style.borderColor = 'rgba(244, 63, 94, 0.45)';
      sbStatusBox.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <strong style="font-size:13.5px; color: var(--text-main);">Google Safe Browsing API</strong>
          <span class="tag tag-danger" style="margin-bottom:0;">Threat Match Found</span>
        </div>
        <p class="mb-0" style="font-size:13px; color:var(--text-main); margin-top:4px;">
          Flagged as unsafe: <strong>${escapeHtml(threatNames || 'Dangerous URL')}</strong>. Do not open this link or enter any credentials.
        </p>
      `;
      return;
    }

    if (state.safe === true) {
      sbStatusBox.style.borderColor = 'var(--border-strong)';
      sbStatusBox.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <strong style="font-size:13.5px; color: var(--text-main);">Google Safe Browsing API</strong>
          <span class="tag tag-success" style="margin-bottom:0;">No Listed Threats</span>
        </div>
        <p class="mb-0" style="font-size:13px; color:var(--text-muted); margin-top:4px;">
          Not currently flagged in Google Safe Browsing. Brand-new phishing URLs can appear before blocklists update, so review the heuristic checks below.
        </p>
      `;
      return;
    }

    sbStatusBox.style.borderColor = 'rgba(245, 158, 11, 0.35)';
    sbStatusBox.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <strong style="font-size:13.5px; color: var(--text-main);">Google Safe Browsing API</strong>
        <span class="tag tag-amber" style="margin-bottom:0;">${state.configured === false ? 'API Key Not Configured' : 'Lookup Unavailable'}</span>
      </div>
      <p class="mb-0" style="font-size:13px; color:var(--text-muted); margin-top:4px;">
        ${escapeHtml(state.message || state.error || 'Could not reach the Safe Browsing endpoint. Showing local heuristic inspection.')}
      </p>
    `;
  }

  async function querySafeBrowsing(url, requestSeq, baseFindings, riskPoints) {
    if (submitBtn) submitBtn.disabled = true;
    renderSafeBrowsingBanner({ loading: true });

    try {
      const response = await fetch('/api/safe-browsing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await response.json().catch(() => ({}));
      if (requestSeq !== activeRequestSeq) return;

      if (!response.ok) {
        renderSafeBrowsingBanner({
          configured: true,
          error: data.error || `Safe Browsing endpoint returned HTTP ${response.status}`
        });
        return;
      }

      renderSafeBrowsingBanner(data);

      if (data.safe === false) {
        const threatTypes = (data.matches || [])
          .map((m) => THREAT_LABELS[m.threatType] || m.threatType)
          .join(', ');
        badge.className = 'tag tag-danger';
        badge.textContent = 'Flagged by Google Safe Browsing';
        title.textContent = 'Confirmed dangerous link detected';
        summary.textContent = 'Google Safe Browsing flagged this URL as unsafe. Close it immediately and never enter passwords, OTPs, or payment details.';

        const updatedFindings = [
          {
            level: 'danger',
            text: `Google Safe Browsing API flagged this URL (${threatTypes || 'Unsafe Site'}).`
          },
          ...baseFindings
        ];
        renderFindings(updatedFindings);
      } else if (data.safe === true) {
        const updatedFindings = [
          {
            level: 'ok',
            text: 'Google Safe Browsing API found no active threat matches for this URL.'
          },
          ...baseFindings
        ];
        renderFindings(updatedFindings);
        setHeuristicVerdict(riskPoints);
      }
    } catch {
      if (requestSeq !== activeRequestSeq) return;
      renderSafeBrowsingBanner({
        configured: true,
        error: 'Network error while contacting /api/safe-browsing. Local heuristic results are shown below.'
      });
    } finally {
      if (requestSeq === activeRequestSeq && submitBtn) {
        submitBtn.disabled = false;
      }
    }
  }

  function analyzeUrl(rawUrl) {
    const requestSeq = ++activeRequestSeq;
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      resultsBox.classList.add('show');
      if (sbStatusBox) sbStatusBox.style.display = 'none';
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
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Unsupported protocol');
      }
    } catch {
      resultsBox.classList.add('show');
      if (sbStatusBox) sbStatusBox.style.display = 'none';
      anatomyBox.style.display = 'none';
      badge.className = 'tag tag-danger';
      badge.textContent = 'Malformed URL';
      title.textContent = 'Could not parse this web address';
      summary.textContent = 'Enter a valid http:// or https:// web address without malformed characters.';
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
    setHeuristicVerdict(riskPoints);
    renderFindings(findings);
    querySafeBrowsing(parsed.href, requestSeq, findings, riskPoints);
  }
});
