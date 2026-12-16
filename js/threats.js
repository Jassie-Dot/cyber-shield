/**
 * CYBER SHIELD — Cyber Threats Library
 * Renders 11 detailed threat cards with search, category/severity filters,
 * and expandable Read More sections.
 */

const THREATS_DATA = [
  {
    id: 'phishing',
    name: 'Phishing Attacks',
    severity: 'Critical',
    severityClass: 'tag-danger',
    categories: ['critical', 'social'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 6 10-6"/></svg>',
    explanation: 'Deceptive emails, SMS (smishing), or calls (vishing) pretending to be trusted institutions to steal passwords, bank details, or OTPs.',
    example: 'An email reading "Your bank account will be suspended in 2 hours. Click here to complete KYC" linking to a lookalike login page.',
    warningSigns: [
      'Urgent or threatening deadlines demanding immediate action.',
      'Misspelled sender domains (e.g., support@sbi-verify-alert.xyz).',
      'Generic greetings like "Dear Customer" and unexpected links or attachments.'
    ],
    howItWorks: 'Attackers send mass messages with a spoofed brand identity. When a victim clicks the link and enters credentials on the fake site, the attacker captures them in real time.',
    prevention: [
      'Check the actual sender email address and domain URL carefully.',
      'Never click login links in unexpected messages; open the official app or type the URL yourself.',
      'Enable two-factor authentication (2FA) so a stolen password alone is not enough.'
    ],
    victimAction: 'Change the affected password immediately, enable 2FA, notify your bank if financial details were entered, and report to cybercrime.gov.in.'
  },
  {
    id: 'ransomware',
    name: 'Ransomware',
    severity: 'Critical',
    severityClass: 'tag-danger',
    categories: ['critical', 'malware'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>',
    explanation: 'Malicious software that encrypts your personal or work files and demands a ransom payment in exchange for a decryption key.',
    example: 'Opening a fake "Invoice.pdf.exe" email attachment locks all photos and documents on a laptop with a screen demanding cryptocurrency.',
    warningSigns: [
      'Files suddenly changing extensions (e.g., .locked, .enc) and failing to open.',
      'A ransom note file appearing on the desktop.',
      'Unexplained high disk activity or antivirus being disabled.'
    ],
    howItWorks: 'Ransomware enters via malicious attachments, pirated software, or unpatched vulnerabilities, then silently encrypts local and connected drives.',
    prevention: [
      'Maintain regular offline or cloud backups (3-2-1 backup rule).',
      'Keep your operating system and browser updated.',
      'Never download cracked software or run unknown email attachments.'
    ],
    victimAction: 'Disconnect the device from Wi-Fi/network immediately to stop spread, do not pay the ransom (payment does not guarantee recovery), and restore from clean backups.'
  },
  {
    id: 'malware',
    name: 'Malware (Viruses, Trojans & Spyware)',
    severity: 'High',
    severityClass: 'tag-warning',
    categories: ['malware'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
    explanation: 'Any software intentionally designed to damage a device, spy on user activity, steal saved passwords, or display unwanted ads.',
    example: 'Installing a "Free Pro Video Editor" from an unofficial website secretly installs a keylogger that records banking logins.',
    warningSigns: [
      'Sudden battery drain, overheating, or sluggish performance.',
      'Unknown apps appearing on your phone or browser extensions you did not install.',
      'Frequent pop-ups or unexpected data usage.'
    ],
    howItWorks: 'Malware often disguises itself as legitimate apps (Trojans) or piggybacks on bundled installers from untrusted third-party sites.',
    prevention: [
      'Download apps only from official stores (Google Play, Apple App Store, Microsoft Store).',
      'Review app permissions and uninstall unused apps.',
      'Keep built-in security (Windows Defender / Play Protect) active.'
    ],
    victimAction: 'Run a full antivirus scan, uninstall suspicious apps/extensions, change passwords from a different clean device, and monitor bank statements.'
  },
  {
    id: 'identity-theft',
    name: 'Identity Theft',
    severity: 'High',
    severityClass: 'tag-warning',
    categories: ['social'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>',
    explanation: 'When criminals steal personal information (Aadhaar, PAN, phone number, photos, or bank details) to impersonate you or open fraudulent accounts.',
    example: 'A scammer uses leaked ID documents to obtain a SIM card or apply for an instant micro-loan in the victim’s name.',
    warningSigns: [
      'Alerts for loans, credit cards, or SIM activations you never requested.',
      'Sudden loss of mobile network signal (possible SIM swap).',
      'Unfamiliar login notifications on email or government portals.'
    ],
    howItWorks: 'Attackers gather personal data from data breaches, phishing forms, or overshared public profiles to pass basic identity checks.',
    prevention: [
      'Avoid sharing photos of ID cards (Aadhaar, PAN, passport) on social media or unverified apps.',
      'Use Masked Aadhaar when sharing ID copies for non-financial verification.',
      'Check your credit report periodically for unauthorized loans.'
    ],
    victimAction: 'Contact your telecom provider immediately if SIM signal drops, freeze affected bank accounts, file a police/cybercrime.gov.in report, and dispute unauthorized loans.'
  },
  {
    id: 'social-engineering',
    name: 'Social Engineering',
    severity: 'High',
    severityClass: 'tag-warning',
    categories: ['social'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/></svg>',
    explanation: 'Psychological manipulation tactics that exploit trust, fear, greed, or authority to trick people into breaking normal security rules.',
    example: 'A caller poses as a "police officer" or "courier customs official" claiming a parcel with illegal items was found in your name and demands a "settlement fee".',
    warningSigns: [
      'Extreme urgency, threats of arrest, or "digital arrest" video calls.',
      'Requests to keep the conversation secret from family or colleagues.',
      'Asking you to bypass standard verification procedures.'
    ],
    howItWorks: 'Instead of hacking software, attackers research or intimidate the victim so they willingly hand over money, credentials, or access.',
    prevention: [
      'Pause and verify independently using an official phone number.',
      'Remember: real police or courts never conduct "digital arrests" or demand money over video calls.',
      'Discuss unusual urgent requests with a trusted family member before acting.'
    ],
    victimAction: 'Hang up immediately, block the caller, preserve call logs and screenshots, and report the incident on 1930 or cybercrime.gov.in.'
  },
  {
    id: 'upi-fraud',
    name: 'UPI & Payment Fraud',
    severity: 'Critical',
    severityClass: 'tag-danger',
    categories: ['critical', 'financial'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg>',
    explanation: 'Scams targeting UPI and digital wallets through fake collect requests, malicious QR codes, or screen-sharing apps.',
    example: 'A fake buyer on a marketplace sends a QR code saying "Scan and enter your UPI PIN to receive ₹5,000"—which actually debits ₹5,000 from your account.',
    warningSigns: [
      'Being asked to enter your UPI PIN to RECEIVE money.',
      'Receiving a "Collect Request" instead of a direct payment.',
      'Being asked to install AnyDesk, TeamViewer, or QuickSupport during a payment.'
    ],
    howItWorks: 'UPI PINs are ONLY required to send money. Scammers trick victims into approving debit requests or viewing their screen remotely.',
    prevention: [
      'Remember the golden rule: You NEVER need a UPI PIN or QR scan to receive money.',
      'Read the UPI app prompt carefully—check whether it says "Pay" or "Receive".',
      'Never install screen-sharing apps on the instruction of a stranger.'
    ],
    victimAction: 'Call 1930 and your bank immediately with the UPI Transaction ID (UTR/RRN) to request a freeze, then file a complaint at cybercrime.gov.in.'
  },
  {
    id: 'fake-support',
    name: 'Fake Customer Support Scams',
    severity: 'High',
    severityClass: 'tag-warning',
    categories: ['financial', 'social'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>',
    explanation: 'Fraudsters publish fake helpline numbers on search engines, maps, or social media to intercept people seeking bank, airline, or wallet support.',
    example: 'Searching for a courier helpline number leads to a fake number; the "agent" asks you to pay ₹10 via a link to "re-schedule delivery" and steals card details.',
    warningSigns: [
      'Helpline numbers found in unverified blog posts, comments, or sponsored ads.',
      'Support agents asking for your card CVV, PIN, OTP, or remote screen access.',
      'Requests to pay a small "verification fee" to process a refund.'
    ],
    howItWorks: 'Scammers manipulate search listings or Google Maps entries with their own mobile numbers and guide callers into revealing banking credentials.',
    prevention: [
      'Always get customer care numbers only from the official company website or the back of your bank card.',
      'Be cautious of 10-digit personal mobile numbers listed as corporate helplines.',
      'Never share OTPs or remote access with anyone claiming to be support.'
    ],
    victimAction: 'End the call, uninstall any remote-access app immediately, block your card/UPI via your bank app, and dial 1930.'
  },
  {
    id: 'investment-scams',
    name: 'Online Investment Scams',
    severity: 'High',
    severityClass: 'tag-warning',
    categories: ['financial'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V10M18 20V4M6 20v-6"/></svg>',
    explanation: 'Fraudulent trading groups, crypto schemes, or apps promising unusually high, risk-free returns.',
    example: 'Being added to a WhatsApp/Telegram "VIP Stock Tips" group where fake members post profit screenshots, leading you to deposit money into a rigged trading app.',
    warningSigns: [
      'Promises of "guaranteed" or "risk-free" daily/weekly profits.',
      'Pressure to deposit more money to "unlock" or "withdraw" your earnings.',
      'Apps downloaded via APK links instead of official app stores.'
    ],
    howItWorks: 'Victims see fabricated profits on a fake dashboard and may receive a small initial payout to build trust, before being blocked when they invest larger sums.',
    prevention: [
      'Verify that any investment advisor or platform is registered with SEBI (in India) or your national regulator.',
      'Leave unsolicited Telegram/WhatsApp stock or crypto groups immediately.',
      'Remember: no legitimate investment guarantees fixed high returns.'
    ],
    victimAction: 'Stop sending any additional money (including "withdrawal taxes"), save all payment receipts and chat logs, and report on 1930 and cybercrime.gov.in.'
  },
  {
    id: 'job-scams',
    name: 'Fake Job & Recruitment Scams',
    severity: 'Medium',
    severityClass: 'tag-info',
    categories: ['financial', 'social'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>',
    explanation: 'Bogus job offers or part-time "task" schemes that charge upfront fees or lure victims into depositing money for fake commissions.',
    example: 'A WhatsApp message offers ₹2,000/day for liking YouTube videos or reviewing hotels, then asks you to deposit ₹10,000 for "prepaid merchant tasks".',
    warningSigns: [
      'Job offers received unsolicited via WhatsApp/Telegram with no real interview.',
      'Requests for "registration fees", "laptop deposits", or "task recharge".',
      'Recruiters using free Gmail/Yahoo addresses instead of company domains.'
    ],
    howItWorks: 'Scammers pay small amounts for simple initial tasks to gain trust, then require escalating deposits that are never returned.',
    prevention: [
      'Legitimate employers never ask candidates to pay money to get hired or complete tasks.',
      'Verify job openings directly on the company’s official careers page.',
      'Never share bank account access (which could turn you into a money mule).'
    ],
    victimAction: 'Stop all payments immediately, block the recruiters, preserve payment screenshots, and report to 1930 and cybercrime.gov.in.'
  },
  {
    id: 'otp-fraud',
    name: 'OTP Fraud',
    severity: 'Critical',
    severityClass: 'tag-danger',
    categories: ['critical', 'financial'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4M12 16h.01"/></svg>',
    explanation: 'Tricking victims into reading out or forwarding a One-Time Password (OTP) meant to authorize a bank debit, login, or SIM change.',
    example: 'A caller pretending to be from your bank says "We sent a cancellation code to stop a wrong transaction—tell me the 6-digit OTP to cancel it."',
    warningSigns: [
      'Anyone on a phone call or chat asking for an OTP.',
      'SMS messages containing OTPs for actions you did not initiate.',
      'Claims that an OTP is needed to "cancel" a transaction or "receive" a refund.'
    ],
    howItWorks: 'The attacker initiates a real payment or login on your account, then uses a convincing pretext to make you read the SMS code aloud.',
    prevention: [
      'Never share an OTP with anyone—including bank staff, delivery agents (unless verifying a real package at your door), or tech support.',
      'Always read the full SMS text to see what action the OTP is authorizing (e.g., "Debit of ₹25,000").'
    ],
    victimAction: 'Contact your bank immediately to freeze your account/card, call 1930, and file a report at cybercrime.gov.in.'
  },
  {
    id: 'social-hacking',
    name: 'Social Media Account Hacking',
    severity: 'Medium',
    severityClass: 'tag-info',
    categories: ['social'],
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>',
    explanation: 'Unauthorized takeover of Instagram, WhatsApp, or Facebook accounts—often used to scam the victim’s friends and family for money.',
    example: 'A friend’s hacked Instagram account messages you: "Hey, I’m stuck in an emergency, can you UPI me ₹3,000? I’ll return it tonight."',
    warningSigns: [
      'Unexpected password-reset or login-code messages you did not request.',
      'Friends telling you they received strange messages or crypto links from your profile.',
      'Being logged out of WhatsApp or Instagram unexpectedly.'
    ],
    howItWorks: 'Attackers use phishing links ("Vote for me in this contest" or "Copyright violation"), password reuse, or stolen WhatsApp verification codes.',
    prevention: [
      'Enable Two-Step Verification (2FA) on WhatsApp, Instagram, and email.',
      'Never share your 6-digit WhatsApp registration code with anyone—even a friend.',
      'Use a unique password for every social account.'
    ],
    victimAction: 'Use the platform’s official "My account was hacked" recovery flow, warn your contacts not to send money, and report impersonation on cybercrime.gov.in.'
  }
];

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('threats-grid');
  const searchInput = document.getElementById('threat-search');
  const filterButtons = document.querySelectorAll('.filter-pill');
  const countEl = document.getElementById('threat-count');
  const emptyEl = document.getElementById('threats-empty');

  if (!grid) return;

  let activeFilter = 'all';
  let searchQuery = '';

  function renderThreats() {
    const filtered = THREATS_DATA.filter((threat) => {
      const matchesFilter = activeFilter === 'all' || threat.categories.includes(activeFilter);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q ||
        threat.name.toLowerCase().includes(q) ||
        threat.explanation.toLowerCase().includes(q) ||
        threat.example.toLowerCase().includes(q) ||
        threat.warningSigns.some((w) => w.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });

    countEl.textContent = `Showing ${filtered.length} of ${THREATS_DATA.length} threats`;
    emptyEl.style.display = filtered.length === 0 ? 'block' : 'none';

    grid.innerHTML = filtered.map((t) => {
      const sevKey = t.severity.toLowerCase();
      const iconTone = sevKey === 'critical' ? 'danger' : sevKey === 'high' ? 'amber' : '';
      return `
      <article class="card threat-card severity-${sevKey}" id="threat-${t.id}">
        <div class="threat-card-head">
          <div class="card-icon ${iconTone}" style="margin-bottom: 0;">${t.icon}</div>
          <span class="tag ${t.severityClass}" style="margin-bottom: 0;">${t.severity} Risk</span>
        </div>

        <h3 style="margin-top: 14px;">${t.name}</h3>
        <p>${t.explanation}</p>

        <div class="threat-detail-block">
          <h4>Realistic Example</h4>
          <p style="font-size: 13.5px; margin-bottom: 0;">${t.example}</p>
        </div>

        <div class="flex-between mt-2">
          <button
            type="button"
            class="btn btn-ghost btn-sm toggle-threat-btn"
            aria-expanded="false"
            data-target="details-${t.id}"
          >
            Inspect Playbook ↓
          </button>
          <a href="quiz.html?topic=${encodeURIComponent(t.name)}" class="card-footer-link" style="padding-top: 0;">
            Practice in AI Quiz →
          </a>
        </div>

        <div class="threat-details" id="details-${t.id}">
          <div class="threat-detail-block">
            <h4>Common Warning Signs</h4>
            <ul>${t.warningSigns.map((item) => `<li>${item}</li>`).join('')}</ul>
          </div>

          <div class="threat-detail-block">
            <h4>How the Attack Works</h4>
            <p style="margin-bottom: 0;">${t.howItWorks}</p>
          </div>

          <div class="threat-detail-block">
            <h4>Prevention Methods</h4>
            <ul>${t.prevention.map((item) => `<li>${item}</li>`).join('')}</ul>
          </div>

          <div class="threat-detail-block">
            <h4>What to Do If Targeted</h4>
            <p style="margin-bottom: 0; color: var(--text-main);">${t.victimAction}</p>
          </div>
        </div>
      </article>
    `;
    }).join('');

    // Attach expandable toggle listeners
    grid.querySelectorAll('.toggle-threat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('data-target'));
        const isOpen = target.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
        btn.textContent = isOpen
          ? 'Hide Playbook ↑'
          : 'Inspect Playbook ↓';
      });
    });

    // Auto-open if linked directly via hash (#threat-phishing)
    if (window.location.hash && window.location.hash.startsWith('#threat-')) {
      const targetCard = document.querySelector(window.location.hash);
      if (targetCard) {
        const details = targetCard.querySelector('.threat-details');
        const btn = targetCard.querySelector('.toggle-threat-btn');
        if (details && !details.classList.contains('open')) {
          details.classList.add('open');
          btn?.setAttribute('aria-expanded', 'true');
          if (btn) btn.textContent = 'Hide Playbook ↑';
        }
      }
    }
  }

  // Filter pill click handlers
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter');
      renderThreats();
    });
  });

  // Search input handler
  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderThreats();
  });

  renderThreats();
});

