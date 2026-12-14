import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const dashboardEndpoints = {
  patient: '/api/patient/dashboard',
  psychologist: '/api/psychologist/dashboard',
  admin: '/api/admin/dashboard',
}

const roleTitles = {
  patient: 'Patient Dashboard',
  psychologist: 'Psychologist Dashboard',
  admin: 'Admin Dashboard',
}

function StatusCard({ children, tone = 'cyan' }) {
  const styles = tone === 'pink'
    ? 'border-pink/30 bg-pink/10'
    : 'border-cyan/25 bg-cyan/5'
  return <div className={`rounded-2xl border p-5 text-sm leading-6 text-mute ${styles}`}>{children}</div>
}

export default function RoleDashboard() {
  const { user, logout, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [users, setUsers] = useState([])
  const [profile, setProfile] = useState({
    fullName: user.fullName || '',
    phone: user.phone || '',
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
    bio: user.professionalProfile?.bio || '',
  })
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest(dashboardEndpoints[user.role])
      setData(result)
      if (user.role === 'admin') {
        const accountList = await apiRequest('/api/admin/users?limit=100')
        setUsers(accountList.users)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [user.role])

  useEffect(() => { load() }, [load])

  const updateApplication = async (id, status) => {
    setBusyId(id)
    setError('')
    setNotice('')
    try {
      await apiRequest(`/api/admin/psychologists/${id}/approval`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setNotice(`Psychologist application ${status}.`)
      await load()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const updateAccountStatus = async (account) => {
    setBusyId(account.id)
    setError('')
    setNotice('')
    try {
      await apiRequest(`/api/admin/users/${account.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !account.isActive }),
      })
      setNotice(`Account ${account.isActive ? 'deactivated' : 'activated'}.`)
      await load()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const updateAccountRole = async (account, role) => {
    if (role === account.role) return
    setBusyId(account.id)
    setError('')
    setNotice('')
    try {
      await apiRequest(`/api/admin/users/${account.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      })
      setNotice('Account role updated.')
      await load()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setBusyId('profile')
    setError('')
    setNotice('')
    const endpoint = user.role === 'psychologist' ? '/api/psychologist/profile' : '/api/patient/profile'
    const body = user.role === 'psychologist'
      ? { fullName: profile.fullName, phone: profile.phone, bio: profile.bio }
      : { fullName: profile.fullName, phone: profile.phone, dateOfBirth: profile.dateOfBirth || null }
    try {
      await apiRequest(endpoint, { method: 'PATCH', body: JSON.stringify(body) })
      await refreshUser()
      setNotice('Profile saved.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const signOut = async () => {
    setError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const applications = data?.pendingPsychologists || []

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 pb-20 pt-32">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs tracking-[0.22em] text-cyan">CAREMINDX SECURE AREA</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{roleTitles[user.role]}</h1>
          <p className="mt-2 text-sm text-mute">Welcome, {user.fullName}</p>
        </div>
        <button type="button" onClick={signOut} className="rounded-full border border-white/15 px-5 py-2 text-sm text-mute transition hover:border-cyan/40 hover:text-ink">
          Sign out
        </button>
      </div>

      {error && <p role="alert" className="mt-6 rounded-xl border border-pink/30 bg-pink/10 px-4 py-3 text-sm text-pink-100">{error}</p>}
      {notice && <p role="status" className="mt-6 rounded-xl border border-cyan/25 bg-cyan/5 px-4 py-3 text-sm text-cyan">{notice}</p>}
      {loading && <p role="status" className="mt-8 text-sm text-mute">Loading your secure dashboard…</p>}

      {!loading && user.role === 'patient' && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.8fr]">
          <section className="glass rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Your CareMindX account</h2>
            <p className="mt-2 text-sm text-mute">Email verification: {user.isEmailVerified ? 'Verified' : 'Required'}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/book-appointment" className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold">Book an appointment</Link>
              <Link to="/ai-assistant" className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold">Open AI assistant</Link>
            </div>
          </section>
          <form onSubmit={saveProfile} className="glass space-y-4 rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Personal profile</h2>
            <label className="block text-sm text-mute">Full name
              <input required minLength={2} maxLength={100} value={profile.fullName} onChange={(event) => setProfile((current) => ({ ...current, fullName: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="block text-sm text-mute">Phone number
              <input required type="tel" value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="block text-sm text-mute">Date of birth (optional)
              <input type="date" value={profile.dateOfBirth} onChange={(event) => setProfile((current) => ({ ...current, dateOfBirth: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <button disabled={busyId === 'profile'} className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold disabled:opacity-60">
              {busyId === 'profile' ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        </div>
      )}

      {!loading && user.role === 'psychologist' && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.8fr]">
          {user.psychologistApprovalStatus === 'approved' ? (
            <StatusCard>Your professional account is approved. Professional appointment and availability data is not present in the current API yet.</StatusCard>
          ) : (
            <StatusCard tone={user.psychologistApprovalStatus === 'rejected' ? 'pink' : 'cyan'}>
              <h2 className="font-semibold text-ink">
                {user.psychologistApprovalStatus === 'rejected' ? 'Application needs attention' : 'Application awaiting admin approval'}
              </h2>
              <p className="mt-2">Professional features remain locked until your credentials have been reviewed.</p>
              {user.psychologistReviewNote && <p className="mt-2">Review note: {user.psychologistReviewNote}</p>}
            </StatusCard>
          )}
          <form onSubmit={saveProfile} className="glass space-y-4 rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Professional profile</h2>
            <label className="block text-sm text-mute">Full name
              <input required minLength={2} maxLength={100} value={profile.fullName} onChange={(event) => setProfile((current) => ({ ...current, fullName: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="block text-sm text-mute">Phone number
              <input required type="tel" value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <label className="block text-sm text-mute">Professional bio
              <textarea rows={4} maxLength={1000} value={profile.bio} onChange={(event) => setProfile((current) => ({ ...current, bio: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-ink outline-none focus:border-cyan/60" />
            </label>
            <button disabled={busyId === 'profile'} className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-3 text-sm font-semibold disabled:opacity-60">
              {busyId === 'profile' ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        </div>
      )}

      {!loading && user.role === 'admin' && (
        <div className="mt-8 space-y-8">
          <section className="grid gap-4 sm:grid-cols-3">
            {Object.entries(data?.counts || {}).map(([label, count]) => (
              <div key={label} className="glass rounded-2xl p-5">
                <p className="text-xs capitalize text-mute">{label}</p>
                <p className="mt-2 text-3xl font-bold">{count}</p>
              </div>
            ))}
          </section>

          <section className="glass rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Psychologist applications</h2>
            {applications.length === 0 ? <p className="mt-4 text-sm text-mute">There are no applications awaiting review.</p> : (
              <div className="mt-5 space-y-4">
                {applications.map((application) => (
                  <article key={application.id} className="rounded-xl border border-white/10 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold">{application.fullName}</h3>
                        <p className="mt-1 text-sm text-mute">{application.email} · {application.phone}</p>
                        <p className="mt-2 text-sm text-mute">{application.professionalProfile?.qualification} · {application.professionalProfile?.specialization}</p>
                        <p className="mt-1 text-xs text-mute">License: {application.professionalProfile?.licenseNumber} · {application.professionalProfile?.experienceYears} years</p>
                      </div>
                      <div className="flex gap-2">
                        <button disabled={busyId === application.id} onClick={() => updateApplication(application.id, 'approved')} className="rounded-full bg-cyan/15 px-4 py-2 text-xs text-cyan disabled:opacity-50">Approve</button>
                        <button disabled={busyId === application.id} onClick={() => updateApplication(application.id, 'rejected')} className="rounded-full bg-pink/10 px-4 py-2 text-xs text-pink-100 disabled:opacity-50">Reject</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="glass rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold">User accounts</h2>
            <div className="mt-5 space-y-3">
              {users.map((account) => (
                <article key={account.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-4">
                  <div>
                    <h3 className="font-medium">{account.fullName}</h3>
                    <p className="text-xs text-mute">{account.email} · {account.role} · {account.isActive ? 'Active' : 'Inactive'}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Role for ${account.fullName}`}
                      value={account.role}
                      disabled={account.id === user.id || busyId === account.id}
                      onChange={(event) => updateAccountRole(account, event.target.value)}
                      className="rounded-lg border border-white/10 bg-bg2 px-3 py-2 text-xs text-ink disabled:opacity-50"
                    >
                      <option value="patient">Patient</option><option value="psychologist">Psychologist</option><option value="admin">Admin</option>
                    </select>
                    <button
                      type="button"
                      disabled={account.id === user.id || busyId === account.id}
                      onClick={() => updateAccountStatus(account)}
                      className="rounded-full border border-white/15 px-4 py-2 text-xs text-mute disabled:opacity-50"
                    >
                      {account.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
