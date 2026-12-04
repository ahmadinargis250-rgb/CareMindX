import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'motion/react'
import {
  Layers, Bot, ClipboardCheck, UserSearch, Users, User, Globe, Wallet,
  Network, Brain, Sparkles, Server, HeartPulse, ShieldCheck, Stethoscope, Check,
} from 'lucide-react'
import Scene from '../components/Scenes.jsx'

/* ---------- small shared helpers ---------- */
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

const FloatCard = ({ cls, kicker, title, delay }) => (
  <motion.div
    className={`glass absolute px-4 py-3 ${cls}`}
    animate={{ y: [0, -12, 0] }}
    transition={{ repeat: Infinity, duration: 4, delay }}
  >
    <div className="text-[10px] font-semibold tracking-widest text-cyan">{kicker}</div>
    <div className="text-sm font-semibold">{title}</div>
  </motion.div>
)

function NeuralBg({ className = '' }) {
  const { nodes, links } = useMemo(() => {
    const nodes = Array.from({ length: 36 }, (_, i) => [
      ((i * 37 + 11) % 100),
      ((i * 67 + 23) % 100),
    ])
    const links = []
    nodes.forEach((a, i) =>
      nodes.forEach((b, j) => {
        if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 22) links.push([a, b])
      })
    )
    return { nodes, links }
  }, [])
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {links.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#00E5FF" strokeOpacity=".25" strokeWidth=".15" />
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r=".5" fill="#8B5CF6" />
      ))}
    </svg>
  )
}

/* ---------- 1. Hero ---------- */
function AboutHero() {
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
          ABOUT CAREMINDX
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-6xl">
          Redefining Mental Healthcare Through{' '}
          <span className="grad">Intelligence &amp; Innovation.</span>
        </h1>
        <p className="mt-5 max-w-lg text-mute">
          CareMindX is an AI-powered digital mental healthcare ecosystem designed to make mental
          wellness support more accessible, private, personalized and connected.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="#ecosystem" className="rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)] transition hover:scale-105">
            Explore Our Ecosystem
          </a>
          <a href="#mission" className="glass px-6 py-3 font-semibold">Discover Our Mission</a>
        </div>
      </Reveal>

      <motion.div style={{ y }} className="relative h-[460px] sm:h-[600px]">
        <Scene kind="head" className="h-full w-full" />
        <FloatCard cls="left-0 top-10" kicker="AI-POWERED" title="Intelligent Wellness" delay={0} />
        <FloatCard cls="right-0 top-1/2" kicker="HUMAN-CENTERED" title="Professional Support" delay={1} />
        <FloatCard cls="bottom-6 left-4" kicker="PRIVACY-FIRST" title="Your Information Matters" delay={2} />
      </motion.div>
    </section>
  )
}

/* ---------- 2. Who we are ---------- */
function WhoWeAre() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 lg:grid-cols-2">
      <Reveal>
        <h2 className="text-3xl font-bold sm:text-5xl">Technology With a Human Purpose.</h2>
        <p className="mt-4 text-cyan/90">
          CareMindX combines artificial intelligence, mental wellness assessments, professional
          psychologists and continuous engagement tools into one connected digital healthcare ecosystem.
        </p>
        <p className="mt-5 text-mute">
          We believe mental healthcare should be more accessible, private and easier to navigate.
          CareMindX uses technology to help bridge the gap between individuals and professional
          mental health support.
        </p>
        <p className="mt-4 text-mute">
          Through AI-powered wellness assistance, structured assessments, psychologist matching and
          continuous care tools, we aim to create a more connected approach to emotional wellbeing.
        </p>
        <a href="#ecosystem" className="mt-8 inline-block rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)]">
          Discover Our Platform
        </a>
      </Reveal>
      <Scene kind="brain" className="h-[420px] w-full sm:h-[520px]" />
    </section>
  )
}

/* ---------- 3. Problems ---------- */
const problems = [
  ['Mental Health Stigma', 'Social stigma can prevent individuals from seeking the support they need.', User],
  ['Limited Accessibility', 'Access to qualified mental health professionals remains limited in many communities.', Globe],
  ['Financial Barriers', 'High consultation costs can make professional mental healthcare difficult to access.', Wallet],
  ['Lack of Continuous Support', 'People often need ongoing emotional wellness support beyond individual appointments.', Network],
]

function Visual({ Icon }) {
  return (
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ repeat: Infinity, duration: 4 }}
      className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center"
    >
      <span className="absolute inset-0 rounded-full border border-dashed border-cyan/50 animate-[spin_14s_linear_infinite]" />
      <span className="orb absolute inset-3 rounded-full opacity-80" />
      <Icon className="relative text-white" size={32} />
    </motion.div>
  )
}

function Problems() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <Title sub="Millions of people face challenges accessing the mental health support they need.">
        Breaking Barriers to Mental Healthcare.
      </Title>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" style={{ perspective: 1000 }}>
        {problems.map(([t, d, Icon], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <Tilt className="glass h-full p-6 text-center">
              <Visual Icon={Icon} />
              <h3 className="text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-mute">{d}</p>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------- 4. Mission and Vision ---------- */
function MissionVision() {
  return (
    <section id="mission" className="relative overflow-hidden py-24">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-navy/70 to-transparent" />
      <NeuralBg className="pointer-events-none absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 animate-[spin_120s_linear_infinite] opacity-60" />
      <div className="relative mx-auto grid max-w-6xl gap-8 px-5 md:grid-cols-2">
        <Reveal>
          <div className="glass h-full p-8">
            <h2 className="grad text-4xl font-bold">OUR MISSION</h2>
            <p className="mt-4 text-mute">
              To make mental healthcare more accessible, affordable, private and stigma-free through
              intelligent technology and professional psychological support.
            </p>
            <Scene kind="heart" className="mt-4 h-72 w-full" />
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="glass h-full p-8">
            <h2 className="grad text-4xl font-bold">OUR VISION</h2>
            <p className="mt-4 text-mute">
              To build a leading AI-powered mental healthcare ecosystem in Pakistan and expand
              globally, providing scalable, private and intelligent mental wellness support.
            </p>
            <Scene kind="planet" className="mt-4 h-72 w-full" />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- 5. Ecosystem ---------- */
const eco = [
  ['CareMindX', 'Your connected digital mental healthcare platform.', Layers, [15, 12]],
  ['CareMindX AI', 'An AI-powered emotional wellness assistant offering guidance and coping strategies.', Bot, [85, 12]],
  ['AI Assessment Engine', 'Structured mental wellness assessments and personalized insights.', ClipboardCheck, [15, 58]],
  ['Smart Psychologist Matching', 'Connect individuals with psychologists based on specialization, language, preferences, budget and availability.', UserSearch, [85, 58]],
  ['CareMindX Sphere', 'An anonymous mental wellness community planned for the future.', Users, [50, 91]],
]

const EcoCard = ({ t, d, Icon }) => (
  <div className="glass bg-bg2/80 p-5">
    <div className="mb-2 flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue to-violet">
        <Icon size={20} />
      </span>
      <h3 className="font-semibold">{t}</h3>
    </div>
    <p className="text-sm text-mute">{d}</p>
  </div>
)

const future = ['WhatsApp AI Support', 'Voice AI Assistant', 'AI Document Understanding', 'Voice Mood Analysis']

function Ecosystem() {
  return (
    <section id="ecosystem" className="mx-auto max-w-6xl px-5 py-24">
      <Title>One Ecosystem. Multiple Ways to Support Your Mind.</Title>

      <div className="relative mx-auto mt-12 hidden h-[760px] max-w-5xl lg:block">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {eco.map(([, , , [x, y]], i) => (
            <line key={i} x1="50" y1="45" x2={x} y2={y} stroke="#00E5FF" strokeOpacity=".6"
              strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="dash" />
          ))}
        </svg>
        <Scene kind="brain" className="absolute left-1/2 top-[45%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2" />
        {eco.map(([t, d, Icon, [x, y]]) => (
          <motion.div
            key={t}
            style={{ left: `${x}%`, top: `${y}%` }}
            className="absolute w-64 -translate-x-1/2 -translate-y-1/2"
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 5 }}
          >
            <EcoCard t={t} d={d} Icon={Icon} />
          </motion.div>
        ))}
      </div>

      <div className="mt-10 lg:hidden">
        <Scene kind="brain" className="h-72 w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          {eco.map(([t, d, Icon]) => <EcoCard key={t} t={t} d={d} Icon={Icon} />)}
        </div>
      </div>

      <Reveal>
        <div className="glass mt-16 p-8">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-semibold">Future Technology</h3>
            <span className="rounded-full border border-violet/60 px-3 py-1 text-xs text-violet">Coming Soon</span>
          </div>
          <p className="mt-2 text-sm text-mute">
            These are planned future capabilities. They are not currently available.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {future.map((f) => (
              <li key={f} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">{f}</li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}

/* ---------- 6. Technology ---------- */
const tech = [
  ['Artificial Intelligence', Brain],
  ['Mental Wellness Assessments', ClipboardCheck],
  ['Smart Recommendations', Sparkles],
  ['Digital Healthcare Infrastructure', Server],
  ['Continuous Care', HeartPulse],
]

function Technology() {
  return (
    <section className="relative overflow-hidden py-24">
      <NeuralBg className="pointer-events-none absolute inset-0 h-full w-full opacity-40" />
      <div className="relative mx-auto max-w-6xl px-5">
        <Title>Where Technology Meets Human Wellbeing.</Title>
        <div className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-blue via-cyan to-violet lg:block" />
          {tech.map(([t, Icon], i) => (
            <Reveal key={t} delay={i * 0.1} className="relative text-center">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4 + i * 0.4 }}
              >
                <Glow><Icon size={26} /></Glow>
                <p className="text-sm font-medium">{t}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 7. Commitment ---------- */
const commit = [
  ['Privacy First', 'Respecting user privacy and protecting confidential information.', ShieldCheck],
  ['Ethical AI', 'Using AI responsibly to support wellness without replacing professional judgment.', Brain],
  ['Professional Support', 'Connecting individuals with qualified mental health professionals.', Stethoscope],
  ['Accessible Care', 'Working towards a more accessible and inclusive mental healthcare experience.', Globe],
]

const ethics = [
  'AI does not diagnose mental disorders.',
  'AI does not prescribe medication.',
  'AI does not replace licensed psychologists.',
  'Professional psychologists provide clinical care.',
  'Crisis-related systems must follow professionally approved escalation procedures.',
]

function Commitment() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <Title>Human Care. Responsible AI. Stronger Wellbeing.</Title>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" style={{ perspective: 1000 }}>
        {commit.map(([t, d, Icon], i) => (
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
        <div className="glass mt-10 p-8">
          <h3 className="text-xl font-semibold">Our Ethical Commitments</h3>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {ethics.map((e) => (
              <li key={e} className="flex items-start gap-3 text-sm text-mute">
                <Check size={18} className="mt-0.5 shrink-0 text-cyan" />
                {e}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}

/* ---------- 8. Final CTA ---------- */
function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <div className="glass relative overflow-hidden bg-gradient-to-br from-blue/20 via-violet/15 to-pink/15">
        <Scene kind="brain" className="absolute inset-0 opacity-60" />
        <div className="relative z-10 px-6 py-24 text-center">
          <h2 className="mx-auto max-w-3xl text-3xl font-bold sm:text-5xl">
            Your Wellbeing Deserves a Better Tomorrow.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-mute">
            Discover a smarter, more connected and accessible approach to mental wellness with CareMindX.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/ai-assistant" className="rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)] transition hover:scale-105">
              Get Started
            </Link>
            <a href="/#services" className="glass px-7 py-3 font-semibold">Explore Our Services</a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function About() {
  return (
    <main>
      <AboutHero />
      <WhoWeAre />
      <Problems />
      <MissionVision />
      <Ecosystem />
      <Technology />
      <Commitment />
      <FinalCta />
    </main>
  )
}