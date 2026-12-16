/**
 * CYBER SHIELD — Password Entropy Auditor & Passphrase Generator
 * Runs 100% in browser memory. Never transmits or stores passwords.
 */

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('pw-input');
  const toggleBtn = document.getElementById('pw-toggle');
  const clearBtn = document.getElementById('pw-clear');
  const genBtn = document.getElementById('pw-generate');
  const copyBtn = document.getElementById('pw-copy');
  const segments = document.querySelectorAll('.pw-segment');
  const strengthLabel = document.getElementById('pw-strength-label');
  const crackTimeEl = document.getElementById('pw-crack-time');
  const charCount = document.getElementById('pw-char-count');
  const suggestionText = document.getElementById('pw-suggestion-text');

  if (!input) return;

  const ruleElements = {
    len: document.getElementById('rule-len'),
    upper: document.getElementById('rule-upper'),
    lower: document.getElementById('rule-lower'),
    number: document.getElementById('rule-number'),
    symbol: document.getElementById('rule-symbol'),
    common: document.getElementById('rule-common')
  };

  const commonPasswords = new Set([
    'password', 'password123', '123456', '12345678', '123456789',
    'qwerty', 'abc123', '111111', 'letmein', 'iloveyou', 'admin',
    'welcome', 'india123', 'pass@123', 'admin@123', 'cyber123'
  ]);

  const PASS_WORDS = [
    'Cedar', 'Lantern', 'Quartz', 'Orbit', 'Falcon', 'Harbor',
    'Summit', 'Canyon', 'Cipher', 'Beacon', 'Timber', 'Glacier',
    'Vertex', 'Prism', 'Saffron', 'Compass', 'Granite', 'Signal',
    'Anchor', 'Horizon', 'Cobalt', 'Vector', 'Willow', 'Breeze'
  ];

  function randomInt(max) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }

  genBtn?.addEventListener('click', () => {
    const words = [];
    for (let i = 0; i < 3; i++) {
      words.push(PASS_WORDS[randomInt(PASS_WORDS.length)]);
    }
    const num = 10 + randomInt(89);
    const symbols = '!@#$%&*';
    const sym = symbols[randomInt(symbols.length)];
    const generated = `${words.join('-')}${sym}${num}`;
    input.value = generated;
    input.type = 'text';
    toggleBtn?.setAttribute('aria-label', 'Hide password');
    evaluatePassword(generated);
  });

  copyBtn?.addEventListener('click', async () => {
    if (!input.value) return;
    try {
      await navigator.clipboard.writeText(input.value);
      const orig = copyBtn.textContent;
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = orig; }, 1400);
    } catch {
      // Clipboard unsupported
    }
  });

  toggleBtn?.addEventListener('click', () => {
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    evaluatePassword('');
    input.focus();
  });

  function estimateEntropyBits(pw) {
    if (!pw) return 0;
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
    return Math.round(pw.length * Math.log2(Math.max(pool, 1)));
  }

  function formatCrackTime(bits, isCommon) {
    if (bits === 0) return '—';
    if (isCommon) return 'Instant (leaked list)';
    // Assume 10 billion guesses/sec offline GPU attack
    const seconds = Math.pow(2, bits - 1) / 1e10;
    if (seconds < 1) return '< 1 second';
    if (seconds < 60) return `~${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `~${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `~${Math.round(seconds / 3600)} hours`;
    if (seconds < 31536000) return `~${Math.round(seconds / 86400)} days`;
    const years = seconds / 31536000;
    if (years < 1000) return `~${Math.round(years)} years`;
    if (years < 1e6) return `~${Math.round(years / 1000)}k years`;
    return 'Millions+ years';
  }

  function evaluatePassword(pw) {
    const bits = estimateEntropyBits(pw);
    charCount.textContent = `${pw.length} chars · ${bits} bits`;
    if (copyBtn) copyBtn.style.display = pw.length > 0 ? 'inline-flex' : 'none';

    const checks = {
      len: pw.length >= 12,
      upper: /[A-Z]/.test(pw),
      lower: /[a-z]/.test(pw),
      number: /[0-9]/.test(pw),
      symbol: /[^A-Za-z0-9]/.test(pw),
      common: pw.length > 0 && !commonPasswords.has(pw.toLowerCase())
    };

    Object.entries(checks).forEach(([key, passed]) => {
      const li = ruleElements[key];
      if (!li) return;
      li.classList.toggle('ok', passed);
      li.querySelector('.rule-dot').textContent = passed ? '✓' : '';
    });

    if (pw.length === 0) {
      segments.forEach((s) => { s.style.backgroundColor = 'var(--bg-input)'; s.style.borderColor = 'var(--border)'; });
      strengthLabel.textContent = 'Strength: Waiting for input';
      strengthLabel.style.color = 'var(--text-muted)';
      crackTimeEl.textContent = 'Est. crack time: —';
      suggestionText.textContent = 'Use a 12+ character passphrase combining unrelated words, numbers, and symbols.';
      return;
    }

    let score = Object.values(checks).filter(Boolean).length;
    if (pw.length < 8 || !checks.common) {
      score = Math.min(score, 2);
    }

    let tier = { segs: 1, label: 'Weak', color: 'var(--danger)' };
    if (score >= 6 && bits >= 72) {
      tier = { segs: 4, label: 'Very Strong', color: 'var(--success)' };
    } else if (score >= 5 && bits >= 56) {
      tier = { segs: 3, label: 'Strong', color: 'var(--accent-bright)' };
    } else if (score >= 3) {
      tier = { segs: 2, label: 'Moderate', color: 'var(--warning)' };
    }

    segments.forEach((seg, idx) => {
      if (idx < tier.segs) {
        seg.style.backgroundColor = tier.color;
        seg.style.borderColor = tier.color;
      } else {
        seg.style.backgroundColor = 'var(--bg-input)';
        seg.style.borderColor = 'var(--border)';
      }
    });

    strengthLabel.textContent = `Strength: ${tier.label}`;
    strengthLabel.style.color = tier.color;
    crackTimeEl.textContent = `Est. crack time: ${formatCrackTime(bits, !checks.common)}`;

    const tips = [];
    if (!checks.common) tips.push('Avoid common or leaked passwords.');
    if (!checks.len) tips.push('Extend length to 12–16+ characters.');
    if (!checks.upper) tips.push('Add uppercase letters.');
    if (!checks.lower) tips.push('Add lowercase letters.');
    if (!checks.number) tips.push('Include a digit.');
    if (!checks.symbol) tips.push('Include a special character (!@#$).');

    suggestionText.textContent = tips.length > 0
      ? tips.join(' ')
      : 'Strong structural resilience! Store it in a password manager and never reuse it across sites.';
  }

  input.addEventListener('input', (e) => evaluatePassword(e.target.value));
  evaluatePassword('');
});
