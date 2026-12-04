import { lazy, Suspense } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import BrandLogo from './BrandLogo.jsx'
import { CONTACT_DETAILS, SOCIAL_LINKS } from '../config/contact.js'
import {
  Clock, Sparkles, Users, ShieldCheck, Bot, ClipboardCheck,
  UserSearch, Activity, KeyRound, Lock, Mail, Phone,
} from 'lucide-react'

const Brain3D = lazy(() => import('./Brain3D.jsx'))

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

const Section = ({ id, title, children }) => (
  <section id={id} className="mx-auto max-w-6xl px-5 py-20">
    {title && (
      <Reveal>
        <h2 className="mb-12 text-center text-3xl font-bold sm:text-4xl">{title}</h2>
      </Reveal>
    )}
    {children}
  </section>
)

const FloatCard = ({ cls, title, sub, delay }) => (
  <motion.div
    className={`glass absolute px-4 py-3 text-sm ${cls}`}
    animate={{ y: [0, -12, 0] }}
    transition={{ repeat: Infinity, duration: 4, delay }}
  >
    <b>{title}</b>
    <div className="text-xs text-mute">{sub}</div>
  </motion.div>
)

const Glow = ({ children }) => (
  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue to-violet text-white shadow-[0_0_25px_rgba(139,92,246,.6)]">
    {children}
  </div>
)

export function Hero() {
  return (
    <section id="home" className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 pt-28 lg:grid-cols-2">
      <Reveal>
        <span className="glass inline-block px-4 py-1 text-xs tracking-widest text-cyan">
          AI-POWERED MENTAL WELLNESS
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-6xl">
          Your Mind Matters.<br />
          <span className="grad">Your Wellbeing</span> Starts Here.
        </h1>
        <p className="mt-5 max-w-lg text-mute">
          Discover a smarter way to care for your mental wellbeing. Experience AI-powered emotional
          support, personalized wellness insights, and professional psychological care in one connected platform.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="#services" className="rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)] transition hover:scale-105">
            Explore Our Services
          </a>
          <a href="#ai" className="glass px-6 py-3 font-semibold">Talk to AI Assistant</a>
        </div>
      </Reveal>

      <div className="relative h-[420px] sm:h-[560px]">
        <Suspense fallback={<div className="orb mx-auto mt-24 h-48 w-48 rounded-full" />}>
          <Brain3D />
        </Suspense>
        <FloatCard cls="left-0 top-8" title="AI Wellness Assistant" sub="Available 24/7" delay={0} />
        <FloatCard cls="right-0 top-1/2" title="Personalized Insights" sub="Understand Your Emotions" delay={1} />
        <FloatCard cls="bottom-6 left-4" title="Professional Support" sub="Connect With Experts" delay={2} />
      </div>
    </section>
  )
}

const highlights = [
  ['24/7', 'AI Wellness Support', Clock],
  ['AI', 'Personalized Insights', Sparkles],
  ['1-on-1', 'Professional Support', Users],
  ['Secure', 'Privacy-Focused Experience', ShieldCheck],
]

export function Highlights() {
  return (
    <Section id="about">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map(([big, small, Icon], i) => (
          <Reveal key={big} delay={i * 0.1}>
            <div className="glass p-6 text-center">
              <Glow><Icon /></Glow>
              <div className="grad text-3xl font-bold">{big}</div>
              <p className="mt-1 text-sm text-mute">{small}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const services = [
  ['AI Wellness Assistant', 'Emotional support and wellness guidance powered by AI.', Bot],
  ['Mental Health Assessment', 'Structured assessments to help users understand their mental wellbeing.', ClipboardCheck],
  ['Find a Psychologist', 'Connect with qualified mental health professionals.', UserSearch],
  ['Mood Tracking', 'Track daily emotions and discover patterns in your wellbeing.', Activity],
]

export function Services() {
  return (
    <Section id="services" title="Everything Your Mind Needs, In One Place.">
      <div className="grid gap-6 sm:grid-cols-2" style={{ perspective: 1000 }}>
        {services.map(([t, d, Icon], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <motion.div whileHover={{ rotateX: 6, rotateY: -6, scale: 1.03 }} className="glass p-8">
              <Glow><Icon size={28} /></Glow>
              <h3 className="text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-mute">{d}</p>
              <Link to="/services" className="mt-5 inline-block text-sm font-semibold text-cyan">Learn More →</Link>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const steps = [
  'Create Your Account', 'Complete Your Assessment',
  'Explore AI Wellness Insights', 'Connect With Professional Psychologists',
]

export function Steps() {
  return (
    <Section title="Your Journey Towards Better Wellbeing.">
      <div className="relative grid gap-8 md:grid-cols-4">
        <motion.div
          className="absolute left-0 top-7 hidden h-0.5 bg-gradient-to-r from-blue via-cyan to-violet md:block"
          initial={{ width: 0 }} whileInView={{ width: '100%' }}
          viewport={{ once: true }} transition={{ duration: 1.5 }}
        />
        {steps.map((s, i) => (
          <Reveal key={s} delay={i * 0.15} className="relative text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-bg2 text-xl font-bold text-cyan shadow-[0_0_20px_rgba(0,229,255,.5)] ring-2 ring-cyan">
              {i + 1}
            </div>
            <p className="font-medium">{s}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function AiSection() {
  return (
    <Section id="ai" title="Meet Your AI Wellness Companion.">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <motion.div
          className="orb mx-auto h-64 w-64 rounded-full sm:h-80 sm:w-80"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ repeat: Infinity, duration: 5 }}
        />
        <Reveal>
          <h3 className="text-2xl font-semibold">Meet CareMindX AI.</h3>
          <p className="mt-3 text-mute">
            Get emotional wellness guidance, explore helpful coping strategies, and access support whenever you need it.
          </p>
          <div className="glass mt-5 space-y-3 p-4 text-sm">
            <div className="ml-auto w-fit rounded-xl bg-blue/30 px-3 py-2">I have been feeling stressed lately.</div>
            <motion.div
              className="w-fit rounded-xl bg-white/10 px-3 py-2"
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 1 }}
            >
              I am here with you. Want to try a short breathing exercise together?
            </motion.div>
          </div>
          <Link to="/ai-assistant" className="mt-6 inline-block rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)]">
            Start a Conversation
          </Link>
          <p className="mt-4 text-xs text-mute">
            The AI assistant does not diagnose mental disorders and does not replace licensed psychologists.
          </p>
        </Reveal>
      </div>
    </Section>
  )
}

const people = [
  ['AK', 'Dr. Sample One', 'Anxiety and Stress', 'Urdu, English', '8 years', 'PKR 3,000'],
  ['SM', 'Dr. Sample Two', 'Depression and Mood', 'Urdu, Dari, English', '6 years', 'PKR 2,500'],
  ['HR', 'Dr. Sample Three', 'Relationships and Burnout', 'Urdu, English', '10 years', 'PKR 3,500'],
]

export function Psychologists() {
  return (
    <Section id="psychologists" title="Professional Support, When You Need It.">
      <div className="grid gap-6 md:grid-cols-3">
        {people.map(([ini, name, spec, lang, exp, fee], i) => (
          <Reveal key={name} delay={i * 0.1}>
            <div className="glass p-6">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue to-violet text-2xl font-bold">
                {ini}
              </div>
              <h3 className="text-lg font-semibold">{name}</h3>
              <p className="text-cyan">{spec}</p>
              <p className="mt-2 text-sm text-mute">Languages: {lang}</p>
              <p className="text-sm text-mute">Experience: {exp}</p>
              <p className="text-sm text-mute">Fee: {fee} / session</p>
              <Link to="/services" className="mt-4 block w-full rounded-full border border-cyan/50 py-2 text-center text-sm hover:bg-cyan/10">
                View Profile
              </Link>
              <p className="mt-3 text-center text-xs text-mute">Demonstration data only</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const privacy = [
  ['Secure Authentication', 'Protected sign-in for users and professionals.', KeyRound],
  ['Confidential Information', 'Your personal details are handled with care.', Lock],
  ['Privacy-First Experience', 'Anonymous profile mode lets you use a nickname.', ShieldCheck],
]

export function Privacy() {
  return (
    <Section title="Your Privacy Is Our Priority.">
      <div className="grid gap-6 md:grid-cols-3">
        {privacy.map(([t, d, Icon], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <div className="glass p-7 text-center">
              <Glow><Icon /></Glow>
              <h3 className="font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-mute">{d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function Cta() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <Reveal>
        <div className="glass bg-gradient-to-br from-blue/30 via-violet/20 to-pink/20 p-12 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Take the First Step Towards Better Wellbeing.</h2>
          <p className="mx-auto mt-4 max-w-xl text-mute">
            Your mental wellbeing deserves attention, understanding and support.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/ai-assistant" className="rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)]">
              Get Started
            </Link>
            <Link to="/about" className="glass px-7 py-3 font-semibold">Explore CareMindX</Link>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function Footer() {
  const links = [
    ['Home', '/'], ['About', '/about'], ['Services', '/services'], ['AI Assistant', '/ai-assistant'],
    ['Psychologists', '/#psychologists'], ['Contact', '#contact'], ['Privacy Policy', '/'], ['Terms & Conditions', '/'],
  ]
  return (
    <footer id="contact" className="border-t border-white/10 bg-bg2/60 px-5 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
        <div>
          <BrandLogo size="lg" mode="glow" />
          <p className="mt-3 text-sm text-mute">
            An AI-powered mental wellness platform connecting technology, emotional wellbeing and professional psychological support.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-2 text-sm text-mute">
          {links.map(([name, to]) => (
            <li key={name}>
              {to.startsWith('/') ? <Link to={to} className="hover:text-cyan">{name}</Link> : <a href={to} className="hover:text-cyan">{name}</a>}
            </li>
          ))}
        </ul>
        <div className="space-y-2 text-sm text-mute">
          <a className="flex items-center gap-2 hover:text-cyan" href={`mailto:${CONTACT_DETAILS.email}`}><Mail size={16} /> {CONTACT_DETAILS.email}</a>
          <a className="flex items-center gap-2 hover:text-cyan" href={CONTACT_DETAILS.phoneHref}><Phone size={16} /> {CONTACT_DETAILS.phone}</a>
          <a className="flex items-center gap-2 hover:text-cyan" href={CONTACT_DETAILS.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp support</a>
          <div className="flex flex-wrap gap-3 pt-2">
            {SOCIAL_LINKS.map(({ name, href }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="glass px-3 py-1 text-xs hover:text-cyan">{name}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}