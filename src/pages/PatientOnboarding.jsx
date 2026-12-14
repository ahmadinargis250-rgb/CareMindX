import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'

const steps = ['Basic Information', 'Health Information', 'Mental Wellness', 'Emergency Contact', 'Privacy & Consent']

export default function PatientOnboarding() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    fullName: user.fullName || '',
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
    gender: '',
    phone: user.phone || '',
    country: '',
    city: '',
    bloodGroup: '',
    height: '',
    weight: '',
    existingConditions: '',
    previousHistory: '',
    currentMedications: '',
    allergies: '',
    previousSurgeries: '',
    stressLevel: '',
    sleepQuality: '',
    mood: '',
    emotionalConcerns: '',
    mentalGoals: [],
    mentalSupportAreas: [],
    emergencyName: '',
    emergencyRelationship: '',
    emergencyPhone: '',
    consents: { privacy: false, terms: false, healthData: false, aiDisclaimer: false, storeHealthData: false },
  })

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const toggleList = (name, value) => setForm((current) => ({
    ...current,
    [name]: current[name].includes(value) ? current[name].filter((item) => item !== value) : [...current[name], value],
  }))
  const toggleConsent = (name) => setForm((current) => ({
    ...current,
    consents: { ...current.consents, [name]: !current.consents[name] },
  }))

  const save = async (complete = false) => {
    setBusy(true)
    setError('')
    try {
      const data = await apiRequest('/api/patient/profile', {
        method: 'PATCH',
        body: JSON.stringify({ ...form, complete, consents: form.consents }),
      })
      await refreshUser()
      if (complete) {
        if (!data.profileComplete) throw new Error('Complete your name, date of birth, country, and city before finishing.')
        navigate('/dashboard', { replace: true })
      }
      return true
    } catch (requestError) {
      setError(requestError.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  const canContinue = () => {
    if (step === 0) return form.fullName.trim().length >= 2 && form.dateOfBirth && form.country.trim() && form.city.trim()
    if (step === 4) return form.consents.privacy && form.consents.terms
    return true
  }

  const next = async () => {
    if (!canContinue()) {
      setError(step === 0 ? 'Please complete name, date of birth, country, and city.' : 'Please accept the Privacy Policy and Terms and Conditions to continue.')
      return
    }
    if (await save(false)) setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  const fieldClass = 'mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60'
  const supportOptions = ['Stress Management', 'Anxiety Support', 'Depression Support', 'Relationship Issues', 'Sleep Problems', 'Emotional Wellness', 'General Mental Health Support']

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-16 pt-8">
      <header className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl border border-cyan/30 bg-cyan/10"><UserRound className="text-cyan" /></div>
        <div><p className="text-xs tracking-[.2em] text-cyan">PATIENT ONBOARDING</p><h1 className="mt-1 text-xl font-bold">Complete your CareMindX profile</h1></div>
      </header>
      <div className="mt-8 h-2 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-gradient-to-r from-blue via-violet to-cyan transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>
      <div className="mt-3 flex justify-between text-xs text-mute"><span>Step {step + 1} of {steps.length}</span><span>{Math.round(((step + 1) / steps.length) * 100)}% complete</span></div>

      <section className="glass mt-6 p-5 sm:p-8">
        <h2 className="text-2xl font-semibold">{steps[step]}</h2>
        {step === 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-sm text-mute">Full name *<input name="fullName" value={form.fullName} onChange={update} className={fieldClass} required /></label>
            <label className="text-sm text-mute">Date of birth *<input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={update} className={fieldClass} required /></label>
            <label className="text-sm text-mute">Gender
              <select name="gender" value={form.gender} onChange={update} className={fieldClass}>
                <option value="">Prefer not to say</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="non-binary">Non-binary</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="text-sm text-mute">Phone number<input name="phone" value={form.phone} onChange={update} className={fieldClass} /></label>
            <label className="text-sm text-mute">Country *<input name="country" value={form.country} onChange={update} className={fieldClass} /></label>
            <label className="text-sm text-mute">City *<input name="city" value={form.city} onChange={update} className={fieldClass} /></label>
          </div>
        )}
        {step === 1 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {[
              ['bloodGroup', 'Blood group'], ['height', 'Height'], ['weight', 'Weight'], ['existingConditions', 'Existing medical conditions'],
              ['previousHistory', 'Previous medical history'], ['currentMedications', 'Current medications'], ['allergies', 'Known allergies'], ['previousSurgeries', 'Previous surgeries'],
            ].map(([name, label]) => (
              <label key={name} className="text-sm text-mute">{label}<input name={name} value={form[name]} onChange={update} className={fieldClass} /></label>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="mt-6 space-y-6">
            <p className="rounded-xl border border-cyan/20 bg-cyan/5 p-4 text-sm text-mute">These questions are optional and help personalize general wellness support. This is not a diagnosis or clinical assessment.</p>
            <div className="grid gap-5 sm:grid-cols-3">
              {['stressLevel', 'sleepQuality', 'mood'].map((name) => (
                <label key={name} className="text-sm text-mute capitalize">{name.replace(/([A-Z])/g, ' $1')}<input name={name} value={form[name]} onChange={update} className={fieldClass} /></label>
              ))}
            </div>
            <label className="block text-sm text-mute">Areas where you need support
              <div className="mt-3 grid gap-2 sm:grid-cols-2">{supportOptions.map((option) => <button type="button" key={option} onClick={() => toggleList('mentalSupportAreas', option)} className={`rounded-xl border px-4 py-3 text-left ${form.mentalSupportAreas.includes(option) ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute'}`}>{option}</button>)}</div>
            </label>
            <label className="block text-sm text-mute">Anxiety or emotional concerns<textarea name="emotionalConcerns" rows={3} value={form.emotionalConcerns} onChange={update} className={fieldClass} /></label>
          </div>
        )}
        {step === 3 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            <label className="text-sm text-mute">Emergency contact name<input name="emergencyName" value={form.emergencyName} onChange={update} className={fieldClass} /></label>
            <label className="text-sm text-mute">Relationship<input name="emergencyRelationship" value={form.emergencyRelationship} onChange={update} className={fieldClass} /></label>
            <label className="text-sm text-mute">Phone number<input name="emergencyPhone" value={form.emergencyPhone} onChange={update} className={fieldClass} /></label>
          </div>
        )}
        {step === 4 && (
          <div className="mt-6 space-y-3">
            {[
              ['privacy', 'I agree to the Privacy Policy'],
              ['terms', 'I agree to the Terms and Conditions'],
              ['healthData', 'I consent to CareMindX collecting and processing health information (optional)'],
              ['aiDisclaimer', 'I understand the AI assistant does not diagnose or prescribe (optional)'],
              ['storeHealthData', 'I consent to storing health and wellness details in my profile (optional)'],
            ].map(([name, label]) => (
              <button type="button" key={name} onClick={() => toggleConsent(name)} className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm ${form.consents[name] ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute'}`}>
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded border border-current">{form.consents[name] && <Check size={14} />}</span>{label}
              </button>
            ))}
            <p className="flex gap-2 pt-3 text-xs text-mute"><ShieldCheck size={16} className="shrink-0 text-cyan" />Optional AI and health-data preferences do not restrict basic account access.</p>
          </div>
        )}
        {error && <p role="alert" className="mt-5 rounded-xl border border-pink/30 bg-pink/10 px-4 py-3 text-sm text-pink-100">{error}</p>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <button type="button" disabled={step === 0 || busy} onClick={() => setStep((current) => current - 1)} className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm disabled:opacity-40"><ArrowLeft size={16} />Previous</button>
          <div className="flex gap-3">
            {step < 4 && <button type="button" disabled={busy} onClick={() => save(false)} className="rounded-full border border-white/15 px-5 py-3 text-sm">Save</button>}
            {step < 4
              ? <button type="button" disabled={busy} onClick={next} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold">Next<ArrowRight size={16} /></button>
              : <button type="button" disabled={busy} onClick={() => save(true)} className="rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 text-sm font-semibold">{busy ? 'Saving…' : 'Complete Profile'}</button>}
          </div>
        </div>
      </section>
    </main>
  )
}
