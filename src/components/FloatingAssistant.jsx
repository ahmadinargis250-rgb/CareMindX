import { useEffect, useRef, useState } from 'react'
import { Bot, Send, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { checkHealth, KEYS, readJSON, streamChat, uid, writeJSON } from '../lib/ai.js'
import { useAuth } from '../context/AuthContext.jsx'

const WELCOME = {
  id: 'welcome',
  role: 'assistant',
  content: "Hi! I'm CareMindX AI. If you have a question or want to talk, you can ask me here.",
}

export default function FloatingAssistant() {
  const { user } = useAuth()
  const canChat = user?.role === 'patient'
  const [open, setOpen] = useState(false)
  const [greeting, setGreeting] = useState(() => !readJSON(KEYS.greetingSeen, false))
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('checking')
  const [error, setError] = useState('')
  const messagesRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    let active = true
    checkHealth().then((nextStatus) => {
      if (active) setStatus(nextStatus)
    })
    return () => {
      active = false
      abortRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    const list = messagesRef.current
    if (open && list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [messages, open])

  function openChat() {
    setOpen(true)
    setGreeting(false)
    writeJSON(KEYS.greetingSeen, true)
  }

  async function send(event) {
    event.preventDefault()
    if (!canChat) {
      setError('Sign in with a patient account to use the AI assistant.')
      return
    }
    const text = input.trim()
    if (!text || loading) return

    const nextMessages = [...messages, { id: uid(), role: 'user', content: text }]
    const assistantId = uid()
    setMessages([...nextMessages, { id: assistantId, role: 'assistant', content: '' }])
    setInput('')
    setError('')
    setLoading(true)

    const controller = new AbortController()
    abortRef.current = controller
    try {
      await streamChat({
        messages: nextMessages.filter((message) => message.role !== 'assistant' || message.content).map(
          ({ role, content }) => ({ role, content }),
        ),
        goals: [],
        signal: controller.signal,
        onToken: (token) => {
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantId ? { ...message, content: message.content + token } : message,
            ),
          )
        },
      })
      setStatus('online')
    } catch (err) {
      if (err.name !== 'AbortError') {
        setMessages((current) => current.filter((message) => message.id !== assistantId))
        setError(err.message || 'CareMindX AI could not reply. Please try again.')
        checkHealth().then(setStatus)
      }
    } finally {
      setLoading(false)
      abortRef.current = null
    }
  }

  const statusText = {
    checking: 'Checking connection…',
    online: 'API server reachable',
    'not-configured': 'AI key not configured',
    offline: 'AI service offline',
  }[status]

  return (
    <div className="fixed bottom-5 right-5 z-[60]">
      {greeting && !open && (
        <div className="mb-3 ml-auto flex max-w-[280px] items-start gap-3 rounded-2xl border border-cyan/30 bg-bg2 p-4 text-sm text-ink shadow-2xl">
          <p className="flex-1">Hi! Want to ask something? You can chat with me here.</p>
          <button
            type="button"
            onClick={() => { setGreeting(false); writeJSON(KEYS.greetingSeen, true) }}
            aria-label="Dismiss assistant welcome"
            className="text-mute hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {open && (
        <section
          aria-label="CareMindX AI chat"
          className="mb-3 flex h-[min(620px,75vh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-cyan/30 bg-bg shadow-2xl"
        >
          <header className="flex items-center justify-between border-b border-white/10 bg-bg2 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue to-cyan text-white">
                <Bot size={20} />
              </span>
              <div>
                <h2 className="text-sm font-semibold">CareMindX AI</h2>
                <p className="text-xs text-mute">{statusText}</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="text-mute hover:text-ink">
              <X size={20} />
            </button>
          </header>

          <div ref={messagesRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm ${
                  message.role === 'user'
                    ? 'ml-auto rounded-br-sm bg-gradient-to-br from-blue to-violet text-white'
                    : 'rounded-bl-sm border border-white/10 bg-white/5 text-ink'
                }`}
              >
                {message.content || (loading && message.role === 'assistant' ? 'Thinking…' : '')}
              </div>
            ))}
            {error && (
              <p role="alert" className="rounded-xl bg-pink/10 p-3 text-xs text-pink">
                {error}
                {!canChat && <Link to="/login" className="ml-1 font-semibold underline">Sign in</Link>}
              </p>
            )}
          </div>

          <form onSubmit={send} className="border-t border-white/10 p-3">
            <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-white/5 p-2 focus-within:border-cyan/60">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    event.currentTarget.form.requestSubmit()
                  }
                }}
                rows={1}
                maxLength={2000}
                aria-label="Message CareMindX AI"
                placeholder={canChat ? 'Ask me something…' : 'Sign in as a patient to chat'}
                disabled={!canChat}
                className="max-h-24 min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-ink outline-none placeholder:text-mute"
              />
              <button
                type="submit"
                disabled={!canChat || !input.trim() || loading}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue to-violet text-white disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-mute">AI support is not a replacement for professional care.</p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-label={open ? 'Close CareMindX AI chat' : 'Open CareMindX AI chat'}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue to-violet text-white shadow-[0_0_24px_rgba(36,107,253,.55)] transition hover:scale-105"
      >
        {open ? <X size={23} /> : <Bot size={25} />}
      </button>
    </div>
  )
}
