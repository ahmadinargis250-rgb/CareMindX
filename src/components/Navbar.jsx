import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import BrandLogo from './BrandLogo.jsx'

const links = [
  ['Home', '/'],
  ['About', '/about'],
  ['Services', '/services'],
  ['AI Assistant', '/ai-assistant'],
  ['Psychologists', '/psychologists'],
  ['Contact', '/contact'],
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const current = pathname === '/' ? pathname + hash : pathname

  const Item = ({ name, to, className }) =>
    to.startsWith('#') ? (
      <a href={to} onClick={() => setOpen(false)} className={className}>{name}</a>
    ) : (
      <Link to={to} onClick={() => setOpen(false)} className={className}>{name}</Link>
    )

  return (
    <header className="fixed left-0 right-0 top-4 z-50 px-4">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link to="/" aria-label="CareMindX home">
          <BrandLogo size="sm" mode="glow" />
        </Link>

        <ul className="hidden items-center gap-6 lg:flex">
          {links.map(([name, to]) => {
            const active = current === to
            return (
              <li key={name} className="relative">
                <Item
                  name={name}
                  to={to}
                  className={`text-sm transition hover:text-cyan ${active ? 'text-cyan' : 'text-mute'}`}
                />
                {active && (
                  <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-cyan shadow-[0_0_8px_#00E5FF]" />
                )}
              </li>
            )
          })}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/login" className="text-sm text-mute hover:text-ink">Login</Link>
          <Link to="/register" className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-2 text-sm font-semibold shadow-[0_0_20px_rgba(36,107,253,.6)] transition hover:scale-105">
            Get Started
          </Link>
        </div>

        <button className="lg:hidden" aria-label="Menu" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div id="mobile-navigation" className="glass mx-auto mt-2 flex max-w-6xl flex-col gap-3 p-5 lg:hidden">
          {links.map(([name, to]) => (
            <Item
              key={name}
              name={name}
              to={to}
              className={current === to ? 'text-cyan' : 'text-mute hover:text-cyan'}
            />
          ))}
          <Link to="/register" onClick={() => setOpen(false)} className="rounded-full bg-gradient-to-r from-blue to-violet py-2 text-center font-semibold">
            Get Started
          </Link>
        </div>
      )}
    </header>
  )
}
