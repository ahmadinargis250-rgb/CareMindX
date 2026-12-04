import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import {
  Plus, Search, Send, Square, Menu, X, Trash2, SmilePlus, BookOpen, Shield,
  UserRound, RotateCcw, AlertTriangle,
} from 'lucide-react'
import {
  KEYS, CRISIS_RESOURCES, checkHealth, streamChat, readJSON, writeJSON, removeKey, uid,
} from '../../lib/ai.js'
import BrandLogo from '../BrandLogo.jsx'

const STATUS = {
  checking: ['Checking connection…', 'bg-yellow-400'],
  online: ['Connected', 'bg-emerald-400'],
  'not-configured': ['AI not configured on the server', 'bg-amber-400'],
  offline: ['AI service offline', 'bg-red-400'],
}

const PROMPTS = [
  "I've been feeling stressed lately.",
  'I want to understand my emotions.',
  'Help me explore coping strategies.',
  'I need some motivation.',
  'How can I improve my sleep?',
]

const newConv = () => ({ id: uid(), title: 'New conversation', messages: [], updatedAt: Date.now() })
const usable = (m) => !m.error && m.content
const strip = ({ role, content }) => ({ role, content })
const time = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function loadInitial() {
  const saved = readJSON(KEYS.save, false) ? readJSON(KEYS.convs, []) : []
  const cleaned = saved.map((c) => ({
    ...c,
    messages: c.messages.map((m) => ({ ...m, streaming: false })),
  }))
  return [newConv(), ...cleaned]
}

function Dots() {
  return (
    <span className="flex gap-1 py-1" aria-label="CareMindX AI is typing">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 animate-bounce rounded-full bg-cyan"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  )
}

function CrisisCard() {
  return (
    <div className="mt-2 max-w-[85%] rounded-xl border border-pink/50 bg-pink/10 p-3 text-xs text-ink">
      <p className="mb-1 flex items-center gap-2 font-semibold">
        <AlertTriangle size={14} /> If you may be in immediate danger
      </p>
      <p className="text-mute">
        Please contact your local emergency services or a trusted person right now. CareMindX AI is not
        an emergency service.
      </p>
      {CRISIS_RESOURCES.length > 0 && (
        <ul className="mt-2 space-y-1">
          {CRISIS_RESOURCES.map((r) => (
            <li key={r.name}>
              <b>{r.name}:</b> {r.detail}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function ChatApp() {
  const [initial] = useState(loadInitial)
  const [conversations, setConversations] = useState(initial)
  const [activeId, setActiveId] = useState(initial[0].id)
  const [saveLocal, setSaveLocal] = useState(() => readJSON(KEYS.save, false))
  const [status, setStatus] = useState('checking')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [privacyOpen, setPrivacyOpen] = useState(false)

  const listRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)

  const active = conversations.find((c) => c.id === activeId) || conversations[0]

  /* ---- connection status (real check against the backend) ---- */
  async function refreshStatus() {
    setStatus('checking')
    setStatus(await checkHealth())
  }
  useEffect(() => {
    let cancelled = false
    checkHealth().then((nextStatus) => {
      if (!cancelled) setStatus(nextStatus)
    })
    return () => { cancelled = true }
  }, [])

  /* ---- save conversations on this device ONLY if the user chose to ---- */
  useEffect(() => {
    if (!saveLocal || loading) return
    writeJSON(KEYS.convs, conversations.filter((c) => c.messages.length > 0))
  }, [conversations, saveLocal, loading])

  function toggleSave(on) {
    setSaveLocal(on)
    writeJSON(KEYS.save, on)
    if (!on) removeKey(KEYS.convs)
  }

  function deleteSaved() {
    removeKey(KEYS.convs)
    const fresh = newConv()
    setConversations([fresh])
    setActiveId(fresh.id)
  }

  /* ---- auto-scroll inside the chat only (not the whole page) ---- */
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: loading ? 'auto' : 'smooth' })
  }, [active.messages, loading])

  /* ---- auto-grow the text box ---- */
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 140) + 'px'
  }, [input])

  /* ---- other page sections can pre-fill the message box ---- */
  useEffect(() => {
    const handler = (e) => {
      setInput(e.detail || '')
      inputRef.current?.focus({ preventScroll: true })
    }
    window.addEventListener('cmx:prefill', handler)
    return () => window.removeEventListener('cmx:prefill', handler)
  }, [])

  /* ---- helpers to update state ---- */
  const patchConv = (id, fn) =>
    setConversations((prev) => prev.map((c) => (c.id === id ? fn(c) : c)))
  const patchMsg = (convId, msgId, patch) =>
    patchConv(convId, (c) => ({
      ...c,
      messages: c.messages.map((m) => (m.id === msgId ? { ...m, ...patch } : m)),
    }))

  /* ---- talk to the backend ---- */
  async function runChat(convId, history) {
    const aiId = uid()
    patchConv(convId, (c) => ({
      ...c,
      updatedAt: Date.now(),
      messages: [...c.messages, { id: aiId, role: 'assistant', content: '', ts: Date.now(), streaming: true }],
    }))
    setLoading(true)

    const prefs = readJSON(KEYS.prefs, {})
    const goals = prefs.personalize && Array.isArray(prefs.goals) ? prefs.goals : []
    const ctrl = new AbortController()
    abortRef.current = ctrl

    try {
      await streamChat({
        messages: history,
        goals,
        signal: ctrl.signal,
        onMeta: ({ crisis }) => crisis && patchMsg(convId, aiId, { crisis: true }),
        onToken: (t) =>
          patchConv(convId, (c) => ({
            ...c,
            messages: c.messages.map((m) => (m.id === aiId ? { ...m, content: m.content + t } : m)),
          })),
      })
      patchMsg(convId, aiId, { streaming: false })
      setStatus('online')
    } catch (err) {
      if (err.name === 'AbortError') {
        patchMsg(convId, aiId, { streaming: false, stopped: true })
      } else {
        patchMsg(convId, aiId, {
          streaming: false,
          error: err.message || 'Something went wrong.',
        })
        refreshStatus()
      }
    } finally {
      setLoading(false)
      abortRef.current = null
    }
  }

  async function send(text) {
    const t = text.trim()
    if (!t || loading) return
    const conv = active
    const userMsg = { id: uid(), role: 'user', content: t, ts: Date.now() }
    const history = [...conv.messages.filter(usable), userMsg].map(strip)
    patchConv(conv.id, (c) => ({
      ...c,
      title: c.messages.length ? c.title : t.slice(0, 40),
      updatedAt: Date.now(),
      messages: [...c.messages, userMsg],
    }))
    setInput('')
    await runChat(conv.id, history)
  }

  function retry(msgId) {
    if (loading) return
    const conv = active
    const idx = conv.messages.findIndex((m) => m.id === msgId)
    if (idx < 1) return
    const history = conv.messages.slice(0, idx).filter(usable).map(strip)
    patchConv(conv.id, (c) => ({ ...c, messages: c.messages.slice(0, idx) }))
    runChat(conv.id, history)
  }

  const stop = () => abortRef.current?.abort()

  function newConversation() {
    if (loading) return
    if (active.messages.length === 0) return setSidebarOpen(false)
    const fresh = newConv()
    setConversations((prev) => [fresh, ...prev])
    setActiveId(fresh.id)
    setSidebarOpen(false)
  }

  function removeConversation(id) {
    if (loading) return
    const left = conversations.filter((c) => c.id !== id)
    if (left.length === 0) {
      const fresh = newConv()
      setConversations([fresh])
      setActiveId(fresh.id)
    } else {
      setConversations(left)
      if (id === activeId) setActiveId(left[0].id)
    }
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return conversations
      .filter((c) => c.messages.length > 0)
      .filter(
        (c) => !q || c.title.toLowerCase().includes(q) || c.messages.some((m) => m.content.toLowerCase().includes(q))
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)
  }, [conversations, search])

  const [statusText, dot] = STATUS[status]
  const isEmpty = active.messages.length === 0

  return (
    <div className="glass relative flex h-[80vh] max-h-[820px] min-h-[560px] overflow-hidden !rounded-3xl">
      {/* ---------- Sidebar ---------- */}
      <aside
        className={`${sidebarOpen ? 'flex' : 'hidden'} absolute inset-y-0 left-0 z-20 w-72 flex-col border-r border-white/10 bg-bg2/95 p-4 lg:static lg:flex lg:bg-bg2/40`}
      >
        <div className="mb-4 flex items-center justify-between">
          <BrandLogo size="sm" mode="glow" />
          <button className="lg:hidden" aria-label="Close menu" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <button
          onClick={newConversation}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue to-violet py-2.5 text-sm font-semibold"
        >
          <Plus size={16} /> New Conversation
        </button>

        <div className="relative mt-3">
          <Search size={14} className="absolute left-3 top-3 text-mute" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm outline-none focus:border-cyan/60"
          />
        </div>

        <p className="mb-2 mt-4 text-xs tracking-widest text-mute">RECENT</p>
        <div className="-mr-2 flex-1 space-y-1 overflow-y-auto pr-2">
          {visible.length === 0 && (
            <p className="text-xs text-mute">
              {search ? 'No matching conversations.' : 'Your conversations will appear here.'}
            </p>
          )}
          {visible.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                c.id === active.id ? 'bg-white/10' : 'hover:bg-white/5'
              }`}
            >
              <button
                className="flex-1 truncate text-left"
                onClick={() => { if (!loading) { setActiveId(c.id); setSidebarOpen(false) } }}
              >
                {c.title}
              </button>
              <button
                aria-label="Delete conversation"
                onClick={() => removeConversation(c.id)}
                className="ml-2 text-mute opacity-0 hover:text-pink group-hover:opacity-100 focus:opacity-100"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <nav className="mt-3 space-y-1 border-t border-white/10 pt-3 text-sm">
          <a href="#mood" className="flex items-center gap-3 rounded-lg px-3 py-2 text-mute hover:bg-white/5 hover:text-ink">
            <SmilePlus size={16} /> Mood Tracker
          </a>
          <div className="flex items-center justify-between rounded-lg px-3 py-2 text-mute">
            <span className="flex items-center gap-3"><BookOpen size={16} /> Wellness Resources</span>
            <span className="rounded-full border border-violet/50 px-2 text-[10px] text-violet">SOON</span>
          </div>
          <button
            onClick={() => setPrivacyOpen(!privacyOpen)}
            aria-expanded={privacyOpen}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-mute hover:bg-white/5 hover:text-ink"
          >
            <Shield size={16} /> Privacy Settings
          </button>
          {privacyOpen && (
            <div className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-mute">
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={saveLocal}
                  onChange={(e) => toggleSave(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  Save my conversations on this device. Off by default. Messages are still sent to the
                  CareMindX server and the AI provider to create replies.
                </span>
              </label>
              <button onClick={deleteSaved} className="text-pink hover:underline">
                Delete saved conversations
              </button>
            </div>
          )}
          <div className="flex items-center justify-between rounded-lg px-3 py-2 text-mute">
            <span className="flex items-center gap-3"><UserRound size={16} /> Guest</span>
            <span className="text-[10px]">Sign-in coming soon</span>
          </div>
        </nav>
      </aside>

      {/* ---------- Main chat ---------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" aria-label="Open menu" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <div>
              <h3 className="font-semibold leading-tight">CareMindX AI</h3>
              <p className="text-xs text-mute">Your Wellness Companion</p>
            </div>
          </div>
          <button
            onClick={refreshStatus}
            title="Check connection again"
            className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-mute hover:border-cyan/50"
          >
            <span className={`h-2 w-2 rounded-full ${dot}`} /> {statusText}
          </button>
        </header>

        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
          {isEmpty ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <motion.div
                className="orb h-28 w-28 rounded-full"
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ repeat: Infinity, duration: 4 }}
              />
              <h3 className="mt-6 text-2xl font-bold">Hello, I&apos;m CareMindX AI.</h3>
              <p className="mt-2 max-w-md text-sm text-mute">
                I&apos;m here to listen, support you and help you explore your emotional wellbeing.
                What&apos;s on your mind today?
              </p>
              <div className="mt-6 flex max-w-xl flex-wrap justify-center gap-2">
                {PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    className="rounded-full border border-cyan/30 bg-white/5 px-4 py-2 text-xs hover:border-cyan hover:bg-cyan/10"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            active.messages.map((m) => (
              <div key={m.id} className={m.role === 'user' ? 'flex flex-col items-end' : 'flex flex-col items-start'}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === 'user'
                      ? 'rounded-br-sm bg-gradient-to-br from-blue to-violet'
                      : 'rounded-bl-sm border border-cyan/25 bg-white/5'
                  }`}
                >
                  {m.streaming && !m.content ? <Dots /> : m.content}
                  {m.stopped && <span className="ml-1 text-xs text-mute">(stopped)</span>}
                </div>
                {m.error && (
                  <div className="mt-1 flex items-center gap-2 text-xs text-pink">
                    <span>{m.error}</span>
                    <button onClick={() => retry(m.id)} className="flex items-center gap-1 underline">
                      <RotateCcw size={12} /> Retry
                    </button>
                  </div>
                )}
                {m.crisis && <CrisisCard />}
                <span className="mt-1 text-[10px] text-mute">{time(m.ts)}</span>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/5 p-2 focus-within:border-cyan/60">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={2000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send(input)
                }
              }}
              placeholder="Type how you are feeling…"
              aria-label="Message CareMindX AI"
              className="max-h-36 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-mute"
            />
            {loading ? (
              <button
                onClick={stop}
                aria-label="Stop reply"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"
              >
                <Square size={16} />
              </button>
            ) : (
              <button
                onClick={() => send(input)}
                disabled={!input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue to-violet disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            )}
          </div>
          <p className="mt-2 text-center text-[11px] text-mute">
            CareMindX AI does not diagnose, prescribe, or replace a licensed psychologist, and it is not an
            emergency service.
          </p>
        </div>
      </div>
    </div>
  )
}