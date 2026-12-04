import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, CameraOff, Mic, MicOff, PhoneOff, MessageCircle, ShieldAlert, Send, Users } from 'lucide-react'
import { DemoNotice, PageHero, PageSection, GlassCard } from '../components/ContentPage.jsx'

export default function Consultation() {
  const [mode, setMode] = useState('Video')
  const [camera, setCamera] = useState(false)
  const [microphone, setMicrophone] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState(['This is a private interface preview. No professional is connected.'])

  const sendMessage = (event) => {
    event.preventDefault()
    if (!message.trim()) return
    setMessages((current) => [...current, message.trim()])
    setMessage('')
  }

  return (
    <main>
      <PageHero compact eyebrow="CONSULTATION SPACE" title={<>A calmer space<br /><span className="grad">to connect.</span></>} description="Preview the consultation interface designed for future CareMindX sessions." action={{ to: '/psychologists', label: 'Find a professional' }} />
      <PageSection>
        <div className="mx-auto max-w-5xl">
          <DemoNotice>Demonstration interface only. No live psychologist is connected. Camera and microphone controls below only change their on-screen state; they do not access your devices.</DemoNotice>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
            <GlassCard className="overflow-hidden p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-xs tracking-widest text-cyan">SESSION PREVIEW</p><h1 className="mt-1 text-xl font-semibold">CareMindX consultation</h1></div>
                <div className="flex gap-2">
                  {['Video', 'Audio', 'Chat'].map((item) => <button key={item} onClick={() => setMode(item)} className={`rounded-full border px-3 py-1.5 text-xs ${mode === item ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute'}`}>{item}</button>)}
                </div>
              </div>
              <div className="relative grid min-h-[380px] place-items-center overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_35%,rgba(36,107,253,.28),transparent_55%),linear-gradient(145deg,#071329,#020817)]">
                <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle, rgba(0,229,255,.55) 1px, transparent 1px)', backgroundSize: '36px 36px' }} />
                <div className="relative text-center">
                  <div className="orb mx-auto grid h-28 w-28 place-items-center rounded-full"><Users size={42} /></div>
                  <h2 className="mt-5 text-lg font-semibold">Waiting area preview</h2>
                  <p className="mt-1 text-xs text-mute">{mode} consultation layout · no live connection</p>
                </div>
                <div className="absolute bottom-4 left-4 rounded-lg border border-white/10 bg-bg/70 px-3 py-2 text-xs text-mute">You · local preview</div>
                <span className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-bg/70 px-3 py-1.5 text-[10px] text-violet"><span className="h-1.5 w-1.5 rounded-full bg-violet" />DEMO MODE</span>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button onClick={() => setMicrophone((value) => !value)} aria-pressed={microphone} className={`grid h-12 w-12 place-items-center rounded-full border ${microphone ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/15 text-mute'}`} aria-label={microphone ? 'Turn microphone off in preview' : 'Turn microphone on in preview'}>{microphone ? <Mic size={19} /> : <MicOff size={19} />}</button>
                <button onClick={() => setCamera((value) => !value)} aria-pressed={camera} className={`grid h-12 w-12 place-items-center rounded-full border ${camera ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/15 text-mute'}`} aria-label={camera ? 'Turn camera off in preview' : 'Turn camera on in preview'}>{camera ? <Camera size={19} /> : <CameraOff size={19} />}</button>
                <Link to="/psychologists" aria-label="Leave preview" className="grid h-12 w-12 place-items-center rounded-full bg-pink/80 text-white"><PhoneOff size={19} /></Link>
              </div>
            </GlassCard>
            <aside className="space-y-5">
              <GlassCard className="flex min-h-[360px] flex-col p-5">
                <h2 className="flex items-center gap-2 font-semibold"><MessageCircle size={18} className="text-cyan" />Session chat preview</h2>
                <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
                  {messages.map((item, index) => <p key={`${index}-${item}`} className={`max-w-[90%] rounded-xl px-3 py-2 text-xs leading-5 ${index ? 'ml-auto bg-blue/20' : 'bg-white/5 text-mute'}`}>{item}</p>)}
                </div>
                <form onSubmit={sendMessage} className="mt-4 flex gap-2">
                  <input value={message} onChange={(event) => setMessage(event.target.value)} maxLength={240} placeholder="Try the local chat preview" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-bg2 px-3 py-2 text-xs outline-none focus:border-cyan/50" />
                  <button aria-label="Send preview message" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue"><Send size={16} /></button>
                </form>
              </GlassCard>
              <p className="flex gap-2 text-xs leading-5 text-mute"><ShieldAlert size={16} className="mt-0.5 shrink-0 text-cyan" />Avoid entering private clinical or identifying information in this local demo.</p>
            </aside>
          </div>
        </div>
      </PageSection>
    </main>
  )
}
