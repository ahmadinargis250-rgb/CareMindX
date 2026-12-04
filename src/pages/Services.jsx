import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import {
  Bot, ScanLine, TrendingUp, UserSearch, CalendarDays, Video, Network,
  ClipboardList, Gauge, Activity, MessageCircle, Phone, Wallet, CreditCard,
  Smartphone, History, RotateCcw, Check, Search, MousePointerClick, BadgeCheck,
  Languages, Banknote, Clock, Smile, BookOpen, Sparkles, HeartPulse,
} from 'lucide-react'
import Scene from '../components/Scenes.jsx'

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

const Glow = ({ children }) => (
  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue to-violet text-white shadow-[0_0_25px_rgba(139,92,246,.6)]">
    {children}
  </div>
)

const Title = ({ children, sub }) => (
  <Reveal>
    <h2 className="mx-auto max-w-3xl text-center text-3xl font-bold sm:text-5xl">{children}</h2>
    {sub && <p className="mx-auto mt-4 max-w-2xl text-center text-mute">{sub}</p>}
  </Reveal>
)

const Section = ({ id, children }) => (
  <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
    {children}
  </section>
)

const Sample = ({ text = 'SAMPLE DATA' }) => (
  <span className="rounded-full border border-cyan/40 px-2 py-0.5 text-[10px] tracking-widest text-cyan">
    {text}
  </span>
)

const Disclaimer = ({ children }) => (
  <p className="mt-5 rounded-xl border border-violet/40 bg-violet/10 px-4 py-3 text-xs text-mute">
    {children}
  </p>
)

const PrimaryBtn = ({ children, href = '#', className = '' }) => (
  <a
    href={href}
    className={`inline-block rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)] transition hover:scale-105 ${className}`}
  >
    {children}
  </a>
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
    className={`glass absolute px-4 py-3 ${cls}`}
    animate={{ y: [0, -12, 0] }}
    transition={{ repeat: Infinity, duration: 4, delay }}
  >
    <div className="text-sm font-semibold">{kicker}</div>
    <div className="text-xs text-mute">{title}</div>
  </motion.div>
)

/* ---------- 1. Hero ---------- */
function ServicesHero() {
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
        <span className="glass inline-block px-4 py-1 text-xs tracking-widest text-cyan">
          EXPLORE CAREMINDX SERVICES
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-6xl">
          Intelligent Care.<br />
          <span className="grad">Human Connection.</span><br />
          Better <span className="grad">Wellbeing.</span>
        </h1>
        <p className="mt-5 max-w-lg text-mute">
          Discover a connected ecosystem of AI-powered wellness support, personalized mental health
          assessments and professional psychological care designed around your wellbeing.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <PrimaryBtn href="#services-list">Explore Our Services</PrimaryBtn>
          <a href="#booking" className="glass px-6 py-3 font-semibold">Get Started</a>
        </div>
      </Reveal>

      <motion.div style={{ y }} className="relative h-[460px] sm:h-[600px]">
        <Scene kind="brain" className="h-full w-full" />
        <FloatCard cls="left-0 top-10" kicker="AI Wellness Assistant" title="Available 24/7" delay={0} />
        <FloatCard cls="right-0 top-1/2" kicker="Personalized Assessments" title="Understand Your Wellbeing" delay={1} />
        <FloatCard cls="bottom-6 left-4" kicker="Professional Support" title="Connect With Experts" delay={2} />
      </motion.div>
    </section>
  )
}

/* ---------- 2. All services ---------- */
const services = [
  ['AI Wellness Assistant',
    'Access AI-powered emotional wellness support, stress management guidance, coping strategies and motivational assistance.',
    Bot, [], '#ai'],
  ['Mental Health Assessment',
    'Explore structured mental wellness assessments designed to help you understand emotional patterns and wellbeing concerns.',
    ScanLine, ['PHQ-9', 'GAD-7', 'DASS'], '#assessment'],
  ['AI Wellness Reports',
    'Receive assessment summaries, emotional insights, relevant wellness recommendations and suggested next steps.',
    TrendingUp, [], '#reports'],
  ['Smart Psychologist Matching',
    'Discover suitable mental health professionals based on specialization, language, preferences, budget and availability.',
    UserSearch, [], '#matching'],
  ['Appointment Booking',
    'Find available professionals, select consultation times and manage your appointments through one connected platform.',
    CalendarDays, [], '#booking'],
  ['Online Therapy',
    'Connect with psychologists through secure messaging, audio consultations and video sessions.',
    Video, [], '#therapy'],
  ['Continuous Care',
    'Stay engaged through daily mood check-ins, emotional journaling, AI follow-ups, progress tracking and wellness recommendations.',
    Network, [], '#care'],
]

function AllServices() {
  return (
    <Section id="services-list">
      <Title>Everything You Need for Your Mental Wellbeing.</Title>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" style={{ perspective: 1000 }}>
        {services.map(([t, d, Icon, chips, href], i) => (
          <Reveal key={t} delay={(i % 3) * 0.1} className={i === 6 ? 'lg:col-start-2' : ''}>
            <Tilt className="glass flex h-full flex-col p-7">
              <div className="mb-2 flex items-center justify-between">
                <span className="grad text-3xl font-bold">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <Visual Icon={Icon} />
              <h3 className="text-xl font-semibold">{t}</h3>
              <p className="mt-2 flex-1 text-sm text-mute">{d}</p>
              {chips.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {chips.map((c) => (
                    <span key={c} className="rounded-full border border-cyan/40 px-3 py-1 text-xs text-cyan">{c}</span>
                  ))}
                </div>
              )}
              <a href={href} className="mt-5 text-sm font-semibold text-cyan">Explore Service →</a>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ---------- 3. AI assistant ---------- */
function AiSphere() {
  const reduce = useReducedMotion()
  const bars = Array.from({ length: 26 }, (_, i) => i)

  return (
    <div className="relative mx-auto flex h-[min(80vw,20rem)] w-[min(80vw,20rem)] items-center justify-center sm:h-96 sm:w-96">
      <span className="absolute inset-0 animate-[spin_30s_linear_infinite] rounded-full border border-dashed border-cyan/40" />
      <span className="absolute inset-6 animate-[spin_20s_linear_infinite_reverse] rounded-full border border-violet/40" />
      <span className="absolute inset-12 rounded-full border border-blue/30" />
      <motion.div
        className="orb h-44 w-44 rounded-full"
        animate={reduce ? {} : { scale: [1, 1.07, 1] }}
        transition={{ repeat: Infinity, duration: 4 }}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.span
          key={i}
          className="absolute h-2 w-2 rounded-full bg-cyan shadow-[0_0_10px_#00E5FF]"
          style={{ left: `${15 + i * 14}%`, top: `${20 + ((i * 23) % 50)}%` }}
          animate={reduce ? {} : { y: [0, -18, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 3 + i * 0.4 }}
        />
      ))}
      <div className="absolute bottom-3 flex h-12 items-end gap-1">
        {bars.map((i) => (
          <motion.span
            key={i}
            className="w-1 rounded-full bg-gradient-to-t from-blue to-cyan"
            style={{ height: 8 }}
            animate={reduce ? {} : { height: [8, 12 + ((i * 7) % 32), 8] }}
            transition={{ repeat: Infinity, duration: 1 + (i % 5) * 0.15 }}
          />
        ))}
      </div>
    </div>
  )
}

const chat = [
  ['me', 'I have been feeling overwhelmed with exams.'],
  ['ai', 'That sounds really heavy. Would you like to try a short breathing exercise, or talk it through first?'],
  ['me', "Let's try breathing."],
  ['ai', 'Great. Breathe in for 4 seconds, hold for 4, then out for 6. I will count with you.'],
]

const aiFeatures = [
  'Emotional support', 'Wellness guidance', 'Stress management',
  'Coping strategies', 'Motivation and engagement',
]

function AiAssistant() {
  return (
    <Section id="ai">
      <Title>Support That Understands Your Wellbeing.</Title>
      <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
        <Reveal><AiSphere /></Reveal>
        <Reveal delay={0.15}>
          <h3 className="text-2xl font-semibold">Meet CareMindX AI.</h3>
          <p className="mt-3 text-mute">
            Your AI-powered wellness companion provides emotional support, helpful coping strategies,
            stress management guidance and motivational assistance.
          </p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {aiFeatures.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm">
                <Check size={16} className="text-cyan" /> {f}
              </li>
            ))}
          </ul>

          <div className="glass mt-6 space-y-3 p-4 text-sm">
            <div className="flex items-center justify-between text-xs text-mute">
              <span>Sample conversation</span><Sample text="DEMO" />
            </div>
            {chat.map(([who, msg], i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.9, duration: 0.5 }}
                className={
                  who === 'me'
                    ? 'ml-auto w-fit max-w-[85%] rounded-xl bg-blue/30 px-3 py-2'
                    : 'w-fit max-w-[85%] rounded-xl bg-white/10 px-3 py-2'
                }
              >
                {msg}
              </motion.div>
            ))}
          </div>

          <PrimaryBtn href="/ai-assistant" className="mt-6">Explore AI Assistant</PrimaryBtn>
          <Disclaimer>
            CareMindX AI is not a substitute for licensed psychological care and does not diagnose
            mental disorders.
          </Disclaimer>
        </Reveal>
      </div>
    </Section>
  )
}

/* ---------- 4. Assessments ---------- */
const assessments = [
  ['PHQ-9', 'Depression symptom assessment questionnaire.', ClipboardList],
  ['GAD-7', 'Anxiety symptom assessment questionnaire.', Gauge],
  ['DASS', 'Depression, Anxiety and Stress Scales.', Activity],
]

function Assessments() {
  return (
    <section id="assessment" className="relative scroll-mt-24 overflow-hidden py-24">
      <Scene kind="brain" className="pointer-events-none absolute inset-0 opacity-25" />
      <div className="relative mx-auto max-w-6xl px-5">
        <Title>Understand Your Mental Wellbeing.</Title>
        <div className="mt-12 grid gap-6 md:grid-cols-3" style={{ perspective: 1000 }}>
          {assessments.map(([t, d, Icon], i) => (
            <Reveal key={t} delay={i * 0.1}>
              <Tilt className="glass bg-bg2/70 p-7 text-center">
                <Visual Icon={Icon} />
                <h3 className="text-xl font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-mute">{d}</p>
                <button className="mt-5 text-sm font-semibold text-cyan">Learn More →</button>
              </Tilt>
            </Reveal>
          ))}
        </div>
        <div className="mx-auto max-w-3xl">
          <Disclaimer>
            Assessment questions, scoring methods and interpretation rules are provided and approved
            by the CareMindX psychology team. Assessment results are not a substitute for professional
            evaluation.
          </Disclaimer>
        </div>
      </div>
    </section>
  )
}

/* ---------- 5. Reports ---------- */
const history = [40, 55, 48, 66, 72]
const insights = [['Stress', 62], ['Anxiety', 48], ['Mood', 71]]
const recs = ['Try a daily 5-minute breathing routine', 'Keep a short evening journal', 'Maintain a regular sleep schedule']
const nexts = ['Review your report with a professional', 'Book a consultation', 'Repeat the assessment in two weeks']

function Reports() {
  return (
    <Section id="reports">
      <Title>From Assessment to Understanding.</Title>
      <Reveal className="mt-12">
        <motion.div
          style={{ transformPerspective: 1200 }}
          whileHover={{ rotateX: 2, rotateY: -2 }}
          className="glass p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">CareMindX Wellness Report</h3>
            <Sample />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="mb-4 text-sm font-semibold">Assessment History</p>
              <div className="flex h-32 items-end gap-3">
                {history.map((v, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col justify-end">
                    <motion.div
                      className="rounded-t-md bg-gradient-to-t from-blue to-cyan"
                      initial={{ height: 0 }}
                      whileInView={{ height: `${v}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: i * 0.1 }}
                    />
                    <span className="mt-1 text-center text-[10px] text-mute">W{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="mb-4 text-sm font-semibold">Emotional Insights</p>
              <div className="space-y-4">
                {insights.map(([n, v], i) => (
                  <div key={n}>
                    <div className="mb-1 flex justify-between text-xs text-mute"><span>{n}</span><span>{v}%</span></div>
                    <div className="h-2 rounded-full bg-white/10">
                      <motion.div
                        className="h-2 rounded-full bg-gradient-to-r from-violet to-cyan"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${v}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: i * 0.15 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="mb-4 text-sm font-semibold">Severity Indicator</p>
              <div className="grid grid-cols-3 gap-1">
                {['Low', 'Moderate', 'High'].map((l, i) => (
                  <div
                    key={l}
                    className={`rounded-md py-2 text-center text-xs ${
                      i === 1 ? 'bg-violet shadow-[0_0_18px_rgba(139,92,246,.8)]' : 'bg-white/10 text-mute'
                    }`}
                  >
                    {l}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-mute">
                Demonstration indicator only. It is not a diagnosis.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="mb-3 text-sm font-semibold">Wellness Recommendations</p>
              <ul className="space-y-2 text-sm text-mute">
                {recs.map((r) => (
                  <li key={r} className="flex items-start gap-2"><Sparkles size={16} className="mt-0.5 shrink-0 text-cyan" />{r}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="mb-3 text-sm font-semibold">Suggested Next Steps</p>
              <ul className="space-y-2 text-sm text-mute">
                {nexts.map((r) => (
                  <li key={r} className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-cyan" />{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
        <div className="mt-8 text-center">
          <PrimaryBtn href="/ai-assistant">Explore Assessment Reports</PrimaryBtn>
        </div>
      </Reveal>
    </Section>
  )
}

/* ---------- 6. Matching ---------- */
const criteria = [
  ['Specialization', Search], ['Language preference', Languages],
  ['Gender preference', Smile], ['Consultation budget', Banknote], ['Availability', Clock],
]

const people = [
  ['SO', 'Dr. Sample One', 'MS Clinical Psychology', 'Anxiety and Stress', '8 years', 'Urdu, English', 'PKR 3,000'],
  ['ST', 'Dr. Sample Two', 'MPhil Psychology', 'Depression and Mood', '6 years', 'Urdu, Dari, English', 'PKR 2,500'],
  ['SH', 'Dr. Sample Three', 'MS Counseling Psychology', 'Relationships and Burnout', '10 years', 'Urdu, English', 'PKR 3,500'],
]

function Matching() {
  return (
    <Section id="matching">
      <Title sub="Discover qualified mental health professionals based on your preferences and support needs.">
        Connect With the Right Professional.
      </Title>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {criteria.map(([c, Icon]) => (
          <span key={c} className="glass flex items-center gap-2 px-4 py-2 text-sm">
            <Icon size={16} className="text-cyan" /> {c}
          </span>
        ))}
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3" style={{ perspective: 1000 }}>
        {people.map(([ini, name, q, spec, exp, lang, fee], i) => (
          <Reveal key={name} delay={i * 0.1}>
            <Tilt className="glass p-6">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue to-violet text-2xl font-bold">
                {ini}
              </div>
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                {name} <BadgeCheck size={18} className="text-cyan" />
              </h3>
              <p className="text-sm text-mute">{q}</p>
              <p className="mt-1 text-cyan">{spec}</p>
              <p className="mt-2 text-sm text-mute">Experience: {exp}</p>
              <p className="text-sm text-mute">Languages: {lang}</p>
              <p className="text-sm text-mute">Fee: {fee} / session</p>
              <button className="mt-4 w-full rounded-full border border-cyan/50 py-2 text-sm hover:bg-cyan/10">
                View Profile
              </button>
              <p className="mt-3 text-center text-xs text-mute">Demonstration data only</p>
            </Tilt>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-mute">
        Only psychologists whose credentials have been verified and approved will be displayed on the live platform.
      </p>
    </Section>
  )
}

/* ---------- 7. Booking ---------- */
const bookingSteps = [
  ['Discover Psychologists', Search],
  ['Select a Professional', MousePointerClick],
  ['Choose Available Time', Clock],
  ['Confirm Appointment', Check],
  ['Receive Booking Confirmation', BadgeCheck],
]

const modes = [
  ['Chat sessions', MessageCircle],
  ['Audio consultations', Phone],
  ['Video therapy sessions', Video],
]

const pay = [
  ['JazzCash', Smartphone], ['Easypaisa', Smartphone], ['Debit/Credit Cards', CreditCard],
  ['Wallet balance', Wallet], ['Transaction history', History], ['Refund management', RotateCcw],
]

const available = [3, 5, 8, 12, 14, 17, 21, 24, 28]

function Calendar() {
  const days = Array.from({ length: 30 }, (_, i) => i + 1)
  return (
    <motion.div
      style={{ transformPerspective: 900 }}
      animate={{ rotateX: [14, 8, 14], rotateY: [-12, -6, -12] }}
      transition={{ repeat: Infinity, duration: 7 }}
      className="glass mx-auto w-full max-w-sm p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold">Sample Calendar</span>
        <Sample text="DEMO" />
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-mute">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i}>{d}</span>)}
        {[0, 1].map((i) => <span key={`e${i}`} />)}
        {days.map((d) => (
          <span
            key={d}
            className={`rounded-md py-1.5 ${
              d === 14
                ? 'bg-gradient-to-br from-blue to-violet font-semibold text-white shadow-[0_0_14px_rgba(139,92,246,.9)]'
                : available.includes(d) ? 'bg-cyan/10 text-cyan' : ''
            }`}
          >
            {d}
          </span>
        ))}
      </div>
      <div className="mt-4 flex gap-2 text-xs">
        {['10:00', '12:30', '16:00'].map((t, i) => (
          <span
            key={t}
            className={`flex-1 rounded-lg border py-2 text-center ${i === 1 ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute'}`}
          >
            {t}
          </span>
        ))}
      </div>
    </motion.div>
  )
}

function Booking() {
  return (
    <Section id="booking">
      <Title>Booking Professional Care Made Simple.</Title>

      <div className="mt-14 grid items-center gap-10 lg:grid-cols-2">
        <Reveal><Calendar /></Reveal>
        <Reveal delay={0.15}>
          <ol className="space-y-4">
            {bookingSteps.map(([t, Icon], i) => (
              <li key={t} className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-bg2 text-cyan ring-2 ring-cyan shadow-[0_0_18px_rgba(0,229,255,.5)]">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="text-xs text-mute">STEP {i + 1}</p>
                  <p className="font-medium">{t}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {modes.map(([t, Icon], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <div className="glass p-6 text-center">
              <Glow><Icon size={26} /></Glow>
              <h3 className="font-semibold">{t}</h3>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <div className="glass mt-8 p-6">
          <h3 className="mb-4 font-semibold">Payment Features</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pay.map(([t, Icon]) => (
              <span key={t} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                <Icon size={18} className="text-cyan" /> {t}
              </span>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  )
}

/* ---------- 8. Online therapy ---------- */
function Figures() {
  return (
    <svg viewBox="0 0 400 220" className="mx-auto w-full max-w-xl" aria-hidden="true">
      <defs>
        <linearGradient id="fig" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#246BFD" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="70" r="26" fill="url(#fig)" />
      <rect x="48" y="104" width="64" height="80" rx="30" fill="url(#fig)" opacity=".9" />
      <circle cx="320" cy="70" r="26" fill="url(#fig)" />
      <rect x="288" y="104" width="64" height="80" rx="30" fill="url(#fig)" opacity=".9" />
      <line x1="112" y1="140" x2="288" y2="140" stroke="#00E5FF" strokeWidth="2" className="dash" />
      <circle cy="140" r="6" fill="#00E5FF">
        <animate attributeName="cx" values="112;288;112" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="200" cy="140" r="20" fill="#071329" stroke="#00E5FF" strokeOpacity=".6" />
      <circle cx="200" cy="140" r="6" fill="#8B5CF6" />
    </svg>
  )
}

const therapyModes = [
  ['Secure messaging', MessageCircle],
  ['Audio consultations', Phone],
  ['Video sessions', Video],
]

function Therapy() {
  return (
    <Section id="therapy">
      <Title sub="Connect with psychologists through secure messaging, audio consultations and video sessions.">
        Professional Support Beyond Boundaries.
      </Title>
      <Reveal className="mt-12">
        <div className="glass p-8"><Figures /></div>
      </Reveal>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {therapyModes.map(([t, Icon], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <div className="glass p-6 text-center">
              <Glow><Icon size={26} /></Glow>
              <h3 className="font-semibold">{t}</h3>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ---------- 9. Continuous care ---------- */
const care = [
  ['Daily mood check-ins', Smile],
  ['Emotional journaling', BookOpen],
  ['AI follow-ups', Bot],
  ['Progress tracking', TrendingUp],
  ['Wellness recommendations', HeartPulse],
]

function Care() {
  return (
    <Section id="care">
      <Title sub="Mental wellbeing is a long-term journey, not a single appointment.">
        Care That Continues After the Session.
      </Title>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {care.map(([t, Icon], i) => (
          <Reveal key={t} delay={i * 0.08}>
            <Tilt className="glass h-full p-5 text-center">
              <Glow><Icon size={24} /></Glow>
              <p className="text-sm font-medium">{t}</p>
            </Tilt>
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
      <Reveal>
        <div className="glass bg-gradient-to-br from-blue/30 via-violet/20 to-pink/20 p-12 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Take the First Step Towards Better Wellbeing.</h2>
          <p className="mx-auto mt-4 max-w-xl text-mute">
            Your mental wellbeing deserves attention, understanding and support.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <PrimaryBtn href="#booking">Get Started</PrimaryBtn>
            <Link to="/about" className="glass px-7 py-3 font-semibold">Explore CareMindX</Link>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default function Services() {
  return (
    <main>
      <ServicesHero />
      <AllServices />
      <AiAssistant />
      <Assessments />
      <Reports />
      <Matching />
      <Booking />
      <Therapy />
      <Care />
      <FinalCta />
    </main>
  )
}