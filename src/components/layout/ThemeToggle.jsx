import Icon from '../ui/Icon.jsx'
import { useSite } from '../../context/siteContext.js'

/**
 * Light/dark switch for the navbar.
 *
 * Starts on the visitor's system preference and only pins to an explicit
 * choice once clicked — see SiteProvider for how 'system' is represented.
 * Shows the theme it will switch *to*, which is the convention most people
 * expect from a single-button toggle.
 */
export default function ThemeToggle({ stacked = false }) {
  const { resolvedTheme, toggleTheme } = useSite()
  const goingToDark = resolvedTheme === 'light'
  const label = goingToDark ? 'Switch to dark mode' : 'Switch to light mode'

  if (stacked) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className="flex w-full items-center gap-2 rounded-xs px-2 py-2 text-left text-base text-muted transition-colors hover:text-heading"
      >
        <Icon name={goingToDark ? 'moon' : 'sun'} size={16} />
        {goingToDark ? 'Dark mode' : 'Light mode'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="rounded-xs p-1.5 text-muted transition-colors hover:text-heading"
    >
      <Icon name={goingToDark ? 'moon' : 'sun'} size={17} />
    </button>
  )
}
