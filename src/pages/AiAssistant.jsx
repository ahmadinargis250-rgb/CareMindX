import { useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import {
  Heart, Wind, Compass, Lightbulb, Rocket, CalendarCheck, ShieldCheck, Brain,
  Stethoscope, AlertTriangle, MessageCircle, Smile, Laugh, Meh, Frown, Zap,
  MessagesSquare, PenLine, Sparkles, Repeat, Phone, FileText, Mic, ClipboardList, Check,
} from 'lucide-react'
import Orb3D from '../components/Orb3D.jsx'
import ChatApp from '../components/chat/ChatApp.jsx'
import { GOALS, KEYS, readJSON, writeJSON, removeKey, uid } from '../lib/ai.js'

/* ---------- shared helpers ---------- */
const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay }}
  >
    {children}
  </motion.div>
)

const Tilt = ({ children, className = '' }) => (
  <motion.div
    whileHover={{ rotateX: 6, rotateY: -6, scale: 1.03 }}
    style={{ transformPerspective: 900 }}
    className={className}
  >
    {children}
  </motion.div>
)

const Title = ({ children, sub }) => (
  <Reveal>
    <h2 className="mx-auto max-w-3xl text-center text-3xl font-bold sm:text-5xl">{children}</h2>
    {sub && <p className="mx-auto mt-4 max-w-2xl text-center text-mute">{sub}</p>}
  </Reveal>
)

const Section = ({ id, children }) => (
  <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">{children}</section>
)

const PrimaryBtn = ({ children, onClick, href }) => {
  const cls =
    'inline-block cursor-pointer rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)] transition hover:scale-105'
  return href ? <a href={href} className={cls}>{children}</a> : <button onClick={onClick} className={cls}>{children}</button>
}

const Glow = ({ children }) => (
  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue to-violet text-white shadow-[0_0_25px_rgba(139,92,246,.6)]">
    {children}
  </div>
)

function Visual({ Icon }) {
  return (
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ repeat: Infinity, duration: 4 }}
      className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center"
    >
      <span className="absolute inset-0 animate-[spin_14s_linear_infinite] rounded-full border border-dashed border-cyan/50" />
      <span className="orb absolute inset-3 rounded-full opacity-80" />
      <Icon className="relative text-white" size={32} />
    </motion.div>
  )
}

const FloatCard = ({ cls, kicker, title, delay }) => (
  <motion.div
    className={`glass absolute max-w-[220px] px-4 py-3 ${cls}`}
    animate={{ y: [0, -12, 0] }}
    transition={{ repeat: Infinity, duration: 4, delay }}
  >
    <div className="text-[10px] font-semibold tracking-widest text-cyan">{kicker}</div>
    <div className="text-xs text-mute">{title}</div>
  </motion.div>
)

// Scrolls to the chat and (optionally) pre-fills the message box
function startChat(text) {
  document.getElementById('chat')?.scrollIntoView({ behavior: 'smooth' })
  if (text) setTimeout(() => window.dispatchEvent(new CustomEvent('cmx:prefill', { detail: text })), 500)
}

function Waves() {
  return (
    <div className="mx-auto mt-4 flex h-12 items-end justify-center gap-1" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-gradient-to-t from-blue to-cyan"
          style={{ height: 8 }}
          animate={{ height: [8, 12 + ((i * 7) % 32), 8] }}
          transition={{ repeat: Infinity, duration: 1 + (i % 5) * 0.15 }}
        />
      ))}
    </div>
  )
}

/* ---------- 1. Hero ---------- */
function AIHero() {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 700], [0, -90])
  const glowY = useTransform(scrollY, [0, 700], [0, 120])

  return (
    <section className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 pt-28 lg:grid-cols-2">
      <motion.div
        style={{ y: glowY }}
        className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet/20 blur-3xl"
      />
      <Reveal className="relative">
        <span className="glass inline-block px-4 py-1 text-xs tracking-widest text-cyan">MEET CAREMINDX AI</span>
        <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-6xl">
          Your Mind Deserves to <span className="grad">Be Heard.</span>
        </h1>
        <p className="mt-4 text-xl text-cyan/90">Meet Your Personal Mental Wellness Companion.</p>
        <p className="mt-4 max-w-lg text-mute">
          Explore your feelings, discover helpful coping strategies and receive supportive wellness guidance
          through an intelligent AI-powered experience designed around your emotional wellbeing.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <PrimaryBtn onClick={() => startChat()}>Start Conversation</PrimaryBtn>
          <a href="#features" className="glass px-6 py-3 font-semibold">Discover AI Features</a>
        </div>
      </Reveal>

      <motion.div style={{ y }} className="relative h-[460px] sm:h-[600px]">
        <Orb3D className="h-full w-full" />
        <FloatCard cls="left-0 top-10" kicker="EMOTIONAL SUPPORT" title="A space to express yourself." delay={0} />
        <FloatCard cls="right-0 top-1/2" kicker="WELLNESS GUIDANCE" title="Explore helpful strategies." delay={1} />
        <FloatCard cls="bottom-6 left-4" kicker="24/7 AI ASSISTANT" title="Available whenever the service is operational." delay={2} />
      </motion.div>
    </section>
  )
}

/* ---------- 2. Meet your AI ---------- */
const meet = [
  ['Emotional Support', Heart], ['Stress Management', Wind],
  ['Coping Strategies', Compass], ['Wellness Guidance', Lightbulb],
]

function MeetYourAI() {
  return (
    <Section>
      <Title>Technology That Listens. Support That Understands.</Title>
      <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <Orb3D className="h-[380px] w-full sm:h-[460px]" />
          <Waves />
        </Reveal>
        <Reveal delay={0.15}>
          <h3 className="text-2xl font-semibold">What is CareMindX AI?</h3>
          <p className="mt-3 text-mute">
            CareMindX AI is an emotional wellness companion inside the CareMindX ecosystem. It listens,
            acknowledges how you feel and suggests general, practical ideas to help you cope. It works
            alongside licensed psychologists. It never replaces them.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {meet.map(([t, Icon]) => (
              <div key={t} className="glass flex items-center gap-3 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue to-violet">
                  <Icon size={20} />
                </span>
                <span className="text-sm font-medium">{t}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

/* ---------- 3. Capabilities ---------- */
const caps = [
  ['Emotional Support', 'Express your thoughts and feelings in a supportive conversational environment.', Heart, "I'd like to talk about how I'm feeling."],
  ['Stress Management', 'Explore helpful techniques for managing everyday stress.', Wind, 'Can you suggest ways to manage everyday stress?'],
  ['Coping Strategies', 'Discover practical strategies for navigating difficult situations.', Compass, 'Help me explore coping strategies for a difficult situation.'],
  ['Wellness Guidance', 'Explore general emotional wellness information and helpful suggestions.', Lightbulb, 'Can you share some general emotional wellness tips?'],
  ['Motivation', 'Receive encouragement and supportive wellness prompts.', Rocket, 'I need some motivation today.'],
  ['Continuous Engagement', 'Build healthy wellness habits through regular interactions and check-ins.', CalendarCheck, 'Help me build a small daily wellness habit.'],
]

function Capabilities() {
  return (
    <Section id="features">
      <Title>Your Wellness Companion. Multiple Ways to Help.</Title>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" style={{ perspective: 1000 }}>
        {caps.map(([t, d, Icon, prompt], i) => (
          <Reveal key={t} delay={(i % 3) * 0.1}>
            <Tilt className="glass flex h-full flex-col p-7 text-center">
              <Visual Icon={Icon} />
              <h3 className="text-lg font-semibold">{t}</h3>
              <p className="mt-2 flex-1 text-sm text-mute">{d}</p>
              <button onClick={() => startChat(prompt)} className="mt-5 text-sm font-semibold text-cyan">
                Explore →
              </button>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ---------- 4. Chat ---------- */
function ChatSection() {
  return (
    <Section id="chat">
      <Title sub="A private space to talk. Replies come from a secure server connection, and the status light below shows whether it is connected right now.">
        Talk to CareMindX AI.
      </Title>
      <Reveal className="mt-10"><ChatApp /></Reveal>
      <div className="mt-6 grid gap-3 text-xs text-mute md:grid-cols-3">
        <p className="glass p-4"><b className="text-cyan">LIVE</b> when the server is connected: AI conversation, crisis-language safety layer.</p>
        <p className="glass p-4"><b className="text-cyan">ON THIS DEVICE</b>: mood history, wellness goals and optional saved chats stay in your browser.</p>
        <p className="glass p-4"><b className="text-violet">PLANNED</b>: user accounts, synced history and psychologist alerts. These are not available yet.</p>
      </div>
    </Section>
  )
}

/* ---------- 5. Mood check-in ---------- */
const MOODS = [
  { key: 'very-happy', label: 'Very Happy', Icon: Laugh, reply: "That's wonderful to hear. Take a moment to notice what contributed to this feeling.", ask: 'What made today feel good?' },
  { key: 'happy', label: 'Happy', Icon: Smile, reply: "I'm glad you're feeling good. Small good moments are worth noticing.", ask: 'Is there something you want to carry forward into tomorrow?' },
  { key: 'neutral', label: 'Neutral', Icon: Meh, reply: 'A neutral day is completely okay. Not every day needs to feel big.', ask: 'Is there anything small that could make today a little better?' },
  { key: 'sad', label: 'Sad', Icon: Frown, reply: "I'm sorry today feels heavy. Your feelings are valid, and you do not have to carry them alone. If this feeling lasts or becomes overwhelming, speaking with a qualified professional can help.", ask: 'Would you like to share what has been on your mind?' },
  { key: 'stressed', label: 'Stressed', Icon: Zap, reply: 'That sounds like a lot to hold. Pausing for a few slow breaths can help create a little space.', ask: 'What feels most pressing right now?' },
]

const fmtDate = (ts) => new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' })

function MoodCheckIn() {
  const [picked, setPicked] = useState(null)
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [history, setHistory] = useState(() => readJSON(KEYS.moods, []))

  function save() {
    const entry = { id: uid(), key: picked.key, label: picked.label, note: note.trim(), ts: Date.now() }
    const next = [entry, ...history].slice(0, 30)
    setHistory(next)
    writeJSON(KEYS.moods, next)
    setSaved(true)
  }

  function clearHistory() {
    removeKey(KEYS.moods)
    setHistory([])
  }

  return (
    <Section id="mood">
      <Title>How Are You Feeling Today?</Title>
      <Reveal className="mt-10">
        <div className="glass mx-auto max-w-3xl p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {MOODS.map((m) => (
              <motion.button
                key={m.key}
                whileHover={{ y: -6, scale: 1.05 }}
                onClick={() => { setPicked(m); setSaved(false) }}
                aria-pressed={picked?.key === m.key}
                className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-sm transition ${
                  picked?.key === m.key
                    ? 'border-cyan bg-cyan/10 shadow-[0_0_24px_rgba(0,229,255,.4)]'
                    : 'border-white/10 bg-white/5 hover:border-cyan/50'
                }`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue to-violet shadow-[0_0_18px_rgba(139,92,246,.6)]">
                  <m.Icon size={24} />
                </span>
                {m.label}
              </motion.button>
            ))}
          </div>

          {picked && (
            <div className="mt-6 space-y-4">
              <p className="rounded-xl border border-cyan/25 bg-white/5 p-4 text-sm">{picked.reply}</p>
              <label className="block text-sm">
                <span className="text-mute">{picked.ask} (optional)</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  maxLength={300}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm outline-none focus:border-cyan/60"
                />
              </label>
              {saved ? (
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex items-center gap-2 text-sm text-cyan"><Check size={16} /> Mood saved on this device.</span>
                  <button onClick={() => startChat(`I'm feeling ${picked.label.toLowerCase()} today.`)} className="text-sm underline">
                    Talk about it with CareMindX AI
                  </button>
                </div>
              ) : (
                <PrimaryBtn onClick={save}>Save my mood</PrimaryBtn>
              )}
            </div>
          )}

          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between text-xs text-mute">
              <span>Recent check-ins (stored only in this browser)</span>
              {history.length > 0 && <button onClick={clearHistory} className="text-pink hover:underline">Clear</button>}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {history.length === 0 && <span className="text-xs text-mute">No check-ins yet.</span>}
              {history.slice(0, 7).map((h) => (
                <span key={h.id} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs">
                  {fmtDate(h.ts)} · {h.label}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[11px] text-mute">
              Mood selections are not clinical diagnoses. Syncing mood history to your account will be available when the backend is connected.
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}

/* ---------- 6. Personalization ---------- */
const nodes = [
  ['Wellness goals', 50, 10, Compass], ['Emotional preferences', 90, 40, Heart],
  ['Daily check-ins', 78, 88, Smile], ['Recommendations', 22, 88, Sparkles],
  ['Conversation history', 10, 40, MessagesSquare],
]

function Personalization() {
  const [prefs, setPrefs] = useState(() => {
    const p = readJSON(KEYS.prefs, {})
    return { personalize: !!p.personalize, goals: Array.isArray(p.goals) ? p.goals : [] }
  })

  function update(next) {
    setPrefs(next)
    writeJSON(KEYS.prefs, next)
  }
  const toggleGoal = (g) =>
    update({ ...prefs, goals: prefs.goals.includes(g) ? prefs.goals.filter((x) => x !== g) : [...prefs.goals, g] })

  return (
    <Section>
      <Title>Your Journey. Your Preferences. Your Support.</Title>
      <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto h-[340px] w-full max-w-md">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {nodes.map(([, x, y], i) => (
                <line key={i} x1="50" y1="50" x2={x} y2={y} stroke="#00E5FF" strokeOpacity=".6" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="dash" />
              ))}
            </svg>
            <div className="orb absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-sm font-bold">You</div>
            {nodes.map(([t, x, y, Icon]) => (
              <motion.div
                key={t}
                style={{ left: `${x}%`, top: `${y}%` }}
                className="glass absolute flex w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 p-2 text-center text-[11px]"
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 4 }}
              >
                <Icon size={16} className="text-cyan" /> {t}
              </motion.div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="glass p-6">
            <h3 className="font-semibold">Your wellness goals</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {GOALS.map((g) => (
                <button
                  key={g}
                  onClick={() => toggleGoal(g)}
                  aria-pressed={prefs.goals.includes(g)}
                  className={`rounded-full border px-4 py-2 text-xs transition ${
                    prefs.goals.includes(g) ? 'border-cyan bg-cyan/15 text-cyan' : 'border-white/15 text-mute hover:border-cyan/50'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <label className="mt-6 flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={prefs.personalize}
                onChange={(e) => update({ ...prefs, personalize: e.target.checked })}
                className="mt-1"
              />
              <span>
                Let CareMindX AI use my selected goals to personalise its replies.
                <span className="block text-xs text-mute">Off by default. Only your chosen goals are shared, never saved chats. You can turn this off at any time.</span>
              </span>
            </label>
            <p className="mt-4 text-xs text-mute">Saved on this device. Account-wide preferences are planned.</p>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

/* ---------- 7. Safety ---------- */
const safety = [
  ['Privacy First', 'Chats are not saved unless you choose to save them on your own device. Messages are processed by the CareMindX server and the AI provider to create replies.', ShieldCheck],
  ['Ethical AI', 'AI is used to support wellness, with clear limits. It does not diagnose, prescribe or replace professional judgment.', Brain],
  ['Professional Guidance', 'CareMindX AI encourages support from qualified psychologists when it fits.', Stethoscope],
  ['Crisis Awareness', 'A safety layer in the server checks messages for possible crisis language before the AI replies. Its rules are being reviewed with qualified professionals.', AlertTriangle],
]

function SafetySection() {
  return (
    <Section>
      <Title>Responsible AI. Human-Centered Care.</Title>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" style={{ perspective: 1000 }}>
        {safety.map(([t, d, Icon], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <Tilt className="glass h-full p-6">
              <Glow><Icon size={26} /></Glow>
              <h3 className="text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-mute">{d}</p>
            </Tilt>
          </Reveal>
        ))}
      </div>
      <Reveal>
        <p className="mx-auto mt-8 max-w-3xl rounded-xl border border-pink/40 bg-pink/10 px-5 py-4 text-center text-sm text-mute">
          CareMindX AI is not an emergency service. If you or someone else may be in immediate danger,
          contact your local emergency services or a trusted person right away.
        </p>
      </Reveal>
    </Section>
  )
}

/* ---------- 8. How it works ---------- */
const steps = [
  ['Start a Conversation', MessageCircle], ['Express Your Feelings', PenLine],
  ['Explore Helpful Guidance', Lightbulb], ['Continue Your Wellness Journey', Repeat],
]

function HowItWorks() {
  return (
    <Section>
      <Title>Your Wellness Journey Starts With a Conversation.</Title>
      <div className="relative mt-14 grid gap-8 md:grid-cols-4">
        <motion.div
          className="absolute left-0 top-7 hidden h-0.5 bg-gradient-to-r from-blue via-cyan to-violet md:block"
          initial={{ width: 0 }}
          whileInView={{ width: '100%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.5 }}
        />
        {steps.map(([s, Icon], i) => (
          <Reveal key={s} delay={i * 0.15} className="relative text-center">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4 + i * 0.3 }}
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-bg2 text-cyan shadow-[0_0_20px_rgba(0,229,255,.5)] ring-2 ring-cyan"
            >
              <Icon size={22} />
            </motion.div>
            <p className="text-xs text-mute">STEP {i + 1}</p>
            <p className="font-medium">{s}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ---------- 9. Future ---------- */
const future = [
  ['WhatsApp AI Assistant', MessageCircle], ['Voice AI Call Bot', Phone],
  ['AI Document Understanding', FileText], ['AI-Generated Wellness Plans', ClipboardList],
  ['Voice Mood Analysis', Mic],
]

function Future() {
  return (
    <Section>
      <Title sub="These are planned capabilities. None of them is available today.">The Future of Connected Wellness.</Title>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {future.map(([t, Icon], i) => (
          <Reveal key={t} delay={i * 0.08}>
            <div className="glass h-full p-5 text-center opacity-90">
              <Glow><Icon size={24} /></Glow>
              <p className="text-sm font-medium">{t}</p>
              <span className="mt-3 inline-block rounded-full border border-violet/60 px-3 py-1 text-[10px] tracking-widest text-violet">COMING SOON</span>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ---------- 10. Final CTA ---------- */
function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <div className="glass relative overflow-hidden bg-gradient-to-br from-blue/20 via-violet/15 to-pink/15">
        <Orb3D className="absolute inset-0 opacity-60" />
        <div className="relative z-10 px-6 py-24 text-center">
          <h2 className="mx-auto max-w-3xl text-3xl font-bold sm:text-5xl">
            Sometimes, Starting With a Conversation Makes All the Difference.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-mute">
            Take a moment for yourself. Explore your feelings and discover supportive wellness guidance with CareMindX AI.
          </p>
          <div className="mt-8">
            <PrimaryBtn onClick={() => startChat()}>Start Your Conversation</PrimaryBtn>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function AiAssistant() {
  return (
    <main>
      <AIHero />
      <MeetYourAI />
      <Capabilities />
      <ChatSection />
      <MoodCheckIn />
      <Personalization />
      <SafetySection />
      <HowItWorks />
      <Future />
      <FinalCta />
    </main>
  )
}