/**
 * CYBER SHIELD — Deepfake Detective 3-Stage Interactive Simulation
 */

window.DeepfakeDetectiveSim = (function () {
  let activeScenarioIndex = 0;
  let currentStage = 1;
  let selectedOptionKey = null;
  let playbackStarted = false;

  const scenarioBarEl = () => document.getElementById('df-scenario-bar');
  const phoneFrameEl = () => document.getElementById('df-phone-frame');
  const stage1BriefEl = () => document.getElementById('df-stage1-brief');
  const stage2El = () => document.getElementById('df-stage2-content');
  const stage3El = () => document.getElementById('df-stage3-content');

  function getScenario() {
    return window.DEEPFAKE_SCENARIOS[activeScenarioIndex];
  }

  function init() {
    renderScenarioBar();
    renderScenario();
  }

  function renderScenarioBar() {
    const bar = scenarioBarEl();
    if (!bar) return;

    if (window.DEEPFAKE_SCENARIOS.length <= 1) {
      bar.style.display = 'none';
      bar.innerHTML = '';
      return;
    }

    bar.style.display = '';

    bar.innerHTML = window.DEEPFAKE_SCENARIOS.map((sc, idx) => {
      const isActive = idx === activeScenarioIndex;
      return `
        <button
          type="button"
          class="df-scenario-pill ${isActive ? 'active' : ''}"
          data-scenario-idx="${idx}"
          role="tab"
          aria-selected="${isActive}"
        >
          <span class="df-scenario-num">${sc.number}</span>
          <span>${sc.shortTitle}</span>
        </button>
      `;
    }).join('');

    bar.querySelectorAll('.df-scenario-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIdx = Number(btn.getAttribute('data-scenario-idx'));
        if (nextIdx === activeScenarioIndex) return;
        activeScenarioIndex = nextIdx;
        currentStage = 1;
        selectedOptionKey = null;
        playbackStarted = false;
        renderScenarioBar();
        renderScenario();
      });
    });
  }

  function setStage(stageNum) {
    currentStage = stageNum;

    document.querySelectorAll('.df-step-pill').forEach((pill) => {
      const step = Number(pill.getAttribute('data-step-indicator'));
      pill.classList.remove('active', 'done');
      if (step === currentStage) pill.classList.add('active');
      else if (step < currentStage) pill.classList.add('done');
    });

    [1, 2, 3].forEach((n) => {
      const panel = document.getElementById(`df-stage-${n}`);
      if (panel) panel.classList.toggle('active', n === currentStage);
    });

    if (currentStage === 3) {
      const revealCard = stage3El();
      if (revealCard) {
        revealCard.classList.remove('glitch-in');
        void revealCard.offsetWidth;
        revealCard.classList.add('glitch-in');
      }
    }
  }

  function renderScenario() {
    renderStage1();
    renderStage2();
    renderStage3();
    setStage(currentStage);
  }

  function revealFollowUpMessages() {
    if (playbackStarted) return;
    playbackStarted = true;
    const bubbles = document.querySelectorAll('#df-chat-thread .df-chat-bubble');
    bubbles.forEach((bubble, idx) => {
      bubble.classList.remove('hidden-before-play');
      setTimeout(() => {
        bubble.classList.add('visible');
      }, 250 + idx * 450);
    });
  }

  function buildMediaHtml(sc) {
    if (sc.mediaType === 'video') {
      return `
        <span class="df-sim-overlay-badge">Fictional AI-Generated Awareness Simulation</span>
        <video id="df-scenario-video" controls playsinline preload="metadata">
          <source src="${sc.videoSrc}" type="video/mp4">
          Your browser does not support HTML5 video playback.
        </video>
      `;
    }

    const isVoice = sc.mediaType === 'mock-voice';
    const bars = [14, 24, 18, 32, 22, 36, 16, 28, 34, 20, 30, 14, 26, 18]
      .map((h) => `<span class="df-wave-bar" style="height:${h}px"></span>`)
      .join('');

    return `
      <span class="df-sim-overlay-badge">Fictional AI-Generated Awareness Simulation</span>
      <div class="df-mock-surface">
        <div class="df-mock-center">
          <div class="df-mock-ring" aria-hidden="true">
            ${
              isVoice
                ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>'
                : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>'
            }
          </div>
          <div class="df-mock-title">${sc.mockTitle}</div>
          <p class="df-mock-caption">${sc.mockCaption}</p>
          ${isVoice ? `<div class="df-waveform" id="df-mock-waveform">${bars}</div>` : ''}
          <div class="df-mock-controls">
            <button type="button" class="df-mock-btn primary" id="df-mock-play-btn">${sc.mockActionLabel}</button>
          </div>
        </div>
        <div id="df-mock-transcript" style="display:none; padding: 8px 10px; border-radius: 8px; background: rgba(255,255,255,0.06); font-size: 12px; color: #E2E8F0; line-height: 1.4;">
          ${sc.mockTranscript}
        </div>
      </div>
    `;
  }

  function renderStage1() {
    const sc = getScenario();
    const phone = phoneFrameEl();
    const brief = stage1BriefEl();
    if (!phone || !brief) return;

    const bubblesHtml = sc.followUpMessages
      .map(
        (msg) => `
          <div class="df-chat-bubble ${playbackStarted ? 'visible' : 'hidden-before-play'}">
            ${msg.text}
            <span class="df-chat-time">${msg.time} · Unread</span>
          </div>
        `
      )
      .join('');

    phone.innerHTML = `
      <div class="df-phone-header">
        <div class="df-sender-meta">
          <div class="df-avatar">${sc.senderInitials}</div>
          <div>
            <div class="df-sender-name">${sc.senderName}</div>
            <div class="df-sender-sub">${sc.senderMeta}</div>
          </div>
        </div>
        <span class="df-urgent-pill">${sc.urgentLabel}</span>
      </div>

      <div class="df-media-stage">
        ${buildMediaHtml(sc)}
      </div>

      <div class="df-chat-thread" id="df-chat-thread">
        ${bubblesHtml}
      </div>
    `;

    brief.innerHTML = `
      <div class="df-brief-meta">
        <span class="tag tag-emerald" style="margin-bottom:0;">Scenario ${sc.number} · ${sc.scamType}</span>
        <span class="tag" style="margin-bottom:0;">${sc.interfaceLabel}</span>
      </div>
      <h2>${sc.briefTitle}</h2>
      <p style="margin-bottom: 16px;">${sc.briefSummary}</p>

      <div class="df-context-card">
        <p><strong>Your task:</strong> ${
          sc.mediaType === 'video'
            ? 'Press play on the simulated video message, watch the follow-up texts appear, and decide how you would respond.'
            : 'Preview the simulated call/message transcript, observe the pressure tactics, and decide how you would respond.'
        }</p>
      </div>

      <button type="button" class="btn btn-primary" id="df-to-stage2-btn">
        Continue to Assessment →
      </button>
    `;

    const videoEl = document.getElementById('df-scenario-video');
    if (videoEl) {
      videoEl.addEventListener('play', revealFollowUpMessages);
    }

    const mockPlayBtn = document.getElementById('df-mock-play-btn');
    if (mockPlayBtn) {
      mockPlayBtn.addEventListener('click', () => {
        const transcript = document.getElementById('df-mock-transcript');
        const waveform = document.getElementById('df-mock-waveform');
        if (transcript) transcript.style.display = 'block';
        if (waveform) waveform.classList.add('playing');
        mockPlayBtn.textContent = 'Simulation Active';
        revealFollowUpMessages();
      });
    }

    document.getElementById('df-to-stage2-btn')?.addEventListener('click', () => {
      if (videoEl && !videoEl.paused) videoEl.pause();
      setStage(2);
    });
  }

  function renderStage2() {
    const sc = getScenario();
    const container = stage2El();
    if (!container) return;

    const answered = selectedOptionKey !== null;
    const isCorrect = selectedOptionKey === sc.correctKey;

    const optionsHtml = sc.options
      .map((opt) => {
        let cls = 'df-option-btn';
        if (answered) {
          if (opt.key === sc.correctKey) cls += ' is-correct';
          else if (opt.key === selectedOptionKey) cls += ' is-wrong';
        }
        return `
          <button type="button" class="${cls}" data-opt-key="${opt.key}" ${answered ? 'disabled' : ''}>
            <span class="df-option-key">${opt.key}</span>
            <span>${opt.text}</span>
          </button>
        `;
      })
      .join('');

    const feedbackHtml = answered
      ? `
        <div class="df-feedback-box ${isCorrect ? '' : 'is-warning'}">
          <p style="margin-bottom: 6px; font-weight: 700; color: var(--text-main);">
            ${isCorrect ? 'Correct Instinct — Independent Verification First' : `Option ${sc.correctKey} is the Safe Choice`}
          </p>
          <p style="margin-bottom: 0; font-size: 14.5px; color: var(--text-main);">
            ${sc.feedback}
          </p>
        </div>
        <button type="button" class="btn btn-primary" id="df-to-stage3-btn">
          Reveal the Scam →
        </button>
      `
      : '';

    container.innerHTML = `
      <span class="tag tag-amber">Stage 2 · Decision Check</span>
      <h2 style="margin-bottom: 8px;">${sc.question}</h2>
      <p style="margin-bottom: 0;">Select one response to lock your choice and see the security breakdown.</p>

      <div class="df-options-list">
        ${optionsHtml}
      </div>

      ${feedbackHtml}
    `;

    if (!answered) {
      container.querySelectorAll('.df-option-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedOptionKey = btn.getAttribute('data-opt-key');
          renderStage2();
        });
      });
    } else {
      document.getElementById('df-to-stage3-btn')?.addEventListener('click', () => {
        setStage(3);
      });
    }
  }

  function renderStage3() {
    const sc = getScenario();
    const container = stage3El();
    if (!container) return;

    const takeawaysHtml = sc.takeaways
      .map(
        (item) => `
          <div class="df-takeaway-item">
            <h3>${item.title}</h3>
            <p>${item.body}</p>
          </div>
        `
      )
      .join('');

    container.innerHTML = `
      <div class="df-reveal-banner">
        <span class="tag tag-danger" style="margin-bottom: 4px;">Stage 3 · Scam Breakdown</span>
        <h2>${sc.revealHeadline}</h2>
        <p style="margin-bottom: 0; font-size: 14.5px;">Scenario ${sc.number}: ${sc.shortTitle} (${sc.scamType})</p>
      </div>

      <div class="df-takeaways-grid">
        ${takeawaysHtml}
      </div>

      <div class="df-mantra-bar">
        <span class="df-mantra-text">STOP. VERIFY. THEN ACT.</span>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <button type="button" class="btn btn-secondary" id="df-replay-btn">Replay Simulation</button>
          <a href="#awareness-lab" class="btn btn-primary">Explore Awareness Lab ↓</a>
        </div>
      </div>
    `;

    document.getElementById('df-replay-btn')?.addEventListener('click', () => {
      currentStage = 1;
      selectedOptionKey = null;
      playbackStarted = false;
      renderScenario();
    });
  }

  return { init };
})();
