import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, UserRound, HeartPulse, Bot, Search, CalendarDays, Clock3,
  FileText, SmilePlus, Bell, Settings, CircleHelp, LogOut, Menu,
  CheckCircle2, Upload, Trash2, Save, ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'

const sections = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['profile', 'My Profile', UserRound],
  ['health', 'Health Information', HeartPulse], ['assistant', 'AI Assistant', Bot],
  ['psychologists', 'Find Psychologists', Search], ['appointments', 'Appointments', CalendarDays],
  ['records', 'My Health Records', FileText], ['mood', 'Mood Tracker', SmilePlus],
  ['notifications', 'Notifications', Bell], ['settings', 'Settings', Settings],
]

function Card({ title, value, icon: Icon, children, className = '' }) {
  return <div className={`glass p-5 ${className}`}><div className="flex items-start justify-between gap-3"><div><p className="text-xs text-mute">{title}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>{Icon && <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan/10 text-cyan"><Icon size={20} /></div>}</div>{children}</div>
}

export default function PatientDashboard() {
  const { logout, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [active, setActive] = useState('dashboard')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [dashboard, setDashboard] = useState(null)
  const [psychologists, setPsychologists] = useState([])
  const [appointments, setAppointments] = useState([])
  const [records, setRecords] = useState([])
  const [moods, setMoods] = useState([])
  const [notifications, setNotifications] = useState([])
  const [profile, setProfile] = useState({})
  const [booking, setBooking] = useState({ psychologistId: '', date: '', time: '', consultationType: 'Online Consultation', message: '' })
  const [mood, setMood] = useState({ mood: 'Happy', notes: '' })
  const [record, setRecord] = useState({ name: '', documentType: 'Laboratory Report', description: '', dataUrl: '', fileName: '' })

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [overview, psy, apps, recs, moodEntries, notifs] = await Promise.all([
        apiRequest('/api/patient/dashboard'),
        apiRequest('/api/patient/psychologists'),
        apiRequest('/api/patient/appointments'),
        apiRequest('/api/patient/records'),
        apiRequest('/api/patient/moods'),
        apiRequest('/api/patient/notifications'),
      ])
      setDashboard(overview)
      setProfile(overview.profile)
      setPsychologists(psy.psychologists)
      setAppointments(apps.appointments)
      setRecords(recs.records)
      setMoods(moodEntries.entries)
      setNotifications(notifs.notifications)
    } catch (requestError) { setError(requestError.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const action = async (event, fn, success) => {
    event?.preventDefault?.()
    setBusy(true); setError(''); setNotice('')
    try { await fn(); setNotice(success); await load(); await refreshUser() } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
  }

  const saveProfile = (event) => action(event, () => apiRequest('/api/patient/profile', { method: 'PATCH', body: JSON.stringify({ ...profile, complete: true }) }), 'Profile saved.')

  const book = (event) => action(event, () => apiRequest('/api/patient/appointments', { method: 'POST', body: JSON.stringify(booking) }), 'Appointment request submitted.')

  const saveMood = (event) => action(event, () => apiRequest('/api/patient/moods', { method: 'POST', body: JSON.stringify(mood) }), 'Mood recorded.')

  const uploadRecord = (event) => action(event, () => apiRequest('/api/patient/records', { method: 'POST', body: JSON.stringify(record) }), 'Health document uploaded.')

  const readFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 4_500_000) { setError('Please choose a file smaller than 4.5 MB.'); return }
    const reader = new FileReader()
    reader.onload = () => setRecord((current) => ({ ...current, fileName: file.name, dataUrl: reader.result }))
    reader.readAsDataURL(file)
  }

  const signOut = async () => { await logout(); navigate('/login', { replace: true }) }
  const unread = notifications.filter((item) => !item.read).length

  const renderDashboard = () => dashboard && (
    <div className="space-y-6">
      <section className="glass relative overflow-hidden p-6 sm:p-8">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-violet/10 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          {dashboard.profile.profilePicture ? <img src={dashboard.profile.profilePicture} alt="" className="h-20 w-20 rounded-2xl object-cover" /> : <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-blue to-violet text-2xl font-bold">{dashboard.profile.fullName?.charAt(0) || 'P'}</div>}
          <div><p className="text-xs tracking-[.18em] text-cyan">PATIENT OVERVIEW</p><h1 className="mt-2 text-3xl font-bold">Welcome back, {dashboard.profile.fullName}!</h1><p className="mt-2 text-sm text-mute">Your secure health and wellbeing center.</p></div>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Card title="Profile Completion" value={`${dashboard.profile.profileCompletion}%`} icon={CheckCircle2}><div className="mt-4 h-2 rounded-full bg-white/10"><div className="h-full rounded-full bg-cyan" style={{ width: `${dashboard.profile.profileCompletion}%` }} /></div></Card>
        <Card title="Total Appointments" value={dashboard.appointments.total} icon={CalendarDays} />
        <Card title="Completed" value={dashboard.appointments.completed} icon={CheckCircle2} />
        <Card title="Upcoming" value={dashboard.appointments.upcoming} icon={Clock3} />
        <Card title="Successful Logins" value={dashboard.profile.loginCount} icon={UserRound} />
      </section>
      <section className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <div className="glass p-6"><h2 className="text-xl font-semibold">Next Appointment</h2>{dashboard.nextAppointment ? <div className="mt-5 rounded-xl border border-cyan/20 bg-cyan/5 p-5"><p className="font-semibold">{dashboard.nextAppointment.psychologistName}</p><p className="mt-2 text-sm text-mute">{dashboard.nextAppointment.date} at {dashboard.nextAppointment.time}</p><span className="mt-3 inline-block rounded-full bg-cyan/10 px-3 py-1 text-xs text-cyan">{dashboard.nextAppointment.status}</span></div> : <p className="mt-5 text-sm text-mute">No upcoming appointment.</p>}<Link to="/psychologists" className="mt-5 inline-block rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold">Find a psychologist</Link></div>
        <div className="glass p-6"><h2 className="text-xl font-semibold">Recent Activity</h2><div className="mt-4 space-y-3">{dashboard.recentActivities.length ? dashboard.recentActivities.map((item) => <div key={item.id} className="rounded-xl border border-white/10 p-3"><p className="text-sm font-medium">{item.title}</p><p className="mt-1 text-xs text-mute">{item.message}</p></div>) : <p className="text-sm text-mute">No recent activity.</p>}</div></div>
      </section>
      <Link to="/ai-assistant" className="glass flex items-center justify-between p-6"><div><p className="text-xs text-cyan">CARE MIND AI</p><h2 className="mt-2 text-xl font-semibold">Open your AI wellbeing assistant</h2></div><Bot size={30} className="text-cyan" /></Link>
    </div>
  )

  const moodTrend = useMemo(() => moods.slice(0, 7).reverse(), [moods])

  return (
    <main className="min-h-screen pt-20">
      <aside className={`${open ? 'translate-x-0' : '-translate-x-full'} fixed bottom-0 left-0 top-20 z-40 flex w-[280px] flex-col border-r border-white/10 bg-bg2 p-4 transition-transform lg:translate-x-0`}>
        <div className="mb-5 px-2"><p className="text-xs font-bold tracking-[.22em] text-cyan">CARE MIND X</p></div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {sections.map(([id, label, Icon]) => (
            <button type="button" key={id} onClick={() => { setActive(id); setOpen(false) }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active === id ? 'bg-cyan/10 text-cyan' : 'text-mute hover:bg-white/5 hover:text-ink'}`}>
              <Icon size={18} /><span>{label}</span>{id === 'notifications' && unread > 0 && <span className="ml-auto rounded-full bg-pink px-2 py-0.5 text-[10px] text-white">{unread}</span>}
            </button>
          ))}
        </nav>
        <button type="button" onClick={signOut} className="mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-mute hover:bg-pink/10 hover:text-pink-100"><LogOut size={18} />Logout</button>
      </aside>
      {open && <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/50 lg:hidden" />}
      <div className="lg:ml-[280px]">
        <header className="sticky top-20 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-bg/90 px-5 backdrop-blur-xl">
          <button type="button" onClick={() => setOpen(true)} className="lg:hidden"><Menu /></button>
          <p className="text-sm font-semibold">{sections.find(([id]) => id === active)?.[1]}</p>
          <button type="button" onClick={() => setActive('notifications')} className="relative text-mute"><Bell size={20} />{unread > 0 && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-pink" />}</button>
        </header>
        <div className="mx-auto max-w-6xl p-5 sm:p-8">
          {error && <p role="alert" className="mb-5 rounded-xl border border-pink/30 bg-pink/10 px-4 py-3 text-sm text-pink-100">{error}</p>}
          {notice && <p role="status" className="mb-5 rounded-xl border border-cyan/25 bg-cyan/5 px-4 py-3 text-sm text-cyan">{notice}</p>}
          {loading ? <p className="text-sm text-mute">Loading secure dashboard…</p> : (
            <>
              {active === 'dashboard' && renderDashboard()}
              {active === 'profile' && (
                <form onSubmit={saveProfile} className="glass grid gap-5 p-6 sm:grid-cols-2">
                  {[['fullName','Full name'],['phone','Phone'],['dateOfBirth','Date of birth'],['country','Country'],['city','City']].map(([name,label]) => <label key={name} className="text-sm text-mute">{label}<input type={name === 'dateOfBirth' ? 'date' : 'text'} value={profile[name] || ''} onChange={(event) => setProfile((current) => ({ ...current, [name]: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink" /></label>)}
                  <label className="text-sm text-mute sm:col-span-2">Profile picture URL<input value={profile.profilePicture || ''} onChange={(event) => setProfile((current) => ({ ...current, profilePicture: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink" /></label>
                  <button disabled={busy} className="flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold"><Save size={16} />Save profile</button>
                </form>
              )}
              {active === 'health' && (
                <form onSubmit={saveProfile} className="glass grid gap-5 p-6 sm:grid-cols-2">
                  {[['bloodGroup','Blood group'],['height','Height'],['weight','Weight'],['existingConditions','Existing conditions'],['previousHistory','Previous history'],['currentMedications','Current medications'],['allergies','Allergies'],['previousSurgeries','Previous surgeries'],['emergencyName','Emergency contact'],['emergencyRelationship','Relationship'],['emergencyPhone','Emergency phone']].map(([name,label]) => <label key={name} className="text-sm text-mute">{label}<input value={profile[name] || ''} onChange={(event) => setProfile((current) => ({ ...current, [name]: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink" /></label>)}
                  <button disabled={busy} className="flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold"><Save size={16} />Save health information</button>
                </form>
              )}
              {active === 'assistant' && <div className="glass p-8 text-center"><Bot size={44} className="mx-auto text-cyan" /><h2 className="mt-4 text-2xl font-bold">CareMindX AI Assistant</h2><p className="mx-auto mt-3 max-w-xl text-sm text-mute">General wellbeing support only. It does not diagnose conditions or prescribe medication.</p><Link to="/ai-assistant" className="mt-6 inline-block rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold">Start a conversation</Link></div>}
              {active === 'psychologists' && <div className="grid gap-5 md:grid-cols-2">{psychologists.map((person) => <article key={person.id} className="glass p-5"><div className="flex items-start gap-4">{person.photo ? <img src={person.photo} alt="" className="h-16 w-16 rounded-xl object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-xl bg-cyan/10 text-cyan"><UserRound /></div>}<div><h3 className="font-semibold">{person.name}</h3><p className="mt-1 text-xs text-mute">{person.qualification}</p><p className="mt-1 text-xs text-mute">{person.specialization}</p></div></div><button type="button" onClick={() => { setBooking((current) => ({ ...current, psychologistId: person.id })); setActive('appointments') }} className="mt-5 rounded-full bg-gradient-to-r from-blue to-violet px-5 py-2.5 text-sm font-semibold">Book appointment</button></article>)}</div>}
              {active === 'appointments' && (
                <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
                  <form onSubmit={book} className="glass space-y-4 p-6">
                    <h2 className="text-xl font-semibold">Book an appointment</h2>
                    <label className="block text-sm text-mute">Psychologist<select value={booking.psychologistId} onChange={(event) => setBooking((current) => ({ ...current, psychologistId: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3"><option value="">Select psychologist</option>{psychologists.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
                    <div className="grid grid-cols-2 gap-3"><label className="text-sm text-mute">Date<input type="date" value={booking.date} onChange={(event) => setBooking((current) => ({ ...current, date: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-3 py-3" /></label><label className="text-sm text-mute">Time<input type="time" value={booking.time} onChange={(event) => setBooking((current) => ({ ...current, time: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-3 py-3" /></label></div>
                    <label className="block text-sm text-mute">Consultation type<select value={booking.consultationType} onChange={(event) => setBooking((current) => ({ ...current, consultationType: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3"><option>Online Consultation</option><option>In-Person Consultation</option></select></label>
                    <label className="block text-sm text-mute">Message<textarea rows={3} value={booking.message} onChange={(event) => setBooking((current) => ({ ...current, message: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3" /></label>
                    <button disabled={busy} className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold">Confirm Booking</button>
                  </form>
                  <div className="space-y-3">{appointments.map((item) => <article key={item._id || item.id} className="glass p-5"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{item.psychologistName}</h3><p className="mt-1 text-sm text-mute">{item.date} at {item.time}</p><p className="mt-1 text-xs text-mute">{item.consultationType}</p></div><span className="h-fit rounded-full bg-cyan/10 px-3 py-1 text-xs text-cyan">{item.status}</span></div>{!['Completed','Cancelled','Rejected'].includes(item.status) && <button type="button" onClick={() => action(null, () => apiRequest(`/api/patient/appointments/${item._id}`, { method: 'PATCH', body: JSON.stringify({ action: 'cancel' }) }), 'Appointment cancelled.')} className="mt-4 text-xs text-pink-100">Cancel appointment</button>}</article>)}</div>
                </div>
              )}
              {active === 'records' && (
                <div className="grid gap-6 lg:grid-cols-[.7fr_1.3fr]">
                  <form onSubmit={uploadRecord} className="glass space-y-4 p-6"><h2 className="text-xl font-semibold">Upload health record</h2><label className="block text-sm text-mute">Document name<input value={record.name} onChange={(event) => setRecord((current) => ({ ...current, name: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3" /></label><label className="block text-sm text-mute">Document type<select value={record.documentType} onChange={(event) => setRecord((current) => ({ ...current, documentType: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3"><option>Laboratory Report</option><option>Prescription</option><option>Medical Report</option><option>Previous Report</option></select></label><label className="block text-sm text-mute">Description<textarea rows={2} value={record.description} onChange={(event) => setRecord((current) => ({ ...current, description: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3" /></label><input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={readFile} className="block w-full text-sm text-mute" /><button disabled={busy || !record.dataUrl} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold"><Upload size={16} />Upload securely</button></form>
                  <div className="space-y-3">{records.map((item) => <article key={item.id} className="glass flex items-center justify-between gap-4 p-4"><div><h3 className="font-semibold">{item.name}</h3><p className="text-xs text-mute">{item.documentType} · {Math.round(item.fileSize / 1024)} KB</p></div><div className="flex gap-2"><a href={item.dataUrl} download={item.fileName} className="rounded-full border border-white/15 px-3 py-2 text-xs">Download</a><button type="button" onClick={() => action(null, () => apiRequest(`/api/patient/records/${item.id}`, { method: 'DELETE' }), 'Health record deleted.')} className="rounded-full border border-pink/30 p-2 text-pink-100"><Trash2 size={15} /></button></div></article>)}</div>
                </div>
              )}
              {active === 'mood' && (
                <div className="grid gap-6 lg:grid-cols-[.7fr_1.3fr]">
                  <form onSubmit={saveMood} className="glass space-y-4 p-6"><h2 className="text-xl font-semibold">Daily mood check-in</h2><div className="grid grid-cols-2 gap-2">{['Very Happy','Happy','Neutral','Sad','Stressed','Anxious'].map((name) => <button type="button" key={name} onClick={() => setMood((current) => ({ ...current, mood: name }))} className={`rounded-xl border px-3 py-3 text-sm ${mood.mood === name ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute'}`}>{name}</button>)}</div><textarea rows={3} value={mood.notes} onChange={(event) => setMood((current) => ({ ...current, notes: event.target.value }))} placeholder="Optional note" className="w-full rounded-xl border border-white/10 bg-bg2 px-4 py-3" /><button disabled={busy} className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold">Record Mood</button><p className="text-xs text-mute">Mood tracking is not a medical diagnosis.</p></form>
                  <div className="glass p-6"><h2 className="text-xl font-semibold">Recent wellness trends</h2><div className="mt-6 flex h-44 items-end gap-3">{moodTrend.map((item) => { const height = { 'Very Happy': 90, Happy: 78, Neutral: 60, Sad: 42, Stressed: 38, Anxious: 30 }[item.mood] || 50; return <div key={item.id} className="flex flex-1 flex-col items-center gap-2"><div className="w-full rounded-t-lg bg-gradient-to-t from-blue to-cyan" style={{ height }} title={item.mood} /><span className="max-w-12 truncate text-[9px] text-mute">{item.mood}</span></div> })}</div><div className="mt-6 space-y-2">{moods.slice(0, 8).map((item) => <div key={item.id} className="flex justify-between rounded-lg border border-white/10 px-3 py-2 text-sm"><span>{item.mood}</span><span className="text-xs text-mute">{new Date(item.recordedAt).toLocaleDateString()}</span></div>)}</div></div>
                </div>
              )}
              {active === 'notifications' && <div className="space-y-3">{notifications.map((item) => <article key={item.id} className={`glass flex items-start justify-between gap-4 p-5 ${item.read ? '' : 'border-cyan/40'}`}><div><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-sm text-mute">{item.message}</p></div><div className="flex gap-2"><button type="button" onClick={() => action(null, () => apiRequest(`/api/patient/notifications/${item.id}`, { method: 'PATCH', body: JSON.stringify({ read: true }) }), 'Notification marked as read.')} className="text-xs text-cyan">{item.read ? 'Read' : 'Mark read'}</button><button type="button" onClick={() => action(null, () => apiRequest(`/api/patient/notifications/${item.id}`, { method: 'DELETE' }), 'Notification deleted.')} className="text-xs text-pink-100">Delete</button></div></article>)}</div>}
              {active === 'settings' && <div className="glass max-w-2xl p-6"><h2 className="text-xl font-semibold">Account settings</h2><p className="mt-2 text-sm text-mute">Manage password, notifications, privacy, and consent preferences.</p><div className="mt-6 grid gap-3"><button type="button" onClick={() => setActive('profile')} className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-left"><UserRound size={18} className="text-cyan" />Update account profile</button><button type="button" onClick={() => setNotice('Use your profile page to review consent and privacy details.')} className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-left"><ShieldCheck size={18} className="text-cyan" />Review privacy and consent</button><Link to="/faq" className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3"><CircleHelp size={18} className="text-cyan" />Help and support</Link></div></div>}
            </>
          )}
        </div>
      </div>
    </main>
  )
}
