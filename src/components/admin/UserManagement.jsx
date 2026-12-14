import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Pencil, Plus, Search, X } from 'lucide-react'
import {
  createAdminUser,
  getAdminUser,
  getAdminUsers,
  updateAdminUser,
  updateAdminUserRole,
  updateAdminUserStatus,
} from '../../services/adminService.js'

const fieldClass = 'mt-1.5 w-full rounded-xl border border-white/10 bg-bg2 px-3.5 py-3 text-sm text-ink outline-none focus:border-cyan/50'
const initialForm = { fullName: '', email: '', phone: '', password: '', role: 'patient' }

function dateLabel(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString()
}

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function Dialog({ children, title, onClose, error }) {
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-black/70 p-4" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section role="dialog" aria-modal="true" aria-label={title} className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-bg2 p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-full p-2 text-mute hover:bg-white/10 hover:text-ink"><X size={18} /></button>
        </div>
        {error && <p role="alert" className="mb-4 rounded-xl border border-pink/25 bg-pink/10 px-4 py-3 text-sm text-pink-100">{error}</p>}
        {children}
      </section>
    </div>
  )
}

export default function UserManagement({ currentUserId, onChanged }) {
  const [accounts, setAccounts] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(0)
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')
  const [reload, setReload] = useState(0)
  const [loadedKey, setLoadedKey] = useState('')
  const requestKey = JSON.stringify({ page, query, role, status, reload })
  const loading = loadedKey !== requestKey
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [dialog, setDialog] = useState(null)
  const [form, setForm] = useState(initialForm)

  useEffect(() => {
    let active = true
    getAdminUsers({ page, limit: 10, q: query, role, status })
      .then((result) => {
        if (!active) return
        setError('')
        setAccounts(result.users)
        setTotal(result.total)
        setPages(result.pages)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey)
      })
    return () => { active = false }
  }, [page, query, role, status, reload, requestKey])

  const refresh = () => {
    setReload((value) => value + 1)
    onChanged()
  }

  const closeDialog = () => {
    setDialog(null)
    setForm(initialForm)
  }

  const openCreate = () => {
    setForm(initialForm)
    setError('')
    setNotice('')
    setDialog({ mode: 'create' })
  }

  const openProfile = async (account) => {
    setBusyId(account.id)
    setError('')
    try {
      const result = await getAdminUser(account.id)
      setDialog({ mode: 'view', user: result.user })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const submitDialog = async (event) => {
    event.preventDefault()
    setBusyId('dialog')
    setError('')
    setNotice('')
    try {
      if (dialog.mode === 'create') {
        await createAdminUser(form)
        setNotice('Account created successfully.')
      } else {
        await updateAdminUser(dialog.user.id, { fullName: form.fullName, phone: form.phone })
        setNotice('Account details updated.')
      }
      closeDialog()
      refresh()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const editAccount = (account) => {
    setForm({ ...initialForm, fullName: account.fullName || '', phone: account.phone || '' })
    setDialog({ mode: 'edit', user: account })
  }

  const changeStatus = async (account) => {
    const nextActive = !account.isActive
    const action = nextActive ? 'activate' : 'deactivate'
    if (!window.confirm(`Are you sure you want to ${action} ${account.fullName}'s account?`)) return
    setBusyId(account.id)
    setError('')
    setNotice('')
    try {
      await updateAdminUserStatus(account.id, nextActive)
      setNotice(`Account ${nextActive ? 'activated' : 'deactivated'}.`)
      refresh()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const changeRole = async (account, nextRole) => {
    if (nextRole === account.role) return
    setBusyId(account.id)
    setError('')
    setNotice('')
    try {
      await updateAdminUserRole(account.id, nextRole)
      setNotice('Account role updated.')
      refresh()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">User management</h2>
          <p className="mt-1 text-sm text-mute">{total.toLocaleString()} account{total === 1 ? '' : 's'} in the database</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue to-violet px-4 py-2.5 text-sm font-semibold">
          <Plus size={16} /> Add user
        </button>
      </div>

      {error && !dialog && <p role="alert" className="mt-4 rounded-xl border border-pink/25 bg-pink/10 px-4 py-3 text-sm text-pink-100">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl border border-cyan/20 bg-cyan/5 px-4 py-3 text-sm text-cyan">{notice}</p>}

      <div className="mt-5 grid gap-3 md:grid-cols-[minmax(220px,1fr)_180px_170px]">
        <label className="relative block">
          <span className="sr-only">Search users</span>
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" />
          <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Search name, email or phone" className={`${fieldClass} pl-10`} />
        </label>
        <label>
          <span className="sr-only">Filter by role</span>
          <select value={role} onChange={(event) => { setRole(event.target.value); setPage(1) }} className={fieldClass}>
            <option value="all">All roles</option>
            <option value="patient">Patient</option>
            <option value="psychologist">Psychologist</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by account status</span>
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }} className={fieldClass}>
            <option value="all">All statuses</option>
            <option value="active">Enabled</option>
            <option value="inactive">Disabled</option>
          </select>
        </label>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="bg-white/[0.035] text-xs uppercase tracking-wide text-mute">
            <tr>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Registered</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading && <tr><td colSpan="5" className="px-4 py-10 text-center text-mute">Loading accounts…</td></tr>}
            {!loading && accounts.length === 0 && <tr><td colSpan="5" className="px-4 py-10 text-center text-mute">No accounts match these filters.</td></tr>}
            {!loading && accounts.map((account) => (
              <tr key={account.id} className="hover:bg-white/[0.025]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-violet/15 text-[11px] font-semibold text-cyan">
                      {account.profilePicture ? <img src={account.profilePicture} alt="" className="size-full object-cover" /> : initials(account.fullName)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{account.fullName}</span>
                      <span className="block truncate text-xs text-mute">{account.email}</span>
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Role for ${account.fullName}`}
                    value={account.role}
                    disabled={account.id === currentUserId || busyId === account.id}
                    onChange={(event) => changeRole(account, event.target.value)}
                    className="rounded-lg border border-white/10 bg-bg2 px-2.5 py-2 text-xs capitalize disabled:opacity-50"
                  >
                    <option value="patient">Patient</option>
                    <option value="psychologist">Psychologist</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-mute">{dateLabel(account.createdAt)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs ${account.isActive ? 'bg-emerald-300/10 text-emerald-200' : 'bg-white/10 text-mute'}`}>
                    {account.isActive ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button type="button" onClick={() => openProfile(account)} disabled={busyId === account.id} aria-label={`View ${account.fullName}`} className="rounded-lg p-2 text-mute hover:bg-white/10 hover:text-cyan disabled:opacity-50"><Eye size={16} /></button>
                    <button type="button" onClick={() => editAccount(account)} aria-label={`Edit ${account.fullName}`} className="rounded-lg p-2 text-mute hover:bg-white/10 hover:text-cyan"><Pencil size={16} /></button>
                    <button type="button" onClick={() => changeStatus(account)} disabled={account.id === currentUserId || busyId === account.id} className="rounded-lg px-2 py-2 text-xs text-mute hover:bg-white/10 hover:text-ink disabled:opacity-50">
                      {account.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-mute">Page {pages ? page : 0} of {pages || 0}</p>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 disabled:opacity-40"><ChevronLeft size={16} /> Previous</button>
          <button type="button" disabled={page >= pages || loading} onClick={() => setPage((value) => value + 1)} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 disabled:opacity-40">Next <ChevronRight size={16} /></button>
        </div>
      </div>

      {dialog?.mode === 'view' && (
        <Dialog title="User profile" onClose={closeDialog} error={error}>
          <dl className="grid gap-4 sm:grid-cols-2">
            {[
              ['Full name', dialog.user.fullName],
              ['Email', dialog.user.email],
              ['Phone', dialog.user.phone || 'Not provided'],
              ['Role', dialog.user.role],
              ['Account status', dialog.user.isActive ? 'Enabled' : 'Disabled'],
              ['Registered', dateLabel(dialog.user.createdAt)],
              ['Email verified', dialog.user.isEmailVerified ? 'Yes' : 'No'],
              ['Psychologist review', dialog.user.psychologistApprovalStatus || 'Not applicable'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-mute">{label}</dt>
                <dd className="mt-1 break-words text-sm capitalize">{value}</dd>
              </div>
            ))}
          </dl>
          {dialog.user.professionalProfile && (
            <div className="mt-5 rounded-xl border border-white/10 p-4 text-sm">
              <h3 className="font-medium">Professional profile</h3>
              <p className="mt-2 text-mute">{dialog.user.professionalProfile.qualification} · {dialog.user.professionalProfile.specialization}</p>
            </div>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={closeDialog} className="rounded-xl border border-white/10 px-4 py-2 text-sm">Close</button>
            <button type="button" onClick={() => editAccount(dialog.user)} className="rounded-xl bg-gradient-to-r from-blue to-violet px-4 py-2 text-sm font-semibold">Edit profile</button>
          </div>
        </Dialog>
      )}

      {(dialog?.mode === 'create' || dialog?.mode === 'edit') && (
        <Dialog title={dialog.mode === 'create' ? 'Add user account' : 'Edit user profile'} onClose={closeDialog} error={error}>
          <form onSubmit={submitDialog} className="space-y-4">
            <label className="block text-sm text-mute">Full name
              <input required minLength={2} maxLength={100} value={form.fullName} onChange={(event) => setForm((value) => ({ ...value, fullName: event.target.value }))} className={fieldClass} />
            </label>
            {dialog.mode === 'create' && (
              <>
                <label className="block text-sm text-mute">Email
                  <input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))} className={fieldClass} />
                </label>
                <label className="block text-sm text-mute">Temporary password
                  <input required type="password" minLength={12} maxLength={128} autoComplete="new-password" value={form.password} onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))} className={fieldClass} />
                </label>
                <label className="block text-sm text-mute">Role
                  <select value={form.role} onChange={(event) => setForm((value) => ({ ...value, role: event.target.value }))} className={fieldClass}>
                    <option value="patient">Patient</option>
                    <option value="admin">Admin</option>
                  </select>
                  <span className="mt-1 block text-xs text-mute">Psychologists must apply and pass the professional verification workflow.</span>
                </label>
              </>
            )}
            <label className="block text-sm text-mute">Phone number
              <input type="tel" maxLength={40} value={form.phone} onChange={(event) => setForm((value) => ({ ...value, phone: event.target.value }))} className={fieldClass} />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={closeDialog} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm">Cancel</button>
              <button type="submit" disabled={busyId === 'dialog'} className="rounded-xl bg-gradient-to-r from-blue to-violet px-4 py-2.5 text-sm font-semibold disabled:opacity-50">
                {busyId === 'dialog' ? 'Saving…' : dialog.mode === 'create' ? 'Create account' : 'Save changes'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </section>
  )
}
