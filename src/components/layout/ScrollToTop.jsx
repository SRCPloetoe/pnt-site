import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Resets scroll position on navigation.
 *
 * React Router keeps the window's scroll offset across route changes, so
 * following a navbar link from halfway down one page drops you halfway down
 * the next. This runs in a layout effect so the jump happens before paint
 * rather than as a visible lurch.
 *
 * `behavior: 'auto'` deliberately overrides the global `scroll-behavior:
 * smooth`, which would otherwise animate the whole page back to the top.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])

  return null
}
