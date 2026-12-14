import { apiFetch } from '../lib/api.js'

const AI_API_BASE = (import.meta.env.VITE_AI_API_BASE || '/api/ai').replace(/\/+$/, '')

export async function checkHealth() {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 4000)
  try {
    const response = await fetch(`${AI_API_BASE}/health`, {
      credentials: 'include',
      signal: controller.signal,
    })
    if (!response.ok) return 'offline'
    const data = await response.json()
    return data.aiConfigured ? 'online' : 'not-configured'
  } catch {
    return 'offline'
  } finally {
    clearTimeout(timeout)
  }
}

export async function streamChat({ messages, goals, onMeta, onToken, signal }) {
  const response = await apiFetch(`${AI_API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, goals }),
    signal,
  })

  if (!response.ok) {
    let message = 'CareMindX AI is unavailable right now. Please try again.'
    try {
      const data = await response.json()
      if (data?.error) message = data.error
    } catch {
      // Keep the generic message when the server does not return JSON.
    }
    throw new Error(message)
  }

  if (!response.body) throw new Error('CareMindX AI returned an empty response.')
  onMeta?.({ crisis: response.headers.get('X-CareMindX-Crisis') === '1' })

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    onToken(decoder.decode(value, { stream: true }))
  }
  const remainder = decoder.decode()
  if (remainder) onToken(remainder)
}
