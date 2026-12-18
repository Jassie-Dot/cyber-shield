/**
 * CYBER SHIELD — Client-Side Scam Risk Analyzer (Module D)
 * Transparent, deterministic heuristic checks running 100% in the browser.
 */

window.DeepfakeScamAnalyzer = (function () {
  const RULES = [
    {
      category: 'Urgency & Panic Triggers',
      weight: 30,
      patterns: [
        'urgent',
        'immediately',
        'right now',
        'within 10 minutes',
        'within 5 minutes',
        'before 5 pm',
        'expires',
        'last chance',
        'accident',
        'emergency',
        'hurry',
        'deadline'
      ],
      explanation: 'Artificial time pressure is used to stop you from pausing and verifying.'
    },
    {
      category: 'Financial / Credential Pressure',
      weight: 35,
      patterns: [
        'otp',
        'pin',
        'password',
        'transfer',
        'deposit',
        'payment link',
        'pay now',
        'upi',
        'bank details',
        'refundable',
        'fine',
        'fee',
        'claim access'
      ],
      explanation: 'Requests for money, deposits, payment links, or OTPs are classic scam objectives.'
    },
    {
      category: 'Authority / Emotional Impersonation & Isolation',
      weight: 35,
      patterns: [
        'fraud department',
        'bank manager',
        'hospital',
        'doctor',
        'police',
        'hr',
        'don\'t tell',
        'do not tell',
        'do not call',
        'old number',
        'cousin',
        'selected for'
      ],
      explanation: 'Impersonating family, hospitals, banks, or HR—and blocking callbacks—prevents independent verification.'
    }
  ];

  function analyzeText(rawText) {
    const text = (rawText || '').trim();
    const lower = text.toLowerCase();

    if (!text) {
      return {
        empty: true,
        level: 'Low',
        score: 0,
        findings: []
      };
    }

    let score = 0;
    const findings = [];

    RULES.forEach((rule) => {
      const matched = rule.patterns.filter((kw) => lower.includes(kw));
      if (matched.length > 0) {
        score += rule.weight + Math.min(matched.length - 1, 2) * 5;
        findings.push({
          category: rule.category,
          matched,
          explanation: rule.explanation
        });
      }
    });

    const cappedScore = Math.min(score, 100);
    let level = 'Low';
    if (cappedScore >= 60) level = 'High';
    else if (cappedScore >= 25) level = 'Moderate';

    return {
      empty: false,
      level,
      score: cappedScore,
      findings
    };
  }

  function init() {
    const panel = document.getElementById('lab-analyzer');
    if (!panel) return;

    panel.innerHTML = `
      <span class="tag tag-emerald">Module D · Scam Risk Analyzer</span>
      <h3>Analyze a Suspicious Message Locally</h3>
      <p style="max-width: 740px;">
        Paste any suspicious text, transcript, or message below. This transparent client-side heuristic tool runs 100% in your browser (no data is sent to any server).
      </p>

      <div class="df-sample-row">
        <span style="font-size: 13px; color: var(--text-muted); font-weight: 600;">Try Sample Message:</span>
        <button type="button" class="btn btn-secondary" data-sample="emergency" style="padding: 6px 12px; font-size: 12.5px;">Emergency Scam</button>
        <button type="button" class="btn btn-secondary" data-sample="bankOtp" style="padding: 6px 12px; font-size: 12.5px;">Fake Bank OTP</button>
        <button type="button" class="btn btn-secondary" data-sample="jobDeposit" style="padding: 6px 12px; font-size: 12.5px;">Fake Job Deposit</button>
      </div>

      <label for="df-analyzer-input" style="display:block; font-size: 13px; font-weight: 600; margin-bottom: 6px;">Suspicious Message or Transcript</label>
      <textarea
        id="df-analyzer-input"
        class="df-analyzer-textarea"
        placeholder="Paste a suspicious WhatsApp/SMS message, video-call transcript, or email here..."
      ></textarea>

      <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
        <button type="button" class="btn btn-primary" id="df-analyze-btn">Analyze Risk</button>
        <button type="button" class="btn btn-ghost" id="df-clear-btn">Clear</button>
      </div>

      <div id="df-analyzer-output"></div>
    `;

    const inputEl = document.getElementById('df-analyzer-input');
    const outputEl = document.getElementById('df-analyzer-output');

    function renderResult() {
      const result = analyzeText(inputEl.value);
      if (result.empty) {
        outputEl.innerHTML = '';
        return;
      }

      const badgeClass =
        result.level === 'High'
          ? 'df-risk-high'
          : result.level === 'Moderate'
            ? 'df-risk-moderate'
            : 'df-risk-low';

      const findingsHtml =
        result.findings.length > 0
          ? `<ul style="margin: 12px 0 14px; padding-left: 20px;">
              ${result.findings
                .map(
                  (f) => `
                  <li style="margin-bottom: 8px; font-size: 14px;">
                    <strong>${f.category}:</strong> ${f.explanation}
                    <div style="font-family: var(--font-mono); font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                      Matched cues: ${f.matched.map((m) => `"${m}"`).join(', ')}
                    </div>
                  </li>
                `
                )
                .join('')}
            </ul>`
          : `<p style="margin: 12px 0; font-size: 14px;">No common urgency, financial-pressure, or impersonation keywords were detected. Still, always verify unexpected requests independently.</p>`;

      outputEl.innerHTML = `
        <div class="df-risk-result">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
            <span class="df-risk-badge ${badgeClass}">Risk Level: ${result.level} (${result.score}/100)</span>
            <span style="font-family: var(--font-mono); font-size: 11.5px; color: var(--text-muted);">Client-side heuristic check</span>
          </div>
          ${findingsHtml}
          <div style="padding-top: 10px; border-top: 1px solid var(--border); font-size: 13.5px; color: var(--text-main);">
            <strong>Recommended Next Steps:</strong> Do not click links, share OTPs, or send money. Hang up and verify independently using a saved contact number or official app. If you have already suffered a financial loss, call <strong>1930</strong> or report at <strong>cybercrime.gov.in</strong>.
          </div>
        </div>
      `;
    }

    panel.querySelectorAll('[data-sample]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-sample');
        inputEl.value = window.DEEPFAKE_LAB_DATA.analyzerSamples[key] || '';
        renderResult();
      });
    });

    document.getElementById('df-analyze-btn')?.addEventListener('click', renderResult);
    document.getElementById('df-clear-btn')?.addEventListener('click', () => {
      inputEl.value = '';
      outputEl.innerHTML = '';
    });
  }

  return { init, analyzeText };
})();
