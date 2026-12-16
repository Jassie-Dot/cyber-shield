/**
 * CYBER SHIELD — Interactive Cyber Safety Checklist
 * Persists user completion state in LocalStorage.
 */

const CHECKLIST_ITEMS = [
  { id: '2fa', title: 'Enable two-factor authentication (2FA)', desc: 'Turn on app-based or hardware 2FA for email, banking, and social accounts.' },
  { id: 'unique-pw', title: 'Use unique passwords for every account', desc: 'Avoid reusing passwords across sites; use a trusted password manager.' },
  { id: 'os-update', title: 'Update operating systems & apps', desc: 'Keep your phone, browser, and OS patched against known security bugs.' },
  { id: 'device-sec', title: 'Enable device screen lock & encryption', desc: 'Use a strong PIN/biometric lock and enable Find My Device / BitLocker.' },
  { id: 'suspicious-links', title: 'Pause before clicking links or attachments', desc: 'Verify urgent emails, SMS, and QR codes via official apps before acting.' },
  { id: 'app-perms', title: 'Review app permissions regularly', desc: 'Revoke unnecessary camera, microphone, SMS, and location access.' },
  { id: 'backups', title: 'Back up important files', desc: 'Keep an encrypted cloud or offline backup to stay protected from ransomware.' },
  { id: 'social-sec', title: 'Secure social media privacy settings', desc: 'Hide personal details like birthdates and enable login alerts.' }
];

const CHECKLIST_STORAGE_KEY = 'cybershield_safety_checklist_v1';

document.addEventListener('DOMContentLoaded', () => {
  const listEl = document.getElementById('checklist-items');
  const pctEl = document.getElementById('checklist-pct');
  const countEl = document.getElementById('checklist-count');
  const progressEl = document.getElementById('checklist-progress');
  const statusEl = document.getElementById('checklist-status');
  const resetBtn = document.getElementById('checklist-reset');

  if (!listEl) return;

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(CHECKLIST_STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function saveState(state) {
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(state));
  }

  function renderChecklist() {
    const state = loadState();
    const completed = CHECKLIST_ITEMS.filter((item) => Boolean(state[item.id])).length;
    const pct = Math.round((completed / CHECKLIST_ITEMS.length) * 100);

    pctEl.textContent = `${pct}%`;
    countEl.textContent = `${completed} of ${CHECKLIST_ITEMS.length} completed`;
    progressEl.style.width = `${pct}%`;

    if (pct === 100) {
      statusEl.textContent = 'Excellent! All core cyber safety habits are active.';
      statusEl.style.color = 'var(--success)';
    } else if (pct >= 50) {
      statusEl.textContent = 'Good progress! Complete the remaining items to strengthen your defense.';
      statusEl.style.color = 'var(--accent-primary)';
    } else {
      statusEl.textContent = 'Start checking off items to build your defense posture.';
      statusEl.style.color = 'var(--text-muted)';
    }

    listEl.innerHTML = CHECKLIST_ITEMS.map((item) => {
      const checked = Boolean(state[item.id]);
      return `
        <label class="check-item ${checked ? 'checked' : ''}">
          <input type="checkbox" data-id="${item.id}" ${checked ? 'checked' : ''}>
          <div>
            <strong style="display: block; font-size: 15px;">${item.title}</strong>
            <span style="font-size: 13.5px; color: var(--text-muted);">${item.desc}</span>
          </div>
        </label>
      `;
    }).join('');

    listEl.querySelectorAll('input[type="checkbox"]').forEach((box) => {
      box.addEventListener('change', (e) => {
        const currentState = loadState();
        currentState[e.target.getAttribute('data-id')] = e.target.checked;
        saveState(currentState);
        renderChecklist();
      });
    });
  }

  resetBtn?.addEventListener('click', () => {
    localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    renderChecklist();
  });

  renderChecklist();
});

