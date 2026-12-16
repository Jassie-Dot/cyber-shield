/**
 * CYBER SHIELD — Phishing Awareness Simulator & Groq AI Message Scanner
 */

const SIM_SCENARIOS = [
  {
    channel: 'Channel: SMS (Text Message)',
    sender: 'From: +91-98XXX-41209',
    subject: 'Subject: Package Delivery Notice',
    content: 'IndiaPost: Your parcel IN-84920 could not be delivered due to an incomplete address. Update your address and pay ₹15 redelivery fee within 12 hours at http://indiapost-track-update.xyz/pay or it will be returned.',
    isScam: true,
    explanation: 'This is a classic Smishing (SMS Phishing) scam. Official postal services do not send payment links from random 10-digit mobile numbers or ".xyz" domains.',
    signs: [
      'Sent from an unofficial personal mobile number.',
      'Uses an unencrypted lookalike domain (indiapost-track-update.xyz).',
      'Creates artificial urgency ("within 12 hours") to rush you into entering card details.'
    ],
    safeResponse: 'Delete the SMS. If you are expecting a parcel, check its tracking number directly on the official India Post website.'
  },
  {
    channel: 'Channel: Email',
    sender: 'From: security@sbi-kyc-alert-desk.com',
    subject: 'Subject: URGENT: Your NetBanking Access Will Be Suspended Today',
    content: 'Dear Customer,\n\nYour PAN/KYC verification is expired. Your account will be permanently blocked in 3 hours. Click below immediately to upload your PAN and verify your ATM PIN.\n\n[Verify KYC Now]',
    isScam: true,
    explanation: 'This is a Phishing email impersonating a bank. Banks never ask for your ATM PIN via email or threaten instant account closure in 3 hours.',
    signs: [
      'Spoofed domain ("sbi-kyc-alert-desk.com" is not an official bank domain).',
      'Generic greeting ("Dear Customer") combined with high-pressure threats.',
      'Requests sensitive credentials like your ATM PIN.'
    ],
    safeResponse: 'Do not click any links. Mark as phishing/spam and check your KYC status only inside your bank’s official mobile app.'
  },
  {
    channel: 'Channel: Email',
    sender: 'From: no-reply@accounts.google.com',
    subject: 'Subject: Security alert: New sign-in on Windows',
    content: 'A new sign-in to your Google Account was detected on a Windows device.\n\nIf this was you, you do not need to do anything.\nIf you do not recognize this activity, open your Google Account settings directly in your browser or app to review your recent security activity.',
    isScam: false,
    explanation: 'This is a Legitimate security notification. It comes from the official domain (accounts.google.com), does not pressure you for passwords or payments, and advises you to check settings directly.',
    signs: [
      'Authentic official sender domain (accounts.google.com).',
      'No urgent threats, no request for passwords, OTPs, or payment.',
      'Calmly informs you and lets you verify through your own account settings.'
    ],
    safeResponse: 'If you just signed in, no action is needed. If not, open your Google Account directly (without relying on email links) and change your password.'
  },
  {
    channel: 'Channel: Email',
    sender: 'From: claim-desk@international-lottery-winner2026.net',
    subject: 'Subject: CONGRATULATIONS! You Won ₹25,00,000 in Global Draw',
    content: 'Dear Lucky Winner,\n\nYour email ID was randomly selected for a ₹25,00,000 prize! Reply with your full name, Aadhaar copy, bank account number, and pay a ₹2,500 processing fee to release your funds.',
    isScam: true,
    explanation: 'This is a Fake Prize / Advance-Fee scam. You cannot win a lottery you never entered, and real prizes never require upfront processing fees or ID documents via email.',
    signs: [
      'Unbelievable prize for a contest you never entered.',
      'Requests an upfront "processing fee" (advance-fee fraud).',
      'Asks for sensitive identity documents (Aadhaar) and bank details.'
    ],
    safeResponse: 'Never reply or send money/documents. Mark the email as spam and delete it.'
  },
  {
    channel: 'Channel: WhatsApp Message',
    sender: 'From: +44-74XXX-90112 (Unknown International Number)',
    subject: 'Subject: Work From Home — Part-Time Income Opportunity',
    content: 'Hello! I am HR from a leading digital marketing agency. Earn ₹2,000–₹5,000 daily by liking YouTube videos from home. No interview needed! Pay a refundable ₹999 registration fee to activate your task portal today.',
    isScam: true,
    explanation: 'This is a Fake Job / Task scam. Legitimate employers never hire without an interview or ask candidates to pay registration fees.',
    signs: [
      'Unsolicited job offer from an unknown international WhatsApp number.',
      'Unrealistic pay for trivial tasks like liking videos.',
      'Requires an upfront "registration fee".'
    ],
    safeResponse: 'Block and report the number on WhatsApp. Never pay money to get a job.'
  },
  {
    channel: 'Channel: Email',
    sender: 'From: support@microsoft-account-help-center.co',
    subject: 'Subject: Unusual Sign-In Activity — Immediate Action Required',
    content: 'We detected unauthorized access to your account from another country. Reply to this email with your current password and recovery code within 1 hour so our support engineer can secure your account.',
    isScam: true,
    explanation: 'This is a credential-harvesting Phishing email. Genuine support teams never ask you to reply with your password or recovery codes.',
    signs: [
      'Lookalike domain ending in ".co" instead of microsoft.com.',
      'Asks you to send your password and recovery code via email.',
      'Uses a 1-hour countdown to induce panic.'
    ],
    safeResponse: 'Delete the email. Visit the official account portal directly by typing the address yourself and review your sign-in history.'
  }
];

function escapeSimHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', () => {
  const simBody = document.getElementById('sim-body');
  if (!simBody) return;

  const tabTrainBtn = document.getElementById('sim-tab-train');
  const tabScanBtn = document.getElementById('sim-tab-scan');
  const trainPanel = document.getElementById('sim-train-panel');
  const scanPanel = document.getElementById('sim-scan-panel');

  const simResult = document.getElementById('sim-result');
  const progressText = document.getElementById('sim-progress-text');
  const badgeEl = document.getElementById('sim-badge');
  const channelEl = document.getElementById('sim-channel');
  const senderEl = document.getElementById('sim-sender');
  const subjectEl = document.getElementById('sim-subject');
  const contentEl = document.getElementById('sim-content');
  const btnLegit = document.getElementById('sim-btn-legit');
  const btnScam = document.getElementById('sim-btn-scam');
  const feedbackEl = document.getElementById('sim-feedback');
  const liveScoreEl = document.getElementById('sim-live-score');
  const nextBtn = document.getElementById('sim-next');
  const restartBtn = document.getElementById('sim-restart');
  const aiGenBtn = document.getElementById('sim-ai-gen');

  // Scanner DOM
  const scanInput = document.getElementById('scan-input');
  const scanRunBtn = document.getElementById('scan-run-btn');
  const scanResultBox = document.getElementById('scan-result-box');

  let scenarios = [...SIM_SCENARIOS];
  let index = 0;
  let score = 0;
  let answered = false;

  tabTrainBtn?.addEventListener('click', () => {
    tabTrainBtn.classList.add('active');
    tabScanBtn.classList.remove('active');
    trainPanel.style.display = 'block';
    scanPanel.style.display = 'none';
  });

  tabScanBtn?.addEventListener('click', () => {
    tabScanBtn.classList.add('active');
    tabTrainBtn.classList.remove('active');
    trainPanel.style.display = 'none';
    scanPanel.style.display = 'block';
  });

  function renderScenario() {
    answered = false;
    const s = scenarios[index];

    progressText.textContent = `Scenario ${index + 1} of ${scenarios.length}`;
    liveScoreEl.textContent = `Score: ${score} / ${scenarios.length}`;
    if (badgeEl) {
      badgeEl.textContent = s.aiGenerated ? 'GROQ AI SCENARIO' : 'SIMULATED EXAMPLE';
      badgeEl.className = s.aiGenerated ? 'tag tag-amber' : 'tag tag-emerald';
    }
    channelEl.textContent = s.channel;
    senderEl.textContent = s.sender;
    subjectEl.textContent = s.subject;
    contentEl.textContent = s.content;

    btnLegit.disabled = false;
    btnScam.disabled = false;
    nextBtn.disabled = true;
    nextBtn.textContent = index === scenarios.length - 1 ? 'View Summary →' : 'Next Scenario →';
    feedbackEl.className = 'feedback-box';
    feedbackEl.innerHTML = '';
  }

  function evaluateChoice(userSaysScam) {
    if (answered) return;
    answered = true;

    const s = scenarios[index];
    const isCorrect = userSaysScam === s.isScam;
    if (isCorrect) score++;

    btnLegit.disabled = true;
    btnScam.disabled = true;
    nextBtn.disabled = false;
    liveScoreEl.textContent = `Score: ${score} / ${scenarios.length}`;

    feedbackEl.className = `feedback-box show ${isCorrect ? 'ok' : 'err'}`;
    feedbackEl.innerHTML = `
      <strong>${isCorrect ? 'Accurate Assessment!' : 'Watch Out!'} This message is ${s.isScam ? 'SUSPICIOUS (Scam)' : 'LEGITIMATE'}.</strong>
      <p style="color: var(--text-main); margin: 8px 0;">${escapeSimHtml(s.explanation)}</p>
      <strong style="font-size: 13px; color: var(--accent-bright);">Key Indicators:</strong>
      <ul style="list-style: disc; padding-left: 18px; margin: 4px 0 8px; color: var(--text-muted);">
        ${s.signs.map((sign) => `<li>${escapeSimHtml(sign)}</li>`).join('')}
      </ul>
      <p class="mb-0" style="font-size: 13.5px; color: var(--text-main);"><strong>Safe Response:</strong> ${escapeSimHtml(s.safeResponse)}</p>
    `;
  }

  aiGenBtn?.addEventListener('click', async () => {
    aiGenBtn.disabled = true;
    const prev = aiGenBtn.textContent;
    aiGenBtn.textContent = 'Generating...';
    try {
      const modelEl = document.getElementById('ai-model');
      const res = await fetch('/api/groq/simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'generate',
          model: modelEl ? modelEl.value : 'openai/gpt-oss-20b'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.scenario) throw new Error(data.error || 'Failed to generate scenario');

      scenarios.push(data.scenario);
      index = scenarios.length - 1;
      simBody.style.display = 'block';
      simResult.style.display = 'none';
      renderScenario();
    } catch (err) {
      feedbackEl.className = 'feedback-box show err';
      feedbackEl.innerHTML = `<strong>AI Scenario Unavailable:</strong> ${escapeSimHtml(err.message)}. Make sure the Node server is running via <code>npm start</code>.`;
    } finally {
      aiGenBtn.disabled = false;
      aiGenBtn.textContent = prev;
    }
  });

  // Live Groq Message Scanner
  document.querySelectorAll('.scan-sample').forEach((btn) => {
    btn.addEventListener('click', () => {
      scanInput.value = btn.getAttribute('data-text') || '';
    });
  });

  scanRunBtn?.addEventListener('click', async () => {
    const text = scanInput.value.trim();
    if (!text) {
      scanResultBox.classList.add('show');
      scanResultBox.innerHTML = `<p class="mb-0" style="color: var(--warning);">Paste a suspicious message first to run the Groq AI inspection.</p>`;
      return;
    }

    scanRunBtn.disabled = true;
    scanRunBtn.textContent = 'Scanning...';
    scanResultBox.classList.add('show');
    scanResultBox.innerHTML = `<p class="mb-0" style="color: var(--text-muted);">Analyzing manipulation tactics and phishing signals with Groq AI...</p>`;

    try {
      const modelEl = document.getElementById('ai-model');
      const res = await fetch('/api/groq/simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'analyze',
          message: text,
          model: modelEl ? modelEl.value : 'openai/gpt-oss-20b'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Scan failed');

      const scoreNum = Number(data.riskScore) || 0;
      const tagClass = scoreNum >= 70 ? 'tag-danger' : scoreNum >= 35 ? 'tag-amber' : 'tag-success';

      scanResultBox.innerHTML = `
        <div class="flex-between" style="margin-bottom: 10px;">
          <span class="tag ${tagClass}" style="margin-bottom: 0;">${escapeSimHtml(data.verdict)} · Risk ${scoreNum}/100</span>
          <span style="font-family: var(--font-mono); font-size: 11.5px; color: var(--text-dim);">${escapeSimHtml(data.tactic)} · ${escapeSimHtml(data.modelUsed || '')}</span>
        </div>
        <p style="color: var(--text-main); margin-bottom: 10px;">${escapeSimHtml(data.summary)}</p>
        ${data.redFlags?.length ? `
          <strong style="font-size: 13px; color: var(--accent-bright);">Detected Indicators:</strong>
          <ul style="list-style: disc; padding-left: 18px; margin: 6px 0 10px; color: var(--text-muted); font-size: 14px;">
            ${data.redFlags.map((flag) => `<li>${escapeSimHtml(flag)}</li>`).join('')}
          </ul>
        ` : ''}
        <p class="mb-0" style="font-size: 13.5px; color: var(--accent-bright);"><strong>Recommended Action:</strong> ${escapeSimHtml(data.safeAction)}</p>
      `;
    } catch (err) {
      scanResultBox.innerHTML = `<p class="mb-0" style="color: var(--danger);">Could not analyze message: ${escapeSimHtml(err.message)}. Ensure the server is running via <code>npm start</code>.</p>`;
    } finally {
      scanRunBtn.disabled = false;
      scanRunBtn.textContent = 'Analyze with Groq AI';
    }
  });

  btnLegit.addEventListener('click', () => evaluateChoice(false));
  btnScam.addEventListener('click', () => evaluateChoice(true));

  nextBtn.addEventListener('click', () => {
    if (index < scenarios.length - 1) {
      index++;
      renderScenario();
    } else {
      simBody.style.display = 'none';
      simResult.style.display = 'block';
      document.getElementById('sim-final-score').textContent = `${score} / ${scenarios.length}`;
      const pct = Math.round((score / scenarios.length) * 100);
      document.getElementById('sim-summary-msg').textContent = pct >= 80
        ? `You classified ${pct}% of the scenarios accurately. Keep checking root domains, ignoring fake urgency, and verifying directly via official apps.`
        : `You scored ${pct}%. Practice inspecting sender domains, spotting artificial urgency, and never sharing PINs, OTPs, or upfront fees.`;
    }
  });

  restartBtn.addEventListener('click', () => {
    index = 0;
    score = 0;
    simBody.style.display = 'block';
    simResult.style.display = 'none';
    renderScenario();
  });

  renderScenario();
});
