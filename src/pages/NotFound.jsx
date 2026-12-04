import { Link } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'
import { PageSection } from '../components/ContentPage.jsx'
import Scene from '../components/Scenes.jsx'

export default function NotFound() {
  return (
    <main className="min-h-[65vh] pt-20">
      <PageSection className="grid min-h-[65vh] items-center gap-8 lg:grid-cols-2">
        <div>
          <p className="text-xs tracking-[.22em] text-cyan">404 · PAGE NOT FOUND</p>
          <h1 className="mt-4 text-5xl font-bold sm:text-7xl">This path<br /><span className="grad">isn&apos;t here.</span></h1>
          <p className="mt-5 max-w-lg leading-7 text-mute">The page may have moved or the address may be mistyped. Let&apos;s get you back to a useful place.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold"><ArrowLeft size={17} />Return home</Link>
            <Link to="/psychologists" className="glass inline-flex items-center gap-2 px-6 py-3 font-semibold"><Search size={17} />Find a psychologist</Link>
          </div>
        </div>
        <div className="relative h-[330px]"><Scene kind="planet" className="h-full w-full" /><div className="glass absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 text-xs text-mute">A small detour, not a dead end.</div></div>
      </PageSection>
    </main>
  )
}
