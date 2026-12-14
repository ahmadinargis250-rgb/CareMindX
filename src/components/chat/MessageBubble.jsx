import { motion } from 'motion/react'
import { AlertTriangle, Bot, RotateCcw, UserRound } from 'lucide-react'
import { CRISIS_RESOURCES } from '../../lib/ai.js'
import TypingIndicator from './TypingIndicator.jsx'

const formatTime = (timestamp) =>
  new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function CrisisNotice() {
  return (
    <div className="mt-3 rounded-2xl border border-pink/30 bg-pink/[.07] p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold text-pink">
        <AlertTriangle size={16} /> If you may be in immediate danger
      </p>
      <p className="mt-2 leading-6 text-mute">
        Please contact your local emergency services or a trusted person right now. CareMindX AI is not an emergency service.
      </p>
      {CRISIS_RESOURCES.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-mute">
          {CRISIS_RESOURCES.map((resource) => (
            <li key={resource.name}><b>{resource.name}:</b> {resource.detail}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function MessageBubble({ message, onRetry }) {
  const isUser = message.role === 'user'

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan/20 bg-gradient-to-br from-blue/20 to-violet/20 text-cyan">
          <Bot size={16} />
        </span>
      )}
      <div className={`max-w-[min(85%,680px)] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`mb-1.5 flex items-center gap-2 px-1 text-[10px] text-mute ${isUser ? 'justify-end' : ''}`}>
          <span>{isUser ? 'You' : 'CareMindX AI'}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={new Date(message.ts).toISOString()}>{formatTime(message.ts)}</time>
        </div>
        {message.streaming && !message.content ? (
          <TypingIndicator />
        ) : (
          <div
            className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
              isUser
                ? 'rounded-tr-md bg-gradient-to-br from-blue to-violet text-white shadow-[0_8px_24px_rgba(36,107,253,.18)]'
                : 'rounded-tl-md border border-white/[.09] bg-white/[.045] text-ink'
            }`}
          >
            {message.content}
            {message.stopped && <span className="ml-1 text-xs text-mute">(stopped)</span>}
          </div>
        )}
        {message.error && (
          <div role="alert" className="mt-2 flex flex-wrap items-center gap-2 text-xs text-pink">
            <span>{message.error}</span>
            <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 underline">
              <RotateCcw size={12} /> Retry
            </button>
          </div>
        )}
        {message.crisis && <CrisisNotice />}
      </div>
      {isUser && (
        <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-mute">
          <UserRound size={15} />
        </span>
      )}
    </motion.article>
  )
}
