import { Link } from 'react-router-dom'
import { FileText, ShieldCheck } from 'lucide-react'
import { DemoNotice, PageHero, PageSection, GlassCard } from '../components/ContentPage.jsx'
import { CONTACT_DETAILS } from '../config/contact.js'

const privacySections = [
  ['Information you provide', 'Forms may ask for basic contact details and message content. Do not include sensitive clinical information in standard contact forms. Account registration, appointment requests and other data workflows are not connected to a production identity or booking service in this frontend.'],
  ['Local browser data', 'Some demonstration tools may store preferences or sample data in your browser. You can clear site data through your browser settings.'],
  ['AI Assistant', 'When the AI service is configured, messages are sent to the CareMindX server and an AI provider to generate responses. Do not share information you would not want processed by those services. The assistant is not an emergency service.'],
  ['Contact form', 'The current demo backend stores contact submissions in a local JSON file and does not send an email notification. A production deployment needs a reviewed retention and access policy.'],
  ['Security and access', 'Production authentication, account deletion, data export and administrator access controls require a configured backend and operational security procedures.'],
  ['Questions and updates', `This draft needs review by CareMindX and qualified legal/privacy professionals before it is treated as an official policy. Contact ${CONTACT_DETAILS.email} with general questions.`],
]

const termsSections = [
  ['Informational use', 'Website education and AI Assistant responses are general information only. They are not diagnosis, treatment, medical advice or a substitute for care from a qualified professional.'],
  ['No emergency service', 'CareMindX is not equipped to receive or monitor emergencies. In immediate danger, contact local emergency services or a trusted person.'],
  ['Demonstration features', 'Professional profiles, availability, pricing, appointment flows, and consultation controls may be demonstration content. A displayed action does not mean a real appointment, payment or session has been created.'],
  ['Professional services', 'Any future professional service will require separate provider verification, clear service terms and a functioning appointment and payment workflow. Sample listings do not represent verified live providers.'],
  ['Responsible use', 'Do not misuse the website, submit another person’s personal information without permission, or attempt to access systems or accounts without authorization.'],
  ['Updates and review', 'These terms are a draft for product design and must be reviewed by qualified legal counsel before publication as binding terms. Continued use is subject to the final published terms.'],
]

export default function LegalPage({ type = 'privacy' }) {
  const isPrivacy = type === 'privacy'
  const sections = isPrivacy ? privacySections : termsSections
  return (
    <main>
      <PageHero compact eyebrow={isPrivacy ? 'PRIVACY & DATA' : 'SERVICE TERMS'} title={isPrivacy ? <>Your information.<br /><span className="grad">Handled thoughtfully.</span></> : <>Clear boundaries.<br /><span className="grad">Responsible care.</span></>} description={isPrivacy ? 'Understand the current CareMindX frontend and demonstration data flows.' : 'Guidance on using the CareMindX website and its demonstration features.'} scene={isPrivacy ? 'planet' : 'brain'} />
      <PageSection>
        <DemoNotice>This is a draft informational page, not an approved legal document. Have it reviewed by qualified privacy/legal professionals before relying on or publishing it as official policy.</DemoNotice>
        <GlassCard className="mt-7 p-5 sm:p-7">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan/10 text-cyan">{isPrivacy ? <ShieldCheck /> : <FileText />}</span><div><h1 className="font-semibold">{isPrivacy ? 'Privacy Policy — review draft' : 'Terms & Conditions — review draft'}</h1><p className="text-xs text-mute">Last updated: December 2026 · confirm before release</p></div></div>
          <div className="mt-8 max-w-4xl space-y-7">
            {sections.map(([title, body], index) => <section key={title} className="border-b border-white/10 pb-6 last:border-0"><h2 className="text-lg font-semibold"><span className="mr-3 text-sm text-cyan">0{index + 1}</span>{title}</h2><p className="mt-3 leading-7 text-mute">{body}</p></section>)}
          </div>
        </GlassCard>
        <div className="mt-7 text-center text-sm text-mute">Questions? <Link to="/contact" className="text-cyan hover:text-white">Contact CareMindX</Link></div>
      </PageSection>
    </main>
  )
}
