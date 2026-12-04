import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Search, SlidersHorizontal, BadgeCheck, CalendarDays, MessageCircle, Phone, Video,
  Languages, Banknote, Clock, X, ChevronDown, Sparkles, ShieldCheck, Brain,
  HeartHandshake, GraduationCap, BriefcaseBusiness, ChevronRight, Check,
  UserRound, Heart, Wind,
} from 'lucide-react'
import Scene from '../components/Scenes.jsx'
import { psychologists } from '../data/psychologists.js'

const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 36 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.65, delay }}
  >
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

function Hero() {
  return (
    <section className="relative mx-auto grid min-h-[760px] max-w-6xl items-center gap-8 px-5 pt-28 lg:grid-cols-2">
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet/20 blur-3xl" />
      <Reveal className="relative z-10">
        <span className="glass inline-block px-4 py-2 text-xs tracking-[0.22em] text-cyan">MEET OUR PROFESSIONALS</span>
        <h1 className="mt-6 text-4xl font-bold leading-[1.05] sm:text-6xl">
          Your Journey. Your Mind.<br /><span className="grad">The Right Professional.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-mute">
          Your mental wellbeing deserves professional attention. Discover qualified psychologists who understand your needs and provide personalized psychological support through CareMindX.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="#directory" className="rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold shadow-[0_0_25px_rgba(36,107,253,.6)] transition hover:scale-105">Find a Psychologist</a>
          <Link to="/psychologist/register" className="glass px-7 py-3 font-semibold">Join Our Network</Link>
        </div>
      </Reveal>
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="relative h-[470px] sm:h-[560px]">
        <Scene kind="head" className="h-full w-full" />
        {[
          ['VERIFIED PROFESSIONALS', 'Qualified Mental Health Experts', 'left-0 top-12'],
          ['PERSONALIZED MATCHING', 'Find Suitable Professionals', 'right-0 top-1/2'],
          ['FLEXIBLE CONSULTATIONS', 'Chat, Audio and Video', 'bottom-8 left-8'],
        ].map(([kicker, title, cls], i) => (
          <motion.div key={kicker} className={`glass absolute max-w-[210px] px-4 py-3 ${cls}`} animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4, delay: i }}>
            <div className="text-[10px] font-semibold tracking-widest text-cyan">{kicker}</div>
            <div className="mt-1 text-xs text-mute">{title}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

function Filters({ filters, setFilters, onClear, drawer = false, close }) {
  const set = (key, value) => setFilters((current) => ({ ...current, [key]: value }))
  const toggle = (key, value) => setFilters((current) => ({
    ...current,
    [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value],
  }))
  const content = (
    <div className="space-y-5">
      {[
        ['specializations', 'Specialization', ['Anxiety', 'Depression', 'Stress', 'Relationships', 'Trauma-related support', 'Student mental health', 'Emotional wellbeing']],
        ['languages', 'Language', ['English', 'Urdu', 'Dari', 'Pashto']],
        ['methods', 'Consultation type', ['Chat', 'Audio', 'Video']],
      ].map(([key, label, values]) => (
        <fieldset key={key}>
          <legend className="mb-2 text-sm font-semibold">{label}</legend>
          <div className="flex flex-wrap gap-2">
            {values.map((value) => (
              <button key={value} type="button" aria-pressed={filters[key].includes(value)} onClick={() => toggle(key, value)}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${filters[key].includes(value) ? 'border-cyan bg-cyan/15 text-cyan' : 'border-white/10 text-mute hover:border-cyan/50'}`}>
                {value}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs text-mute">Minimum fee
          <input type="number" min="0" value={filters.minFee} onChange={(e) => set('minFee', e.target.value)} placeholder="PKR" className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-ink outline-none focus:border-cyan/60" />
        </label>
        <label className="text-xs text-mute">Maximum fee
          <input type="number" min="0" value={filters.maxFee} onChange={(e) => set('maxFee', e.target.value)} placeholder="PKR" className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-ink outline-none focus:border-cyan/60" />
        </label>
      </div>
      <label className="block text-xs text-mute">Gender preference
        <select value={filters.gender} onChange={(e) => set('gender', e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-3 py-2 text-ink outline-none">
          <option value="">No preference</option><option>Male</option><option>Female</option>
        </select>
      </label>
      <label className="block text-xs text-mute">Availability
        <select value={filters.availability} onChange={(e) => set('availability', e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-3 py-2 text-ink outline-none">
          <option value="">Any availability</option><option>Today</option><option>Tomorrow</option><option>This week</option>
        </select>
      </label>
      <button type="button" onClick={onClear} className="text-sm text-cyan underline underline-offset-4">Clear filters</button>
    </div>
  )
  if (!drawer) return content
  return (
    <div className="fixed inset-0 z-[80] bg-bg/80 backdrop-blur-md lg:hidden">
      <div className="absolute right-0 top-0 h-full w-[min(390px,92vw)] overflow-y-auto bg-bg2 p-5 shadow-2xl">
        <div className="mb-6 flex items-center justify-between"><h3 className="font-semibold">Filters</h3><button aria-label="Close filters" onClick={close}><X /></button></div>
        {content}
        <button onClick={close} className="mt-6 w-full rounded-full bg-gradient-to-r from-blue to-violet py-3 font-semibold">Show results</button>
      </div>
    </div>
  )
}

function PsychologistCard({ person }) {
  const Icon = person.methods.includes('Video') ? Video : person.methods.includes('Audio') ? Phone : MessageCircle
  return (
    <motion.article whileHover={{ y: -8, rotateX: 2, rotateY: -2 }} style={{ transformPerspective: 900 }} className="glass overflow-hidden">
      <div className="relative h-64 overflow-hidden bg-gradient-to-br from-blue/30 to-violet/30">
        <img src={person.photo} alt="" className="h-full w-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full border border-cyan/40 bg-bg/70 px-2.5 py-1 text-[10px] tracking-widest text-cyan backdrop-blur">DEMONSTRATION PROFILE</span>
        <span className="absolute bottom-4 right-4 flex items-center gap-1 rounded-full bg-bg/75 px-3 py-1 text-xs text-cyan backdrop-blur"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Available</span>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="flex items-center gap-2 text-xl font-semibold">{person.name}<BadgeCheck size={18} className="text-cyan" /></h3><p className="mt-1 text-sm text-mute">{person.qualifications}</p></div>
          <Icon className="shrink-0 text-violet" />
        </div>
        <p className="mt-4 text-sm text-cyan">{person.specializations.join(' · ')}</p>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-mute">{person.bio}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-mute">
          <span className="flex items-center gap-2"><BriefcaseBusiness size={15} className="text-cyan" />{person.experience} years</span>
          <span className="flex items-center gap-2"><Languages size={15} className="text-cyan" />{person.languages.join(', ')}</span>
          <span className="flex items-center gap-2"><Banknote size={15} className="text-cyan" />PKR {person.fee.toLocaleString()}</span>
          <span className="flex items-center gap-2"><Clock size={15} className="text-cyan" />{person.availability.join(', ')}</span>
        </div>
        <div className="mt-5 flex gap-2">
          <Link to={`/psychologists/${person.slug}`} className="flex-1 rounded-full border border-cyan/40 py-2.5 text-center text-sm font-semibold hover:bg-cyan/10">View Profile</Link>
          <Link to={`/book-appointment?psychologist=${person.slug}`} className="flex-1 rounded-full bg-gradient-to-r from-blue to-violet py-2.5 text-center text-sm font-semibold">Book Appointment</Link>
        </div>
      </div>
    </motion.article>
  )
}

function Directory() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recommendation')
  const [drawer, setDrawer] = useState(false)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({ specializations: [], languages: [], methods: [], gender: '', minFee: '', maxFee: '', availability: '' })
  const clear = () => setFilters({ specializations: [], languages: [], methods: [], gender: '', minFee: '', maxFee: '', availability: '' })
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let results = psychologists.filter((person) => {
      const searchText = [person.name, person.qualifications, ...person.specializations, ...person.languages].join(' ').toLowerCase()
      const matchesSearch = !q || searchText.includes(q)
      const matchesSpecialization = !filters.specializations.length || filters.specializations.some((item) =>
        person.specializations.some((value) => value.toLowerCase().includes(item.toLowerCase().split(' ')[0]))
      )
      const matchesLanguage = !filters.languages.length || filters.languages.some((item) => person.languages.includes(item))
      const matchesMethod = !filters.methods.length || filters.methods.some((item) => person.methods.includes(item))
      const matchesGender = !filters.gender || person.gender === filters.gender
      const matchesAvailability = !filters.availability || person.availability.includes(filters.availability)
      const matchesMinFee = !filters.minFee || person.fee >= Number(filters.minFee)
      const matchesMaxFee = !filters.maxFee || person.fee <= Number(filters.maxFee)
      return matchesSearch && matchesSpecialization && matchesLanguage && matchesMethod &&
        matchesGender && matchesAvailability && matchesMinFee && matchesMaxFee
    })
    if (sort === 'price') results = [...results].sort((a, b) => a.fee - b.fee)
    if (sort === 'experience') results = [...results].sort((a, b) => b.experience - a.experience)
    if (sort === 'availability') results = [...results].sort((a, b) => Number(b.availability.includes('Today')) - Number(a.availability.includes('Today')))
    return results
  }, [query, filters, sort])

  return (
    <Section id="directory">
      <Title>Find the Right Psychologist for You.</Title>
      <div className="glass mt-10 p-4 sm:p-5">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan" />
            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder="Search by psychologist name, specialization or language..." className="w-full rounded-full border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm outline-none placeholder:text-mute/70 focus:border-cyan/60" />
          </div>
          <button onClick={() => setDrawer(true)} className="flex items-center gap-2 rounded-full border border-cyan/40 px-4 text-sm lg:hidden"><SlidersHorizontal size={18} />Filters</button>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-[240px_1fr]">
          <aside className="glass hidden p-5 lg:block"><Filters filters={filters} setFilters={(value) => { setFilters(value); setPage(1) }} onClear={clear} /></aside>
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-mute">{filtered.length} demonstration profile{filtered.length === 1 ? '' : 's'} found</p>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-white/10 bg-bg2 px-4 py-2 text-sm outline-none">
                <option value="recommendation">Sort by recommendation</option><option value="price">Sort by price</option><option value="experience">Sort by experience</option><option value="availability">Sort by availability</option>
              </select>
            </div>
            {filtered.length ? (
              <div className="grid gap-5 md:grid-cols-2">{filtered.slice((page - 1) * 4, page * 4).map((person) => <PsychologistCard key={person.id} person={person} />)}</div>
            ) : (
              <div className="glass p-12 text-center"><Brain className="mx-auto text-cyan" size={38} /><h3 className="mt-4 font-semibold">No exact match found</h3><p className="mt-2 text-sm text-mute">Try clearing a filter or broadening your search.</p><button onClick={clear} className="mt-5 text-sm text-cyan underline">Clear filters</button></div>
            )}
            {filtered.length > 4 && (
              <div className="mt-6 flex justify-center gap-2">
                {[1, 2].map((number) => <button key={number} onClick={() => setPage(number)} className={`h-10 w-10 rounded-full border ${page === number ? 'border-cyan bg-cyan/15 text-cyan' : 'border-white/10'}`}>{number}</button>)}
              </div>
            )}
          </div>
        </div>
      </div>
      {drawer && <Filters drawer filters={filters} setFilters={(value) => { setFilters(value); setPage(1) }} onClear={clear} close={() => setDrawer(false)} />}
    </Section>
  )
}

function SmartMatching() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState(['', '', '', '', ''])
  const questions = [
    ['What kind of support are you looking for?', ['Anxiety', 'Depression', 'Stress', 'Relationships', 'Trauma support']],
    ['Which language do you prefer?', ['English', 'Urdu', 'Dari', 'Pashto']],
    ['Do you have a gender preference?', ['Male', 'Female', 'No preference']],
    ['What is your consultation budget?', ['Under PKR 2,500', 'PKR 2,500–3,500', 'Budget flexible']],
    ['When would you like an appointment?', ['Today', 'Tomorrow', 'This week']],
  ]
  const choose = (answer) => setAnswers((current) => current.map((value, i) => i === step ? answer : value))
  const matches = psychologists.filter((person) =>
    (!answers[1] || answers[1] === 'No preference' || person.languages.includes(answers[1])) &&
    (!answers[2] || answers[2] === 'No preference' || person.gender === answers[2]) &&
    (!answers[3] || answers[3] === 'Budget flexible' || (answers[3].startsWith('Under') ? person.fee < 2500 : person.fee >= 2500 && person.fee <= 3500))
  )
  return (
    <Section>
      <Title sub="Preference-based discovery is useful, but it cannot determine clinical suitability.">Not Just a Search. A More Personal Match.</Title>
      <div className="glass mt-12 grid overflow-hidden lg:grid-cols-[1.1fr_.9fr]">
        <div className="relative min-h-[420px] border-b border-white/10 p-6 lg:border-b-0 lg:border-r">
          <Scene kind="brain" className="absolute inset-0 h-full w-full opacity-70" />
          <div className="relative z-10 grid h-full place-items-center">
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 4 }} className="glass max-w-xs p-5 text-center backdrop-blur-xl">
              <Sparkles className="mx-auto text-cyan" />
              <p className="mt-3 text-sm font-semibold">CareMindX Match Preview</p>
              <p className="mt-2 text-xs text-mute">Your answers help narrow preferences. They are not a clinical assessment.</p>
            </motion.div>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <p className="text-xs tracking-widest text-cyan">QUESTION {step + 1} OF 5</p>
          <h3 className="mt-3 text-xl font-semibold">{questions[step][0]}</h3>
          <div className="mt-5 grid gap-2">
            {questions[step][1].map((answer) => (
              <button key={answer} onClick={() => choose(answer)} className={`rounded-xl border px-4 py-3 text-left text-sm transition ${answers[step] === answer ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute hover:border-cyan/40'}`}>{answer}</button>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <button disabled={step === 0} onClick={() => setStep(step - 1)} className="text-sm text-mute disabled:opacity-30">Back</button>
            {step < 4 ? (
              <button disabled={!answers[step]} onClick={() => setStep(step + 1)} className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-2.5 text-sm font-semibold disabled:opacity-40">Next</button>
            ) : (
              <button disabled={!answers[step]} onClick={() => document.getElementById('match-results')?.scrollIntoView({ behavior: 'smooth' })} className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-2.5 text-sm font-semibold disabled:opacity-40">Find My Match</button>
            )}
          </div>
        </div>
      </div>
      <div id="match-results" className="mt-8 grid gap-4 md:grid-cols-3">
        {(matches.length ? matches : psychologists).map((person) => (
          <div key={person.id} className="glass p-5">
            <h3 className="font-semibold">{person.name}</h3>
            <p className="mt-2 text-xs text-mute">{[...new Set(person.specializations)].slice(0, 2).join(' · ')}</p>
            <p className="mt-4 text-xs text-cyan">Matches selected language, preference and budget where provided.</p>
            <Link to={`/psychologists/${person.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan">View match <ChevronRight size={16} /></Link>
          </div>
        ))}
      </div>
    </Section>
  )
}

const specializations = [
  ['Anxiety Support', 'Support for worry, uncertainty and overwhelming thought patterns.', Brain],
  ['Depression Support', 'Compassionate care for low mood, motivation and emotional heaviness.', Heart],
  ['Stress Management', 'Practical conversations for pressure, burnout and daily demands.', Wind],
  ['Relationship Counseling', 'Support for communication, boundaries and interpersonal concerns.', HeartHandshake],
  ['Trauma Support', 'Care-informed support with sensitivity to difficult life experiences.', ShieldCheck],
  ['Student Mental Health', 'Support for study stress, transitions and academic wellbeing.', GraduationCap],
  ['Sleep Concerns', 'Explore habits and emotional factors that may affect rest.', Clock],
  ['Emotional Wellbeing', 'Build understanding, resilience and healthier emotional routines.', Sparkles],
]

function SpecializationsSection() {
  return (
    <Section>
      <Title>Professional Support for Different Life Challenges.</Title>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {specializations.map(([title, description, Icon], i) => (
          <Reveal key={title} delay={(i % 4) * 0.08}>
            <motion.article whileHover={{ y: -10, rotateX: 5, rotateY: -5 }} style={{ transformPerspective: 900 }} className="glass flex h-full flex-col p-6">
              <motion.div animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 4 + i * 0.2 }} className="orb mb-5 flex h-20 w-20 items-center justify-center rounded-full"><Icon size={28} /></motion.div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-mute">{description}</p>
              <a href="#directory" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan">Explore Professionals <ChevronRight size={16} /></a>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function ConsultationOptions() {
  const cards = [
    ['CHAT CONSULTATION', 'Secure messaging with a psychologist.', MessageCircle],
    ['AUDIO CONSULTATION', 'Private audio consultations.', Phone],
    ['VIDEO CONSULTATION', 'Online video therapy sessions.', Video],
  ]
  return (
    <Section>
      <Title>Professional Care, Your Way.</Title>
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {cards.map(([title, description, Icon], i) => (
          <Reveal key={title} delay={i * 0.1}>
            <motion.article whileHover={{ y: -8 }} className="glass relative min-h-[300px] overflow-hidden p-8">
              <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-violet/20 blur-3xl" />
              <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 5 }} className="orb relative mx-auto flex h-36 w-36 items-center justify-center rounded-full"><Icon size={44} /></motion.div>
              <h3 className="mt-8 text-center text-lg font-bold">{title}</h3>
              <p className="mt-2 text-center text-sm text-mute">{description}</p>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function HowItWorks() {
  const steps = [
    ['Explore Psychologists', Search],
    ['Choose Your Professional', UserRound],
    ['Select Date and Time', CalendarDays],
    ['Start Your Consultation', Video],
  ]
  return (
    <Section>
      <Title>Professional Support in Four Simple Steps.</Title>
      <div className="relative mt-14 grid gap-8 md:grid-cols-4">
        <div className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-gradient-to-r from-blue via-cyan to-violet md:block" />
        {steps.map(([title, Icon], i) => (
          <Reveal key={title} delay={i * 0.12} className="relative text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-bg2 text-cyan ring-2 ring-cyan shadow-[0_0_20px_rgba(0,229,255,.45)]"><Icon size={22} /></div>
            <p className="text-[10px] tracking-widest text-cyan">STEP {i + 1}</p>
            <p className="mt-2 font-medium">{title}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function JoinNetwork() {
  const benefits = ['Professional digital profile', 'Appointment management', 'Flexible availability', 'Session management', 'Client reports', 'Mood tracking analytics']
  return (
    <Section>
      <div className="glass relative overflow-hidden p-8 sm:p-12">
        <Scene kind="planet" className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-35" />
        <div className="relative z-10 max-w-2xl">
          <span className="text-xs tracking-[0.22em] text-cyan">FOR MENTAL HEALTH PROFESSIONALS</span>
          <h2 className="mt-4 text-3xl font-bold sm:text-5xl">Are You a Mental Health Professional?</h2>
          <p className="mt-5 text-mute">Become part of CareMindX and connect with individuals seeking professional mental healthcare through a growing digital ecosystem.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {benefits.map((benefit) => <p key={benefit} className="flex items-center gap-2 text-sm"><Check size={16} className="text-cyan" />{benefit}</p>)}
          </div>
          <Link to="/psychologist/register" className="mt-8 inline-block rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold">Join as a Psychologist</Link>
        </div>
      </div>
    </Section>
  )
}

function FAQ() {
  const [open, setOpen] = useState(0)
  const questions = [
    ['How can I find a suitable psychologist?', 'Use search, specializations, language, budget and availability filters. The match questionnaire can help narrow preferences, but it is not a clinical recommendation.'],
    ['How are psychologists verified?', 'In a live marketplace, profiles should be published only after credentials and professional documentation have been reviewed and approved.'],
    ['Can I choose my preferred language?', 'Yes. Language is available as a search and matching preference in the directory.'],
    ['Can I book online consultations?', 'Demonstration booking is available here. Real scheduling will require availability and appointment backend integration.'],
    ['What consultation methods are available?', 'Sample profiles may offer chat, audio or video consultations.'],
    ['How do I cancel an appointment?', 'In the live platform, cancellation rules will depend on the professional, appointment policy and backend payment workflow.'],
    ['How can psychologists join CareMindX?', 'Mental health professionals can begin through the psychologist registration route and submit details for a verification review.'],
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

function ProfilePreview({ person }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-32">
      <div className="mb-6"><Link to="/psychologists" className="text-sm text-cyan">← Back to psychologist directory</Link></div>
      <div className="glass grid gap-8 p-6 lg:grid-cols-[380px_1fr] sm:p-8">
        <div>
          <div className="relative h-[430px] overflow-hidden rounded-2xl">
            <img src={person.photo} alt="" className="h-full w-full object-cover object-top" />
            <span className="absolute left-4 top-4 rounded-full border border-cyan/40 bg-bg/70 px-3 py-1 text-[10px] text-cyan">DEMONSTRATION PROFILE</span>
          </div>
        </div>
        <div>
          <p className="text-xs tracking-widest text-cyan">CAREMINDX PROFESSIONAL PREVIEW</p>
          <h1 className="mt-3 flex items-center gap-2 text-3xl font-bold sm:text-5xl">{person.name}<BadgeCheck className="text-cyan" /></h1>
          <p className="mt-2 text-mute">{person.qualifications}</p>
          <p className="mt-6 leading-7 text-mute">{person.bio}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="glass p-4"><p className="text-xs text-cyan">Specializations</p><p className="mt-2 text-sm">{person.specializations.join(' · ')}</p></div>
            <div className="glass p-4"><p className="text-xs text-cyan">Languages</p><p className="mt-2 text-sm">{person.languages.join(', ')}</p></div>
            <div className="glass p-4"><p className="text-xs text-cyan">Experience</p><p className="mt-2 text-sm">{person.experience} years</p></div>
            <div className="glass p-4"><p className="text-xs text-cyan">Consultation fee</p><p className="mt-2 text-sm">PKR {person.fee.toLocaleString()} / session</p></div>
            <div className="glass p-4"><p className="text-xs text-cyan">Availability preview</p><p className="mt-2 text-sm">{person.availability.join(', ')}</p></div>
            <div className="glass p-4"><p className="text-xs text-cyan">Consultation types</p><p className="mt-2 text-sm">{person.methods.join(', ')}</p></div>
          </div>
          <div className="mt-6">
            <p className="text-sm font-semibold">Listed credentials <span className="ml-1 text-[10px] font-normal text-violet">(sample data)</span></p>
            <ul className="mt-3 flex flex-wrap gap-2">{person.certifications.map((item) => <li key={item} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-mute">{item}</li>)}</ul>
          </div>
          <div className="mt-6">
            <p className="text-sm font-semibold">Therapy approaches</p>
            <div className="mt-3 flex flex-wrap gap-2">{person.approaches.map((item) => <span key={item} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-mute">{item}</span>)}</div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/book-appointment?psychologist=${person.slug}`} className="rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold">Book Appointment</Link>
            <Link to="/psychologists" className="glass px-6 py-3 font-semibold">View Complete Directory</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function CinematicCTA() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <div className="glass relative min-h-[430px] overflow-hidden p-8 text-center">
        <Scene kind="head" className="pointer-events-none absolute inset-0 h-full w-full opacity-55" />
        <div className="relative z-10 flex min-h-[360px] flex-col items-center justify-end">
          <h2 className="max-w-3xl text-3xl font-bold sm:text-5xl">You Deserve Support That Understands.</h2>
          <p className="mt-4 max-w-xl text-mute">Find a qualified professional and take the next step towards better emotional wellbeing.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3"><a href="#directory" className="rounded-full bg-gradient-to-r from-blue to-violet px-7 py-3 font-semibold">Find a Psychologist</a><Link to="/about" className="glass px-7 py-3 font-semibold">Explore CareMindX</Link></div>
        </div>
      </div>
    </section>
  )
}

export default function Psychologists() {
  const { slug } = useParams()
  if (slug) {
    const person = psychologists.find((item) => item.slug === slug)
    if (person) return <main><ProfilePreview person={person} /></main>
  }
  return (
    <main>
      <Hero />
      <Directory />
      <SmartMatching />
      <SpecializationsSection />
      <ConsultationOptions />
      <HowItWorks />
      <JoinNetwork />
      <FAQ />
      <CinematicCTA />
    </main>
  )
}