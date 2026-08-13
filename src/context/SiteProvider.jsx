import { useCallback, useMemo, useState } from 'react'
import { SiteContext } from './siteContext.js'

/** Stand-in identity until real Google auth exists. */
const STUB_USER = {
  firstName: 'Nexus',
  fullName: 'Nexus Tech',
}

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
    }),
    [isLoggedIn, signIn, isContactOpen, openContact, closeContact, toggleContact],
  )

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}
