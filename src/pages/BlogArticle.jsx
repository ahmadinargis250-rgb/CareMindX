import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Clock, CalendarDays } from 'lucide-react'
import { articles } from '../data/articles.js'
import { DemoNotice, PageSection, SectionTitle } from '../components/ContentPage.jsx'
import NotFound from './NotFound.jsx'

export default function BlogArticle() {
  const { slug } = useParams()
  const article = articles.find((item) => item.slug === slug)
  if (!article) return <NotFound />

  return (
    <main>
      <article>
        <header className="relative mx-auto max-w-6xl px-5 pb-12 pt-32">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-cyan"><ArrowLeft size={16} />All articles</Link>
          <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1fr_.8fr]">
            <div>
              <p className="text-xs tracking-widest text-cyan">{article.category.toUpperCase()} · EDITORIAL SAMPLE</p>
              <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-6xl">{article.title}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-7 text-mute">{article.excerpt}</p>
              <div className="mt-6 flex flex-wrap gap-5 text-xs text-mute"><span>{article.author}</span><span className="flex items-center gap-1"><CalendarDays size={14} />{article.date}</span><span className="flex items-center gap-1"><Clock size={14} />{article.readTime}</span></div>
            </div>
            <img src={article.image} alt="" className="h-64 w-full rounded-2xl object-cover lg:h-80" />
          </div>
        </header>
        <PageSection className="pt-4">
          <DemoNotice>This article is general educational content, not a diagnosis or treatment recommendation. Please seek professional guidance for personal concerns.</DemoNotice>
          <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
            <aside className="h-fit lg:sticky lg:top-28">
              <p className="text-xs font-semibold tracking-widest text-cyan">IN THIS ARTICLE</p>
              <nav className="mt-4 space-y-3">{article.sections.map(([title], index) => <a key={title} href={`#section-${index}`} className="block text-sm text-mute hover:text-cyan">{title}</a>)}</nav>
            </aside>
            <div className="max-w-3xl">
              {article.sections.map(([title, body], index) => (
                <section key={title} id={`section-${index}`} className="scroll-mt-28 border-b border-white/10 py-8 first:pt-0">
                  <h2 className="text-2xl font-semibold">{title}</h2>
                  <p className="mt-4 text-base leading-8 text-mute">{body}</p>
                </section>
              ))}
              <div className="glass mt-8 p-5"><p className="text-sm text-mute">CareMindX is not an emergency service. For urgent danger, contact local emergency services or a trusted person.</p><Link to="/emergency-support" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-cyan">Emergency support information <ArrowRight size={15} /></Link></div>
            </div>
          </div>
        </PageSection>
      </article>
      <PageSection className="pt-0">
        <SectionTitle eyebrow="KEEP EXPLORING" title="More from the journal." />
        <div className="mt-6 flex flex-wrap justify-center gap-3">{articles.filter((item) => item.slug !== slug).slice(0, 3).map((item) => <Link key={item.slug} to={`/blog/${item.slug}`} className="glass px-4 py-3 text-sm hover:text-cyan">{item.title} →</Link>)}</div>
      </PageSection>
    </main>
  )
}
