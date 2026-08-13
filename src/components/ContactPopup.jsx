import { useEffect, useRef, useState } from 'react'
import Icon from './ui/Icon.jsx'
import ProtectedEmail from './ui/ProtectedEmail.jsx'
import { useSite } from '../context/siteContext.js'
import { EMAILS, SOCIAL, SOCIAL_ORDER } from '../constants'

/**
 * Not a page — a popup anchored under the navbar. On desktop it tucks into the
 * top-right corner; on mobile it spans the width below the navbar. Both keep a
 * small gap from the screen edge.
 *
 * POSITIONING: this renders INSIDE the sticky <header> and is positioned with
 * `top-full`, so it always sits directly beneath the navbar. That holds whether
 * or not the news bar is present, and whether or not the page is scrolled —
 * no measuring of chrome height, and nothing to keep in sync if the news bar
 * is toggled off.
 *
 * This is site chrome, so its links keep the normal pointer.
 */

const ROTATE_MS = 3500

/** The three inboxes, in the order the brief lists them. */
const CONTACTS = [
  { email: EMAILS.info, accent: 'orange' },
  { email: EMAILS.programs, accent: 'blue' },
  { email: EMAILS.ec, accent: 'orange' },
]

function RotatingCta() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % SOCIAL_ORDER.length), ROTATE_MS)
    return () => clearInterval(id)
  }, [])

  const key = SOCIAL_ORDER[index]
  const social = SOCIAL[key]
  const [before, platform, after] = social.cta

  return (
    <div className="mt-4 h-6 overflow-hidden text-center text-sm leading-6">
      <a
        key={key}
        href={social.url}
        target="_blank"
        rel="noreferrer"
        className="group inline-block text-muted transition-colors hover:text-heading motion-safe:animate-[cta-rise_400ms_ease-out]"
      >
        {before}
        <span className="text-accent group-hover:underline group-hover:underline-offset-2">
          {platform}
        </span>
        {after}
      </a>
    </div>
  )
}

export default function ContactPopup() {
  const { isContactOpen, closeContact } = useSite()
  const panelRef = useRef(null)

  useEffect(() => {
    if (!isContactOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeContact()
    }

    /* Close on an outside click. A full-screen backdrop element would be
       simpler, but it would also swallow the first click on any navbar link
       and on the Contact toggle itself. */
    const onPointerDown = (event) => {
      if (panelRef.current?.contains(event.target)) return
      if (event.target.closest?.('[data-contact-toggle]')) return
      closeContact()
    }

    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isContactOpen, closeContact])

  if (!isContactOpen) return null

  // mt-4 matches sm:right-4 so the gap above the panel equals the gap to the
  // right edge of the screen.
  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Contact Project NexTech"
      className="absolute inset-x-3 top-full z-50 mt-4 rounded-md border border-border bg-surface-raised p-5 shadow-2xl motion-safe:animate-[pop-in_180ms_ease-out] sm:inset-x-auto sm:right-4 sm:w-[380px]"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 className="font-display text-lg font-semibold text-heading">Contact us</h2>
        <button
          type="button"
          onClick={closeContact}
          aria-label="Close contact panel"
          className="rounded-xs p-1 text-faint transition-colors hover:text-heading"
        >
          <Icon name="close" size={16} />
        </button>
      </div>

      {/* The [at]/[dot] form is deliberate anti-scraping, but it is opaque to
          anyone who hasn't seen it before — so say plainly what these are and
          how to type them. */}
      <p className="mb-3 text-xs leading-relaxed text-muted">
        These are our email addresses. When typing one, replace{' '}
        <span className="font-mono text-text">[at]</span> with{' '}
        <span className="font-mono text-text">@</span> and{' '}
        <span className="font-mono text-text">[dot]</span> with a period, and remove the
        spaces.
      </p>

      <ul className="space-y-3">
        {CONTACTS.map(({ email, accent }) => (
          <li key={email.user}>
            <ProtectedEmail email={email} accent={accent} className="text-sm" />
            <p className="mt-0.5 text-xs leading-relaxed text-muted">{email.purpose}</p>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {SOCIAL_ORDER.map((key) => (
          <a
            key={key}
            href={SOCIAL[key].url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-sm border border-border px-2.5 py-1.5 text-xs text-muted transition-colors hover:border-border-strong hover:text-heading"
          >
            <Icon name={key} size={14} />
            {SOCIAL[key].label}
          </a>
        ))}
      </div>

      <RotatingCta />
    </div>
  )
}
