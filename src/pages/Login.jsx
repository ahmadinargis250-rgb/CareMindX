import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole,
  Mail, ShieldCheck, UserRound, LogIn, UserPlus, RotateCcw,
  AlertCircle, CheckCircle2, Sparkles,
} from 'lucide-react'
import Scene from '../components/Scenes.jsx'
import BrandLogo from '../components/BrandLogo.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'

const FLOW = {
  '/login': 'login',
  '/register': 'register',
  '/forgot-password': 'forgot',
  '/reset-password': 'reset',
  '/verify-email': 'verify',
}

const FLOW_LINKS = [
  ['Sign In', '/login', LogIn],
  ['Create Account', '/register', UserPlus],
  ['Recover Password', '/forgot-password', RotateCcw],
]

function FloatingDetails() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="auth-grid absolute inset-0 opacity-30" />
        <motion.span className="absolute left-[12%] top-[18%] h-1 w-1 rounded-full bg-cyan shadow-[0_0_16px_4px_rgba(0,229,255,.55)]" animate={{ y: [0, 60, 0], opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 7 }} />
        <motion.span className="absolute right-[18%] top-[32%] h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_18px_4px_rgba(139,92,246,.55)]" animate={{ y: [0, -50, 0], opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 9, delay: 1 }} />
        <motion.span className="absolute bottom-[18%] left-[42%] h-1 w-1 rounded-full bg-blue shadow-[0_0_14px_4px_rgba(36,107,253,.55)]" animate={{ x: [0, 55, 0], opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 8, delay: 2 }} />
      </div>
      <style>{`
        .auth-grid {
          background-image: linear-gradient(rgba(0,229,255,.055) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,229,255,.055) 1px, transparent 1px);
          background-size: 46px 46px;
          mask-image: radial-gradient(ellipse at center, black, transparent 78%);
        }
      `}</style>
    </>
  )
}

function WelcomeArtwork({ page }) {
  const isRegister = page === 'register'

  return (
    <section className="auth-art relative flex min-h-[480px] flex-col overflow-hidden rounded-[26px] border border-cyan/20 bg-[#06142D]/85 lg:min-h-0">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_38%,rgba(36,107,253,.18),transparent_48%),radial-gradient(ellipse_at_84%_68%,rgba(139,92,246,.16),transparent_38%)]" />
      <div className="absolute left-5 top-5 z-20 flex items-center gap-2 rounded-full border border-cyan/20 bg-bg/45 px-3 py-2 text-[10px] tracking-[.18em] text-cyan backdrop-blur-md">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" /> MINDFUL TECHNOLOGY
      </div>
      <div className="auth-visual relative min-h-[350px] flex-1">
        <Scene kind="head" className="absolute inset-0 h-full w-full" />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[43%] h-[min(34vw,310px)] w-[min(34vw,310px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan/20"
          animate={{ rotate: 360 }}
          transition={{ duration: 46, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[43%] h-[min(28vw,250px)] w-[min(28vw,250px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-violet/35"
          animate={{ rotate: -360 }}
          transition={{ duration: 58, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div className="glass absolute right-[8%] top-[26%] hidden px-3 py-2 text-[10px] text-cyan sm:block"
          animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 4 }}>
          <div className="flex items-center gap-2"><Sparkles size={13} /> NEURAL PATHWAYS</div>
        </motion.div>
        <motion.div className="glass absolute bottom-[22%] left-[7%] hidden px-3 py-2 text-[10px] text-mute sm:block"
          animate={{ y: [0, 7, 0] }} transition={{ repeat: Infinity, duration: 5 }}>
          PRIVACY-FOCUSED CARE
        </motion.div>
      </div>
      <div className="relative z-10 bg-gradient-to-t from-[#06142D] via-[#06142D]/95 to-transparent px-6 pb-7 pt-10 sm:px-9 sm:pb-9">
        <BrandLogo size="sm" mode="glow" className="mb-5" />
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          {isRegister ? 'Your Journey to Better Mental Wellbeing Starts Here.' : 'Welcome to CareMindX'}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 tracking-wide text-mute">
          {isRegister
            ? 'Join CareMindX and discover a smarter, more connected approach to mental healthcare.'
            : 'Your Mind. Your Wellbeing. Your Journey.'}
        </p>
        <div className="mt-6 flex items-center gap-2 text-[10px] tracking-[.16em] text-mute/80">
          <ShieldCheck size={14} className="text-cyan" /> A thoughtful space for your wellbeing
        </div>
      </div>
    </section>
  )
}

function AuthField({ label, type = 'text', icon: Icon, action, ...props }) {
  return (
    <label className="block text-sm font-medium text-[#D8E1F2]">
      {label}
      <span className="relative mt-2 block">
        {Icon && <Icon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#71839E]" />}
        <input
          type={type}
          className="w-full rounded-xl border border-white/10 bg-[#071329]/80 px-4 py-3.5 text-sm text-ink outline-none transition placeholder:text-[#71839E] focus:border-cyan/60 focus:ring-2 focus:ring-cyan/10"
          {...props}
        />
        {action && <span className="absolute right-4 top-1/2 -translate-y-1/2">{action}</span>}
      </span>
    </label>
  )
}

function AuthPanel({ page }) {
  const verificationToken = new URLSearchParams(window.location.search).get('token')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(() => localStorage.getItem('cmx_remember') === 'true')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loginRole, setLoginRole] = useState('patient')
  const [form, setForm] = useState({
    fullName: '', phone: '', email: '', password: '', confirmPassword: '',
    dateOfBirth: '', gender: '', acceptTerms: false, acceptPrivacy: false,
  })
  const navigate = useNavigate()
  const { login } = useAuth()

  const config = {
    login: { heading: <>Sign in to your <span className="grad">account</span></>, sub: 'Welcome back! Access your personalized CareMindX experience.', button: 'Sign In', endpoint: '/api/auth/login' },
    register: { heading: <>Create your <span className="grad">account</span></>, sub: 'Start your CareMindX journey with a personal account.', button: 'Create Account', endpoint: '/api/auth/register' },
    forgot: { heading: <>Recover your <span className="grad">password</span></>, sub: 'Enter the email address linked to your account.', button: 'Send Recovery Link', endpoint: '/api/auth/forgot-password' },
    reset: { heading: <>Set a new <span className="grad">password</span></>, sub: 'Choose a new password to secure your account.', button: 'Update Password', endpoint: '/api/auth/reset-password' },
    verify: { heading: <>Verify your <span className="grad">email</span></>, sub: 'Request a fresh verification link for your email address.', button: 'Resend Verification', endpoint: '/api/auth/verify-email' },
  }[page]

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const passwordStrength = [
    form.password.length >= 12,
    /[A-Z]/.test(form.password) && /[a-z]/.test(form.password),
    /\d/.test(form.password),
    /[^A-Za-z0-9]/.test(form.password),
  ].filter(Boolean).length
  const strengthLabels = ['Add a password', 'Weak', 'Fair', 'Good', 'Strong']

  useEffect(() => {
    if (page !== 'verify' || !verificationToken) return undefined
    let active = true
    setStatus('loading')
    apiRequest(`/api/auth/verify-email?token=${encodeURIComponent(verificationToken)}`, {
      retryOnUnauthorized: false,
    }).then((data) => {
      if (!active) return
      setSuccessMessage(data.message)
      setStatus('success')
    }).catch((requestError) => {
      if (!active) return
      setError(requestError.message)
      setStatus('error')
    })
    return () => { active = false }
  }, [page, verificationToken])

  const submit = async (event) => {
    event.preventDefault()
    setStatus('loading')
    setError('')
    setSuccessMessage('')
    if (page === 'register' && form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      setStatus('error')
      return
    }
    try {
      const body = page === 'register'
        ? {
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          password: form.password,
          acceptTerms: form.acceptTerms,
          acceptPrivacy: form.acceptPrivacy,
          dateOfBirth: form.dateOfBirth || undefined,
          gender: form.gender || undefined,
        }
        : page === 'reset'
          ? { password: form.password, token: verificationToken }
          : page === 'login'
            ? { email: form.email, password: form.password, remember, role: loginRole }
            : { email: form.email }

      if (page === 'login') {
        const signedInUser = await login(body)
        const destinations = {
          patient: signedInUser.profileComplete ? '/dashboard' : '/patient/onboarding',
          psychologist: '/psychologist/dashboard',
          admin: '/admin/dashboard',
        }
        const destination = destinations[signedInUser.role]
        if (!destination) throw new Error('The server returned an invalid sign-in response.')
        navigate(destination, { replace: true })
        return
      }
      const data = await apiRequest(config.endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
        retryOnUnauthorized: false,
      })
      setSuccessMessage(data.message || '')
      setStatus('success')
    } catch (requestError) {
      const authServiceUnavailable = page === 'login' && (
        requestError instanceof TypeError ||
        (requestError.message === 'The request could not be completed.' &&
          [404, 500, 502, 503].includes(requestError.status))
      )
      setError(authServiceUnavailable
        ? 'The login service is unavailable. Please make sure the authentication API is running and configured.'
        : requestError.message)
      setStatus('error')
    }
  }

  const defaultSuccessMessage = {
    register: 'Account created. You can sign in now.',
    forgot: 'If an account exists for this email, password-reset instructions will be sent.',
    reset: 'Password updated. Sign in with your new password.',
    verify: 'If this address needs verification, a link will be sent.',
  }[page]

  return (
    <section className="auth-panel flex min-h-full flex-col justify-center px-6 py-8 sm:px-9 lg:px-10">
      <div className="mb-8 lg:hidden"><BrandLogo size="sm" /></div>
      <div className="mb-7">
        <div className="mb-3 text-[10px] font-semibold tracking-[.2em] text-cyan">CAREMINDX SECURE ACCESS</div>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-[2.1rem]">{config.heading}</h2>
        <p className="mt-3 text-sm leading-6 text-mute">{config.sub}</p>
      </div>

      {status === 'success' ? (
        <div role="status" className="rounded-2xl border border-cyan/25 bg-cyan/5 p-6">
          <CheckCircle2 size={26} className="text-cyan" />
          <p className="mt-3 text-sm leading-6 text-ink">{successMessage || defaultSuccessMessage}</p>
          <Link to="/login" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan">Return to sign in <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <>
          {page === 'verify' && verificationToken ? (
            status === 'loading'
              ? <p role="status" className="text-sm text-mute">Verifying your email…</p>
              : <div role="alert" className="rounded-xl border border-pink/30 bg-pink/10 px-4 py-3 text-sm text-pink-100">
                {error || 'Verification could not be completed.'}
                <Link to="/verify-email" className="ml-1 font-semibold underline">Request a new link</Link>
              </div>
          ) : (
          <form onSubmit={submit} className="space-y-5">
            {page === 'login' && (
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-[#D8E1F2]">Sign in as</legend>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    ['patient', 'Patient'],
                    ['psychologist', 'Psychologist'],
                    ['admin', 'Admin'],
                  ].map(([role, label]) => (
                    <button
                      key={role}
                      type="button"
                      aria-pressed={loginRole === role}
                      onClick={() => {
                        setLoginRole(role)
                        setError('')
                      }}
                      className={`rounded-xl border px-2 py-3 text-xs font-semibold transition sm:px-3 ${loginRole === role ? 'border-cyan/40 bg-cyan/10 text-cyan' : 'border-white/10 bg-white/[.03] text-mute hover:border-white/20 hover:text-ink'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            {page === 'register' && (
              <>
                <AuthField required label="Full name" name="fullName" autoComplete="name" value={form.fullName} onChange={update} placeholder="Your full name" icon={UserRound} />
                <AuthField required label="Phone number" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={update} placeholder="+1 555 555 0123" />
                <AuthField label="Date of birth (optional)" name="dateOfBirth" type="date" autoComplete="bday" value={form.dateOfBirth} onChange={update} />
                <label className="block text-sm font-medium text-[#D8E1F2]">Gender (optional)
                  <select name="gender" value={form.gender} onChange={update} className="mt-2 w-full rounded-xl border border-white/10 bg-[#071329]/80 px-4 py-3.5 text-sm text-ink outline-none focus:border-cyan/60">
                    <option value="">Prefer not to say</option>
                    <option value="female">Female</option><option value="male">Male</option>
                    <option value="non-binary">Non-binary</option><option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </label>
              </>
            )}
            {!(page === 'verify' && verificationToken) && page !== 'reset' && (
              <AuthField required label="Your Email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} placeholder="Enter your email address" icon={Mail} />
            )}
            {(page === 'login' || page === 'register' || page === 'reset') && (
              <>
                <AuthField required label="Password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={page === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={update} placeholder={page === 'login' ? 'Enter your password' : 'At least 12 characters'} minLength={page === 'login' ? 1 : 12} icon={LockKeyhole}
                  aria-describedby="password-hint"
                  action={<button type="button" onClick={() => setShowPassword((value) => !value)} className="text-mute hover:text-cyan" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>} />
                {page !== 'login' && <p id="password-hint" className="-mt-3 text-xs text-mute">Use at least 12 characters.</p>}
                {page === 'register' && (
                  <div className="-mt-2">
                    <div className="flex items-center justify-between text-[11px] text-mute">
                      <span>Password strength</span>
                      <span className={passwordStrength >= 3 ? 'text-cyan' : 'text-mute'}>{strengthLabels[passwordStrength]}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <span key={level} className={`h-1 rounded-full ${passwordStrength >= level ? 'bg-gradient-to-r from-blue to-cyan' : 'bg-white/10'}`} />
                      ))}
                    </div>
                  </div>
                )}
                {(page === 'reset' || page === 'register') && <AuthField required label="Confirm password" name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.confirmPassword} onChange={update} placeholder="Enter your password again" minLength={12} icon={KeyRound} />}
              </>
            )}
            {page === 'register' && (
              <div className="space-y-3 text-xs text-mute">
                <label className="flex items-start gap-2">
                  <input required type="checkbox" checked={form.acceptTerms} onChange={(event) => setForm((current) => ({ ...current, acceptTerms: event.target.checked }))} className="mt-0.5 accent-cyan" />
                  <span>I accept the <Link to="/terms" className="text-cyan underline">Terms &amp; Conditions</Link>.</span>
                </label>
                <label className="flex items-start gap-2">
                  <input required type="checkbox" checked={form.acceptPrivacy} onChange={(event) => setForm((current) => ({ ...current, acceptPrivacy: event.target.checked }))} className="mt-0.5 accent-cyan" />
                  <span>I have read the <Link to="/privacy-policy" className="text-cyan underline">Privacy Policy</Link>.</span>
                </label>
              </div>
            )}
            {page === 'login' && (
              <div className="flex items-center justify-between gap-3 text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-mute">
                  <input type="checkbox" checked={remember} onChange={(event) => { setRemember(event.target.checked); localStorage.setItem('cmx_remember', String(event.target.checked)) }} className="accent-cyan" />
                  Remember me
                </label>
                <Link to="/forgot-password" className="font-medium text-cyan hover:text-white">Forgot password?</Link>
              </div>
            )}
            {status === 'error' && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-pink/30 bg-pink/10 px-4 py-3 text-xs text-pink-100">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}{error.includes('Verify your email') && <Link to="/verify-email" className="ml-1 underline">Resend verification</Link>}</span>
              </div>
            )}
            <button type="submit" disabled={status === 'loading'} className="auth-submit flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue via-[#4B5AF4] to-violet py-3.5 font-semibold text-white shadow-[0_0_26px_rgba(36,107,253,.24)] transition hover:brightness-110 disabled:opacity-60">
              {status === 'loading' ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Please wait…</> : <>{config.button}<ArrowRight size={17} /></>}
            </button>
          </form>
          )}

          {page === 'login' && (
            <>
              <div className="my-6 flex items-center gap-3 text-[10px] tracking-[.2em] text-[#71839E]"><span className="h-px flex-1 bg-white/10" />OR CONTINUE WITH<span className="h-px flex-1 bg-white/10" /></div>
              <button type="button" disabled title="Google sign-in is not configured" className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[.03] py-3 text-sm text-mute opacity-70">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-xs font-bold text-[#4285F4]">G</span>
                Continue with Google <span className="text-[10px]">(not configured)</span>
              </button>
              <p className="mt-5 text-center text-xs text-mute">Don&apos;t have an account? <Link to="/register" className="font-semibold text-cyan hover:text-white">Create one</Link></p>
            </>
          )}
          {page === 'register' && <p className="mt-5 text-center text-xs text-mute">Already have an account? <Link to="/login" className="font-semibold text-cyan">Sign in</Link></p>}
          {page === 'register' && (
            <>
              <div className="my-5 flex items-center gap-3 text-[10px] tracking-[.2em] text-[#71839E]"><span className="h-px flex-1 bg-white/10" />OR CONTINUE WITH<span className="h-px flex-1 bg-white/10" /></div>
              <button type="button" disabled title="Google sign-in is not configured" className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[.03] py-3 text-sm text-mute opacity-70">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-xs font-bold text-[#4285F4]">G</span>
                Continue with Google <span className="text-[10px]">(not configured)</span>
              </button>
              <p className="mt-5 text-center text-xs text-mute">Are you a psychologist? <Link to="/psychologist/register" className="font-semibold text-cyan">Join Our Professional Network</Link></p>
            </>
          )}
        </>
      )}
      <Link to="/" className="mt-8 inline-flex items-center justify-center gap-2 text-xs text-mute transition hover:text-cyan"><ArrowLeft size={14} />Return to Website</Link>
    </section>
  )
}

export default function Login() {
  const { pathname, search } = useLocation()
  const { user, status } = useAuth()
  const page = FLOW[pathname] || 'login'
  const active = page === 'reset' || page === 'verify' ? '/login' : pathname
  const authenticatedDestination = {
    patient: '/dashboard',
    psychologist: '/psychologist/dashboard',
    admin: '/admin/dashboard',
  }[user?.role]

  if (status === 'authenticated' && authenticatedDestination) {
    return <Navigate to={authenticatedDestination} replace />
  }

  return (
    <main className="auth-shell relative flex min-h-screen items-center justify-center overflow-hidden bg-[#020817] px-3 py-4 text-ink sm:px-6 sm:py-7">
      <FloatingDetails />
      <div className="relative z-10 grid min-h-[min(850px,calc(100vh-3.5rem))] w-full max-w-[1500px] grid-cols-1 overflow-hidden rounded-[30px] border border-cyan/15 bg-[#061127]/85 shadow-[0_30px_120px_rgba(0,0,0,.5),0_0_70px_rgba(36,107,253,.08)] backdrop-blur-2xl lg:grid-cols-[164px_minmax(0,1fr)_430px]">
        <aside className="flex items-center gap-3 border-b border-white/10 bg-[#071329]/90 px-4 py-3 lg:flex-col lg:items-stretch lg:border-b-0 lg:border-r lg:px-3 lg:py-5">
          <Link to="/" aria-label="CareMindX home" className="shrink-0 lg:mb-8 lg:flex lg:justify-center"><BrandLogo size="sm" mode="glow" /></Link>
          <nav className="flex flex-1 gap-2 overflow-x-auto lg:flex-col">
            {FLOW_LINKS.map(([label, to, Icon]) => (
              <Link key={to} to={to} className={`group flex min-w-max items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition lg:w-full ${active === to ? 'border-cyan/35 bg-cyan/10 text-cyan shadow-[inset_0_0_18px_rgba(0,229,255,.06)]' : 'border-transparent text-mute hover:border-white/10 hover:bg-white/5 hover:text-ink'}`}>
                <Icon size={16} /><span>{label}</span>{active === to && <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_#00E5FF] lg:block" />}
              </Link>
            ))}
          </nav>
          <div className="hidden border-t border-white/10 pt-5 text-center text-[10px] leading-5 text-mute lg:block">
            <ShieldCheck size={19} className="mx-auto mb-2 text-cyan" />Secure access<br />to your wellbeing space
          </div>
        </aside>

        <div className="grid min-h-0 grid-cols-1 lg:grid-rows-1">
          <WelcomeArtwork page={page} />
        </div>
        <div className="min-h-0 overflow-y-auto border-t border-white/10 bg-[#071329]/65 lg:border-l lg:border-t-0">
          <AuthPanel key={`${pathname}${search}`} page={page} />
        </div>
      </div>
    </main>
  )
}
