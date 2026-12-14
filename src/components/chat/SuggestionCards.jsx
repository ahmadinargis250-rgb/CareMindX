import {
  Activity, Apple, HeartHandshake, HeartPulse, MoonStar, Pill, Stethoscope,
} from 'lucide-react'

const suggestions = [
  {
    title: 'General health',
    description: 'Everyday questions and wellbeing basics',
    prompt: 'Can you share general, educational information about a health topic?',
    Icon: HeartPulse,
    tone: 'from-cyan/20 to-blue/10 text-cyan',
  },
  {
    title: 'Mental wellness',
    description: 'A supportive space to reflect',
    prompt: "I've been feeling overwhelmed lately. Can you suggest a grounding exercise?",
    Icon: HeartHandshake,
    tone: 'from-violet/25 to-blue/10 text-violet',
  },
  {
    title: 'Understand symptoms',
    description: 'Prepare questions for a clinician',
    prompt: 'I have a symptom and would like general information on what to discuss with a healthcare professional.',
    Icon: Stethoscope,
    tone: 'from-blue/20 to-cyan/10 text-blue',
  },
  {
    title: 'Healthy habits',
    description: 'Small, realistic lifestyle ideas',
    prompt: 'What are a few practical, general habits that can support my wellbeing?',
    Icon: Activity,
    tone: 'from-emerald-400/15 to-cyan/10 text-emerald-300',
  },
  {
    title: 'Nutrition',
    description: 'Balanced, general food guidance',
    prompt: 'Could you share some general principles for balanced nutrition?',
    Icon: Apple,
    tone: 'from-orange-400/15 to-pink/10 text-orange-300',
  },
  {
    title: 'Sleep & stress',
    description: 'Gentle ideas for winding down',
    prompt: 'What are a few gentle ways to wind down and manage stress tonight?',
    Icon: MoonStar,
    tone: 'from-indigo-400/20 to-violet/10 text-indigo-300',
  },
  {
    title: 'Medication safety',
    description: 'Know what to ask a doctor or pharmacist',
    prompt: 'What questions should I ask my doctor or pharmacist before changing a medication?',
    Icon: Pill,
    tone: 'from-pink/15 to-violet/10 text-pink',
  },
]

export default function SuggestionCards({ onSelect, disabled = false }) {
  return (
    <div className="mt-8">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">Explore a topic</h3>
          <p className="mt-1 text-xs text-mute">Choose a prompt to get started</p>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5 text-[10px] text-mute sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Informational support
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {suggestions.map(({ title, description, prompt, Icon, tone }) => (
          <button
            key={title}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(prompt)}
            title={disabled ? 'Sign in as a patient to start a conversation' : `Ask about ${title.toLowerCase()}`}
            className="group flex min-h-24 items-start gap-3 rounded-2xl border border-white/[.08] bg-white/[.025] p-4 text-left transition hover:-translate-y-0.5 hover:border-cyan/30 hover:bg-white/[.055] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan/70 disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tone}`}>
              <Icon size={19} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink group-hover:text-cyan">{title}</span>
              <span className="mt-1 block text-xs leading-5 text-mute">{description}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
