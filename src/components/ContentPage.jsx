import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import Scene from './Scenes.jsx'

export function PageSection({ id, children, className = '' }) {
  return <section id={id} className={`mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:py-20 ${className}`}>{children}</section>
}

export function SectionTitle({ eyebrow, title, description, align = 'center' }) {
  return (
    <div className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className="text-xs font-semibold tracking-[.2em] text-cyan">{eyebrow}</p>}
      <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 leading-7 text-mute">{description}</p>}
    </div>
  )
}

export function PageHero({ eyebrow, title, description, scene = 'brain', action, secondary, aside, compact = false }) {
  return (
    <section className={`relative mx-auto grid max-w-6xl items-center gap-8 px-5 ${compact ? 'pb-10 pt-32' : 'min-h-[620px] pb-14 pt-32 lg:grid-cols-[1.05fr_.95fr]'}`}>
      <div className="pointer-events-none absolute -left-36 top-24 h-80 w-80 rounded-full bg-violet/15 blur-3xl" />
      <div className="relative z-10 min-w-0">
        <span className="glass inline-block px-4 py-2 text-[10px] font-semibold tracking-[.2em] text-cyan">{eyebrow}</span>
        <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-6xl">{title}</h1>
        <p className="mt-5 max-w-2xl leading-7 text-mute">{description}</p>
        {(action || secondary) && (
          <div className="mt-7 flex flex-wrap gap-3">
            {action && (action.to
              ? <Link to={action.to} className="rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold shadow-[0_0_24px_rgba(36,107,253,.28)]">{action.label}</Link>
              : <a href={action.href} className="rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold shadow-[0_0_24px_rgba(36,107,253,.28)]">{action.label}</a>)}
            {secondary && <Link to={secondary.to} className="glass px-6 py-3 font-semibold">{secondary.label}</Link>}
          </div>
        )}
      </div>
      {!compact && (
        <motion.div initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} className="relative h-[360px] min-w-0 overflow-hidden sm:h-[440px]">
          <Scene kind={scene} className="h-full w-full" />
          {aside && <div className="glass absolute bottom-5 left-2 right-2 p-4 sm:left-8 sm:right-8">{aside}</div>}
        </motion.div>
      )}
    </section>
  )
}

export function DemoNotice({ children }) {
  return <div className="rounded-xl border border-violet/30 bg-violet/10 px-4 py-3 text-xs leading-5 text-mute">{children}</div>
}

export function GlassCard({ children, className = '' }) {
  return <div className={`glass ${className}`}>{children}</div>
}

export function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }} transition={{ duration: .55, delay }}>
      {children}
    </motion.div>
  )
}
