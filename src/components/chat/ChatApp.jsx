import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus, Search, Menu, X, Trash2, BookOpen, UserRound, Settings,
  LayoutDashboard, ExternalLink, Sparkles, Clock3, MessageSquareText,
} from 'lucide-react'
import {
  KEYS, readJSON, writeJSON, removeKey, uid,
} from '../../lib/ai.js'
import { checkHealth, streamChat } from '../../services/aiService.js'
import { apiRequest } from '../../lib/api.js'
import BrandLogo from '../BrandLogo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import AssistantWelcome from './AssistantWelcome.jsx'
import ChatInput from './ChatInput.jsx'
import MessageBubble from './MessageBubble.jsx'

const STATUS = {
  checking: ['Checking connection…', 'bg-yellow-400'],
  online: ['API server reachable', 'bg-emerald-400'],
  'not-configured': ['AI not configured on the server', 'bg-amber-400'],
  offline: ['AI service offline', 'bg-red-400'],
}

const newConv = () => ({ id: uid(), title: 'New conversation', messages: [], updatedAt: Date.now() })
const usable = (m) => !m.error && m.content
const strip = ({ role, content }) => ({ role, content })
const dashboardPaths = {
  patient: '/dashboard',
  psychologist: '/psychologist/dashboard',
  admin: '/admin/dashboard',
}

function loadInitial() {
  const saved = readJSON(KEYS.save, false) ? readJSON(KEYS.convs, []) : []
  const cleaned = saved.map((c) => ({
    ...c,
    messages: c.messages.map((m) => ({ ...m, streaming: false })),
  }))
  return [newConv(), ...cleaned]
}

export default function ChatApp() {
  const { user, status: authStatus, refreshUser } = useAuth()
  const canChat = user?.role === 'patient'
  const [initial] = useState(loadInitial)
  const [conversations, setConversations] = useState(initial)
  const [activeId, setActiveId] = useState(initial[0].id)
  const [saveLocal, setSaveLocal] = useState(() => readJSON(KEYS.save, false))
  const [status, setStatus] = useState('checking')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true)
  const [privacyOpen, setPrivacyOpen] = useState(false)

  const chatEndRef = useRef(null)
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

  /* ---- keep the latest chat content visible in the page scroll ---- */
  useEffect(() => {
    const el = chatEndRef.current
    if (el && active.messages.length > 0) {
      el.scrollIntoView({ block: 'end', behavior: loading ? 'auto' : 'smooth' })
    }
  }, [active.messages, loading])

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

  function clearConversation() {
    if (loading || active.messages.length === 0) return
    patchConv(active.id, (conversation) => ({
      ...conversation,
      title: 'New conversation',
      messages: [],
      updatedAt: Date.now(),
    }))
    setInput('')
  }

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
      apiRequest('/api/patient/ai/usage', {
        method: 'POST',
        body: JSON.stringify({ increment: 'message' }),
      }).catch(() => {})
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
    if (!canChat || !t || loading) return
    const conv = active
    if (conv.messages.length === 0) {
      apiRequest('/api/patient/ai/usage', {
        method: 'POST',
        body: JSON.stringify({ increment: 'conversation' }),
      }).catch(() => {})
    }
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
    if (!canChat || loading) return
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
    <div ref={chatEndRef} className="relative flex min-h-[560px] overflow-hidden rounded-[28px] border border-white/[.1] bg-[#071329]/85 shadow-[0_30px_90px_rgba(0,0,0,.32),0_0_70px_rgba(36,107,253,.08)] backdrop-blur-2xl">
      {sidebarOpen && (
        <button
          type="button"
          className="absolute inset-0 z-20 bg-black/55 backdrop-blur-sm lg:hidden"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        id="assistant-conversation-sidebar"
        className={`${sidebarOpen ? 'flex' : 'hidden'} absolute inset-y-0 left-0 z-30 w-[min(310px,88vw)] flex-col border-r border-white/[.08] bg-[#08172f] p-4 shadow-2xl lg:relative ${desktopSidebarOpen ? 'lg:flex' : 'lg:hidden'} lg:w-[292px] lg:shrink-0 lg:bg-[#08172f]/75 lg:shadow-none`}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <BrandLogo size="sm" mode="glow" />
            <p className="mt-2 text-[10px] font-semibold tracking-[.2em] text-cyan/80">AI WELLNESS COMPANION</p>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 text-mute transition hover:bg-white/10 hover:text-ink lg:hidden"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 flex items-center gap-2 rounded-xl border border-cyan/15 bg-cyan/[.05] px-3 py-2.5 text-sm font-medium text-ink">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue to-violet text-white">
            <Sparkles size={14} />
          </span>
          AI Assistant
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_9px_#00E5FF]" />
        </div>

        <button
          type="button"
          onClick={newConversation}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue to-violet py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(36,107,253,.2)] transition hover:brightness-110 disabled:opacity-50"
        >
          <Plus size={17} /> New chat
        </button>

        <label className="relative mt-3 block">
          <Search size={15} className="absolute left-3 top-3 text-mute" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="w-full rounded-xl border border-white/[.08] bg-white/[.035] py-2.5 pl-9 pr-3 text-xs text-ink outline-none transition placeholder:text-mute/70 focus:border-cyan/35"
          />
        </label>

        <div className="mb-2 mt-6 flex items-center gap-2 text-[10px] font-semibold tracking-[.18em] text-mute">
          <Clock3 size={13} /> RECENT CONVERSATIONS
        </div>
        <div className="min-h-20 flex-1 space-y-1 pr-1">
          {visible.length === 0 && (
            <p className="rounded-xl px-3 py-3 text-xs leading-5 text-mute">
              {search ? 'No conversations match that search.' : 'Your recent conversations will appear here.'}
            </p>
          )}
          {visible.map((conversation) => (
            <div
              key={conversation.id}
              className={`group flex items-center gap-1 rounded-xl p-1 transition ${
                conversation.id === active.id ? 'bg-white/[.07]' : 'hover:bg-white/[.04]'
              }`}
            >
              <button
                type="button"
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-2 text-left"
                onClick={() => {
                  if (!loading) {
                    setActiveId(conversation.id)
                    setSidebarOpen(false)
                  }
                }}
              >
                <MessageSquareText size={15} className="shrink-0 text-cyan/70" />
                <span className="min-w-0 flex-1 truncate text-xs text-ink/90">{conversation.title}</span>
              </button>
              <button
                type="button"
                aria-label={`Delete ${conversation.title}`}
                title="Delete conversation"
                disabled={loading}
                onClick={() => removeConversation(conversation.id)}
                className="rounded-lg p-2 text-mute opacity-0 transition hover:bg-pink/10 hover:text-pink group-hover:opacity-100 group-focus-within:opacity-100 disabled:cursor-not-allowed"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>

        <nav className="mt-4 space-y-1 border-t border-white/[.08] pt-3 text-xs">
          <Link
            to="/resources"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-mute transition hover:bg-white/[.05] hover:text-ink"
          >
            <BookOpen size={16} className="text-cyan/75" /> Health resources
            <ExternalLink size={12} className="ml-auto opacity-50" />
          </Link>
          <Link
            to={dashboardPaths[user?.role] || '/login'}
            state={!user ? { from: { pathname: '/dashboard' } } : undefined}
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-mute transition hover:bg-white/[.05] hover:text-ink"
          >
            <LayoutDashboard size={16} className="text-violet" /> Dashboard
            <ExternalLink size={12} className="ml-auto opacity-50" />
          </Link>
          <button
            type="button"
            onClick={() => setPrivacyOpen(!privacyOpen)}
            aria-expanded={privacyOpen}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-mute transition hover:bg-white/[.05] hover:text-ink"
          >
            <Settings size={16} className="text-mute" /> Settings & privacy
            <span className="ml-auto text-[10px]">{privacyOpen ? '−' : '+'}</span>
          </button>
          {privacyOpen && (
            <div className="space-y-3 rounded-xl border border-white/[.08] bg-white/[.035] p-3 text-[11px] leading-5 text-mute">
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={saveLocal}
                  onChange={(event) => toggleSave(event.target.checked)}
                  className="mt-1 accent-cyan"
                />
                <span>Save conversations on this device. Off by default. Messages are still sent securely to the CareMindX server and AI provider to generate replies.</span>
              </label>
              <button type="button" onClick={deleteSaved} className="text-pink transition hover:text-pink/80">
                Delete all saved conversations
              </button>
            </div>
          )}
        </nav>

        <div className="mt-4 flex items-center gap-3 border-t border-white/[.08] pt-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan/20 bg-gradient-to-br from-blue/30 to-violet/30 text-sm font-semibold text-cyan">
            {user?.fullName?.trim()?.[0]?.toUpperCase() || <UserRound size={17} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-ink">{user?.fullName || 'Guest visitor'}</p>
            <p className="mt-1 truncate text-[10px] text-mute">
              {canChat ? 'Patient account' : 'Sign in to start chatting'}
            </p>
          </div>
          {!canChat && (
            <Link
              to="/login"
              state={{ from: { pathname: '/ai-assistant' } }}
              aria-label="Sign in as a patient"
              title="Sign in as a patient"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg border border-white/10 px-2.5 py-2 text-[10px] text-cyan transition hover:border-cyan/30 hover:bg-cyan/5"
            >
              Sign in
            </Link>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-gradient-to-b from-white/[.025] to-transparent">
        <header className="flex min-h-[76px] items-center justify-between gap-3 border-b border-white/[.08] px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="rounded-xl border border-white/10 p-2 text-mute transition hover:bg-white/5 hover:text-ink lg:hidden"
              aria-label="Open conversation sidebar"
              aria-controls="assistant-conversation-sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <button
              type="button"
              className="hidden rounded-xl border border-white/10 p-2 text-mute transition hover:bg-white/5 hover:text-ink lg:inline-flex"
              aria-label={desktopSidebarOpen ? 'Hide conversation sidebar' : 'Show conversation sidebar'}
              aria-controls="assistant-conversation-sidebar"
              aria-expanded={desktopSidebarOpen}
              onClick={() => setDesktopSidebarOpen((open) => !open)}
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-semibold tracking-wide text-ink sm:text-base">CareMindX AI</h1>
                <span className="hidden rounded-full border border-cyan/15 bg-cyan/[.05] px-2 py-0.5 text-[9px] font-medium tracking-wide text-cyan sm:inline-flex">
                  WELLNESS GUIDE
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-mute">Thoughtful, informational support for your wellbeing</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={refreshStatus}
              title="Check AI service connection"
              className="flex items-center gap-2 rounded-full border border-white/[.08] bg-white/[.025] px-2.5 py-2 text-[10px] text-mute transition hover:border-cyan/25 sm:px-3 sm:text-xs"
            >
              <span className={`h-2 w-2 rounded-full ${dot}`} />
              <span className="hidden sm:inline">{statusText}</span>
              <span className="sm:hidden">Status</span>
            </button>
            <button
              type="button"
              onClick={clearConversation}
              disabled={loading || isEmpty}
              aria-label="Clear current conversation"
              title="Clear current conversation"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[.08] text-mute transition hover:border-pink/30 hover:bg-pink/[.06] hover:text-pink disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </header>

        <div className="flex-1 px-4 py-5 sm:px-6 sm:py-7" aria-live="polite">
          {isEmpty ? (
            <AssistantWelcome
              canChat={canChat}
              authStatus={authStatus}
              refreshUser={refreshUser}
              onTalk={(prompt) => {
                setInput(prompt)
                inputRef.current?.focus({ preventScroll: true })
              }}
              onPrompt={(prompt) => {
                setInput(prompt)
                inputRef.current?.focus({ preventScroll: true })
              }}
            />
          ) : (
            <div className="mx-auto flex max-w-4xl flex-col gap-6 pb-6">
              {active.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onRetry={() => retry(message.id)}
                />
              ))}
            </div>
          )}
        </div>

        <ChatInput
          value={input}
          onChange={setInput}
          onSend={() => send(input)}
          onStop={stop}
          inputRef={inputRef}
          loading={loading}
          disabled={!canChat}
        />
      </div>
    </div>
  )
}