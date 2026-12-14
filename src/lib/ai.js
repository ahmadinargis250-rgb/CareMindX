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
  greetingSeen: 'cmx_assistant_greeting_seen',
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

export { checkHealth, streamChat } from '../services/aiService.js'