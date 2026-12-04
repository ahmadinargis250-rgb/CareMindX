import { Link } from 'react-router-dom'
import BrandLogo from './BrandLogo.jsx'
import { CONTACT_DETAILS, SOCIAL_LINKS } from '../config/contact.js'

const currentYear = new Date().getFullYear()

const quick = [
  ['Home', '/'], ['About', '/about'], ['Services', '/services'],
  ['AI Assistant', '/ai-assistant'], ['Psychologists', '/psychologists'], ['Resources', '/resources'],
  ['Blog', '/blog'], ['FAQ', '/faq'], ['Pricing', '/pricing'], ['Appointments', '/book-appointment'],
  ['Consultation preview', '/consultation'], ['Contact', '/contact'],
]

export default function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-white/10 bg-bg2/60 px-5 py-14">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <BrandLogo size="lg" mode="glow" />
          <p className="mt-3 max-w-md text-sm text-mute">
            An AI-powered mental healthcare ecosystem connecting technology, emotional wellbeing and professional psychological support.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {SOCIAL_LINKS.map(({ name, href }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="glass px-3 py-1 text-xs hover:text-cyan">
                {name}
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">Quick Links</h3>
          <ul className="space-y-2 text-sm text-mute">
            {quick.map(([n, to]) => (
              <li key={n}><Link to={to} className="hover:text-cyan">{n}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">Legal</h3>
          <ul className="space-y-2 text-sm text-mute">
            <li><Link to="/privacy-policy" className="hover:text-cyan">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-cyan">Terms and Conditions</Link></li>
            <li><Link to="/emergency-support" className="hover:text-cyan">Emergency Support</Link></li>
          </ul>
          <a className="mt-5 block break-all text-sm text-mute hover:text-cyan" href={`mailto:${CONTACT_DETAILS.email}`}>
            {CONTACT_DETAILS.email}
          </a>
          <a className="mt-2 block text-sm text-mute hover:text-cyan" href={CONTACT_DETAILS.phoneHref}>
            {CONTACT_DETAILS.phone}
          </a>
          <a className="mt-2 block text-sm text-mute hover:text-cyan" href={CONTACT_DETAILS.whatsappHref} target="_blank" rel="noopener noreferrer">
            Message us on WhatsApp
          </a>
        </div>
      </div>
      <p className="mt-10 text-center text-xs text-mute">
        © {currentYear} CareMindX. All rights reserved.
      </p>
    </footer>
  )
}