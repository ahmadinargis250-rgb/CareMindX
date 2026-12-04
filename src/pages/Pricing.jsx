import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Sparkles, ShieldCheck, ChevronDown } from 'lucide-react'
import { DemoNotice, PageHero, PageSection, SectionTitle, GlassCard } from '../components/ContentPage.jsx'
import { PRICING_PLANS } from '../data/pricing.js'

export default function Pricing() {
  const [period, setPeriod] = useState('monthly')
  const [openFaq, setOpenFaq] = useState(0)
  const pricingFaq = [
    ['Are these live prices?', 'No. Amounts and plan names are editable placeholders for design review; no plan can be purchased here.'],
    ['Are psychologist consultation fees included?', 'No. Sample professional fees are separate demonstration data and are not confirmed live prices.'],
    ['How do I ask about future plans?', 'Use the contact page and select General Inquiry or Partnership as appropriate.'],
  ]
  return (
    <main>
      <PageHero eyebrow="CAREMINDX PLANS" title={<>Support shaped<br /><span className="grad">around your needs.</span></>} description="Explore the planned CareMindX service tiers and professional network options." scene="planet" action={{ to: '/contact', label: 'Ask about plans' }} aside={<p className="flex items-center gap-2 text-xs text-mute"><ShieldCheck size={15} className="text-cyan" />No payment is collected on this page.</p>} />
      <PageSection>
        <DemoNotice>All prices and plan features below are configurable placeholders for product design. Plans are not purchasable, and consultation prices are shown separately on sample professional profiles.</DemoNotice>
        <div className="mt-10 flex justify-center">
          <div className="flex rounded-full border border-white/10 bg-bg2 p-1">
            {['monthly', 'yearly'].map((item) => <button key={item} onClick={() => setPeriod(item)} className={`rounded-full px-5 py-2 text-sm capitalize ${period === item ? 'bg-gradient-to-r from-blue to-violet text-white' : 'text-mute'}`}>{item}</button>)}
          </div>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {PRICING_PLANS[period].map((plan) => (
            <GlassCard key={plan.name} className={`relative p-6 sm:p-8 ${plan.featured ? 'border-cyan/50 shadow-[0_0_30px_rgba(0,229,255,.1)]' : ''}`}>
              {plan.featured && <span className="absolute right-5 top-5 flex items-center gap-1 text-[10px] tracking-widest text-cyan"><Sparkles size={13} />POPULAR CONCEPT</span>}
              <p className="text-sm font-semibold text-cyan">{plan.name.toUpperCase()}</p>
              <p className="mt-5 text-4xl font-bold">{plan.price}</p>
              <p className="mt-2 text-xs text-mute">{plan.note}</p>
              <ul className="mt-7 space-y-3">{plan.features.map((feature) => <li key={feature} className="flex gap-2 text-sm text-mute"><Check size={16} className="shrink-0 text-cyan" />{feature}</li>)}</ul>
              <Link to={plan.name === 'Professional' ? '/psychologist/register' : '/register'} className={`mt-8 block rounded-full py-3 text-center text-sm font-semibold ${plan.featured ? 'bg-gradient-to-r from-blue to-violet' : 'border border-white/15 hover:border-cyan/50'}`}>{plan.name === 'Professional' ? 'Join the network' : 'Get started'}</Link>
            </GlassCard>
          ))}
        </div>
        <div className="mt-16">
          <SectionTitle eyebrow="AT A GLANCE" title="Compare plan concepts." />
          <div className="mt-7 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-white/5 text-mute"><tr><th className="p-4">Feature</th><th className="p-4">Explore</th><th className="p-4">Connect</th><th className="p-4">Professional</th></tr></thead>
              <tbody>{['Educational content', 'Sample professional directory', 'Appointment preview', 'Professional onboarding'].map((feature, index) => <tr key={feature} className="border-t border-white/10"><td className="p-4">{feature}</td><td className="p-4 text-cyan">{index < 2 ? 'Included' : '—'}</td><td className="p-4 text-cyan">{index < 3 ? 'Planned' : '—'}</td><td className="p-4 text-cyan">{index === 3 ? 'Planned' : '—'}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="mx-auto mt-16 max-w-3xl">
          <SectionTitle eyebrow="PLAN QUESTIONS" title="Pricing FAQ." />
          <div className="mt-7 space-y-3">{pricingFaq.map(([question, answer], index) => (
            <div key={question} className="glass overflow-hidden">
              <button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index} className="flex w-full items-center justify-between gap-4 p-4 text-left text-sm font-semibold">
                {question}<ChevronDown size={17} className={`shrink-0 text-cyan transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === index && <p className="border-t border-white/10 px-4 py-4 text-sm leading-6 text-mute">{answer}</p>}
            </div>
          ))}</div>
        </div>
        <p className="mt-6 text-center text-xs text-mute">Pricing concepts are subject to product configuration and review.</p>
      </PageSection>
    </main>
  )
}
