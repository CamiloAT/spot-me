import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

const STORAGE_KEY = 'spot-me:theme'
const THEME_COLORS = {
  light: '#173b2f',
  dark: '#0f1613',
}

const ThemeContext = createContext(null)

function readStoredTheme() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

function getSystemTheme() {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
    ? 'dark'
    : 'light'
}

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light'
  return readStoredTheme() ?? getSystemTheme()
}

function applyTheme(theme) {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', THEME_COLORS[theme])
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const [hasStoredPreference, setHasStoredPreference] = useState(
    () => typeof window !== 'undefined' && readStoredTheme() !== null,
  )

  useEffect(() => {
    const root = document.documentElement
    const previousTheme = root.dataset.theme
    const shouldAnimate =
      Boolean(previousTheme) &&
      previousTheme !== theme &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    applyTheme(theme)

    if (!shouldAnimate) return undefined

    root.classList.add('theme-transition')
    const timeout = window.setTimeout(() => {
      root.classList.remove('theme-transition')
    }, 360)

    return () => {
      window.clearTimeout(timeout)
      root.classList.remove('theme-transition')
    }
  }, [theme])

  // Keep other open tabs in sync with the saved preference.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== STORAGE_KEY) return

      if (event.newValue === 'light' || event.newValue === 'dark') {
        setHasStoredPreference(true)
        setTheme(event.newValue)
      } else if (event.newValue === null) {
        setHasStoredPreference(false)
        setTheme(getSystemTheme())
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Follow system changes only until the user picks a theme explicitly.
  useEffect(() => {
    if (hasStoredPreference) return undefined

    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!media) return undefined

    const handleChange = (event) => {
      setTheme(event.matches ? 'dark' : 'light')
    }

    media.addEventListener?.('change', handleChange)
    return () => media.removeEventListener?.('change', handleChange)
  }, [hasStoredPreference])

  const setThemePreference = useCallback((nextTheme) => {
    const normalized = nextTheme === 'dark' ? 'dark' : 'light'
    setTheme(normalized)
    setHasStoredPreference(true)

    try {
      window.localStorage.setItem(STORAGE_KEY, normalized)
    } catch {
      // Private browsing or disabled storage: keep the in-memory theme.
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setThemePreference(theme === 'dark' ? 'light' : 'dark')
  }, [setThemePreference, theme])

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme: setThemePreference,
      toggleTheme,
    }),
    [theme, setThemePreference, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
