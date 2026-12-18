/**
 * CYBER SHIELD — Deepfake Detective & Awareness Lab Data
 * All scenarios, characters, transcripts, and messages are 100% fictional.
 */

window.DEEPFAKE_SCENARIOS = [
  {
    id: 'family-accident',
    number: '01',
    shortTitle: 'Family Accident',
    scamType: 'AI Face & Voice Impersonation',
    interfaceLabel: 'Smartphone Video Message',
    senderName: 'Aarav (Cousin) — Fictional',
    senderInitials: 'AA',
    senderMeta: 'Unknown Number · 9:14 PM',
    urgentLabel: 'Urgent',
    mediaType: 'video',
    videoSrc: '/api/deepfake-video',
    briefTitle: 'Late-Night Video Message From a Relative',
    briefSummary:
      'You receive a sudden video message from an unfamiliar number claiming to be your cousin Aarav after a road accident. Watch the clip and observe how urgency is used to pressure you.',
    followUpMessages: [
      {
        text: 'Doctor is asking for an urgent admission deposit right now.',
        time: '9:15 PM'
      },
      {
        text: 'Please arrange the hospital expenses immediately.',
        time: '9:15 PM'
      }
    ],
    question: 'Would you trust this video?',
    options: [
      { key: 'A', text: 'Yes, it looks completely real.' },
      { key: 'B', text: "No, I would verify the person's identity first." },
      { key: 'C', text: 'I would immediately transfer the money.' }
    ],
    correctKey: 'B',
    feedback:
      "Even realistic-looking videos can be manipulated using AI. Facial expressions, voices, and emotional urgency are not proof of someone's identity.",
    revealHeadline: 'THIS WAS A SIMULATED DEEPFAKE SCAM',
    takeaways: [
      {
        title: '1. Impersonated Identity',
        body: "AI can clone a loved one's face and voice from public social media clips."
      },
      {
        title: '2. Fabricated Emergency',
        body: 'Scammers manufacture medical or legal crises to bypass logical thinking.'
      },
      {
        title: '3. Panic-Driven Payment Trap',
        body: 'Extreme urgency is used to stop you from pausing.'
      },
      {
        title: '4. Independent Verification',
        body: 'Hang up and call the person back on their saved number—or verify with another family member.'
      }
    ]
  }
];

window.DEEPFAKE_LAB_DATA = {
  videoRedFlags: [
    {
      id: 'vf-1',
      label: 'Demands immediate payment before you can hang up or check',
      isRedFlag: true,
      explanation: 'Behavioral red flag: Artificial urgency is the #1 tool scammers use to bypass verification.'
    },
    {
      id: 'vf-2',
      label: 'Refuses a callback on their saved phone number ("battery is dead / no signal")',
      isRedFlag: true,
      explanation: 'Behavioral red flag: Isolating the victim from trusted contact channels blocks identity checks.'
    },
    {
      id: 'vf-3',
      label: 'Slight compression blur on a low-light mobile call',
      isRedFlag: false,
      explanation: 'Not conclusive: Normal mobile networks often cause blur. Never rely on visual glitches alone.'
    },
    {
      id: 'vf-4',
      label: 'Asks for secrecy ("do not tell other family members yet")',
      isRedFlag: true,
      explanation: 'Behavioral red flag: Secrecy prevents you from cross-checking the story with relatives.'
    }
  ],
  analyzerSamples: {
    emergency:
      'URGENT: Your cousin had an accident and is at City Hospital. Doctor is asking for an immediate admission deposit within 10 minutes. Please transfer now using this payment link and do not call his old number.',
    bankOtp:
      'Alert from Bank Fraud Department: Unauthorized debit detected. Share your 6-digit OTP immediately to freeze fraud and secure your account within 5 minutes.',
    jobDeposit:
      'Congratulations from HR! You are selected for the remote role. Please transfer a refundable laptop security deposit today before 5 PM to confirm your offer.'
  }
};
