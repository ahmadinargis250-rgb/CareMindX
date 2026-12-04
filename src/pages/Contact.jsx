import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Mail, Phone, MapPin, Clock, Send, MessageCircle, Headphones,
  Users, BriefcaseBusiness, Brain, ShieldCheck, ChevronDown,
  Globe2, CircleCheck, AlertCircle,
} from 'lucide-react'
import Scene from '../components/Scenes.jsx'
import { CONTACT_DETAILS } from '../config/contact.js'

const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.65, delay }}>
    {children}
  </motion.div>
)

const Section = ({ id, children, className = '' }) => (
  <section id={id} className={`mx-auto max-w-6xl scroll-mt-24 px-5 py-20 ${className}`}>{children}</section>
)

const Title = ({ children, sub }) => (
  <Reveal>
    <h2 className="mx-auto max-w-3xl text-center text-3xl font-bold sm:text-5xl">{children}</h2>
    {sub && <p className="mx-auto mt-4 max-w-2xl text-center text-mute">{sub}</p>}
  </Reveal>
)

function ContactHero() {
  return (
    <section className="relative mx-auto grid min-h-[760px] max-w-6xl items-center gap-8 px-5 pt-28 lg:grid-cols-2">
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet/20 blur-3xl" />
      <Reveal className="relative z-10">
        <span className="glass inline-block px-4 py-2 text-xs tracking-[0.22em] text-cyan">WE&apos;RE HERE TO CONNECT</span>
        <h1 className="mt-6 text-4xl font-bold leading-[1.05] sm:text-6xl">
          Let&apos;s Connect.<br /><span className="grad">We&apos;re Here to Listen.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-mute">
          Have a question, need assistance or want to collaborate with CareMindX? Our team is here to help you connect with the right people and find the support you need.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="#contact-form" className="rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)] transition hover:scale-105">Contact Our Team</a>
          <Link to="/services" className="glass px-7 py-3 font-semibold">Explore Our Services</Link>
        </div>
      </Reveal>
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="relative h-[470px] sm:h-[560px]">
        <Scene kind="head" className="h-full w-full" />
        {[
          ['DIRECT EMAIL', CONTACT_DETAILS.email, 'left-0 top-12'],
          ['SUPPORT FOCUS', 'People, partnerships and platform', 'right-0 top-1/2'],
        ].map(([kicker, title, cls], i) => (
          <motion.div key={kicker} className={`glass absolute max-w-[220px] px-4 py-3 ${cls}`} animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4, delay: i }}>
            <div className="text-[10px] font-semibold tracking-widest text-cyan">{kicker}</div>
            <div className="mt-1 break-all text-xs text-mute">{title}</div>
          </motion.div>
        ))}
        <motion.div animate={{ x: [0, 12, 0], y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 5 }} className="glass absolute bottom-8 left-8 px-4 py-3">
          <div className="flex items-center gap-2 text-xs"><Mail size={16} className="text-cyan" /> CAREMINDX SUPPORT</div>
          <p className="mt-1 text-[11px] text-mute">Here to help you connect.</p>
        </motion.div>
      </motion.div>
    </section>
  )
}

function ContactInformation() {
  const cards = [
    ['EMAIL SUPPORT', 'Questions and general information', CONTACT_DETAILS.email, Mail, `mailto:${CONTACT_DETAILS.email}`],
    ['PHONE SUPPORT', 'Call CareMindX directly', CONTACT_DETAILS.phone, Phone, CONTACT_DETAILS.phoneHref],
    ['WHATSAPP SUPPORT', 'Message CareMindX on WhatsApp', CONTACT_DETAILS.phone, MessageCircle, CONTACT_DETAILS.whatsappHref],
    ['OFFICE LOCATION', 'CareMindX operates digitally', CONTACT_DETAILS.locationDescription, MapPin, null],
    ['WORKING HOURS', 'Digital inquiry review', CONTACT_DETAILS.supportHours, Clock, null],
  ]
  return (
    <Section>
      <Title>We&apos;re Just a Message Away.</Title>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([title, description, detail, Icon, href], i) => (
          <Reveal key={title} delay={i * 0.08}>
            <motion.article whileHover={{ y: -8, rotateX: 3, rotateY: -3 }} style={{ transformPerspective: 900 }} className="glass flex h-full flex-col p-6">
              <motion.div animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 4 + i * 0.25 }} className="orb mb-5 flex h-16 w-16 items-center justify-center rounded-2xl"><Icon size={26} /></motion.div>
              <h3 className="text-sm font-bold tracking-wide">{title}</h3>
              <p className="mt-2 flex-1 text-xs leading-5 text-mute">{description}</p>
              {href ? <a href={href} className="mt-4 break-all text-sm text-cyan">{detail}</a> : <p className="mt-4 text-sm text-mute">{detail}</p>}
            </motion.article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const inquiryTypes = [
  'General Inquiry', 'Technical Support', 'Appointment Assistance', 'Psychologist Registration',
  'Partnership', 'AI Assistant Support', 'Platform Feedback', 'Other',
]

function ContactForm({ selectedCategory, setSelectedCategory }) {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', inquiryType: '', subject: '', message: '', website: '' })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const startedAt = useRef(0)

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  const update = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (name === 'inquiryType') setSelectedCategory(value)
  }

  const submit = async (event) => {
    event.preventDefault()
    setStatus('loading')
    setError('')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          inquiryType: form.inquiryType || selectedCategory,
          startedAt: startedAt.current,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Your message could not be sent.')
      setStatus('success')
      setForm({ fullName: '', email: '', phone: '', inquiryType: '', subject: '', message: '', website: '' })
      startedAt.current = Date.now()
      setSelectedCategory('')
    } catch (err) {
      setStatus('error')
      setError(err.message)
    }
  }

  return (
    <Section id="contact-form">
      <Title sub="We would love to hear from you. Send us a message and our team will get back to you.">Tell Us How We Can Help.</Title>
      <Reveal className="mt-10">
        <form onSubmit={submit} className="glass mx-auto max-w-4xl p-6 sm:p-8">
          <div className="mb-6 rounded-xl border border-violet/30 bg-violet/10 px-4 py-3 text-xs text-mute">
            Please do not include clinical diagnoses, crisis details or sensitive mental health information in this form.
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm text-mute">Full Name *
              <input required maxLength={100} name="fullName" value={form.fullName} onChange={update} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="text-sm text-mute">Email Address *
              <input required type="email" maxLength={254} name="email" value={form.email} onChange={update} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="text-sm text-mute">Phone Number
              <input type="tel" maxLength={30} name="phone" value={form.phone} onChange={update} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="text-sm text-mute">Inquiry Type *
              <select required name="inquiryType" value={form.inquiryType || selectedCategory} onChange={update} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3 text-ink">
                <option value="">Select a type</option>{inquiryTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label className="sm:col-span-2 text-sm text-mute">Subject *
              <input required maxLength={160} name="subject" value={form.subject} onChange={update} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="sm:col-span-2 text-sm text-mute">Message *
              <textarea required minLength={10} maxLength={3000} rows={6} name="message" value={form.message} onChange={update} className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <div className="hidden" aria-hidden="true">
              <input tabIndex="-1" autoComplete="off" name="website" value={form.website} onChange={update} />
            </div>
          </div>
          {status === 'success' && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
              <CircleCheck size={18} className="mt-0.5 shrink-0" /> Thank you for contacting CareMindX. Your message has been received.
            </div>
          )}
          {status === 'error' && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-pink/40 bg-pink/10 px-4 py-3 text-sm text-pink-100">
              <AlertCircle size={18} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}
          <button disabled={status === 'loading'} type="submit" className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet py-3 font-semibold disabled:opacity-60">
            {status === 'loading' ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Sending…</> : <><Send size={18} />Send Message</>}
          </button>
        </form>
      </Reveal>
    </Section>
  )
}

function AISupport() {
  return (
    <Section>
      <Title sub="Explore CareMindX services and find the right place to start.">Need Help Finding the Right Direction?</Title>
      <div className="glass mt-12 grid items-center gap-8 overflow-hidden p-6 lg:grid-cols-2 sm:p-10">
        <div className="relative h-[360px]">
          <Scene kind="brain" className="h-full w-full" />
          {['How do I find a psychologist?', 'What can I explore first?'].map((text, i) => (
            <motion.div key={text} className={`glass absolute px-4 py-3 text-xs ${i === 0 ? 'left-0 top-12' : 'bottom-12 right-0'}`} animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 4, delay: i }}>
              {text}
            </motion.div>
          ))}
        </div>
        <Reveal>
          <span className="text-xs tracking-[0.22em] text-cyan">CAREMINDEX AI</span>
          <h3 className="mt-4 text-3xl font-bold">A conversation is a good place to begin.</h3>
          <p className="mt-4 leading-7 text-mute">Our AI Assistant can help you explore general platform topics and service options. It does not replace a psychologist or provide emergency support.</p>
          <Link to="/ai-assistant" className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold"><MessageCircle size={18} />Talk to AI Assistant</Link>
        </Reveal>
      </div>
    </Section>
  )
}

function ContactCategories({ setCategory }) {
  const categories = [
    ['General Questions', 'Learn about CareMindX and how the platform works.', MessageCircle, 'General Inquiry'],
    ['Technical Support', 'Get help with platform access or technical issues.', Headphones, 'Technical Support'],
    ['Appointment Assistance', 'Questions about finding or booking professionals.', CalendarIcon, 'Appointment Assistance'],
    ['Psychologist Registration', 'Start the professional onboarding process.', Users, 'Psychologist Registration'],
    ['Business Partnerships', 'Discuss collaborations and organization opportunities.', BriefcaseBusiness, 'Partnership'],
    ['Platform Feedback', 'Share ideas that could improve the experience.', Brain, 'Platform Feedback'],
  ]
  const choose = (category) => {
    setCategory(category)
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <Section>
      <Title>How Can We Help You Today?</Title>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(([title, description, Icon, category], i) => (
          <Reveal key={title} delay={i * 0.08}>
            <motion.article whileHover={{ y: -8, rotateX: 4, rotateY: -4 }} style={{ transformPerspective: 900 }} className="glass flex h-full flex-col p-6">
              <motion.div animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 4 + i * 0.2 }} className="orb mb-5 flex h-16 w-16 items-center justify-center rounded-2xl"><Icon size={26} /></motion.div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-mute">{description}</p>
              <button onClick={() => choose(category)} className="mt-5 text-left text-sm font-semibold text-cyan">Contact Us →</button>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function CalendarIcon(props) {
  return <Clock {...props} />
}

function LocationSection() {
  return (
    <Section>
      <Title sub="CareMindX is digital-first. Public office details have not been announced.">Find Us. Connect With Us.</Title>
      <div className="glass mt-12 grid overflow-hidden lg:grid-cols-2">
        <div className="p-7 sm:p-10">
          <h3 className="text-2xl font-bold">Digital global presence</h3>
          <div className="mt-6 space-y-5">
            <div className="flex gap-3"><MapPin className="shrink-0 text-cyan" /><div><p className="text-sm font-semibold">Location</p><p className="mt-1 text-sm text-mute">{CONTACT_DETAILS.locationDescription}</p></div></div>
            <div className="flex gap-3"><Mail className="shrink-0 text-cyan" /><div><p className="text-sm font-semibold">Email</p><a href={`mailto:${CONTACT_DETAILS.email}`} className="mt-1 block text-sm text-mute hover:text-cyan">{CONTACT_DETAILS.email}</a></div></div>
            <div className="flex gap-3"><Phone className="shrink-0 text-cyan" /><div><p className="text-sm font-semibold">Phone / WhatsApp</p><a href={CONTACT_DETAILS.phoneHref} className="mt-1 block text-sm text-mute hover:text-cyan">{CONTACT_DETAILS.phone}</a><a href={CONTACT_DETAILS.whatsappHref} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-mute hover:text-cyan">Message us on WhatsApp</a></div></div>
            <div className="flex gap-3"><Clock className="shrink-0 text-cyan" /><div><p className="text-sm font-semibold">Working hours</p><p className="mt-1 text-sm text-mute">{CONTACT_DETAILS.supportHours}</p></div></div>
          </div>
        </div>
        <div className="relative min-h-[360px] overflow-hidden border-t border-white/10 bg-gradient-to-br from-blue/10 via-bg2 to-violet/10 lg:border-l lg:border-t-0">
          <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan/20" />
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 35, ease: 'linear' }} className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-violet/40" />
          <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 3 }} className="orb absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"><Globe2 size={40} /></motion.div>
          {[[18, 24], [72, 20], [78, 72], [22, 76]].map(([left, top], i) => (
            <motion.span key={i} animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 4, delay: i * 0.5 }} className="absolute h-3 w-3 rounded-full bg-cyan shadow-[0_0_15px_#00E5FF]" style={{ left: `${left}%`, top: `${top}%` }} />
          ))}
        </div>
      </div>
    </Section>
  )
}

function SupportChannels() {
  const channels = [
    ['EMAIL SUPPORT', 'For general questions and information.', Mail, `mailto:${CONTACT_DETAILS.email}`],
    ['PHONE SUPPORT', 'Call CareMindX directly.', Phone, CONTACT_DETAILS.phoneHref],
    ['WHATSAPP SUPPORT', 'Message CareMindX on WhatsApp.', MessageCircle, CONTACT_DETAILS.whatsappHref],
  ]
  return (
    <Section>
      <Title>Choose How You Want to Connect.</Title>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {channels.map(([title, description, Icon, href], i) => (
          <Reveal key={title} delay={i * 0.1}>
            <motion.article whileHover={{ y: -8 }} className="glass p-7 text-center">
              <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 5, delay: i }} className="orb mx-auto flex h-28 w-28 items-center justify-center rounded-full"><Icon size={38} /></motion.div>
              <h3 className="mt-6 font-bold">{title}</h3>
              <p className="mt-2 min-h-12 text-sm text-mute">{description}</p>
              {href && <a href={href} target={href.startsWith('https://') ? '_blank' : undefined} rel={href.startsWith('https://') ? 'noopener noreferrer' : undefined} className="mt-5 inline-block text-sm font-semibold text-cyan">{href.startsWith('mailto') ? 'Write an Email' : href.startsWith('tel:') ? 'Call CareMindX' : 'Message on WhatsApp'} →</a>}
            </motion.article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function ContactFAQ() {
  const [open, setOpen] = useState(0)
  const questions = [
    ['How can I contact CareMindX?', `Use the contact form or email ${CONTACT_DETAILS.email}. Please avoid sensitive clinical information.`],
    ['How can I book a psychologist?', 'Open the Psychologists directory, choose a demonstration profile and use the booking preview.'],
    ['How can I register as a psychologist?', 'Use the Join as a Psychologist link and complete the registration form. Live approval requires credential verification.'],
    ['How does the AI Assistant work?', 'It provides general emotional wellness support through the existing AI Assistant, with server-side crisis-language checks and clear professional-care limitations.'],
    ['What consultation options are available?', 'Sample profiles show chat, audio and video preferences. Real availability depends on future backend integration.'],
    ['How can I report a technical issue?', 'Select Technical Support in the contact form and include the page, browser and non-sensitive reproduction steps.'],
    ['How can I collaborate with CareMindX?', 'Select Partnership in the form and describe the organization, proposed collaboration and appropriate contact details.'],
  ]
  return (
    <Section>
      <Title>Frequently Asked Questions.</Title>
      <div className="mx-auto mt-10 max-w-3xl space-y-3">
        {questions.map(([question, answer], i) => (
          <div key={question} className="glass overflow-hidden">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
              {question}<ChevronDown size={18} className={`shrink-0 text-cyan transition ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <p className="border-t border-white/10 px-5 py-4 text-sm leading-6 text-mute">{answer}</p>}
          </div>
        ))}
      </div>
    </Section>
  )
}

function CommunitySection() {
  return (
    <Section>
      <div className="glass relative min-h-[430px] overflow-hidden p-8 text-center sm:p-12">
        <Scene kind="planet" className="pointer-events-none absolute inset-0 h-full w-full opacity-40" />
        <div className="relative z-10 mx-auto flex min-h-[330px] max-w-3xl flex-col items-center justify-center">
          <ShieldCheck size={34} className="text-cyan" />
          <h2 className="mt-5 text-3xl font-bold sm:text-5xl">Let&apos;s Build a Better Future for Mental Healthcare.</h2>
          <p className="mt-5 max-w-2xl text-mute">CareMindX welcomes psychologists, healthcare professionals, researchers, developers and organizations interested in transforming digital mental healthcare.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a href="#contact-form" className="rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold">Become a Partner</a>
            <Link to="/psychologist/register" className="glass px-7 py-3 font-semibold">Join Our Network</Link>
          </div>
        </div>
      </div>
    </Section>
  )
}

function ContactCTA() {
  return (
    <Section>
      <div className="glass relative min-h-[390px] overflow-hidden p-8 text-center">
        <Scene kind="head" className="pointer-events-none absolute inset-0 h-full w-full opacity-45" />
        <div className="relative z-10 flex min-h-[320px] flex-col items-center justify-end">
          <h2 className="max-w-3xl text-3xl font-bold sm:text-5xl">Every Great Connection Starts With a Conversation.</h2>
          <p className="mt-4 max-w-xl text-mute">Whether you have a question, need assistance or want to work with us, we&apos;re ready to hear from you.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a href="#contact-form" className="rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold">Contact Our Team</a>
            <Link to="/about" className="glass px-7 py-3 font-semibold">Explore CareMindX</Link>
          </div>
        </div>
      </div>
    </Section>
  )
}

export default function Contact() {
  const [selectedCategory, setSelectedCategory] = useState('')
  return (
    <main>
      <ContactHero />
      <ContactInformation />
      <ContactForm selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />
      <AISupport />
      <ContactCategories setCategory={setSelectedCategory} />
      <LocationSection />
      <SupportChannels />
      <ContactFAQ />
      <CommunitySection />
      <ContactCTA />
    </main>
  )
}
