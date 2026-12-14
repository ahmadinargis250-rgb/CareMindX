import { useEffect, useState } from 'react'
import { Activity } from 'lucide-react'
import { getAdminActivity } from '../../services/adminService.js'

function dateLabel(value) {
  if (!value) return 'Time unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Time unavailable' : date.toLocaleString()
}

function actionLabel(action) {
  return (action || 'Administrative event').replaceAll('.', ' ').replaceAll('_', ' ')
}

export default function AdminActivity() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getAdminActivity(100)
      .then(({ activities: result }) => {
        if (active) setActivities(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">Admin activity log</h2>
        <p className="mt-1 text-sm text-mute">Sensitive administrative actions recorded by the backend.</p>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl border border-pink/25 bg-pink/10 px-4 py-3 text-sm text-pink-100">{error}</p>}
      {loading && <p role="status" className="mt-6 text-sm text-mute">Loading activity…</p>}
      {!loading && !error && activities.length === 0 && (
        <div className="mt-5 rounded-xl border border-dashed border-white/10 px-5 py-10 text-center">
          <Activity size={24} className="mx-auto text-mute" />
          <p className="mt-3 text-sm text-mute">No administrative activity has been recorded yet.</p>
        </div>
      )}
      {!loading && activities.length > 0 && (
        <ol className="mt-5 divide-y divide-white/10">
          {activities.map((item) => (
            <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
              <div className="flex min-w-[220px] items-start gap-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-violet/15 text-cyan"><Activity size={15} /></span>
                <div>
                  <p className="text-sm font-medium capitalize">{actionLabel(item.action)}</p>
                  <p className="mt-1 text-xs text-mute">{item.adminName} · {item.resourceType}{item.resourceId ? ` · ${item.resourceId}` : ''}</p>
                  {item.details?.role && <p className="mt-1 text-xs text-mute">Role: {item.details.role}</p>}
                  {typeof item.details?.isActive === 'boolean' && <p className="mt-1 text-xs text-mute">Enabled: {item.details.isActive ? 'Yes' : 'No'}</p>}
                  {item.details?.from && <p className="mt-1 text-xs text-mute">Role changed: {item.details.from} → {item.details.to}</p>}
                  {item.details?.status && <p className="mt-1 text-xs text-mute">Review: {item.details.status}</p>}
                </div>
              </div>
              <time className="text-xs text-mute">{dateLabel(item.createdAt)}</time>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
