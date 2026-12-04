import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Brain, Wind, Moon, HeartPulse, BookOpen, Sparkles, ArrowUpRight, ShieldCheck } from 'lucide-react'
import { DemoNotice, PageHero, PageSection, SectionTitle, Reveal } from '../components/ContentPage.jsx'

const guides = [
  { title: 'Understanding anxiety', category: 'Anxiety', time: '5 min read', icon: Brain, color: 'from-blue/35 to-cyan/10', text: 'Learn common ways anxiety can show up and gentle grounding ideas for everyday moments.' },
  { title: 'Small steps for stress', category: 'Stress management', time: '4 min read', icon: Wind, color: 'from-violet/35 to-blue/10', text: 'Explore a simple pause-and-plan approach to busy or demanding days.' },
  { title: 'A mindful breathing pause', category: 'Meditation', time: '3 min practice', icon: Sparkles, color: 'from-cyan/25 to-violet/15', text: 'Try a brief breathing exercise at a pace that feels comfortable for you.' },
  { title: 'Building a wind-down routine', category: 'Sleep', time: '6 min read', icon: Moon, color: 'from-indigo-500/30 to-blue/10', text: 'Consider calming cues and consistent habits that can support a bedtime routine.' },
  { title: 'Everyday emotional wellbeing', category: 'Wellness', time: '5 min read', icon: HeartPulse, color: 'from-pink/20 to-violet/20', text: 'Notice what helps you feel grounded, connected and supported during the week.' },
  { title: 'Finding professional support', category: 'Getting support', time: '4 min read', icon: BookOpen, color: 'from-blue/30 to-violet/20', text: 'Questions to consider when choosing a qualified mental health professional.' },
]

export default function Resources() {
  return (
    <main>
      <PageHero eyebrow="WELLBEING LIBRARY" title={<>Knowledge for a<br /><span className="grad">more mindful day.</span></>} description="Explore approachable education and practical wellness ideas. These resources are informational and not a substitute for personalized professional care." scene="brain" action={{ to: '/ai-assistant', label: 'Explore AI Assistant' }} secondary={{ to: '/psychologists', label: 'Find a psychologist' }} aside={<p className="text-xs text-mute"><ShieldCheck size={14} className="mr-2 inline text-cyan" />Wellness education, not diagnosis or treatment.</p>} />
      <PageSection>
        <DemoNotice>Content is general education. If you have concerns about your wellbeing, consider speaking with a qualified professional.</DemoNotice>
        <SectionTitle eyebrow="EXPLORE BY TOPIC" title="A guide for the moment you are in." description="Choose a topic and explore gentle starting points at your own pace." />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map(({ title, category, time, icon: Icon, color, text }, index) => (
            <Reveal key={title} delay={index * .06}>
              <motion.article whileHover={{ y: -7 }} className="glass h-full overflow-hidden">
                <div className={`relative grid h-40 place-items-center bg-gradient-to-br ${color}`}>
                  <div className="orb grid h-20 w-20 place-items-center rounded-full"><Icon size={28} /></div>
                  <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-bg/50 px-3 py-1 text-[10px] text-cyan">{category}</span>
                </div>
                <div className="p-5">
                  <p className="text-[10px] tracking-widest text-mute">{time.toUpperCase()}</p>
                  <h3 className="mt-2 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-mute">{text}</p>
                  <Link to="/blog" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan">Explore articles <ArrowUpRight size={15} /></Link>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </PageSection>
    </main>
  )
}
