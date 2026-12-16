/**
 * CYBER SHIELD — Groq AI Adaptive Quiz Studio + Curated Practice Engine
 * Supports live Groq question generation, AI Cyber Tutor follow-ups,
 * post-quiz AI study plans, keyboard shortcuts, and offline fallback.
 */

const QUIZ_BANK = [
  {
    topic: 'Phishing',
    difficulty: 'beginner',
    attackVector: 'Email Spoofing',
    q: 'You receive an email saying your bank account will be closed in 2 hours unless you click a link to "verify KYC". What should you do?',
    options: [
      'Click the link immediately so your account is not blocked',
      'Ignore the link and check your account using the bank’s official app or website',
      'Reply to the email with your account number to confirm',
      'Forward the email to your friends to ask if it is real'
    ],
    correct: 1,
    explanation: 'Urgent deadlines and verification links are classic phishing tactics. Always verify directly through your bank’s official app or typed URL.',
    proTip: 'Never log into financial accounts through links inside emails or SMS alerts.'
  },
  {
    topic: 'Password Security',
    difficulty: 'beginner',
    attackVector: 'Credential Reuse',
    q: 'Which of the following is the strongest and safest password practice?',
    options: [
      'Using your birthday and name (e.g., Rahul@1999)',
      'Using the same complex password on all your accounts',
      'Using a unique 12+ character passphrase for each account',
      'Using "Password123!" because it has uppercase, numbers, and symbols'
    ],
    correct: 2,
    explanation: 'Length and uniqueness matter most. A unique passphrase prevents one website breach from compromising your other accounts.',
    proTip: 'Use a password manager so every login stays unique without memorizing dozens of strings.'
  },
  {
    topic: 'OTP Fraud',
    difficulty: 'beginner',
    attackVector: 'Vishing / Pretexting',
    q: 'Someone calls claiming to be from your bank and asks for your 6-digit OTP to "cancel a wrong transaction". What should you do?',
    options: [
      'Share the OTP quickly so the transaction is stopped',
      'Send the OTP via SMS instead of reading it aloud',
      'Hang up immediately—banks never ask for your OTP to cancel or refund transactions',
      'Ask them to call back in 10 minutes'
    ],
    correct: 2,
    explanation: 'An OTP authorizes a transaction or login; scammers use fake "cancellation" stories to trick you into approving a debit.',
    proTip: 'Read the full SMS text alongside every OTP to see what amount or login it authorizes.'
  },
  {
    topic: 'UPI Scams',
    difficulty: 'beginner',
    attackVector: 'Payment Collect Trap',
    q: 'A buyer on an online marketplace sends you a QR code and asks you to enter your UPI PIN to "receive" ₹2,000. What happens if you enter your PIN?',
    options: [
      '₹2,000 will be credited to your bank account',
      '₹2,000 will be debited from your bank account to the scammer',
      'Nothing happens because QR codes are read-only',
      'Your UPI app will automatically block the buyer'
    ],
    correct: 1,
    explanation: 'You NEVER need to enter a UPI PIN or scan a QR code to receive money. Entering your PIN always authorizes a payment out of your account.',
    proTip: 'Golden rule of UPI: Receiving money requires zero PIN entry.'
  },
  {
    topic: 'Safe Browsing',
    difficulty: 'intermediate',
    attackVector: 'TLS Misconception',
    q: 'A website address bar displays a padlock icon (HTTPS). What does this guarantee?',
    options: [
      'The website is 100% legitimate and cannot be a scam',
      'The connection between your browser and the server is encrypted, though the site itself could still be malicious',
      'The website is verified by the government',
      'Your device is immune to malware while visiting the site'
    ],
    correct: 1,
    explanation: 'HTTPS encrypts data in transit, which is good, but phishing sites also use free HTTPS certificates. Always inspect the root domain.',
    proTip: 'Check the exact registered domain right before the first single slash (/).'
  },
  {
    topic: 'Two-Factor Authentication',
    difficulty: 'intermediate',
    attackVector: 'Account Takeover',
    q: 'Why is enabling Two-Factor Authentication (2FA) strongly recommended even when you have a strong password?',
    options: [
      'It makes your Wi-Fi connection faster',
      'It requires a second verification step (like an authenticator app code), blocking attackers even if your password leaks',
      'It automatically backs up your photos to the cloud',
      'It removes the need to ever update your software'
    ],
    correct: 1,
    explanation: '2FA adds a second layer of defense so a stolen password alone is not enough to hijack your account.',
    proTip: 'Prefer authenticator apps or hardware passkeys over SMS codes wherever possible.'
  },
  {
    topic: 'Ransomware',
    difficulty: 'intermediate',
    attackVector: 'File Extortion',
    q: 'What is the single most effective defense against losing your important files to ransomware?',
    options: [
      'Paying the ransom immediately in cryptocurrency',
      'Maintaining regular offline or cloud backups of important files',
      'Turning off your monitor when not using the computer',
      'Renaming all your files to .txt'
    ],
    correct: 1,
    explanation: 'Clean, separate backups allow you to wipe an infected device and restore your data without paying attackers.',
    proTip: 'Follow the 3-2-1 rule: 3 copies, 2 media types, 1 kept offline or immutable.'
  },
  {
    topic: 'Malware',
    difficulty: 'intermediate',
    attackVector: 'Trojan Bundling',
    q: 'Which habit is most likely to infect a smartphone or PC with malware?',
    options: [
      'Installing official OS security updates',
      'Downloading cracked software or APK files from unknown websites',
      'Using an authenticator app for 2FA',
      'Clearing browser cache'
    ],
    correct: 1,
    explanation: 'Pirated software and unofficial APK installers frequently bundle trojans, spyware, or keyloggers.',
    proTip: 'Install software strictly from verified official app stores or signed vendor pages.'
  },
  {
    topic: 'Social Engineering',
    difficulty: 'advanced',
    attackVector: 'OSINT Harvesting',
    q: 'You see a viral social media post asking "What is your superhero name: your first pet’s name + the street you grew up on?" What is the hidden risk?',
    options: [
      'It slows down your internet speed',
      'It harvests common password-reset security question answers for social engineering',
      'It installs ransomware automatically',
      'It violates Wi-Fi router rules'
    ],
    correct: 1,
    explanation: 'Attackers use fun quizzes to collect personal details (pet names, birthplaces, schools) that match common account recovery questions.',
    proTip: 'Use random generated strings for security questions stored inside a password manager.'
  },
  {
    topic: 'Identity Theft',
    difficulty: 'advanced',
    attackVector: 'SIM Swap Hijack',
    q: 'Your phone suddenly shows "No Service" for hours while you are in a normal coverage area, and you start getting bank alerts. What attack might be happening?',
    options: [
      'A SIM-swap attack where an attacker transferred your mobile number to their SIM',
      'A routine battery calibration',
      'A DNS cache update',
      'A Bluetooth pairing error'
    ],
    correct: 0,
    explanation: 'In a SIM-swap attack, fraudsters hijack your mobile number to intercept SMS OTPs. Contact your telecom provider and bank immediately.',
    proTip: 'Set a telecom account PIN and migrate financial logins away from SMS OTP when possible.'
  },
  {
    topic: 'Safe Browsing',
    difficulty: 'advanced',
    attackVector: 'Physical USB Baiting',
    q: 'You find an unlabeled USB drive in a college parking lot. What is the safest action?',
    options: [
      'Plug it into your laptop to see who owns it',
      'Plug it into a friend’s computer instead',
      'Do not plug it in; hand it over to campus IT/security',
      'Format it on your home PC'
    ],
    correct: 2,
    explanation: 'USB baiting is a physical social engineering attack; unknown drives can contain autorun malware or hardware keystroke injectors.',
    proTip: 'Never insert unknown removable media into personal or work systems.'
  },
  {
    topic: 'Phishing',
    difficulty: 'advanced',
    attackVector: 'Subdomain Spoofing',
    q: 'Which URL is a classic example of a misleading subdomain attack trying to impersonate "mybank.com"?',
    options: [
      'https://mybank.com/login',
      'https://mybank.com.security-verify-alert.xyz/login',
      'https://support.mybank.com/',
      'https://www.mybank.com/help'
    ],
    correct: 1,
    explanation: 'The real root domain is always right before the first single slash ("security-verify-alert.xyz"), while "mybank.com" is just a subdomain prefix.',
    proTip: 'Read domains right-to-left starting from the first single "/" in the URL.'
  }
];

const QUIZ_HISTORY_KEY = 'cybershield_quiz_history_v2';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', () => {
  const quizBody = document.getElementById('quiz-body');
  if (!quizBody) return;

  // Engine & Mode Controls
  const statusPill = document.getElementById('groq-status-pill');
  const streakPill = document.getElementById('quiz-streak-pill');
  const modeAiBtn = document.getElementById('mode-ai-btn');
  const modeCuratedBtn = document.getElementById('mode-curated-btn');
  const aiConfigPanel = document.getElementById('ai-config-panel');
  const curatedConfigPanel = document.getElementById('curated-config-panel');

  // AI Controls
  const aiTopicSelect = document.getElementById('ai-topic');
  const aiCustomWrap = document.getElementById('ai-custom-topic-wrap');
  const aiCustomInput = document.getElementById('ai-custom-topic');
  const aiDiffSelect = document.getElementById('ai-difficulty');
  const aiCountSelect = document.getElementById('ai-count');
  const aiModelSelect = document.getElementById('ai-model');
  const aiGenerateBtn = document.getElementById('ai-generate-btn');
  const aiMetaEl = document.getElementById('ai-generation-meta');

  // Curated Controls
  const curatedDiffSelect = document.getElementById('quiz-difficulty');

  // States
  const loadingBox = document.getElementById('quiz-loading');
  const loadingMsg = document.getElementById('quiz-loading-msg');
  const errorBox = document.getElementById('quiz-error');
  const errorMsg = document.getElementById('quiz-error-msg');
  const resultBox = document.getElementById('quiz-result');

  // Question DOM
  const progressText = document.getElementById('quiz-progress-text');
  const progressFill = document.getElementById('quiz-progress-fill');
  const liveScoreEl = document.getElementById('quiz-live-score');
  const topicTag = document.getElementById('quiz-topic-tag');
  const vectorTag = document.getElementById('quiz-vector-tag');
  const questionEl = document.getElementById('quiz-question');
  const optionsEl = document.getElementById('quiz-options');
  const feedbackEl = document.getElementById('quiz-feedback');
  const prevBtn = document.getElementById('quiz-prev');
  const nextBtn = document.getElementById('quiz-next');
  const restartBtn = document.getElementById('quiz-restart');
  const debriefBtn = document.getElementById('quiz-ai-debrief-btn');
  const debriefBox = document.getElementById('quiz-ai-debrief-box');
  const reviewList = document.getElementById('quiz-review-list');
  const historyListEl = document.getElementById('quiz-history-list');
  const clearHistoryBtn = document.getElementById('clear-quiz-history');

  let mode = 'ai'; // 'ai' | 'curated'
  let groqOnline = false;
  let activeQuestions = [];
  let currentIndex = 0;
  let userAnswers = [];
  let currentModelUsed = 'Curated Bank';
  let streak = 0;
  let seenPrompts = [];

  // Pre-fill topic if linked from Threats Library (?topic=...)
  const params = new URLSearchParams(window.location.search);
  const queryTopic = params.get('topic');
  if (queryTopic && aiTopicSelect && aiCustomWrap && aiCustomInput) {
    aiTopicSelect.value = 'custom';
    aiCustomWrap.style.display = 'block';
    aiCustomInput.value = queryTopic;
  }

  function getSelectedTopic() {
    if (aiTopicSelect.value === 'custom') {
      return aiCustomInput.value.trim() || 'Mixed Cybersecurity & Digital Safety';
    }
    return aiTopicSelect.value;
  }

  function setMode(nextMode) {
    mode = nextMode;
    modeAiBtn.classList.toggle('active', mode === 'ai');
    modeCuratedBtn.classList.toggle('active', mode === 'curated');
    aiConfigPanel.style.display = mode === 'ai' ? 'block' : 'none';
    curatedConfigPanel.style.display = mode === 'curated' ? 'block' : 'none';
    errorBox.style.display = 'none';

    if (mode === 'curated') {
      startCuratedQuiz();
    } else if (groqOnline) {
      generateGroqQuiz();
    } else {
      startCuratedQuiz(true);
    }
  }

  function startCuratedQuiz(keepAiNotice = false) {
    const diff = mode === 'curated' ? curatedDiffSelect.value : 'all';
    activeQuestions = diff === 'all'
      ? [...QUIZ_BANK]
      : QUIZ_BANK.filter((q) => q.difficulty === diff);

    currentModelUsed = 'Curated Bank';
    currentIndex = 0;
    streak = 0;
    userAnswers = new Array(activeQuestions.length).fill(null);

    loadingBox.style.display = 'none';
    if (!keepAiNotice) errorBox.style.display = 'none';
    resultBox.style.display = 'none';
    quizBody.style.display = 'block';
    renderQuestion();
  }

  async function generateGroqQuiz() {
    if (!groqOnline) {
      errorBox.style.display = 'block';
      errorMsg.textContent = 'Groq backend is offline. Start the server with "npm start" on http://localhost:3000 to generate live AI quizzes. Showing the curated bank below.';
      startCuratedQuiz(true);
      return;
    }

    const topic = getSelectedTopic();
    const difficulty = aiDiffSelect.value;
    const count = Number(aiCountSelect.value) || 5;
    const model = aiModelSelect.value;

    aiGenerateBtn.disabled = true;
    errorBox.style.display = 'none';
    quizBody.style.display = 'none';
    resultBox.style.display = 'none';
    loadingBox.style.display = 'block';
    loadingMsg.textContent = `Generating ${count} ${difficulty} questions on "${topic}" via Groq (${model})...`;

    try {
      const t0 = performance.now();
      const res = await fetch('/api/groq/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          difficulty,
          count,
          model,
          avoidQuestions: seenPrompts.slice(-8)
        })
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.questions) || !data.questions.length) {
        throw new Error(data.error || 'Could not generate questions from Groq');
      }

      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
      activeQuestions = data.questions;
      seenPrompts.push(...activeQuestions.map((q) => q.q));
      currentModelUsed = data.modelUsed || model;
      currentIndex = 0;
      streak = 0;
      userAnswers = new Array(activeQuestions.length).fill(null);

      aiMetaEl.textContent = `Generated ${activeQuestions.length} fresh questions in ${elapsed}s using ${currentModelUsed}.`;
      loadingBox.style.display = 'none';
      quizBody.style.display = 'block';
      renderQuestion();
    } catch (err) {
      loadingBox.style.display = 'none';
      errorBox.style.display = 'block';
      errorMsg.textContent = `Groq AI fallback activated (${err.message}). Loaded curated questions instead so you can keep practicing.`;
      startCuratedQuiz(true);
    } finally {
      aiGenerateBtn.disabled = false;
    }
  }

  function calculateScore() {
    return activeQuestions.reduce((acc, q, idx) => (
      userAnswers[idx] === q.correct ? acc + 1 : acc
    ), 0);
  }

  function updateStreakPill() {
    if (streak >= 2) {
      streakPill.style.display = 'inline-flex';
      streakPill.textContent = `${streak}x Streak`;
    } else {
      streakPill.style.display = 'none';
    }
  }

  function renderQuestion() {
    const item = activeQuestions[currentIndex];
    if (!item) return;

    const selected = userAnswers[currentIndex];
    const isAnswered = selected !== null;
    const score = calculateScore();

    progressText.textContent = `Question ${currentIndex + 1} of ${activeQuestions.length}`;
    progressFill.style.width = `${((currentIndex + (isAnswered ? 1 : 0)) / activeQuestions.length) * 100}%`;
    liveScoreEl.textContent = `Score: ${score} / ${activeQuestions.length}`;
    topicTag.textContent = `${item.topic} · ${item.difficulty}`;

    if (item.attackVector) {
      vectorTag.style.display = 'inline-flex';
      vectorTag.textContent = item.attackVector;
    } else {
      vectorTag.style.display = 'none';
    }

    updateStreakPill();
    questionEl.textContent = item.q;

    const letters = ['A', 'B', 'C', 'D'];
    optionsEl.innerHTML = '';
    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.innerHTML = `<span class="quiz-opt-key">${letters[idx]}</span><span>${escapeHtml(optText)}</span>`;

      if (isAnswered) {
        btn.disabled = true;
        if (idx === item.correct) btn.classList.add('correct');
        else if (idx === selected) btn.classList.add('wrong');
      } else {
        btn.addEventListener('click', () => handleAnswer(idx));
      }
      optionsEl.appendChild(btn);
    });

    if (isAnswered) {
      const isCorrect = selected === item.correct;
      feedbackEl.className = `feedback-box show ${isCorrect ? 'ok' : 'err'}`;
      feedbackEl.innerHTML = `
        <strong>${isCorrect ? 'Correct Assessment' : 'Missed — Review This Trap'}</strong>
        <p class="mt-1" style="color: var(--text-main); margin-bottom: 8px;">${escapeHtml(item.explanation)}</p>
        ${item.proTip ? `<p style="font-size: 13px; color: var(--accent-bright); margin-bottom: 10px;"><strong>Defensive Rule:</strong> ${escapeHtml(item.proTip)}</p>` : ''}
        <div class="tutor-drawer">
          <div class="flex-between" style="gap: 8px;">
            <input type="text" id="tutor-question-input" class="text-input" style="padding: 8px 12px; font-size: 13px;" placeholder="Ask Groq AI Tutor a follow-up (optional)...">
            <button type="button" id="ask-tutor-btn" class="btn btn-secondary btn-sm">Ask Groq Tutor</button>
          </div>
          <div id="tutor-output"></div>
        </div>
      `;

      const askBtn = document.getElementById('ask-tutor-btn');
      const tutorInput = document.getElementById('tutor-question-input');
      const tutorOut = document.getElementById('tutor-output');
      askBtn?.addEventListener('click', () => askGroqTutor(item, selected, tutorInput.value, askBtn, tutorOut));
    } else {
      feedbackEl.className = 'feedback-box';
      feedbackEl.innerHTML = '';
    }

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = !isAnswered;
    nextBtn.textContent = currentIndex === activeQuestions.length - 1 ? 'Finish Assessment →' : 'Next Question →';
  }

  async function askGroqTutor(item, selectedIdx, userPrompt, btnEl, outEl) {
    if (!groqOnline) {
      outEl.innerHTML = `<div class="tutor-response">Start the Node server (<code>npm start</code>) to chat with the live Groq AI Tutor.</div>`;
      return;
    }
    btnEl.disabled = true;
    const prevLabel = btnEl.textContent;
    btnEl.textContent = 'Thinking...';
    outEl.innerHTML = `<div class="tutor-response" style="color: var(--text-muted);">Consulting Groq AI Tutor...</div>`;

    try {
      const res = await fetch('/api/groq/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: item.q,
          options: item.options,
          selectedIndex: selectedIdx,
          correctIndex: item.correct,
          userPrompt,
          model: aiModelSelect.value
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Tutor request failed');

      outEl.innerHTML = `
        <div class="tutor-response">
          <div class="flex-between" style="margin-bottom: 6px;">
            <span class="tag tag-emerald" style="margin-bottom: 0;">Groq Cyber Tutor</span>
            <span style="font-family: var(--font-mono); font-size: 11px; color: var(--text-dim);">${escapeHtml(data.modelUsed || '')}</span>
          </div>
          <p style="color: var(--text-main); margin-bottom: 6px;">${escapeHtml(data.summary)}</p>
          ${data.whyMistakeHappens ? `<p style="font-size: 13px; margin-bottom: 6px;"><strong>Why attackers succeed:</strong> ${escapeHtml(data.whyMistakeHappens)}</p>` : ''}
          ${data.actionRule ? `<p class="mb-0" style="font-size: 13px; color: var(--accent-bright);"><strong>Rule of thumb:</strong> ${escapeHtml(data.actionRule)}</p>` : ''}
        </div>
      `;
    } catch (err) {
      outEl.innerHTML = `<div class="tutor-response" style="color: var(--danger);">Could not reach Groq Tutor: ${escapeHtml(err.message)}</div>`;
    } finally {
      btnEl.disabled = false;
      btnEl.textContent = prevLabel;
    }
  }

  function handleAnswer(selectedIdx) {
    if (userAnswers[currentIndex] !== null) return;
    userAnswers[currentIndex] = selectedIdx;
    if (selectedIdx === activeQuestions[currentIndex].correct) {
      streak += 1;
    } else {
      streak = 0;
    }
    renderQuestion();
  }

  function showResults() {
    const score = calculateScore();
    const total = activeQuestions.length;
    const pct = Math.round((score / total) * 100);

    quizBody.style.display = 'none';
    resultBox.style.display = 'block';
    debriefBox.style.display = 'none';

    document.getElementById('quiz-final-score').textContent = `${score} / ${total}`;
    document.getElementById('quiz-final-pct').textContent = `${pct}% Accuracy · ${currentModelUsed}`;

    let msg = 'Review the missed scenarios below and practice again to sharpen your scam instincts.';
    if (pct >= 85) msg = 'Strong defense posture. Your threat-recognition instincts held up across key scenarios.';
    else if (pct >= 60) msg = 'Solid baseline. Inspect the missed questions below or generate a Groq Study Plan.';
    document.getElementById('quiz-performance-msg').textContent = msg;

    debriefBtn.style.display = groqOnline ? 'inline-flex' : 'none';

    // Render Question Review Summary
    reviewList.innerHTML = activeQuestions.map((q, idx) => {
      const picked = userAnswers[idx];
      const ok = picked === q.correct;
      return `
        <div class="callout ${ok ? '' : 'danger'}" style="padding: 14px 16px;">
          <div class="flex-between" style="margin-bottom: 6px;">
            <span class="tag ${ok ? 'tag-success' : 'tag-danger'}" style="margin-bottom: 0;">
              Q${idx + 1} · ${ok ? 'Correct' : 'Missed'} (${escapeHtml(q.topic)})
            </span>
          </div>
          <strong style="display: block; font-size: 14.5px; margin-bottom: 6px;">${escapeHtml(q.q)}</strong>
          <p class="mb-0" style="font-size: 13.5px;">
            <strong>Best Answer:</strong> ${escapeHtml(q.options[q.correct])}
            ${!ok && picked !== null ? `<br><span style="color: #FB7185;">Your choice: ${escapeHtml(q.options[picked])}</span>` : ''}
          </p>
        </div>
      `;
    }).join('');

    saveHistory({
      date: new Date().toLocaleDateString(),
      mode: mode === 'ai' ? 'Groq AI' : 'Curated',
      topic: mode === 'ai' ? getSelectedTopic() : curatedDiffSelect.value.toUpperCase(),
      model: currentModelUsed,
      score,
      total,
      pct
    });
    renderHistory();
  }

  async function generateStudyPlan() {
    if (!groqOnline) return;
    debriefBtn.disabled = true;
    debriefBtn.textContent = 'Building Study Plan...';
    debriefBox.style.display = 'block';
    debriefBox.innerHTML = `<p class="mb-0" style="color: var(--text-muted);">Synthesizing personalized recommendations via Groq...</p>`;

    const score = calculateScore();
    const total = activeQuestions.length;
    const missedTopics = activeQuestions
      .filter((q, idx) => userAnswers[idx] !== q.correct)
      .map((q) => q.topic);

    try {
      const res = await fetch('/api/groq/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score,
          total,
          missedTopics,
          difficulty: mode === 'ai' ? aiDiffSelect.value : curatedDiffSelect.value,
          model: aiModelSelect.value
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate study plan');

      const focusItems = Array.isArray(data.focusAreas) ? data.focusAreas : [];
      debriefBox.innerHTML = `
        <div class="flex-between" style="margin-bottom: 8px;">
          <span class="tag tag-emerald" style="margin-bottom: 0;">Groq AI Coach Debrief</span>
          <span style="font-family: var(--font-mono); font-size: 11px; color: var(--text-dim);">${escapeHtml(data.modelUsed || '')}</span>
        </div>
        <h3 style="margin-bottom: 6px;">${escapeHtml(data.headline || 'Personalized Study Plan')}</h3>
        <p style="color: var(--text-main); font-size: 14px;">${escapeHtml(data.strengths || '')}</p>
        ${focusItems.length ? `
          <ul style="list-style: disc; padding-left: 18px; color: var(--text-muted); font-size: 14px; margin-bottom: 10px;">
            ${focusItems.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
        ` : ''}
        <p class="mb-0" style="font-size: 13.5px; color: var(--accent-bright);"><strong>Next Step:</strong> ${escapeHtml(data.nextChallenge || '')}</p>
      `;
    } catch (err) {
      debriefBox.innerHTML = `<p class="mb-0" style="color: var(--danger);">Could not load AI study plan: ${escapeHtml(err.message)}</p>`;
    } finally {
      debriefBtn.disabled = false;
      debriefBtn.textContent = 'Refresh Study Plan';
    }
  }

  function saveHistory(entry) {
    let history = [];
    try {
      history = JSON.parse(localStorage.getItem(QUIZ_HISTORY_KEY)) || [];
    } catch {
      history = [];
    }
    history.unshift(entry);
    localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(history.slice(0, 6)));
  }

  function renderHistory() {
    let history = [];
    try {
      history = JSON.parse(localStorage.getItem(QUIZ_HISTORY_KEY)) || [];
    } catch {
      history = [];
    }

    if (history.length === 0) {
      historyListEl.textContent = 'No completed assessments yet.';
      return;
    }

    historyListEl.innerHTML = history.map((h) => `
      <div style="display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 8px 0; border-bottom: 1px solid var(--border);">
        <span>${escapeHtml(h.date)} · <strong>${escapeHtml(h.mode)}</strong> · ${escapeHtml(h.topic)}</span>
        <span style="color: var(--accent-bright); font-family: var(--font-mono);">${h.score}/${h.total} (${h.pct}%)</span>
      </div>
    `).join('');
  }

  // Event Wiring
  aiTopicSelect?.addEventListener('change', () => {
    aiCustomWrap.style.display = aiTopicSelect.value === 'custom' ? 'block' : 'none';
  });

  modeAiBtn?.addEventListener('click', () => setMode('ai'));
  modeCuratedBtn?.addEventListener('click', () => setMode('curated'));
  aiGenerateBtn?.addEventListener('click', generateGroqQuiz);
  curatedDiffSelect?.addEventListener('change', () => startCuratedQuiz());
  debriefBtn?.addEventListener('click', generateStudyPlan);

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  });

  nextBtn.addEventListener('click', () => {
    if (currentIndex < activeQuestions.length - 1) {
      currentIndex++;
      renderQuestion();
    } else {
      showResults();
    }
  });

  restartBtn.addEventListener('click', () => {
    if (mode === 'ai' && groqOnline) generateGroqQuiz();
    else startCuratedQuiz();
  });

  clearHistoryBtn.addEventListener('click', () => {
    localStorage.removeItem(QUIZ_HISTORY_KEY);
    renderHistory();
  });

  // Keyboard shortcuts (1-4 answer, Enter next)
  document.addEventListener('keydown', (e) => {
    if (quizBody.style.display === 'none') return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    if (['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (userAnswers[currentIndex] === null && activeQuestions[currentIndex]?.options[idx]) {
        handleAnswer(idx);
      }
    } else if (e.key === 'Enter' && !nextBtn.disabled) {
      nextBtn.click();
    }
  });

  // Boot: probe /api/health to verify Groq backend
  async function initQuizStudio() {
    renderHistory();
    try {
      const res = await fetch('/api/health');
      const health = await res.json();
      groqOnline = Boolean(res.ok && health.groqConfigured);
    } catch {
      groqOnline = false;
    }

    if (groqOnline) {
      statusPill.className = 'tag tag-emerald';
      statusPill.textContent = 'Groq AI Engine Connected';
      setMode('ai');
    } else {
      statusPill.className = 'tag tag-amber';
      statusPill.textContent = 'Offline Curated Mode';
      setMode('curated');
    }
  }

  initQuizStudio();
});
