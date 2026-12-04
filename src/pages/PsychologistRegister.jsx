import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ShieldCheck } from 'lucide-react'

export default function PsychologistRegister() {
  const [submitted, setSubmitted] = useState(false)
  const submit = (event) => {
    event.preventDefault()
    setSubmitted(true)
  }
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-20 pt-32">
      <Link to="/psychologists" className="text-sm text-cyan">← Back to psychologists</Link>
      <div className="glass mt-6 grid gap-8 p-6 lg:grid-cols-[.8fr_1.2fr] sm:p-8">
        <div>
          <span className="text-xs tracking-[0.22em] text-cyan">PROFESSIONAL NETWORK</span>
          <h1 className="mt-4 text-4xl font-bold">Join CareMindX.</h1>
          <p className="mt-4 text-mute">Submit your professional details for the CareMindX verification and onboarding process.</p>
          <div className="mt-6 space-y-3 text-sm text-mute">
            {['Professional digital profile', 'Appointment and session management', 'Flexible availability', 'Secure patient-facing tools'].map((item) => (
              <p key={item} className="flex items-center gap-2"><Check size={16} className="text-cyan" />{item}</p>
            ))}
          </div>
        </div>
        {submitted ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-cyan/20 bg-cyan/5 p-10 text-center">
            <ShieldCheck size={44} className="text-cyan" />
            <h2 className="mt-5 text-2xl font-semibold">Application received for review</h2>
            <p className="mt-3 text-sm text-mute">This is a demonstration submission. No information has been transmitted to a live verification system.</p>
            <Link to="/psychologists" className="mt-6 rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold">Return to Directory</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            {[
              ['Full name', 'text', 'fullName'],
              ['Email address', 'email', 'email'],
              ['Phone number', 'tel', 'phone'],
              ['Professional registration number', 'text', 'registration'],
            ].map(([label, type, name]) => (
              <label key={name} className="text-sm text-mute">{label}
                <input required name={name} type={type} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
              </label>
            ))}
            <label className="text-sm text-mute">Primary specialization
              <select required className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3 text-ink">
                <option value="">Select specialization</option><option>Anxiety</option><option>Depression</option><option>Stress</option><option>Relationships</option><option>Trauma support</option><option>Student mental health</option>
              </select>
            </label>
            <label className="text-sm text-mute">Experience
              <select required className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3 text-ink"><option value="">Select experience</option><option>1–3 years</option><option>4–7 years</option><option>8–10 years</option><option>10+ years</option></select>
            </label>
            <label className="sm:col-span-2 text-sm text-mute">Professional bio
              <textarea required rows={4} maxLength={600} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="sm:col-span-2 flex items-start gap-3 text-xs text-mute">
              <input required type="checkbox" className="mt-1" />
              I confirm that I am a qualified mental health professional and agree to a verification review before any live profile is published.
            </label>
            <button type="submit" className="sm:col-span-2 rounded-full bg-gradient-to-r from-blue to-violet py-3 font-semibold">Submit for Verification</button>
          </form>
        )}
      </div>
    </main>
  )
}
