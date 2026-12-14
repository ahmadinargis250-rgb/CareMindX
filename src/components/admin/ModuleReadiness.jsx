import { Database, LockKeyhole } from 'lucide-react'

const modules = {
  appointments: {
    title: 'Appointment management',
    source: 'No persisted appointments collection or protected appointment API exists.',
    requirement: 'Add appointment records with patient, psychologist, schedule, status, and history, then enforce server-side authorization.',
  },
  ai: {
    title: 'AI assistant management',
    source: 'Chat requests are processed statelessly; conversations and messages are not saved for analytics.',
    requirement: 'Add privacy-reviewed usage events and backend-only AI settings. Never expose API keys or private chats in admin analytics.',
  },
  content: {
    title: 'Content management',
    source: 'Blogs, FAQs, services, and resources currently come from frontend code/static files.',
    requirement: 'Add validated content collections, publishing state, author tracking, and safe image storage before enabling edits.',
  },
  reviews: {
    title: 'Reviews and feedback',
    source: 'No reviews, complaints, or support-request collection/API is connected.',
    requirement: 'Define moderation states, user ownership, retention rules, and access controls before storing feedback.',
  },
  payments: {
    title: 'Payments',
    source: 'No payment provider or transaction collection is configured.',
    requirement: 'Integrate a payment provider and persisted verified transactions before showing revenue or refunds.',
  },
  notifications: {
    title: 'Notifications',
    source: 'No notification collection, delivery service, or template API exists.',
    requirement: 'Add recipient-scoped notification records and delivery status, then integrate an approved email/push provider.',
  },
  reports: {
    title: 'Reports and analytics',
    source: 'Only user registrations, account roles/status, current sessions, and psychologist applications are currently measurable.',
    requirement: 'Connect domain-specific persisted data before charting appointments, revenue, service popularity, or engagement.',
  },
  roles: {
    title: 'Roles and permissions',
    source: 'Authorization currently uses the admin/patient/psychologist role field; no permissions catalog is stored.',
    requirement: 'Define permission names, role assignments, migration of existing accounts, and backend policy checks before adding staff roles.',
  },
  settings: {
    title: 'Platform settings',
    source: 'No admin settings store is connected.',
    requirement: 'Create a backend-owned, validated settings model; keep secrets in server environment or a secret manager.',
  },
}

export default function ModuleReadiness({ module = 'appointments' }) {
  const item = modules[module] || modules.appointments
  return (
    <section className="max-w-3xl rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
      <span className="grid size-11 place-items-center rounded-xl bg-amber-300/10 text-amber-200"><Database size={20} /></span>
      <p className="mt-5 text-xs font-medium uppercase tracking-[0.18em] text-amber-200">Backend integration required</p>
      <h2 className="mt-2 text-2xl font-semibold">{item.title}</h2>
      <p className="mt-3 leading-7 text-mute">{item.source}</p>
      <div className="mt-6 rounded-xl border border-white/10 bg-black/10 p-4">
        <p className="flex items-center gap-2 text-sm font-medium"><LockKeyhole size={15} className="text-cyan" /> Required before this module can go live</p>
        <p className="mt-2 text-sm leading-6 text-mute">{item.requirement}</p>
      </div>
    </section>
  )
}
