import { useCallback, useEffect, useMemo, useState } from 'react'
import { SiteContext } from './siteContext.js'

/** Stand-in identity until real Google auth exists. */
const STUB_USER = {
  firstName: 'Nexus',
  fullName: 'Nexus Tech',
}

const THEME_STORAGE_KEY = 'pnt-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

/* Read once at module load rather than in a render-phase initializer —
   `react-hooks/purity` rejects impure calls during render, and this only needs
   to happen a single time anyway. */
const storedTheme = (() => {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    // Private browsing and some embedded webviews throw on localStorage access.
    return 'system'
  }
})()

const systemPrefersDarkInitially = window.matchMedia(DARK_QUERY).matches

/**
 * TEMPORARY AUTH BEHAVIOR (agreed with PNT, replaced in a later project):
 *
 * There is no Google OAuth yet — GitHub Pages serves static files only, and
 * tying a login to volunteer records needs a backend that does not exist.
 * So "signing in" is one boolean:
 *
 *   - First click of "Log In" *or* "Dashboard" opens google.com in a new tab
 *     and flips the flag. Both entry points share the flag, so clicking
 *     "Log In" once means "Dashboard" opens straight to the dashboard.
 *   - Once flipped, the navbar shows "Hi, Nexus" instead of "Log In".
 *   - The flag is deliberately NOT persisted; a reload signs you back out.
 */
export default function SiteProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isContactOpen, setIsContactOpen] = useState(false)

  /**
   * THEME
   *
   * `theme` is the visitor's *preference* and may be 'system'; `resolvedTheme`
   * is what is actually on screen. Components that need to branch on the real
   * appearance — the map's tile layer, for instance — read `resolvedTheme`.
   */
  const [theme, setTheme] = useState(storedTheme)
  const [systemPrefersDark, setSystemPrefersDark] = useState(systemPrefersDarkInitially)

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY)
    const onChange = (event) => setSystemPrefersDark(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const resolvedTheme = theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : theme

  useEffect(() => {
    /* With no attribute the CSS falls back to the media query, which is what
       'system' should do — so the attribute is removed rather than set. */
    if (theme === 'system') {
      document.documentElement.removeAttribute('data-theme')
    } else {
      document.documentElement.setAttribute('data-theme', theme)
    }

    try {
      if (theme === 'system') window.localStorage.removeItem(THEME_STORAGE_KEY)
      else window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Persistence is a nicety; failing to store must not break the toggle.
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme])

  const signIn = useCallback(() => {
    window.open('https://google.com', '_blank', 'noopener,noreferrer')
    setIsLoggedIn(true)
  }, [])

  const openContact = useCallback(() => setIsContactOpen(true), [])
  const closeContact = useCallback(() => setIsContactOpen(false), [])
  const toggleContact = useCallback(() => setIsContactOpen((open) => !open), [])

  const value = useMemo(
    () => ({
      isLoggedIn,
      user: isLoggedIn ? STUB_USER : null,
      signIn,
      isContactOpen,
      openContact,
      closeContact,
      toggleContact,
      theme,
      resolvedTheme,
      toggleTheme,
    }),
    [
      isLoggedIn,
      signIn,
      isContactOpen,
      openContact,
      closeContact,
      toggleContact,
      theme,
      resolvedTheme,
      toggleTheme,
    ],
  )

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}
