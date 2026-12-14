import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Check, ShieldCheck } from 'lucide-react'
import { apiRequest } from '../lib/api.js'

export default function PsychologistRegister() {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', password: '', confirmPassword: '',
    qualification: '', specialization: '', experienceYears: '', licenseNumber: '', bio: '',
    acceptTerms: false,
  })

  const update = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    const experienceYears = Number(form.experienceYears)
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() ||
      !form.qualification.trim() || !form.specialization.trim() || !form.licenseNumber.trim()) {
      setError('Please complete all required professional details.')
      setStatus('error')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      setStatus('error')
      return
    }
    if (form.password.length < 12) {
      setError('Password must be at least 12 characters.')
      setStatus('error')
      return
    }
    if (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 70) {
      setError('Please enter valid years of experience.')
      setStatus('error')
      return
    }
    setStatus('loading')
    try {
      const result = await apiRequest('/api/auth/psychologists/register', {
        method: 'POST',
        retryOnUnauthorized: false,
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
          qualification: form.qualification.trim(),
          specialization: form.specialization.trim(),
          experienceYears,
          licenseNumber: form.licenseNumber.trim(),
          bio: form.bio.trim(),
          acceptTerms: form.acceptTerms,
        }),
      })
      setMessage(result.message || 'Your application was submitted for administrator review.')
      setStatus('success')
    } catch (requestError) {
      setError(requestError?.status
        ? requestError.message
        : 'Could not reach the registration service. Please check that the server is running and try again.')
      setStatus('error')
    }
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
        {status === 'success' ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-cyan/20 bg-cyan/5 p-10 text-center">
            <ShieldCheck size={44} className="text-cyan" />
            <h2 className="mt-5 text-2xl font-semibold">Application submitted</h2>
            <p role="status" className="mt-3 text-sm text-mute">{message}</p>
            <Link to="/psychologists" className="mt-6 rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold">Return to Directory</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            {[
              ['Full name', 'text', 'fullName', 'Dr. Alex Morgan'],
              ['Email address', 'email', 'email', 'you@example.com'],
              ['Phone number', 'tel', 'phone', '+1 555 555 0123'],
              ['Professional qualification', 'text', 'qualification', 'e.g. PhD in Clinical Psychology'],
              ['Specialization', 'text', 'specialization', 'e.g. Anxiety and stress'],
              ['Years of experience', 'number', 'experienceYears', '5'],
              ['License number', 'text', 'licenseNumber', 'Your professional license'],
            ].map(([label, type, name, placeholder]) => (
              <label key={name} className="text-sm text-mute">{label}
                <input
                  required
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={update}
                  placeholder={placeholder}
                  min={type === 'number' ? 0 : undefined}
                  max={type === 'number' ? 70 : undefined}
                  maxLength={type !== 'number' ? 160 : undefined}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60"
                />
              </label>
            ))}
            <label className="text-sm text-mute">Password
              <input required name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} value={form.password} onChange={update} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="text-sm text-mute">Confirm password
              <input required name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={72} value={form.confirmPassword} onChange={update} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="sm:col-span-2 text-sm text-mute">Professional bio
              <textarea name="bio" value={form.bio} onChange={update} rows={4} maxLength={1000} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="sm:col-span-2 flex items-start gap-3 text-xs text-mute">
              <input required name="acceptTerms" type="checkbox" checked={form.acceptTerms} onChange={update} className="mt-1" />
              I confirm the details are accurate and agree to admin verification before professional features are enabled.
            </label>
            {status === 'error' && <p role="alert" className="sm:col-span-2 flex items-center gap-2 rounded-xl border border-pink/30 bg-pink/10 px-4 py-3 text-sm text-pink-100"><AlertCircle size={16} />{error}</p>}
            <button type="submit" disabled={status === 'loading'} className="sm:col-span-2 rounded-full bg-gradient-to-r from-blue to-violet py-3 font-semibold disabled:opacity-60">
              {status === 'loading' ? 'Submitting…' : 'Submit for Verification'}
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
