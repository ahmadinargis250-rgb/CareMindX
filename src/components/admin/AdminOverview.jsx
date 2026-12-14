import { Activity, Clock3, UserCheck, Users, UserRoundCheck, UserRoundCog } from 'lucide-react'

const cards = [
  { key: 'totalUsers', label: 'Registered users', icon: Users, tone: 'text-cyan' },
  { key: 'psychologists', label: 'Psychologists', icon: UserRoundCheck, tone: 'text-violet' },
  { key: 'activeAccounts', label: 'Enabled accounts', icon: UserCheck, tone: 'text-emerald-300' },
  { key: 'pendingPsychologists', label: 'Pending applications', icon: Clock3, tone: 'text-amber-300' },
  { key: 'admins', label: 'Administrators', icon: UserRoundCog, tone: 'text-blue-300' },
  { key: 'signedInNow', label: 'Signed in now', icon: Activity, tone: 'text-pink-300' },
]

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function dateLabel(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString()
}

export default function AdminOverview({ data, onNavigate }) {
  const counts = data?.counts || {}
  const trend = data?.registrationTrend || []
  const maxRegistration = Math.max(1, ...trend.map(({ count }) => count))

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ key, label, icon: Icon, tone }) => (
          <article key={key} className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-mute">{label}</p>
              <Icon size={19} className={tone} aria-hidden="true" />
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight">{counts[key] ?? 0}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_.75fr]">
        <article className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">User registrations</h2>
              <p className="mt-1 text-sm text-mute">Actual accounts created in the last six months</p>
            </div>
            <span className="rounded-full border border-cyan/20 bg-cyan/5 px-3 py-1 text-xs text-cyan">MongoDB</span>
          </div>
          <div className="mt-7 grid h-48 grid-cols-6 items-end gap-3 border-b border-white/10 px-1">
            {trend.map(({ label, count }) => (
              <div key={label} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="text-xs text-mute">{count}</span>
                <div className="flex h-[78%] w-full items-end">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-blue/80 to-cyan transition-[height] duration-500"
                    style={{ height: `${Math.max(4, (count / maxRegistration) * 100)}%` }}
                    title={`${count} registrations in ${label}`}
                  />
                </div>
                <span className="text-xs text-mute">{label}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Recent registrations</h2>
              <p className="mt-1 text-sm text-mute">Newest accounts from the database</p>
            </div>
            <button type="button" onClick={() => onNavigate('users')} className="text-sm text-cyan hover:text-ink">View all</button>
          </div>
          <div className="mt-4 divide-y divide-white/10">
            {(data?.recentUsers || []).length === 0 && <p className="py-6 text-sm text-mute">No registered users yet.</p>}
            {(data?.recentUsers || []).map((account) => (
              <div key={account.id} className="flex items-center gap-3 py-3">
                <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-violet/15 text-xs font-semibold text-cyan">
                  {account.profilePicture
                    ? <img src={account.profilePicture} alt="" className="size-full object-cover" />
                    : initials(account.fullName)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{account.fullName}</p>
                  <p className="truncate text-xs text-mute">{account.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs capitalize text-ink/80">{account.role}</p>
                  <p className="mt-1 text-[11px] text-mute">{dateLabel(account.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.045] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Platform data readiness</h2>
            <p className="mt-1 text-sm text-mute">Only connected database data is shown as a metric.</p>
          </div>
          <button type="button" onClick={() => onNavigate('appointments')} className="rounded-full border border-amber-200/20 px-4 py-2 text-xs text-amber-100 hover:bg-amber-200/10">
            Review integrations
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-mute">
          {['Appointments', 'AI conversation analytics', 'Payments', 'Content CMS', 'Reviews', 'Notifications'].map((item) => (
            <span key={item} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">{item}: not connected</span>
          ))}
        </div>
      </section>
    </div>
  )
}
