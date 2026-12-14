import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  BookOpen,
  CalendarDays,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  Shield,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle.jsx'
import AdminActivity from '../components/admin/AdminActivity.jsx'
import AdminOverview from '../components/admin/AdminOverview.jsx'
import ModuleReadiness from '../components/admin/ModuleReadiness.jsx'
import PsychologistManagement from '../components/admin/PsychologistManagement.jsx'
import UserManagement from '../components/admin/UserManagement.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getAdminDashboard } from '../services/adminService.js'

const navigation = [
  { heading: 'Workspace' },
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'User management', icon: Users },
  { id: 'psychologists', label: 'Psychologists', icon: UserRoundCheck },
  { id: 'activity', label: 'Activity logs', icon: Activity },
  { heading: 'Platform modules' },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays, module: true },
  { id: 'ai', label: 'AI assistant', icon: Bot, module: true },
  { id: 'content', label: 'Content management', icon: BookOpen, module: true },
  { id: 'reviews', label: 'Reviews & feedback', icon: MessageSquareText, module: true },
  { id: 'payments', label: 'Payments', icon: CircleDollarSign, module: true },
  { id: 'notifications', label: 'Notifications', icon: Bell, module: true },
  { id: 'reports', label: 'Reports & analytics', icon: BarChart3, module: true },
  { id: 'roles', label: 'Roles & permissions', icon: Shield, module: true },
  { id: 'settings', label: 'Settings', icon: Settings, module: true },
]

const titles = Object.fromEntries(navigation.filter((item) => item.id).map(({ id, label }) => [id, label]))

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [section, setSection] = useState('overview')
  const [dashboard, setDashboard] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [loadedKey, setLoadedKey] = useState(-1)
  const loading = loadedKey !== refreshKey
  const [mobileOpen, setMobileOpen] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getAdminDashboard()
      .then((result) => {
        if (active) {
          setDashboard(result)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoadedKey(refreshKey)
      })
    return () => { active = false }
  }, [refreshKey])

  const refresh = () => {
    setError('')
    setRefreshKey((value) => value + 1)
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

  const navigateTo = (id) => {
    setSection(id)
    setMobileOpen(false)
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between px-5 pb-7 pt-6">
        <Link to="/" className="block">
          <span className="text-sm font-bold tracking-[0.2em] text-ink">CARE<span className="text-cyan">MIND</span>X</span>
          <span className="mt-1 block text-[10px] uppercase tracking-[0.19em] text-mute">Administrator console</span>
        </Link>
        <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation" className="rounded-lg p-2 text-mute hover:bg-white/10 lg:hidden"><X size={18} /></button>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-5">
        {navigation.map((item, index) => {
          if (item.heading) return <p key={item.heading} className={`${index ? 'pt-3' : ''} px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-mute/70`}>{item.heading}</p>
          const Icon = item.icon
          const active = section === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${active ? 'bg-cyan/10 text-cyan' : 'text-mute hover:bg-white/[0.05] hover:text-ink'}`}
            >
              <Icon size={17} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.module && <span className="size-1.5 rounded-full bg-amber-300/70" title="Backend integration required" />}
            </button>
          )
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 truncate text-xs text-mute">{user?.email}</div>
        <button type="button" onClick={signOut} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-mute transition hover:bg-white/[0.05] hover:text-ink">
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <main className="min-h-screen bg-bg/70">
      {mobileOpen && <button type="button" aria-label="Close navigation overlay" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/60 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[min(84vw,280px)] border-r border-white/10 bg-bg2/95 backdrop-blur-xl transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:w-64`}>
        {sidebar}
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-white/10 bg-bg/80 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation" className="rounded-lg p-2 text-mute hover:bg-white/10 lg:hidden"><Menu size={19} /></button>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.18em] text-mute">CareMindX / Admin</p>
              <h1 className="truncate text-lg font-semibold sm:text-xl">{titles[section] || 'Dashboard'}</h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <span className="hidden text-right sm:block">
              <span className="block max-w-48 truncate text-sm font-medium">{user?.fullName}</span>
              <span className="block text-xs capitalize text-mute">{user?.role}</span>
            </span>
            <ThemeToggle />
            <button type="button" onClick={signOut} aria-label="Sign out" className="rounded-lg p-2 text-mute hover:bg-white/10 hover:text-ink lg:hidden"><LogOut size={17} /></button>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs tracking-[0.16em] text-cyan">ADMINISTRATION</p>
              <p className="mt-1 text-sm text-mute">
                {section === 'overview'
                  ? 'A live view of persisted CareMindX account data.'
                  : section === 'users'
                    ? 'Search, review, and manage user accounts.'
                    : section === 'psychologists'
                      ? 'Verify professional applications and access.'
                      : section === 'activity'
                        ? 'Review recorded administrator actions.'
                        : 'This area becomes available when its backend data source is connected.'}
              </p>
            </div>
            {section === 'overview' && <button type="button" onClick={refresh} disabled={loading} className="rounded-lg border border-white/10 px-3.5 py-2 text-xs text-mute hover:bg-white/5 disabled:opacity-50">Refresh data</button>}
          </div>

          {error && <p role="alert" className="mb-5 rounded-xl border border-pink/25 bg-pink/10 px-4 py-3 text-sm text-pink-100">{error}</p>}
          {loading && !dashboard && <p role="status" className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-5 text-sm text-mute">Loading administrator data…</p>}
          {section === 'overview' && dashboard && <AdminOverview data={dashboard} onNavigate={navigateTo} />}
          {section === 'users' && <UserManagement currentUserId={user?.id} onChanged={refresh} />}
          {section === 'psychologists' && <PsychologistManagement applications={dashboard?.pendingPsychologists} onChanged={refresh} />}
          {section === 'activity' && <AdminActivity key={refreshKey} />}
          {navigation.find((item) => item.id === section)?.module && <ModuleReadiness module={section} />}
        </div>
      </div>
    </main>
  )
}
