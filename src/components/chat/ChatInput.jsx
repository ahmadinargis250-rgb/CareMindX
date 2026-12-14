import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Send, ShieldCheck, Square } from 'lucide-react'

function getSpeechRecognition() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export default function ChatInput({
  value,
  onChange,
  onSend,
  onStop,
  inputRef,
  loading,
  disabled,
}) {
  const [listening, setListening] = useState(false)
  const [voiceError, setVoiceError] = useState('')
  const recognitionRef = useRef(null)
  const valueRef = useRef(value)
  const SpeechRecognition = getSpeechRecognition()

  useEffect(() => {
    valueRef.current = value
  }, [value])

  useEffect(() => {
    const textarea = inputRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`
  }, [inputRef, value])

  useEffect(() => () => recognitionRef.current?.abort(), [])

  function toggleVoice() {
    if (listening) {
      recognitionRef.current?.stop()
      return
    }

    if (!SpeechRecognition) return
    setVoiceError('')
    try {
      const recognition = new SpeechRecognition()
      recognition.lang = navigator.language || 'en-US'
      recognition.interimResults = false
      recognition.maxAlternatives = 1
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim()
        if (transcript) onChange([valueRef.current.trim(), transcript].filter(Boolean).join(' '))
      }
      recognition.onerror = (event) => {
        if (event.error !== 'aborted') {
          setVoiceError(event.error === 'not-allowed'
            ? 'Microphone access was denied. Check your browser permissions.'
            : 'Voice input could not start. Please try typing instead.')
        }
        setListening(false)
      }
      recognition.onend = () => setListening(false)
      recognitionRef.current = recognition
      recognition.start()
      setListening(true)
    } catch {
      setVoiceError('Voice input could not start. Please try typing instead.')
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (!loading && !disabled && value.trim()) onSend()
    }
  }

  return (
    <div className="border-t border-white/[.08] bg-bg2/30 p-3 sm:p-5">
      <div className="mx-auto max-w-4xl">
        <div className={`rounded-2xl border bg-bg/70 p-2 shadow-[0_12px_42px_rgba(0,0,0,.18)] transition focus-within:border-cyan/35 ${
          disabled ? 'border-white/[.08] opacity-80' : 'border-white/[.12]'
        }`}>
          <textarea
            ref={inputRef}
            rows={1}
            value={value}
            maxLength={2000}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? 'Sign in as a patient to start a private chat' : 'Ask a question or share what’s on your mind…'}
            aria-label="Message CareMindX AI"
            className="max-h-36 min-h-12 w-full resize-none bg-transparent px-3 py-3 text-sm leading-6 outline-none placeholder:text-mute/70 disabled:cursor-not-allowed"
          />
          <div className="flex items-center justify-between gap-3 px-1 pb-1">
            <div className="flex min-w-0 items-center gap-2 text-[10px] text-mute">
              <ShieldCheck size={13} className="shrink-0 text-cyan/80" />
              <span className="truncate">Private by choice · Don’t share identifying details</span>
              {SpeechRecognition && !disabled && (
                <button
                  type="button"
                  onClick={toggleVoice}
                  aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                  aria-pressed={listening}
                  title="Voice input uses your browser’s speech recognition service"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                    listening ? 'bg-pink/15 text-pink' : 'text-mute hover:bg-white/10 hover:text-cyan'
                  }`}
                >
                  {listening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>
              )}
            </div>
            {loading ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop reply"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-ink transition hover:bg-white/15"
              >
                <Square size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSend}
                disabled={disabled || !value.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue to-violet text-white shadow-[0_6px_18px_rgba(36,107,253,.25)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            )}
          </div>
        </div>
        {voiceError && <p role="alert" className="mt-2 text-xs text-pink">{voiceError}</p>}
        <p className="mt-2 text-center text-[10px] leading-5 text-mute">
          Informational support only—not a diagnosis or emergency service. For severe or sudden symptoms, contact local emergency services.
        </p>
      </div>
    </div>
  )
}
