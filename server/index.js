import express from 'express'
import Anthropic from '@anthropic-ai/sdk'
import { GOALS, CRISIS_REPLY, detectCrisis, buildSystem, flagCrisis } from './safety.js'

const PORT = Number(process.env.PORT) || 8787
const MODEL = process.env.AI_MODEL || 'claude-sonnet-5-5'
const AUTH_API_URL = process.env.AUTH_API_URL || 'http://127.0.0.1:4000'

// The API key stays on the server. The SDK reads ANTHROPIC_API_KEY from .env
const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '64kb' }))

/* ---------- simple rate limit: 20 messages per minute per IP ---------- */
const hits = new Map()
function rateLimit(req, res, next) {
  const now = Date.now()
  const recent = (hits.get(req.ip) || []).filter((t) => now - t < 60_000)
  if (recent.length >= 20) {
    return res.status(429).json({ error: 'Too many messages. Please wait a moment and try again.' })
  }
  recent.push(now)
  hits.set(req.ip, recent)
  next()
}
setInterval(() => {
  const now = Date.now()
  for (const [ip, times] of hits) if (!times.some((t) => now - t < 60_000)) hits.delete(ip)
}, 60_000).unref()

/* ---------- input validation ---------- */
function validate(body) {
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) return null
  const clean = []
  for (const m of body.messages.slice(-30)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null
    const content = m.content.trim()
    if (!content || content.length > 4000) return null
    clean.push({ role: m.role, content })
  }
  while (clean.length && clean[0].role !== 'user') clean.shift()
  if (!clean.length || clean[clean.length - 1].role !== 'user') return null
  const goals = Array.isArray(body.goals) ? body.goals.filter((g) => GOALS.includes(g)).slice(0, 5) : []
  return { messages: clean, goals }
}

async function requirePatient(req, res, next) {
  try {
    const response = await fetch(`${AUTH_API_URL}/api/auth/me`, {
      headers: { cookie: req.get('cookie') || '' },
      signal: AbortSignal.timeout(3000),
    })
    if (response.status === 401) return res.status(401).json({ error: 'Sign in as a patient to use the AI assistant.' })
    if (!response.ok) return res.status(503).json({ error: 'Authentication service is unavailable.' })
    const { user } = await response.json()
    if (user?.role !== 'patient') return res.status(403).json({ error: 'The AI assistant is available to patient accounts.' })
    return next()
  } catch (error) {
    console.error('[ai] authentication check failed:', error?.name || 'Error')
    return res.status(503).json({ error: 'Authentication service is unavailable.' })
  }
}

/* ---------- routes ---------- */
app.get('/api/ai/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(client) })
})

app.post('/api/ai/chat', rateLimit, requirePatient, async (req, res) => {
  const input = validate(req.body)
  if (!input) return res.status(400).json({ error: 'Invalid message.' })

  const { messages, goals } = input
  const userTexts = messages.filter((m) => m.role === 'user').map((m) => m.content)

  // Safety layer runs BEFORE the AI model, in code (not only in the prompt)
  if (detectCrisis(userTexts[userTexts.length - 1])) {
    flagCrisis()
    res.set({ 'Content-Type': 'text/plain; charset=utf-8', 'X-CareMindX-Crisis': '1' })
    return res.end(CRISIS_REPLY)
  }

  if (!client) return res.status(503).json({ error: 'The AI service is not configured.' })

  const crisisContext = userTexts.slice(-4).some(detectCrisis)

  try {
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 700,
      system: buildSystem({ goals, crisisContext }),
      messages,
    })
    res.set({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' })
    res.on('close', () => {
      if (!res.writableEnded) stream.abort()
    })
    stream.on('text', (text) => res.write(text))
    await stream.finalMessage()
    res.end()
  } catch (err) {
    if (res.destroyed) return
    console.error('[ai] error:', err?.status || '', err?.message || err)
    if (!res.headersSent) {
      const error =
        err?.status === 401 || err?.status === 403
          ? 'The AI provider rejected the server API key. Check ANTHROPIC_API_KEY in the server .env file.'
          : err?.status === 404
            ? 'The configured AI model was not found. Check AI_MODEL in the server .env file.'
            : err?.status === 429
              ? 'The AI provider is temporarily rate-limiting requests. Please try again shortly.'
              : 'CareMindX AI is unavailable right now. Please try again.'
      res.status(502).type('application/json').json({ error })
    } else {
      res.end()
    }
  }
})

app.listen(PORT, '127.0.0.1', (err) => {
  // Express 5 passes startup errors (for example "port already in use") here
  if (err) {
    console.error(`\nCould NOT start the server on port ${PORT}.`)
    console.error(`Reason: ${err.code || ''} ${err.message}`)
    if (err.code === 'EADDRINUSE') console.error('Another program is already using this port.')
    if (err.code === 'EACCES') console.error('Windows is blocking this port. Choose a different port in .env (PORT=...).')
    process.exit(1)
  }
  console.log(`CareMindX API running on http://127.0.0.1:${PORT}`)
  console.log(client ? `AI model: ${MODEL}` : 'WARNING: ANTHROPIC_API_KEY is missing, AI replies are disabled.')
})