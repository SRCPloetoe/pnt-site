import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import ContactPopup from '../ContactPopup.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import { useSite } from '../../context/siteContext.js'
import { asset } from '../../lib/asset.js'
import { NAV_PRIMARY, ORG } from '../../constants'

/**
 * TWO-STAGE COLLAPSE (as specified by PNT)
 *
 *   >= xl (1280px)  everything inline
 *   lg .. xl        the right-hand utility items fold into the hamburger;
 *                   the primary links stay inline
 *   <  lg (1024px)  everything but the logo folds into the hamburger
 *
 * The drawer therefore holds a different set at each stage, which is why the
 * primary links inside it are `lg:hidden` — above lg they are already inline.
 *
 * Navbar links are site chrome and keep the normal pointer; the custom
 * redirect cursors are reserved for content links and content buttons.
 */

/**
 * The active page gets a faint underline in its own text color, so the current
 * location is legible without relying on the accent color alone. Home is
 * excluded — the logo is the home link and underlining it would read as noise.
 */
const linkClass = ({ isActive }) =>
  [
    'rounded-xs px-2 py-1 text-sm transition-colors',
    isActive
      ? 'text-accent underline decoration-accent/70 decoration-2 underline-offset-[6px]'
      : 'text-muted hover:text-heading',
  ].join(' ')

/** Contact / Dashboard / Log In, shared between the inline bar and the drawer. */
function UtilityItems({ onNavigate, stacked = false }) {
  const { isLoggedIn, user, signIn, toggleContact } = useSite()
  const navigate = useNavigate()

  const itemClass = stacked
    ? 'w-full rounded-xs px-2 py-2 text-left text-base transition-colors'
    : 'rounded-xs px-2 py-1 text-sm transition-colors'

  const handleContact = () => {
    onNavigate?.()
    toggleContact()
  }

  // Clicking Dashboard while signed out behaves exactly like Log In.
  const handleDashboard = () => {
    onNavigate?.()
    if (isLoggedIn) {
      navigate('/dashboard')
    } else {
      signIn()
    }
  }

  const handleSignIn = () => {
    onNavigate?.()
    signIn()
  }

  return (
    <>
      {/* data-contact-toggle keeps the popup's outside-click handler from
          closing it a beat before this button's own toggle runs. */}
      <button
        type="button"
        data-contact-toggle
        onClick={handleContact}
        className={`${itemClass} text-muted hover:text-heading`}
      >
        Contact
      </button>

      <button
        type="button"
        onClick={handleDashboard}
        className={`${itemClass} text-muted hover:text-heading`}
      >
        Dashboard
      </button>

      {isLoggedIn ? (
        /* Not a link, and deliberately never underlined — underline would
           imply it navigates somewhere. */
        <span className={`${itemClass} cursor-default text-heading hover:text-accent`}>
          Hi, {user.firstName}
        </span>
      ) : (
        <button
          type="button"
          onClick={handleSignIn}
          className={`${itemClass} text-muted hover:text-heading`}
        >
          Log In
        </button>
      )}
    </>
  )
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  // The drawer closes from the click handlers below rather than from an effect
  // watching the pathname — an effect there would setState during render and
  // cascade an extra render on every navigation.
  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  return (
    <header className="sticky top-0 z-40 border-b border-accent/60 bg-surface/95 backdrop-blur">
      <nav className="mx-auto flex max-w-[1180px] items-center gap-2 px-6 py-3">
        <NavLink
          to="/"
          aria-label={`${ORG.name} home`}
          className="mr-4 shrink-0 transition-opacity hover:opacity-80"
        >
          <img src={asset('/media/logo.png')} alt={ORG.name} className="h-9 w-auto" />
        </NavLink>

        {/* Stage 1: primary links, inline from lg up. */}
        <div className="hidden lg:flex lg:items-center lg:gap-1">
          {NAV_PRIMARY.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Stage 2: utility items, inline only from xl up. */}
        <div className="ml-auto hidden xl:flex xl:items-center xl:gap-1">
          <UtilityItems />
          <ThemeToggle />
        </div>

        {/* The theme switch stays visible at every width — it is one icon and
            burying it in the drawer makes it hard to find. */}
        <span className="ml-auto flex items-center xl:ml-0 xl:hidden">
          <ThemeToggle />
        </span>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          className="rounded-xs p-1.5 text-muted transition-colors hover:text-heading xl:hidden"
        >
          <Icon name={isOpen ? 'close' : 'menu'} size={22} />
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-border bg-surface xl:hidden">
          <div className="mx-auto flex max-w-[1180px] flex-col gap-1 px-6 py-4">
            {/* Primary links only appear here below lg, where they are not
                already inline in the bar above. */}
            <div className="flex flex-col gap-1 lg:hidden">
              {NAV_PRIMARY.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    [
                      'rounded-xs px-2 py-2 text-base transition-colors',
                      isActive
                        ? 'text-accent underline decoration-accent/70 decoration-2 underline-offset-[6px]'
                        : 'text-muted hover:text-heading',
                    ].join(' ')
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <hr className="my-2 border-border" />
            </div>

            <UtilityItems stacked onNavigate={() => setIsOpen(false)} />
          </div>
        </div>
      )}

      {/* Lives inside the header so `top-full` anchors it under the navbar
          regardless of the news bar or scroll position. */}
      <ContactPopup />
    </header>
  )
}
