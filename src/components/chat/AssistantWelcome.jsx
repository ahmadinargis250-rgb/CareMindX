import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Heart, MessageCircle, Smile, Sparkles } from 'lucide-react'
import MoodCheckIn from './MoodCheckIn.jsx'
import SuggestionCards from './SuggestionCards.jsx'

const Orb3D = lazy(() => import('../Orb3D.jsx'))

function NetworkNode({ className, label, Icon, compact = false }) {
  return (
    <div
      role="listitem"
      className={`absolute z-10 flex min-h-[64px] ${compact ? 'w-[88px]' : 'w-[112px]'} flex-col items-center justify-center gap-1.5 rounded-[20px] border border-cyan/20 bg-[#101726]/95 px-2 py-2 text-center shadow-[0_0_24px_rgba(0,229,255,.06)] backdrop-blur-xl sm:w-[136px] sm:rounded-[22px] sm:px-3 ${className}`}
    >
      <Icon aria-hidden="true" size={18} className="shrink-0 text-cyan" />
      <span className="text-[10px] leading-4 text-ink sm:text-xs">{label}</span>
    </div>
  )
}

export default function AssistantWelcome({
  canChat,
  authStatus,
  refreshUser,
  onTalk,
  onPrompt,
}) {
  return (
    <div className="mx-auto max-w-4xl pb-6">
      <section className="relative overflow-hidden rounded-3xl border border-cyan/20 bg-gradient-to-br from-[#101726] via-[#0d1524] to-[#080f1c] px-4 py-6 shadow-[0_20px_60px_rgba(139,92,246,.12)] sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-blue/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-1/4 h-56 w-56 rounded-full bg-violet/20 blur-3xl" />
        <div className="relative z-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan/20 bg-cyan/[.05] px-2.5 py-1 text-[8px] font-semibold tracking-[.15em] text-cyan sm:px-3 sm:text-[9px] sm:tracking-[.2em]">
            AI HEALTH COMPANION
          </span>
          <h2 className="mt-3 text-xl font-semibold leading-tight tracking-tight text-ink sm:mt-4 sm:text-3xl">
            Hello! I&apos;m CareMindX AI.
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-mute sm:mt-3 sm:text-sm sm:leading-6">
            How can I help you today? Explore supportive ideas for your health and wellbeing.
          </p>
          {!canChat && (
            <p className="mx-auto mt-3 max-w-lg text-[10px] leading-4 text-mute sm:text-xs sm:leading-5">
              {authStatus === 'error'
                ? 'We could not verify your account. Retry the secure session check.'
                : 'Explore as a guest. Sign in with a patient account to send messages.'}
              {authStatus !== 'error' && (
                <Link
                  to="/login"
                  state={{ from: { pathname: '/ai-assistant' } }}
                  className="ml-1 font-semibold text-cyan underline-offset-4 hover:underline"
                >
                  Sign in
                </Link>
              )}
            </p>
          )}
          {!canChat && authStatus === 'error' && (
            <button
              type="button"
              onClick={refreshUser}
              className="mt-2 rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-medium text-cyan transition hover:border-cyan/30 hover:bg-cyan/[.04]"
            >
              Retry session check
            </button>
          )}
        </div>

        <div
          role="list"
          aria-label="Ways CareMindX supports you"
          className="relative mx-auto mt-5 h-[280px] w-full max-w-[540px] sm:mt-7 sm:h-[320px]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 600 340"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="care-network-line" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stopColor="#00E5FF" stopOpacity=".25" />
                <stop offset="50%" stopColor="#00E5FF" stopOpacity=".8" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity=".45" />
              </linearGradient>
              <filter id="care-network-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g fill="none" filter="url(#care-network-glow)" stroke="url(#care-network-line)" strokeWidth="2">
              <path d="M300 60V130" />
              <path d="M151 170H240" />
              <path d="M360 170H449" />
            </g>
            <g className="sm:hidden" fill="none" filter="url(#care-network-glow)" stroke="url(#care-network-line)" strokeWidth="2">
              <path d="m265 210-16 52" />
              <path d="m335 210 16 52" />
            </g>
            <g className="hidden sm:inline" fill="none" filter="url(#care-network-glow)" stroke="url(#care-network-line)" strokeWidth="2">
              <path d="m265 210-59 62" />
              <path d="m335 210 59 62" />
            </g>
          </svg>

          <NetworkNode className="left-1/2 top-0 -translate-x-1/2" label="Wellness goals" Icon={Compass} />
          <NetworkNode compact className="left-0 top-1/2 -translate-y-1/2" label="Conversation history" Icon={MessageCircle} />
          <NetworkNode compact className="right-0 top-1/2 -translate-y-1/2" label="Emotional support" Icon={Heart} />
          <NetworkNode className="bottom-0 left-0 sm:left-[9%]" label="Recommendations" Icon={Sparkles} />
          <NetworkNode className="bottom-0 right-0 sm:right-[9%]" label="Daily check-ins" Icon={Smile} />

          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[50%] z-20 flex h-[64px] w-[64px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-cyan via-blue to-violet text-[10px] font-semibold tracking-wide text-white shadow-[0_0_32px_rgba(0,229,255,.45),0_0_64px_rgba(139,92,246,.45)] sm:h-[108px] sm:w-[108px] sm:text-sm"
          >
            <Suspense fallback={null}>
              <Orb3D className="pointer-events-none absolute -inset-5 opacity-70" />
            </Suspense>
            <span className="relative z-10 drop-shadow-md">You</span>
          </div>
        </div>
      </section>

      <MoodCheckIn canChat={canChat} onTalk={onTalk} />
      <SuggestionCards disabled={!canChat} onSelect={onPrompt} />
    </div>
  )
}
