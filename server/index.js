import express from 'express'
import Anthropic from '@anthropic-ai/sdk'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { GOALS, CRISIS_REPLY, detectCrisis, buildSystem, flagCrisis } from './safety.js'

const PORT = Number(process.env.PORT) || 8787
const MODEL = process.env.AI_MODEL || 'claude-sonnet-5-5'

// The API key stays on the server. The SDK reads ANTHROPIC_API_KEY from .env
const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '64kb' }))

const DATA_DIR = path.resolve(process.cwd(), 'data')
const CONTACT_FILE = path.join(DATA_DIR, 'contact-messages.json')
const ADMIN_TOKEN = process.env.ADMIN_TOKEN

function readContactMessages() {
  try {
    return JSON.parse(fs.readFileSync(CONTACT_FILE, 'utf8'))
  } catch {
    return []
  }
}

function writeContactMessages(messages) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(CONTACT_FILE, JSON.stringify(messages, null, 2), 'utf8')
}

const contactHits = new Map()
function contactRateLimit(req, res, next) {
  const now = Date.now()
  const recent = (contactHits.get(req.ip) || []).filter((time) => now - time < 15 * 60_000)
  if (recent.length >= 5) {
    return res.status(429).json({ error: 'Too many messages submitted. Please try again later.' })
  }
  recent.push(now)
  contactHits.set(req.ip, recent)
  next()
}

function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN) return res.status(503).json({ error: 'Admin access is not configured.' })
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token || token !== ADMIN_TOKEN) return res.status(401).json({ error: 'Unauthorized.' })
  next()
}

const inquiryTypes = new Set([
  'General Inquiry', 'Technical Support', 'Appointment Assistance', 'Psychologist Registration',
  'Partnership', 'AI Assistant Support', 'Platform Feedback', 'Other',
])

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, maxLength) : ''
}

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

/* ---------- routes ---------- */
app.post(['/api/auth/login', '/api/auth/register', '/api/auth/forgot-password', '/api/auth/reset-password', '/api/auth/verify-email'], rateLimit, (req, res) => {
  const { email, password, name, token } = req.body || {}
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please provide a valid email address.' })
  }
  if (req.path.endsWith('/register') && (typeof name !== 'string' || name.trim().length < 2)) {
    return res.status(400).json({ error: 'Please provide your name.' })
  }
  if ((req.path.endsWith('/login') || req.path.endsWith('/register') || req.path.endsWith('/reset-password')) &&
    (typeof password !== 'string' || password.length < 8)) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' })
  }
  if (req.path.endsWith('/reset-password') && (typeof token !== 'string' || !token)) {
    return res.status(400).json({ error: 'The password reset link is invalid or expired.' })
  }

  return res.status(503).json({
    error: 'Account authentication is not configured on this server yet. No account or session was created.',
  })
})

app.post('/api/contact', contactRateLimit, (req, res) => {
  const body = req.body
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Invalid submission.' })
  if (body.website) return res.status(400).json({ error: 'Submission rejected.' })

  const elapsed = Number(body.startedAt)
  if (Number.isFinite(elapsed) && Date.now() - elapsed < 1500) {
    return res.status(400).json({ error: 'Please review the form before submitting.' })
  }

  const fullName = cleanText(body.fullName, 100)
  const email = cleanText(body.email, 254).toLowerCase()
  const phone = cleanText(body.phone, 30)
  const inquiryType = cleanText(body.inquiryType, 40)
  const subject = cleanText(body.subject, 160)
  const message = cleanText(body.message, 3000)

  if (fullName.length < 2 || subject.length < 2 || message.length < 10) {
    return res.status(400).json({ error: 'Please complete all required fields.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' })
  }
  if (!inquiryTypes.has(inquiryType)) {
    return res.status(400).json({ error: 'Please select a valid inquiry type.' })
  }

  const messages = readContactMessages()
  const record = {
    id: crypto.randomUUID(),
    fullName,
    email,
    phone,
    inquiryType,
    subject,
    message,
    status: 'New',
    createdAt: new Date().toISOString(),
  }
  messages.unshift(record)
  writeContactMessages(messages)

  return res.status(201).json({
    ok: true,
    id: record.id,
  })
})

app.get('/api/admin/contact-messages', requireAdmin, (req, res) => {
  let messages = readContactMessages()
  const search = cleanText(req.query.search, 100).toLowerCase()
  const inquiryType = cleanText(req.query.inquiryType, 40)
  if (search) {
    messages = messages.filter((item) =>
      item.fullName.toLowerCase().includes(search) ||
      item.email.toLowerCase().includes(search)
    )
  }
  if (inquiryType) messages = messages.filter((item) => item.inquiryType === inquiryType)
  res.json({ messages })
})

app.patch('/api/admin/contact-messages/:id', requireAdmin, (req, res) => {
  const status = cleanText(req?.body?.status, 20)
  if (!['New', 'In Progress', 'Resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' })
  }
  const messages = readContactMessages()
  const index = messages.findIndex((item) => item.id === req.params.id)
  if (index === -1) return res.status(404).json({ error: 'Message not found.' })
  messages[index].status = status
  messages[index].updatedAt = new Date().toISOString()
  writeContactMessages(messages)
  res.json({ message: messages[index] })
})

app.get('/api/ai/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(client) })
})

app.post('/api/ai/chat', rateLimit, async (req, res) => {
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
      res.status(502).type('application/json').json({ error: 'CareMindX AI is unavailable right now.' })
    } else {
      res.end()
    }
  }
})

app.listen(PORT, '127.0.0.1', () => {
  console.log(`CareMindX API running on http://127.0.0.1:${PORT}`)
  console.log(client ? `AI model: ${MODEL}` : 'WARNING: ANTHROPIC_API_KEY is missing, AI replies are disabled.')
})