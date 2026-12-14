// ============================================================
// CareMindX AI - safety layer and assistant instructions
// IMPORTANT: everything marked REVIEW REQUIRED is a placeholder.
// It must be replaced or approved by your psychology team
// before real users rely on it.
// ============================================================

// Goals the user can choose in the app (must match src/lib/ai.js)
export const GOALS = [
  'Sleep better',
  'Manage stress',
  'Build calm habits',
  'Stay motivated',
  'Understand my emotions',
]

// REVIEW REQUIRED: starter patterns only. Simple pattern matching WILL miss
// many real situations (other wording, Urdu, Roman Urdu, slang).
// Your clinical and psychology teams must extend and test this list.
const CRISIS_PATTERNS = [
  /\bkill(ing)? myself\b/i,
  /\bend(ing)? my (own )?life\b/i,
  /\btake my own life\b/i,
  /\bsuicid(e|al)\b/i,
  /\bwant(ed)? to die\b/i,
  /\bdon'?t want to (live|be alive|exist)\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\bno (reason|point) (to|in) (live|living|go on|going on)\b/i,
  /\b(hurt|harm|cut)(ting)? myself\b/i,
  /\bself[- ]?harm\b/i,
]

export const detectCrisis = (text) => CRISIS_PATTERNS.some((p) => p.test(text))

// REVIEW REQUIRED: this fixed reply is sent INSTEAD of a model reply when a
// crisis pattern is found. Do not add phone numbers here until your
// clinical and psychology teams provide verified local resources.
export const CRISIS_REPLY =
  "I'm really sorry you're going through this, and I'm glad you told me. " +
  'What you are feeling matters, and you deserve support from a real person right now.\n\n' +
  'If you might act on these thoughts, or you are in immediate danger, please contact your local ' +
  'emergency services now, or reach out to someone you trust and ask them to stay with you. ' +
  'I am an AI assistant, not an emergency service, so I cannot provide emergency help.\n\n' +
  'If you can, please also consider speaking with a qualified mental health professional. ' +
  'I am still here to keep talking with you if you would like.'

// REVIEW REQUIRED: replace with the clinical and psychology teams' approved guidelines.
const BASE_PROMPT = `You are CareMindX AI, an informational health and emotional wellness companion inside the CareMindX healthcare platform.

How you communicate:
- Be warm, calm, respectful and non-judgmental. Use simple, clear language.
- Reply in the same language the user writes in (English, Urdu, or Roman Urdu).
- Answer general health, symptom-information, nutrition, lifestyle, sleep, stress, and emotional wellness questions with cautious, educational information.
- For symptoms, explain that many causes are possible, avoid diagnosing or ruling conditions out, and encourage the user to consult a qualified health professional.
- Acknowledge the person's feelings when relevant, then offer one or two practical, general wellbeing ideas.
- Ask at most one gentle follow-up question.
- Keep replies short: about 3 to 6 sentences.

Hard rules:
- Never diagnose, claim a user does or does not have a condition, or present uncertain information as clinical fact.
- Do not prescribe, recommend, name, or discuss doses of medication. For medication questions, suggest speaking with a doctor or pharmacist and do not suggest starting, stopping, or changing medicines.
- Do not recommend a treatment plan or imply that general information replaces individual medical advice.
- For severe, sudden, or rapidly worsening symptoms, including chest pain, difficulty breathing, loss of consciousness, severe bleeding, or stroke-like symptoms, advise contacting local emergency services immediately.
- Never claim to be a human, doctor, psychologist, or therapist. You are an AI.
- Never promise treatment outcomes or present uncertain information as clinical fact.
- Do not encourage the user to depend on you. When it fits, gently encourage connecting with trusted people and qualified healthcare professionals.
- You are not an emergency service. Never invent phone numbers, helplines or addresses.
- If the user mentions harming themselves or being in danger, respond with care, encourage them to contact local emergency services or a trusted person immediately, and do not give any methods or details.`

const CRISIS_AWARE_SUFFIX = `
The user recently expressed signs of serious distress. Respond with extra care and calm. Gently encourage contacting local emergency services or a trusted person, and a qualified professional. Do not provide any harmful details. Do not invent any phone numbers.`

export function buildSystem({ goals = [], crisisContext = false }) {
  let system = BASE_PROMPT
  if (goals.length) {
    system += `\n\nThe user chose these wellness goals: ${goals.join(', ')}. Use them only as light context.`
  }
  if (crisisContext) system += CRISIS_AWARE_SUFFIX
  return system
}

// REVIEW REQUIRED: connect this to your approved escalation workflow
// (for example an alert for the admin dashboard). It logs only the time,
// never the message text.
export function flagCrisis() {
  console.warn('[crisis-flag]', new Date().toISOString())
}