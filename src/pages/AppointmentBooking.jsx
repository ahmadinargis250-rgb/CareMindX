import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarDays, Clock, Video, MessageCircle, Phone, ShieldCheck, ArrowRight } from 'lucide-react'
import { psychologists } from '../data/psychologists.js'
import { DemoNotice, PageHero, PageSection, SectionTitle, GlassCard } from '../components/ContentPage.jsx'

const slots = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00']
const modes = [
  ['Video', Video],
  ['Audio', Phone],
  ['Chat', MessageCircle],
]

export default function AppointmentBooking() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const initialPsychologist = searchParams.get('psychologist') || ''
  const [psychologistId, setPsychologistId] = useState(initialPsychologist)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [mode, setMode] = useState('')
  const [error, setError] = useState('')
  const psychologist = psychologists.find((person) => person.slug === psychologistId)
  const availableModes = useMemo(() => psychologist?.methods || ['Video', 'Audio', 'Chat'], [psychologist])

  const submit = (event) => {
    event.preventDefault()
    setError('')
    if (!psychologist || !date || !time || !mode) {
      setError('Select a professional, date, time and consultation method.')
      return
    }
    const appointmentPreview = {
      psychologist: {
        slug: psychologist.slug,
        name: psychologist.name,
        photo: psychologist.photo,
        qualification: psychologist.qualifications,
        fee: psychologist.fee,
      },
      date,
      time,
      mode,
    }
    try {
      sessionStorage.setItem('cmx_appointment_preview', JSON.stringify(appointmentPreview))
      navigate('/booking-confirmation')
    } catch {
      setError('This browser could not save the appointment preview. Check storage settings and try again.')
    }
  }

  return (
    <main>
      <PageHero
        compact
        eyebrow="APPOINTMENT PLANNER"
        title={<>Plan your next<br /><span className="grad">conversation.</span></>}
        description="Choose a demonstration profile, consultation method and a preferred time to preview the booking flow."
        action={{ to: '/psychologists', label: 'Browse professionals' }}
      />
      <PageSection>
        <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
          <GlassCard className="p-6 sm:p-8">
            <DemoNotice>Demonstration booking only. No appointment, payment, or real availability check will be created.</DemoNotice>
            <form onSubmit={submit} className="mt-7 space-y-7">
              <label className="block text-sm font-medium">Choose a psychologist
                <select required value={psychologistId} onChange={(event) => setPsychologistId(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3 text-ink">
                  <option value="">Select a demonstration profile</option>
                  {psychologists.map((person) => <option key={person.slug} value={person.slug}>{person.name} — PKR {person.fee.toLocaleString()}</option>)}
                </select>
              </label>

              <fieldset>
                <legend className="mb-3 text-sm font-medium">Consultation type</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {modes.filter(([name]) => availableModes.includes(name)).map(([name, Icon]) => (
                    <button key={name} type="button" onClick={() => setMode(name)} aria-pressed={mode === name} className={`rounded-xl border p-4 text-left transition ${mode === name ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute hover:border-cyan/40'}`}>
                      <Icon size={20} /><span className="mt-3 block text-sm font-medium">{name}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm font-medium">Preferred date
                <input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3 text-ink [color-scheme:dark]" />
              </label>

              <fieldset>
                <legend className="mb-3 flex items-center gap-2 text-sm font-medium"><Clock size={16} className="text-cyan" />Preferred time</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {slots.map((slot) => (
                    <button key={slot} type="button" onClick={() => setTime(slot)} aria-pressed={time === slot} className={`rounded-lg border px-3 py-2.5 text-sm ${time === slot ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute hover:border-cyan/40'}`}>{slot}</button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-mute">Sample time options; availability has not been checked.</p>
              </fieldset>
              {error && <p role="alert" className="text-sm text-pink-200">{error}</p>}
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet py-3.5 font-semibold">Review booking <ArrowRight size={17} /></button>
            </form>
          </GlassCard>

          <aside className="space-y-4">
            <SectionTitle align="left" eyebrow="YOUR SELECTION" title="Booking summary" description="Review your choices before moving to the preview." />
            <GlassCard className="p-5">
              {psychologist ? (
                <div className="flex items-center gap-4">
                  <img src={psychologist.photo} alt="" className="h-16 w-16 rounded-xl object-cover object-top" />
                  <div><h3 className="font-semibold">{psychologist.name}</h3><p className="text-xs text-mute">{psychologist.qualifications}</p></div>
                </div>
              ) : <p className="text-sm text-mute">No professional selected yet.</p>}
              <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
                <p className="flex justify-between gap-3 text-mute"><span className="flex items-center gap-2"><CalendarDays size={15} />Date</span><span>{date || 'Not selected'}</span></p>
                <p className="flex justify-between gap-3 text-mute"><span className="flex items-center gap-2"><Clock size={15} />Time</span><span>{time || 'Not selected'}</span></p>
                <p className="flex justify-between gap-3 text-mute"><span>Method</span><span>{mode || 'Not selected'}</span></p>
                <p className="flex justify-between gap-3 font-semibold"><span>Sample fee</span><span>{psychologist ? `PKR ${psychologist.fee.toLocaleString()}` : '—'}</span></p>
              </div>
            </GlassCard>
            <p className="flex items-start gap-2 px-1 text-xs leading-5 text-mute"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-cyan" />Do not share private clinical details during this frontend booking preview.</p>
            <Link to="/faq" className="block text-sm text-cyan hover:text-white">Questions about booking? Visit FAQ →</Link>
          </aside>
        </div>
      </PageSection>
    </main>
  )
}
