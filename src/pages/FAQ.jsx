import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronDown, MessageCircleQuestion } from 'lucide-react'
import { DemoNotice, PageHero, PageSection, SectionTitle } from '../components/ContentPage.jsx'

const faqs = [
  ['Finding care', 'How do I find a psychologist?', 'Browse the demonstration directory and use filters for language, consultation style and support area. Profiles currently contain sample data.'],
  ['Appointments', 'How do I book an appointment?', 'Choose a profile and open the appointment planner. The current booking flow is a preview and does not reserve a real appointment.'],
  ['Privacy', 'Is my information private?', 'Review the Privacy Policy draft for current implementation notes. Do not enter sensitive clinical information in contact or demo forms.'],
  ['AI support', 'Does the AI Assistant diagnose conditions?', 'No. The AI Assistant is intended for general emotional wellness support and does not diagnose, prescribe or replace a qualified professional.'],
  ['Consultations', 'Can I start a live consultation here?', 'The consultation page is currently an interface preview. It does not connect to a psychologist or use your camera or microphone.'],
  ['Professionals', 'How can a psychologist join?', 'Use the professional registration form to submit an application for review. A live verification workflow is not yet configured.'],
  ['Emergency support', 'What if I need urgent help?', 'CareMindX is not an emergency service. If you or someone else is in immediate danger, contact your local emergency services or a trusted person now.'],
  ['Technical help', 'How do I report a technical issue?', 'Use the contact form and select Technical Support. Include non-sensitive steps to reproduce the issue.'],
]

export default function FAQ() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [open, setOpen] = useState(null)
  const categories = ['All', ...new Set(faqs.map(([group]) => group))]
  const filtered = useMemo(() => faqs.filter(([group, question, answer]) =>
    (category === 'All' || category === group) &&
    `${question} ${answer}`.toLowerCase().includes(query.trim().toLowerCase())
  ), [category, query])

  return (
    <main>
      <PageHero compact eyebrow="HELP CENTER" title={<>Clear answers.<br /><span className="grad">Thoughtful support.</span></>} description="Find answers about CareMindX services, appointments, privacy and professional support." scene="brain" action={{ to: '/contact', label: 'Contact the team' }} />
      <PageSection>
        <DemoNotice>Some CareMindX features are currently demonstrations. Answers identify where live services have not yet been connected.</DemoNotice>
        <SectionTitle eyebrow="FREQUENTLY ASKED" title="How can we help?" description="Search questions or select a topic to narrow the list." />
        <div className="mt-7 flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => { setCategory(item); setOpen(null) }} className={`rounded-full border px-4 py-2 text-xs ${category === item ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute'}`}>{item}</button>)}</div>
        <label className="relative mt-5 block"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search questions and answers" className="w-full rounded-full border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm outline-none focus:border-cyan/50" /></label>
        <div className="mt-6 space-y-3">
          {filtered.map(([group, question, answer]) => {
            const id = `${group}-${question}`
            return (
              <article key={id} className="glass overflow-hidden">
                <button onClick={() => setOpen(open === id ? null : id)} aria-expanded={open === id} className="flex w-full items-center justify-between gap-5 p-5 text-left">
                  <span><span className="mb-1 block text-[10px] tracking-widest text-cyan">{group.toUpperCase()}</span><span className="font-semibold">{question}</span></span>
                  <ChevronDown size={18} className={`shrink-0 text-cyan transition-transform ${open === id ? 'rotate-180' : ''}`} />
                </button>
                {open === id && <p className="border-t border-white/10 px-5 pb-5 pt-4 text-sm leading-6 text-mute">{answer}</p>}
              </article>
            )
          })}
          {!filtered.length && <div className="glass p-10 text-center"><MessageCircleQuestion className="mx-auto text-cyan" /><p className="mt-3 text-sm text-mute">No results. Try a different phrase or category.</p><Link to="/contact" className="mt-4 inline-block text-sm text-cyan">Contact us →</Link></div>}
        </div>
      </PageSection>
    </main>
  )
}
