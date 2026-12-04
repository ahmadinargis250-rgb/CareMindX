import { Link } from 'react-router-dom'
import { AlertTriangle, HeartHandshake, PhoneCall, ShieldAlert, Users } from 'lucide-react'
import { DemoNotice, PageHero, PageSection, SectionTitle, GlassCard } from '../components/ContentPage.jsx'
import { CRISIS_RESOURCES } from '../lib/ai.js'

export default function EmergencySupport() {
  return (
    <main>
      <PageHero compact eyebrow="URGENT SUPPORT INFORMATION" title={<>You deserve help<br /><span className="grad">from a real person.</span></>} description="CareMindX is not an emergency service. If you or someone else may be in immediate danger, contact local emergency services now or go to the nearest emergency department." scene="heart" action={{ to: '/contact', label: 'Contact CareMindX' }} />
      <PageSection>
        <div className="glass border-pink/30 bg-pink/[.06] p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-pink/15 text-pink-200"><AlertTriangle size={25} /></span>
            <div><h2 className="text-2xl font-bold">If danger is immediate</h2><p className="mt-3 leading-7 text-mute">Call your local emergency number, go to the nearest emergency department, or ask someone you trust to stay with you while you get help. If you can, tell them clearly that you may not be safe right now.</p></div>
          </div>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            [PhoneCall, 'Contact emergency services', 'Use the emergency number for your current location. We do not publish an unverified number here.'],
            [Users, 'Reach a trusted person', 'Contact a friend, family member or someone nearby and tell them what support you need right now.'],
            [HeartHandshake, 'Seek in-person care', 'A nearby emergency department or qualified healthcare professional can provide direct support.'],
          ].map(([Icon, title, body]) => <GlassCard key={title} className="p-6"><Icon className="text-cyan" size={25} /><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-mute">{body}</p></GlassCard>)}
        </div>
        <div className="mt-12">
          <SectionTitle eyebrow="VERIFIED INFORMATION" title="Local crisis resources" description="We only show contact resources reviewed and confirmed for the relevant location." />
          {CRISIS_RESOURCES.length ? (
            <ul className="mt-6 space-y-3">{CRISIS_RESOURCES.map((resource) => <li key={resource.name} className="glass p-4"><strong>{resource.name}</strong><p className="mt-1 text-sm text-mute">{resource.detail}</p></li>)}</ul>
          ) : (
            <div className="glass mt-6 p-6 text-center"><ShieldAlert className="mx-auto text-cyan" /><p className="mt-3 text-sm text-mute">No country-specific crisis contacts have been verified for publication yet. Please use local emergency services or a trusted person.</p></div>
          )}
        </div>
        <div className="mt-10"><DemoNotice>CareMindX AI and this website cannot monitor emergencies or provide urgent intervention. Do not wait for an online response if someone is in immediate danger.</DemoNotice></div>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><Link to="/psychologists" className="rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold">Find professional support</Link><Link to="/resources" className="glass px-6 py-3 font-semibold">Explore wellbeing resources</Link></div>
      </PageSection>
    </main>
  )
}
