/**
 * CYBER SHIELD — Interactive Flashcards Deck with Mastery Tracking
 */

const FLASHCARDS_DATA = [
  {
    category: 'Threat',
    term: 'Phishing',
    definition: 'A deceptive email, text message, or phone call that impersonates a trusted organization (like a bank or courier) to trick you into revealing passwords, OTPs, or card details.',
    tip: 'Key habit: Always check the sender’s real domain and open official apps directly instead of clicking message links.'
  },
  {
    category: 'Threat',
    term: 'Malware',
    definition: 'Short for "malicious software"—programs such as viruses, trojans, and spyware designed to damage devices, steal data, or secretly monitor user activity.',
    tip: 'Key habit: Install apps only from official stores and keep your OS updated.'
  },
  {
    category: 'Threat',
    term: 'Ransomware',
    definition: 'A type of malware that encrypts (locks) your personal or business files and demands a ransom payment in exchange for restoring access.',
    tip: 'Key habit: Keep regular offline or cloud backups so attackers cannot hold your data hostage.'
  },
  {
    category: 'Defense',
    term: 'Firewall',
    definition: 'A network security barrier (hardware or software) that monitors incoming and outgoing traffic and blocks unauthorized connections based on security rules.',
    tip: 'Key habit: Keep your operating system’s built-in firewall enabled at all times.'
  },
  {
    category: 'Defense',
    term: 'Encryption',
    definition: 'The process of scrambling readable data into an unreadable coded format so only authorized users with the correct key can decode and read it.',
    tip: 'Key habit: Look for HTTPS on websites and enable device encryption on phones and laptops.'
  },
  {
    category: 'Defense',
    term: 'VPN (Virtual Private Network)',
    definition: 'A tool that creates an encrypted tunnel between your device and a remote server, protecting your internet traffic from eavesdropping on untrusted networks.',
    tip: 'Key habit: Avoid banking on public Wi-Fi, or use a trusted VPN if you must connect.'
  },
  {
    category: 'Authentication',
    term: 'Two-Factor Authentication (2FA)',
    definition: 'An extra security layer requiring two forms of verification—something you know (password) plus something you have (authenticator app code or security key).',
    tip: 'Key habit: Prefer authenticator apps over SMS 2FA where available.'
  },
  {
    category: 'Attack Method',
    term: 'Brute-Force Attack',
    definition: 'An automated trial-and-error attack where software rapidly guesses thousands or millions of password combinations until it finds the right one.',
    tip: 'Key habit: Use 12+ character passphrases so automated guessing becomes practically impossible.'
  },
  {
    category: 'Attack Method',
    term: 'Social Engineering',
    definition: 'Manipulating people psychologically—using urgency, fear, authority, or trust—so they willingly hand over confidential information or bypass security rules.',
    tip: 'Key habit: Pause whenever someone pressures you to act immediately; verify independently.'
  },
  {
    category: 'Privacy',
    term: 'Digital Footprint',
    definition: 'The trail of data you leave behind online—including social media posts, photos, comments, search history, and app permissions.',
    tip: 'Key habit: Limit public personal details (like birthdates and pet names) that scammers use to guess security questions.'
  }
];

const MASTERED_STORAGE_KEY = 'cybershield_flashcards_mastered_v1';

document.addEventListener('DOMContentLoaded', () => {
  const cardEl = document.getElementById('fc-card');
  const categoryEl = document.getElementById('fc-category');
  const termEl = document.getElementById('fc-term');
  const defEl = document.getElementById('fc-definition');
  const tipEl = document.getElementById('fc-tip');
  const progressText = document.getElementById('fc-progress-text');
  const masteredCountEl = document.getElementById('fc-mastered-count');
  const progressFill = document.getElementById('fc-progress-fill');
  const prevBtn = document.getElementById('fc-prev');
  const nextBtn = document.getElementById('fc-next');
  const flipBtn = document.getElementById('fc-flip-btn');
  const shuffleBtn = document.getElementById('fc-shuffle');
  const masterBtn = document.getElementById('fc-master-btn');
  const topicPills = document.getElementById('fc-topic-pills');

  if (!cardEl) return;

  let deck = [...FLASHCARDS_DATA];
  let current = 0;

  function loadMastered() {
    try {
      return new Set(JSON.parse(localStorage.getItem(MASTERED_STORAGE_KEY)) || []);
    } catch {
      return new Set();
    }
  }

  function saveMastered(set) {
    localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify([...set]));
  }

  function renderCard() {
    const item = deck[current];
    const mastered = loadMastered();
    const isMastered = mastered.has(item.term);

    cardEl.classList.remove('flipped');
    categoryEl.textContent = item.category;
    termEl.textContent = item.term;
    defEl.textContent = item.definition;
    tipEl.textContent = item.tip;

    progressText.textContent = `Card ${current + 1} of ${deck.length}`;
    if (masteredCountEl) {
      masteredCountEl.textContent = `${mastered.size} of ${FLASHCARDS_DATA.length} mastered`;
    }
    progressFill.style.width = `${((current + 1) / deck.length) * 100}%`;

    if (masterBtn) {
      masterBtn.textContent = isMastered ? 'Mastered ✓' : 'Mark Mastered';
      masterBtn.className = isMastered ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm';
    }

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === deck.length - 1;

    renderTopicPills(mastered);
  }

  function renderTopicPills(mastered) {
    topicPills.innerHTML = deck.map((item, idx) => `
      <button type="button" class="filter-pill ${idx === current ? 'active' : ''}" data-idx="${idx}">
        ${mastered.has(item.term) ? '✓ ' : ''}${item.term}
      </button>
    `).join('');

    topicPills.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        current = Number(btn.getAttribute('data-idx'));
        renderCard();
      });
    });
  }

  function toggleFlip() {
    cardEl.classList.toggle('flipped');
  }

  cardEl.addEventListener('click', toggleFlip);
  flipBtn.addEventListener('click', toggleFlip);

  masterBtn?.addEventListener('click', () => {
    const mastered = loadMastered();
    const term = deck[current].term;
    if (mastered.has(term)) mastered.delete(term);
    else mastered.add(term);
    saveMastered(mastered);
    renderCard();
  });

  document.addEventListener('keydown', (e) => {
    if (document.activeElement?.tagName === 'INPUT') return;
    if (e.key === ' ' || e.key === 'Enter') {
      if (document.activeElement === cardEl || document.activeElement === document.body) {
        e.preventDefault();
        toggleFlip();
      }
    } else if (e.key === 'ArrowLeft' && current > 0) {
      current--;
      renderCard();
    } else if (e.key === 'ArrowRight' && current < deck.length - 1) {
      current++;
      renderCard();
    }
  });

  prevBtn.addEventListener('click', () => {
    if (current > 0) {
      current--;
      renderCard();
    }
  });

  nextBtn.addEventListener('click', () => {
    if (current < deck.length - 1) {
      current++;
      renderCard();
    }
  });

  shuffleBtn.addEventListener('click', () => {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    current = 0;
    renderCard();
  });

  renderCard();
});
