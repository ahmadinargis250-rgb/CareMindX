import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'

export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl rounded-tl-md border border-cyan/15 bg-cyan/[.04] px-4 py-3">
      <Sparkles size={14} className="text-cyan" />
      <span className="text-xs text-mute">CareMindX is thinking</span>
      <span className="flex gap-1" aria-label="CareMindX AI is typing">
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            className="h-1.5 w-1.5 rounded-full bg-cyan"
            animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
            transition={{ repeat: Infinity, duration: 0.9, delay: index * 0.16 }}
          />
        ))}
      </span>
    </div>
  )
}
