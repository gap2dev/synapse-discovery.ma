import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useT } from '@/i18n'
import { cn } from '@/lib/utils'

/**
 * Presentation-only theme layer.
 *
 * It deliberately lives outside AppState: changing a theme does not touch demo data,
 * permissions, language or any other business state. The default theme is "midnight",
 * which is the original Synapse OS appearance — the application looks exactly as before
 * until the user selects another theme.
 */

export type ThemeId = 'midnight' | 'ocean' | 'forest' | 'daylight'

export const THEME_IDS: ThemeId[] = ['midnight', 'ocean', 'forest', 'daylight']

const STORAGE_KEY = 'synapse-os-theme-v1'
const DEFAULT_THEME: ThemeId = 'midnight'

const SWATCHES: Record<ThemeId, string> = {
  midnight: 'linear-gradient(135deg, #0b1220 35%, #22d3ee 100%)',
  ocean: 'linear-gradient(135deg, #06182e 35%, #3b82f6 100%)',
  forest: 'linear-gradient(135deg, #071c1a 35%, #34d399 100%)',
  daylight: 'linear-gradient(135deg, #eef2f8 35%, #94a3b8 100%)',
}

function readTheme(): ThemeId {
  if (typeof window === 'undefined') return DEFAULT_THEME
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return THEME_IDS.includes(saved as ThemeId) ? (saved as ThemeId) : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

interface ThemeContextValue {
  theme: ThemeId
  setTheme: (theme: ThemeId) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeId>(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* the theme still applies for this session if storage is unavailable */
    }
  }, [theme])

  const value = useMemo(() => ({ theme, setTheme }), [theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}

interface ThemeSwitcherProps {
  compact?: boolean
  className?: string
}

/** Compact: four swatches for the header. Full: swatches with labels for Settings. */
export function ThemeSwitcher({ compact = false, className }: ThemeSwitcherProps) {
  const { theme, setTheme } = useTheme()
  const { t } = useT()

  return (
    <div
      role="group"
      aria-label={t('theme.label')}
      className={cn(
        compact
          ? 'flex items-center gap-1 rounded-lg border border-ink-500/70 bg-ink-800/50 p-0.5'
          : 'grid grid-cols-2 gap-2',
        className,
      )}
    >
      {THEME_IDS.map((id) => {
        const active = theme === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            title={t(`theme.${id}`)}
            className={cn(
              compact
                ? 'grid size-6 place-items-center rounded transition-transform duration-150 hover:scale-110'
                : 'flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors',
              active
                ? compact
                  ? 'ring-2 ring-cyan-glow ring-offset-1 ring-offset-ink-900'
                  : 'border-cyan-400/35 bg-cyan-400/[0.07]'
                : compact
                  ? 'ring-1 ring-transparent'
                  : 'border-ink-600/60 hover:border-ink-500 hover:bg-ink-800/50',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'shrink-0 rounded-full border border-white/15 shadow-sm',
                compact ? 'size-4' : 'size-5',
              )}
              style={{ background: SWATCHES[id] }}
            />
            {!compact ? (
              <span className={cn('text-[12.5px] font-medium', active ? 'text-cyan-100' : 'text-mist-200')}>
                {t(`theme.${id}`)}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
