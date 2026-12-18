/**
 * CYBER SHIELD — Shared Groq AI Service Module
 * Used by both local Node server (server.js) and Vercel Serverless Functions (api/*).
 */

const { getSafeBrowsingApiKey } = require('./safe-browsing');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const ALLOWED_MODELS = [
  { id: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B (Ultra-Fast)' },
  { id: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B (Deep Reasoning)' },
  { id: 'qwen/qwen3.8-27b', label: 'Qwen 3.8 27B (Balanced)' }
];

const DEFAULT_MODEL = 'openai/gpt-oss-20b';

function getGroqApiKey() {
  return process.env.GROQ_API_KEY || '';
}

function getHealthPayload() {
  return {
    ok: true,
    service: 'CYBER SHIELD API',
    groqConfigured: Boolean(getGroqApiKey()),
    safeBrowsingConfigured: Boolean(getSafeBrowsingApiKey()),
    defaultModel: DEFAULT_MODEL,
    models: ALLOWED_MODELS
  };
}

function resolveModel(requested) {
  const valid = ALLOWED_MODELS.some((m) => m.id === requested);
  return valid ? requested : DEFAULT_MODEL;
}

function extractJsonObject(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty model response');
  }
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Model did not return valid JSON');
  }
}

async function callGroqJson({ model, systemPrompt, userPrompt, temperature = 0.55, maxTokens = 4096 }) {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new Error('GROQ_API_KEY environment variable is not configured');
  }

  const primary = resolveModel(model);
  const candidates = [primary, ...ALLOWED_MODELS.map((m) => m.id).filter((id) => id !== primary)];
  let lastError = null;

  for (const candidateModel of candidates) {
    try {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: candidateModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          response_format: { type: 'json_object' },
          temperature,
          max_completion_tokens: maxTokens
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message || `Groq HTTP ${response.status}`);
      }

      const content = data?.choices?.[0]?.message?.content;
      const parsed = extractJsonObject(content);
      return {
        parsed,
        modelUsed: data?.model || candidateModel,
        usage: data?.usage || null
      };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Failed to reach Groq API');
}

function sanitizeQuestions(rawQuestions, fallbackTopic, fallbackDifficulty) {
  if (!Array.isArray(rawQuestions)) return [];
  return rawQuestions
    .map((item) => {
      const options = Array.isArray(item?.options)
        ? item.options.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 4)
        : [];
      const correctIdx = Number(item?.correct);
      if (!item?.q || options.length !== 4 || !Number.isInteger(correctIdx) || correctIdx < 0 || correctIdx > 3) {
        return null;
      }
      return {
        topic: String(item.topic || fallbackTopic || 'Cybersecurity').trim(),
        difficulty: ['beginner', 'intermediate', 'advanced'].includes(String(item.difficulty).toLowerCase())
          ? String(item.difficulty).toLowerCase()
          : fallbackDifficulty,
        attackVector: String(item.attackVector || 'Digital Hygiene').trim(),
        q: String(item.q).trim(),
        options,
        correct: correctIdx,
        explanation: String(item.explanation || 'Always verify requests independently before acting.').trim(),
        proTip: String(item.proTip || 'Pause when pressured with urgency, and verify through official apps.').trim()
      };
    })
    .filter(Boolean);
}

async function handleQuizGeneration(body = {}) {
  const topic = String(body.topic || 'Mixed Cybersecurity & Digital Safety').slice(0, 100);
  const difficulty = ['beginner', 'intermediate', 'advanced'].includes(body.difficulty)
    ? body.difficulty
    : 'intermediate';
  const count = Math.min(10, Math.max(3, Number(body.count) || 5));
  const avoidList = Array.isArray(body.avoidQuestions)
    ? body.avoidQuestions.slice(0, 8).map((q) => String(q).slice(0, 120))
    : [];

  const systemPrompt = `You are a senior cybersecurity educator creating realistic scenario-based assessment questions for Cyber Shield, covering global threats and India-specific digital safety (UPI, Aadhaar/PAN KYC scams, 1930 helpline, SIM swaps, phishing, ransomware, 2FA, AI/deepfake scams).
Always respond ONLY with a valid JSON object matching this exact schema:
{
  "questions": [
    {
      "topic": "Short topic label",
      "difficulty": "beginner | intermediate | advanced",
      "attackVector": "2-4 word attack/defense vector",
      "q": "Clear, realistic question prompt (1-3 sentences)",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": 0,
      "explanation": "Concise 2-sentence explanation of why the answer is right and why the trap fails.",
      "proTip": "One actionable real-world habit to remember."
    }
  ]
}
Ensure "correct" is an integer 0..3, all 4 options are plausible and distinct, and vary the position of the correct option across questions.`;

  const userPrompt = `Generate exactly ${count} unique multiple-choice cybersecurity questions.
Target Topic: ${topic}
Difficulty Level: ${difficulty}
${avoidList.length ? `Do not repeat scenarios similar to: ${avoidList.join(' | ')}` : ''}
Make every scenario practical, modern, accurate, and educational.`;

  const { parsed, modelUsed, usage } = await callGroqJson({
    model: body.model,
    systemPrompt,
    userPrompt,
    temperature: 0.65,
    maxTokens: 4096
  });

  const questions = sanitizeQuestions(parsed.questions, topic, difficulty);
  if (questions.length === 0) {
    throw new Error('Groq returned no valid quiz questions');
  }

  return { questions, modelUsed, usage };
}

async function handleExplain(body = {}) {
  const question = String(body.question || '').slice(0, 600);
  const options = Array.isArray(body.options) ? body.options.slice(0, 4).map(String) : [];
  const selected = options[Number(body.selectedIndex)] || 'None';
  const correct = options[Number(body.correctIndex)] || 'Unknown';
  const followUp = String(body.userPrompt || '').slice(0, 400);

  const systemPrompt = `You are the Cyber Shield AI Tutor powered by Groq. Give crisp, practical, encouraging cybersecurity coaching without jargon overload.
Return ONLY a valid JSON object:
{
  "summary": "2-3 sentences directly answering the learner's question or explaining why the correct choice protects them.",
  "whyMistakeHappens": "1-2 sentences explaining the attacker psychology or technical trap behind wrong choices.",
  "actionRule": "One memorable rule-of-thumb sentence."
}`;

  const userPrompt = `Question: ${question}
Options: ${options.map((o, i) => `[${i}] ${o}`).join(' | ')}
User selected: ${selected}
Correct answer: ${correct}
${followUp ? `Learner's follow-up question: ${followUp}` : 'Explain clearly why the correct option is safest and how to spot this in real life.'}`;

  const { parsed, modelUsed } = await callGroqJson({
    model: body.model,
    systemPrompt,
    userPrompt,
    temperature: 0.4,
    maxTokens: 1200
  });

  return {
    summary: String(parsed.summary || '').trim(),
    whyMistakeHappens: String(parsed.whyMistakeHappens || '').trim(),
    actionRule: String(parsed.actionRule || '').trim(),
    modelUsed
  };
}

async function handleStudyPlan(body = {}) {
  const score = Number(body.score) || 0;
  const total = Number(body.total) || 1;
  const missedTopics = Array.isArray(body.missedTopics) ? body.missedTopics.slice(0, 10).map(String) : [];
  const difficulty = String(body.difficulty || 'mixed');

  const systemPrompt = `You are a cybersecurity training mentor. Produce a concise, constructive post-quiz coaching debrief.
Return ONLY valid JSON:
{
  "headline": "Short 4-7 word assessment title",
  "strengths": "1-2 sentences on what the learner demonstrated.",
  "focusAreas": ["Actionable item 1", "Actionable item 2", "Actionable item 3"],
  "nextChallenge": "1 sentence recommending what module or difficulty to try next."
}`;

  const userPrompt = `Score: ${score}/${total} (${Math.round((score / total) * 100)}%)
Difficulty: ${difficulty}
Missed topics: ${missedTopics.length ? missedTopics.join(', ') : 'None — perfect score!'}`;

  const { parsed, modelUsed } = await callGroqJson({
    model: body.model,
    systemPrompt,
    userPrompt,
    temperature: 0.45,
    maxTokens: 1000
  });

  return { ...parsed, modelUsed };
}

async function handleSimulator(body = {}) {
  const mode = body.mode === 'analyze' ? 'analyze' : 'generate';

  if (mode === 'analyze') {
    const messageText = String(body.message || '').trim().slice(0, 2500);
    if (!messageText) {
      throw new Error('Please paste a message or email to inspect.');
    }

    const systemPrompt = `You are a cybersecurity threat analyst inspecting a user-submitted SMS, email, or chat message for phishing, UPI/financial fraud, impersonation, or social engineering.
Return ONLY valid JSON:
{
  "verdict": "High Risk Scam | Suspicious | Likely Legitimate",
  "riskScore": 85,
  "tactic": "Primary manipulation tactic (e.g., Urgency & Spoofed Domain)",
  "summary": "2-sentence plain-language assessment.",
  "redFlags": ["Specific signal 1", "Specific signal 2"],
  "safeAction": "Clear recommended next step for the user."
}`;

    const userPrompt = `Analyze this message for scam or phishing indicators:\n\n${messageText}`;
    const { parsed, modelUsed } = await callGroqJson({
      model: body.model,
      systemPrompt,
      userPrompt,
      temperature: 0.3,
      maxTokens: 1200
    });

    return {
      verdict: String(parsed.verdict || 'Suspicious'),
      riskScore: Math.min(100, Math.max(0, Number(parsed.riskScore) || 50)),
      tactic: String(parsed.tactic || 'Social Engineering'),
      summary: String(parsed.summary || ''),
      redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags.slice(0, 5).map(String) : [],
      safeAction: String(parsed.safeAction || ''),
      modelUsed
    };
  }

  const wantScam = typeof body.isScam === 'boolean' ? body.isScam : Math.random() > 0.3;
  const systemPrompt = `You generate realistic cybersecurity awareness training scenarios for "Can You Spot the Scam?". Never use real personal phone numbers or real active phishing links—use synthetic placeholder domains/numbers.
Return ONLY valid JSON:
{
  "channel": "Channel: SMS | Email | WhatsApp",
  "sender": "From: ...",
  "subject": "Subject: ...",
  "content": "Realistic message body (2-5 lines)",
  "isScam": true,
  "explanation": "2-sentence breakdown of why this is a scam or legitimate.",
  "signs": ["Indicator 1", "Indicator 2", "Indicator 3"],
  "safeResponse": "What the user should do next."
}`;

  const userPrompt = `Create 1 realistic ${wantScam ? 'SCAM / PHISHING' : 'LEGITIMATE'} training message scenario. Make sure isScam is ${wantScam}.`;

  const { parsed, modelUsed } = await callGroqJson({
    model: body.model,
    systemPrompt,
    userPrompt,
    temperature: 0.75,
    maxTokens: 1200
  });

  return {
    scenario: {
      channel: String(parsed.channel || 'Channel: Email'),
      sender: String(parsed.sender || 'From: notice@example-service.test'),
      subject: String(parsed.subject || 'Subject: Account Notice'),
      content: String(parsed.content || ''),
      isScam: Boolean(parsed.isScam),
      explanation: String(parsed.explanation || ''),
      signs: Array.isArray(parsed.signs) ? parsed.signs.slice(0, 4).map(String) : [],
      safeResponse: String(parsed.safeResponse || ''),
      aiGenerated: true
    },
    modelUsed
  };
}

module.exports = {
  getHealthPayload,
  handleQuizGeneration,
  handleExplain,
  handleStudyPlan,
  handleSimulator
};
