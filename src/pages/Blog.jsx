import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowUpRight, Mail, BookOpen } from 'lucide-react'
import { articles } from '../data/articles.js'
import { DemoNotice, PageHero, PageSection, SectionTitle, Reveal } from '../components/ContentPage.jsx'

export default function Blog() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [email, setEmail] = useState('')
  const [newsletterMessage, setNewsletterMessage] = useState('')
  const categories = ['All', ...new Set(articles.map((article) => article.category))]
  const filtered = useMemo(() => articles.filter((article) =>
    (category === 'All' || article.category === category) &&
    `${article.title} ${article.excerpt} ${article.category}`.toLowerCase().includes(query.toLowerCase().trim())
  ), [category, query])
  const featured = articles[0]

  const subscribe = (event) => {
    event.preventDefault()
    setNewsletterMessage(email ? 'Newsletter signup is not connected yet. No subscription was created.' : 'Enter an email address to continue.')
  }

  return (
    <main>
      <PageHero eyebrow="CAREMINDX JOURNAL" title={<>Ideas for a more<br /><span className="grad">informed wellbeing.</span></>} description="Thoughtful articles about emotional wellbeing, everyday habits and finding professional support." scene="planet" action={{ href: '#articles', label: 'Explore articles' }} secondary={{ to: '/resources', label: 'Browse resources' }} />
      <PageSection id="articles">
        <div className="glass grid overflow-hidden lg:grid-cols-[1fr_1fr]">
          <div className="relative min-h-[280px]">
            <img src={featured.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg/80 to-transparent" />
            <span className="absolute bottom-5 left-5 rounded-full border border-white/20 bg-bg/60 px-3 py-1 text-[10px] text-cyan">FEATURED · {featured.category}</span>
          </div>
          <div className="p-6 sm:p-9">
            <p className="text-xs tracking-widest text-cyan">EDITOR&apos;S NOTE · {featured.readTime}</p>
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">{featured.title}</h2>
            <p className="mt-4 leading-7 text-mute">{featured.excerpt}</p>
            <Link to={`/blog/${featured.slug}`} className="mt-6 inline-flex items-center gap-2 font-semibold text-cyan">Read featured article <ArrowUpRight size={17} /></Link>
          </div>
        </div>

        <div className="mt-14">
          <SectionTitle eyebrow="THE JOURNAL" title="Explore the latest articles." description="Browse by topic or search for a subject that matters to you." />
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-xs ${category === item ? 'border-cyan bg-cyan/10 text-cyan' : 'border-white/10 text-mute'}`}>{item}</button>)}</div>
            <label className="relative block w-full sm:max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search articles" className="w-full rounded-full border border-white/10 bg-white/5 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-cyan/50" /></label>
          </div>
          {filtered.length ? (
            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((article, index) => (
                <Reveal key={article.slug} delay={index * .05}>
                  <article className="glass h-full overflow-hidden">
                    <img src={article.image} alt="" className="h-48 w-full object-cover" />
                    <div className="p-5">
                      <p className="text-[10px] tracking-widest text-cyan">{article.category.toUpperCase()} · {article.readTime.toUpperCase()}</p>
                      <h3 className="mt-3 text-lg font-semibold">{article.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-mute">{article.excerpt}</p>
                      <Link to={`/blog/${article.slug}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan">Read article <ArrowUpRight size={15} /></Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : <p className="mt-8 rounded-xl border border-white/10 p-8 text-center text-sm text-mute">No articles matched. Try another search or category.</p>}
        </div>

        <div className="glass mt-16 grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
          <div><p className="flex items-center gap-2 text-xs tracking-widest text-cyan"><Mail size={15} /> JOURNAL UPDATES</p><h2 className="mt-2 text-xl font-semibold">Occasional notes for your inbox.</h2><p className="mt-2 text-sm text-mute">Newsletter sign-up is not yet connected.</p></div>
          <form onSubmit={subscribe} className="flex flex-wrap gap-2">
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="min-w-[220px] flex-1 rounded-full border border-white/10 bg-bg2 px-4 py-2.5 text-sm outline-none focus:border-cyan/50" />
            <button className="rounded-full bg-gradient-to-r from-blue to-violet px-5 py-2.5 text-sm font-semibold">Subscribe</button>
            {newsletterMessage && <p role="status" className="w-full text-xs text-mute">{newsletterMessage}</p>}
          </form>
        </div>
        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-mute"><BookOpen size={14} className="text-cyan" />Editorial samples for general education; not medical advice.</p>
        <DemoNotice>Articles are demonstration content created for this site and should be reviewed by qualified professionals before being relied on.</DemoNotice>
      </PageSection>
    </main>
  )
}
