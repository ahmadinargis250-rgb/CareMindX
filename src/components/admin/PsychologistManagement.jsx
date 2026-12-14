import { useState } from 'react'
import { Check, Clock3, X } from 'lucide-react'
import { reviewPsychologistApplication } from '../../services/adminService.js'

function dateLabel(value) {
  if (!value) return 'Submission date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Submission date unavailable' : date.toLocaleDateString()
}

export default function PsychologistManagement({ applications = [], onChanged }) {
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const review = async (application, status) => {
    const action = status === 'approved' ? 'approve' : 'reject'
    if (!window.confirm(`Are you sure you want to ${action} ${application.fullName}'s application?`)) return
    setBusyId(application.id)
    setError('')
    setNotice('')
    try {
      await reviewPsychologistApplication(application.id, status)
      setNotice(`Application ${status}.`)
      onChanged()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">Psychologist applications</h2>
        <p className="mt-1 text-sm text-mute">Review professional details before enabling a psychologist account.</p>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl border border-pink/25 bg-pink/10 px-4 py-3 text-sm text-pink-100">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl border border-cyan/20 bg-cyan/5 px-4 py-3 text-sm text-cyan">{notice}</p>}
      {applications.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-white/10 px-5 py-10 text-center">
          <Clock3 size={24} className="mx-auto text-mute" />
          <p className="mt-3 text-sm text-mute">No applications are waiting for review.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {applications.map((application) => (
            <article key={application.id} className="rounded-xl border border-white/10 p-4">
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div className="min-w-[220px] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{application.fullName}</h3>
                    <span className="rounded-full bg-amber-300/10 px-2.5 py-1 text-[11px] text-amber-200">Pending review</span>
                  </div>
                  <p className="mt-1 text-sm text-mute">{application.email} · {application.phone}</p>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div><dt className="text-xs text-mute">Qualification</dt><dd className="mt-1">{application.professionalProfile?.qualification || 'Not provided'}</dd></div>
                    <div><dt className="text-xs text-mute">Specialization</dt><dd className="mt-1">{application.professionalProfile?.specialization || 'Not provided'}</dd></div>
                    <div><dt className="text-xs text-mute">License number</dt><dd className="mt-1">{application.professionalProfile?.licenseNumber || 'Not provided'}</dd></div>
                    <div><dt className="text-xs text-mute">Experience</dt><dd className="mt-1">{application.professionalProfile?.experienceYears ?? '—'} years</dd></div>
                  </dl>
                  {application.professionalProfile?.bio && <p className="mt-3 max-w-3xl text-sm leading-6 text-mute">{application.professionalProfile.bio}</p>}
                  <p className="mt-3 text-xs text-mute">Submitted {dateLabel(application.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" disabled={busyId === application.id} onClick={() => review(application, 'approved')} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-300/10 px-3 py-2 text-xs text-emerald-200 hover:bg-emerald-300/15 disabled:opacity-50">
                    <Check size={14} /> Approve
                  </button>
                  <button type="button" disabled={busyId === application.id} onClick={() => review(application, 'rejected')} className="inline-flex items-center gap-1.5 rounded-lg bg-pink/10 px-3 py-2 text-xs text-pink-100 hover:bg-pink/15 disabled:opacity-50">
                    <X size={14} /> Reject
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
