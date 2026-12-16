# CYBER SHIELD — Digital Safety & Groq AI Cybersecurity Training Platform

**Live Production App:** https://cyber-shield-ashy.vercel.app  
**GitHub Repository:** https://github.com/Jassie-Dot/cyber-shield  

**CYBER SHIELD** is a full-stack cybersecurity awareness, scam-detection, and interactive learning platform built as a **B.Tech IT Training Project** by **Harleen Kaur, Ishita, and Harsimran Kaur**. It pairs zero-storage, browser-side defensive utilities with a **Groq LLM-powered AI Quiz Studio & Scam Simulator**, backed by zero-dependency Node.js / Vercel Serverless Functions.

---

## Key Features & Modules

### 1. Home & Interactive Workbench (`index.html`)
- **Obsidian & Luminous Emerald Design System** with a persistent **Dark / Light Theme Toggle** (`localStorage` key `cybershield_theme_v1`).
- **Interactive Hero Security Workbench** with 3 live preview tabs:
  - **URL Anatomy**: Demonstrates subdomain spoofing vs. true root domains.
  - **UPI Trap**: Explains the Golden Rule of UPI (*receiving money never requires a PIN or QR scan*).
  - **Groq AI**: Highlights dynamic MCQ generation, tutor coaching, and message scanning.
- **Visual Bento Threat Grid** linking directly to specific threat playbooks.
- **Tap-to-Reveal Scam Flip Cards** covering smishing, fake helpline calls, guaranteed-profit investment groups, and pay-to-work task scams.
- **Verified Breach Metrics** citing Verizon DBIR findings (`68%` human element, `81%` credential-related breaches) and India's `1930` National Cybercrime Helpline.

### 2. AI Quiz Studio (`quiz.html`, `js/quiz.js`)
- **Dual Assessment Engine**:
  - **Groq AI Studio** (default when backend `/api/health` reports `groqConfigured: true`): Generates fresh, non-repeating, scenario-based cybersecurity MCQs on demand.
  - **Curated Practice Bank (12 Questions)**: Built-in offline fallback bank filterable by `all`, `beginner`, `intermediate`, and `advanced`.
- **Configurable AI Parameters**:
  - **Focus Topics**: Mixed Cybersecurity, Phishing & Smishing, UPI & Digital Payment Fraud, Passwords & 2FA, Malware & Ransomware, Social Engineering & Deepfake Scams, Safe Browsing & Public Wi-Fi, or any **Custom Topic** (also accepts `?topic=...` query links from `threats.html`).
  - **Difficulty Levels**: `beginner`, `intermediate`, `advanced`.
  - **Question Counts**: `5`, `8`, or `10` questions (API accepts `3–10`).
  - **Groq Model Selector** (with automatic model fallback in `lib/groq.js`):
    - `openai/gpt-oss-20b` — GPT-OSS 20B (Ultra-Fast, default)
    - `openai/gpt-oss-120b` — GPT-OSS 120B (Deep Reasoning)
    - `qwen/qwen3.8-27b` — Qwen 3.8 27B (Balanced)
- **Interactive Learning Experience**:
  - **Groq Cyber Tutor**: Ask follow-up questions after any answered item to receive a tailored explanation, attacker-psychology breakdown, and rule of thumb.
  - **Post-Quiz AI Study Plan**: Generates personalized strengths, focus areas, and next-step recommendations based on missed topics.
  - **Streak Counter, Keyboard Shortcuts** (`1`–`4` to select an option, `Enter` for next question), **Missed-Question Review**, and `LocalStorage` attempt history (`cybershield_quiz_history_v2`).

### 3. Phishing Simulator & AI Message Scanner (`quiz.html#simulator`, `js/simulator.js`)
- **Training Deck**: Classify realistic simulated SMS, email, and WhatsApp scenarios as **Legitimate** or **Suspicious / Scam**, with indicator breakdowns and safe response guidance.
- **On-Demand AI Scenario Generator** (`+ AI Scenario`): Calls Groq to synthesize new scam or legitimate training examples dynamically.
- **Live AI Message Scanner**: Paste any suspicious SMS, email, or chat message to receive a `0–100` risk score, verdict (`High Risk Scam` / `Suspicious` / `Likely Legitimate`), primary manipulation tactic, specific red flags, and recommended safe action.

### 4. Security Toolkit (`toolkit.html`)
All three tools run **100% client-side in the browser**:
1. **Password Entropy & Strength Auditor** (`js/password.js`):
   - Runs strictly in memory — passwords are never transmitted or persisted.
   - Computes character count, bit entropy, 4-segment strength tier (`Weak`, `Moderate`, `Strong`, `Very Strong`), and estimated offline GPU brute-force crack time.
   - Includes a cryptographically random (`crypto.getRandomValues`) **Passphrase Generator** and copy button.
2. **Suspicious URL & Domain Anatomy Checker** (`js/url-checker.js`):
   - Visualizes **Protocol**, **Subdomain**, **True Root Domain**, and **Path**.
   - Flags unencrypted `http://`, raw IPv4/IPv6 hosts, URL shorteners (`bit.ly`, `tinyurl.com`, etc.), excessive subdomain nesting, `@` host-masking, Punycode (`xn--`), multi-hyphen spoofing, abused TLDs (`.xyz`, `.tk`, etc.), and urgency keywords.
3. **Personal Cyber Hygiene Checklist** (`js/checklist.js`):
   - 8 essential security habits persisted in `LocalStorage` (`cybershield_safety_checklist_v1`) with real-time posture percentage.

### 5. Cyber Threats Library (`threats.html`, `js/threats.js`)
- Searchable and filterable catalog (`All`, `Critical`, `Financial & UPI`, `Social & Identity`, `Malware`) of **11 detailed threat playbooks**:
  1. Phishing Attacks
  2. Ransomware
  3. Malware (Viruses, Trojans & Spyware)
  4. Identity Theft
  5. Social Engineering
  6. UPI & Payment Fraud
  7. Fake Customer Support Scams
  8. Online Investment Scams
  9. Fake Job & Recruitment Scams
  10. OTP Fraud
  11. Social Media Account Hacking
- Each expandable card details realistic examples, warning signs, attack mechanics, prevention methods, immediate victim recovery steps, and a direct *"Practice in AI Quiz →"* deep link.

### 6. Concept Flashcards (`flashcards.html`, `js/flashcards.js`)
- 10-card interactive 3D flip deck covering core terms (`Phishing`, `Malware`, `Ransomware`, `Firewall`, `Encryption`, `VPN`, `2FA`, `Brute-Force Attack`, `Social Engineering`, `Digital Footprint`).
- Supports **Shuffle**, **Topic Quick-Jump**, **Mark Mastered** tracking (`cybershield_flashcards_mastered_v1`), and keyboard shortcuts (`Space`/`Enter` to flip, `←`/`→` to navigate).

### 7. Report Cybercrime & Golden Hour Guide (`report.html`)
- Direct links to India's **National Cybercrime Helpline (`1930`)** and **`cybercrime.gov.in`**.
- 3-step Golden Hour emergency response protocol and an interactive **Evidence Preservation Checklist** (UTR/RRN IDs, screenshots, phishing URLs, bank statement PDFs).
- Fake *"Recovery Agent"* scam warning and international reporting portals (FBI IC3, FTC, UK Action Fraud, INTERPOL).

### 8. About & Architecture (`about.html`)
- Documents project objectives, target audience, technical stack, and the distinction between defensive security layers and cybercrime categories.

---

## Tech Stack & Design System

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Semantic HTML5, CSS3 (Custom Properties, Grid, Flexbox, 3D Transforms), Vanilla ES6+ JavaScript |
| **Theme & Typography** | Obsidian (`#07090C`) + Emerald (`#10B981` / `#34D399`) + Amber (`#F59E0B`), Light Mode (`#F7F8FA`), `Plus Jakarta Sans`, `Instrument Serif`, `JetBrains Mono` |
| **Local Backend** | Zero-dependency Node.js HTTP server (`server.js`) with built-in `.env` loader |
| **Production Backend** | Vercel Serverless Functions (`api/health.js`, `api/groq/*.js`) sharing `lib/groq.js` |
| **AI Provider** | Groq Chat Completions API (`https://api.groq.com/openai/v1/chat/completions`) with strict JSON schema output & automatic model fallback |
| **Persistence** | Browser `LocalStorage` for theme, quiz history, checklist progress, and mastered flashcards |

---

## Project Structure

```text
cyber_shield/
├── api/                         # Vercel Serverless Function entry points
│   ├── health.js                # GET  /api/health
│   └── groq/
│       ├── quiz.js              # POST /api/groq/quiz
│       ├── explain.js           # POST /api/groq/explain
│       ├── study-plan.js        # POST /api/groq/study-plan
│       └── simulator.js         # POST /api/groq/simulator
├── lib/
│   ├── groq.js                  # Shared Groq API client, JSON extractor & sanitizers
│   └── vercel-handler.js        # Shared Vercel request/response adapter
├── css/
│   └── style.css                # Obsidian & Emerald + Alabaster Light Mode design system
├── js/
│   ├── main.js                  # Theme toggle, mobile nav, hero console tabs, scroll reveal
│   ├── quiz.js                  # Groq AI Quiz Studio, AI Tutor, Study Plan & offline fallback
│   ├── simulator.js             # Scam Training Deck, AI Scenario Generator & Message Scanner
│   ├── threats.js               # 11 searchable/filterable threat playbooks
│   ├── password.js              # Password entropy auditor, crack-time estimator & generator
│   ├── url-checker.js           # URL anatomy parser & heuristic phishing analyzer
│   ├── checklist.js             # LocalStorage cyber hygiene checklist
│   ├── flashcards.js            # Interactive 3D flashcards with mastery tracking
│   └── hero-canvas.js           # Legacy canvas script (preserved)
├── images/                      # Curated local photography assets
│   ├── hero-visual.jpg
│   ├── threat-phishing.jpg
│   ├── threat-upi.jpg
│   ├── threat-ransomware.jpg
│   ├── ai-quiz.jpg
│   ├── about-infra.jpg
│   └── toolkit-banner.jpg
├── index.html                   # Home page
├── about.html                   # Project overview & security taxonomy
├── threats.html                 # Cyber Threats Library
├── toolkit.html                 # Password, URL & Checklist Toolkit
├── quiz.html                    # AI Quiz Studio & Scam Simulator
├── flashcards.html              # Cybersecurity Flashcards
├── report.html                  # Cybercrime Reporting & Evidence Checklist
├── password_guide.html          # Legacy redirect to toolkit.html
├── server.js                    # Local Node.js dev server (zero npm dependencies)
├── vercel.json                  # Vercel static + Serverless Function configuration
├── package.json                 # Project metadata & npm start/dev scripts
├── .env.example                 # Template for GROQ_API_KEY and PORT
└── .gitignore                   # Excludes .env, .vercel, node_modules, OS & scratch files
```

---

## API Reference

All API routes are served identically by `server.js` locally and `api/` on Vercel:

| Endpoint | Method | Purpose | Request Body |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Verifies server readiness & Groq key status | — |
| `/api/groq/quiz` | `POST` | Generates `3–10` validated MCQ scenarios | `{ topic, difficulty, count, model, avoidQuestions }` |
| `/api/groq/explain` | `POST` | AI Cyber Tutor explanation / follow-up coaching | `{ question, options, selectedIndex, correctIndex, userPrompt, model }` |
| `/api/groq/study-plan` | `POST` | Post-quiz personalized coaching debrief | `{ score, total, missedTopics, difficulty, model }` |
| `/api/groq/simulator` | `POST` | Generates a scam scenario or scans pasted text | `{ mode: "generate" \| "analyze", message?, isScam?, model }` |

---

## Local Development Setup

### Prerequisites
- **Node.js 20+** (uses native `fetch` — tested on Node v24; zero `npm install` packages required).
- A **Groq API Key** (optional for offline curated mode, required for live AI features).

### Steps
1. **Clone the repository**
   ```bash
   git clone https://github.com/Jassie-Dot/cyber-shield.git
   cd cyber-shield
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and add your Groq API key:
   ```bash
   cp .env.example .env
   ```
   `.env`:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   PORT=3000
   ```

3. **Start the local server**
   ```bash
   npm start
   ```
   Open **http://localhost:3000** in your browser.

---

## Vercel Deployment Guide

The repository is pre-configured for zero-build-step deployment on Vercel:
1. `vercel.json` sets `"framework": null` so static files (`index.html`, `css/`, `js/`, `images/`) are served from the CDN root while `api/**/*.js` deploys as Node.js Serverless Functions with a 30s `maxDuration`.
2. Connect `Jassie-Dot/cyber-shield` to a Vercel project.
3. Add `GROQ_API_KEY` under **Project Settings → Environment Variables** (`Production`, `Preview`, and `Development`).
4. Every push to `main` automatically deploys to production.

---

## Security & Privacy Practices
- **No Secrets in Git**: `GROQ_API_KEY` is stored strictly in `.env` (local, gitignored) and encrypted Vercel Environment Variables. All Groq API calls are proxied server-side.
- **Zero-Transmission Password Auditing**: The Password Strength Checker evaluates entropy and crack-time exclusively in browser memory.
- **XSS-Safe Rendering**: Dynamic AI outputs rendered into the DOM are HTML-escaped (`escapeHtml` / `escapeSimHtml`) before insertion.
- **Educational Simulation Safety**: Simulated scam scenarios use synthetic placeholder domains/numbers; all heuristic URL checks run locally without external tracking.

---

## Project Team
**B.Tech IT Training Project**  
- **Harleen Kaur**
- **Ishita**
- **Harsimran Kaur**
