// Shared helpers for the AI Assistant page

// Must match the list in server/safety.js
export const GOALS = [
  'Sleep better',
  'Manage stress',
  'Build calm habits',
  'Stay motivated',
  'Understand my emotions',
]

// REVIEW REQUIRED: your psychology team must supply verified local helplines.
// Do not invent numbers. Format: { name: 'Service name', detail: 'Number or website' }
export const CRISIS_RESOURCES = []

export const KEYS = {
  save: 'cmx_save_convs',
  convs: 'cmx_convs',
  prefs: 'cmx_prefs',
  moods: 'cmx_moods',
}

export const uid = () =>
  crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)

export function readJSON(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

// Asks the real backend if it is reachable. Returns 'online' | 'not-configured' | 'offline'
export async function checkHealth() {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 4000)
  try {
    const res = await fetch('/api/ai/health', { signal: ctrl.signal })
    if (!res.ok) return 'offline'
    const data = await res.json()
    return data.aiConfigured ? 'online' : 'not-configured'
  } catch {
    return 'offline'
  } finally {
    clearTimeout(timer)
  }
}

// Sends the conversation to the server and streams the reply back piece by piece
export async function streamChat({ messages, goals, onMeta, onToken, signal }) {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, goals }),
    signal,
  })

  if (!res.ok) {
    let message = 'CareMindX AI is unavailable right now. Please try again.'
    try {
      const data = await res.json()
      if (data?.error) message = data.error
    } catch {
      /* keep default */
    }
    throw new Error(message)
  }

  onMeta?.({ crisis: res.headers.get('X-CareMindX-Crisis') === '1' })

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    onToken(decoder.decode(value, { stream: true }))
  }
}