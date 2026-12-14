import { useState } from 'react'
import { motion } from 'motion/react'
import { Check, Frown, Laugh, Meh, Smile, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { KEYS, readJSON, uid, writeJSON } from '../../lib/ai.js'

const moods = [
  { key: 'very-happy', label: 'Very happy', Icon: Laugh },
  { key: 'happy', label: 'Happy', Icon: Smile },
  { key: 'neutral', label: 'Okay', Icon: Meh },
  { key: 'sad', label: 'Low', Icon: Frown },
  { key: 'stressed', label: 'Stressed', Icon: Zap },
]

export default function MoodCheckIn({ canChat, onTalk }) {
  const [history, setHistory] = useState(() => {
    const saved = readJSON(KEYS.moods, [])
    return Array.isArray(saved) ? saved : []
  })
  const [selected, setSelected] = useState(null)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  function saveMood() {
    if (!selected) return
    const next = [
      { id: uid(), key: selected.key, label: selected.label, note: note.trim(), ts: Date.now() },
      ...history,
    ].slice(0, 30)

    if (!writeJSON(KEYS.moods, next)) {
      setError('This check-in could not be saved in this browser.')
      return
    }

    setHistory(next)
    setNote('')
    setSelected(null)
    setError('')
    setSaved(true)
  }

  function talkAboutMood(mood, detail = '') {
    const context = `I'm feeling ${mood.label.toLowerCase()} today.`
    onTalk(detail.trim() ? `${context} ${detail.trim()}` : context)
  }

  return (
    <section className="mt-7 rounded-3xl border border-white/[.08] bg-[#08172f]/65 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-semibold tracking-[.2em] text-cyan/75">A MOMENT FOR YOU</p>
          <h3 className="mt-1 text-sm font-semibold text-ink sm:text-base">How are you feeling today?</h3>
          <p className="mt-1 text-xs text-mute">A small check-in can help you notice what you need.</p>
        </div>
        {history[0] && (
          <p className="rounded-full border border-white/[.08] bg-white/[.025] px-3 py-1.5 text-[10px] text-mute">
            Last check-in: <span className="text-cyan">{history[0].label}</span>
          </p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {moods.map(({ key, label, Icon }) => (
          <motion.button
            key={key}
            type="button"
            whileHover={{ y: -2 }}
            onClick={() => { setSelected({ key, label }); setNote(''); setError(''); setSaved(false) }}
            aria-pressed={selected?.key === key}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan/70 sm:flex-col sm:justify-center sm:gap-1.5 sm:py-3 ${
              selected?.key === key
                ? 'border-cyan/40 bg-cyan/[.09] text-cyan'
                : 'border-white/[.07] bg-white/[.025] text-mute hover:border-cyan/25 hover:bg-white/[.045] hover:text-ink'
            }`}
          >
            <Icon size={17} />
            <span>{label}</span>
          </motion.button>
        ))}
      </div>

      {selected && (
        <div className="mt-4 rounded-2xl border border-white/[.07] bg-black/[.08] p-3 sm:p-4">
          <label className="block text-xs text-mute">
            Add a note for yourself (optional)
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={300}
              rows={2}
              placeholder="What might be contributing to this feeling?"
              className="mt-2 w-full resize-y rounded-xl border border-white/[.08] bg-white/[.025] px-3 py-2.5 text-xs leading-5 text-ink outline-none placeholder:text-mute/60 focus:border-cyan/35"
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[10px] leading-4 text-mute">
              Your note stays in this browser unless you choose to share it in chat.
            </span>
            <div className="flex items-center gap-3">
              {canChat ? (
                <button
                  type="button"
                  onClick={() => talkAboutMood(selected, note)}
                  className="text-xs font-medium text-cyan transition hover:text-white"
                >
                  Talk about it
                </button>
              ) : (
                <Link
                  to="/login"
                  state={{ from: { pathname: '/ai-assistant' } }}
                  className="text-xs font-medium text-cyan transition hover:text-white"
                >
                  Sign in to chat
                </Link>
              )}
              <button
                type="button"
                onClick={saveMood}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue to-violet px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110"
              >
                <Check size={14} /> Save check-in
              </button>
            </div>
          </div>
          {error && <p role="alert" className="mt-2 text-xs text-pink">{error}</p>}
        </div>
      )}

      {history.length > 0 && !selected && (
        <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Recent mood check-ins">
          {saved && <p role="status" className="mr-1 text-[10px] text-cyan">Check-in saved privately.</p>}
          {history.slice(0, 3).map((entry) => (
            <span key={entry.id} className="rounded-full border border-white/[.07] px-2.5 py-1 text-[10px] text-mute">
              {new Date(entry.ts).toLocaleDateString([], { month: 'short', day: 'numeric' })} · {entry.label}
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
