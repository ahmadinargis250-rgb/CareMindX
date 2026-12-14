import { Moon, Sun } from 'lucide-react'
import { useTheme } from './theme.js'

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const isLight = theme === 'light'

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? 'blue' : 'light')}
      aria-label={`Switch to ${isLight ? 'blue' : 'light'} theme`}
      title={`Switch to ${isLight ? 'blue' : 'light'} theme`}
      className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-sm text-mute transition hover:border-cyan/50 hover:text-ink"
    >
      {isLight ? <Moon size={16} /> : <Sun size={16} />}
      <span>{isLight ? 'Light' : 'Blue'}</span>
    </button>
  )
}
