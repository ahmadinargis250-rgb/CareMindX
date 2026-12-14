import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import ChatApp from '../components/chat/ChatApp.jsx'

export default function AssistantChat() {
  return (
    <main className="relative min-h-screen bg-bg px-3 py-4 sm:px-6 sm:py-5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue/10 blur-3xl" />
        <div className="absolute -right-36 -top-32 h-[30rem] w-[30rem] rounded-full bg-violet/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-52 w-[38rem] -translate-x-1/2 rounded-full bg-cyan/[.045] blur-3xl" />
      </div>
      <div className="relative mx-auto flex min-h-[calc(100dvh-2.5rem)] max-w-[1480px] flex-col">
        <header className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-cyan/20 bg-bg2/75 px-3 py-2.5 shadow-[0_10px_35px_rgba(36,107,253,.12)] backdrop-blur-xl sm:mb-4 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" aria-label="CareMindX home" className="shrink-0">
              <BrandLogo size="sm" mode="glow" />
            </Link>
            <div className="min-w-0 border-l border-white/10 pl-3">
              <p className="truncate text-[9px] font-semibold tracking-[.18em] text-cyan/80 sm:text-[10px] sm:tracking-[.24em]">
                AI HEALTH COMPANION
              </p>
              <p className="mt-1 truncate text-[10px] text-mute sm:text-xs">A thoughtful space for your wellbeing</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="hidden text-xs text-mute transition hover:text-cyan sm:block">
              Back to website
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <ChatApp />
        <p className="mt-3 px-1 text-center text-[9px] leading-4 text-mute/75 sm:px-2 sm:text-[10px]">
          CareMindX AI provides general information only. It is not a doctor, diagnosis, or emergency service.
        </p>
      </div>
    </main>
  )
}
