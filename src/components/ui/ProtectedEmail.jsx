/**
 * Scraper-resistant email display.
 *
 * Renders `info [at] project nextech [dot] org` using three defenses:
 *
 *  1. The fragments sit in REVERSED DOM order and are flipped back visually
 *     with `flex-direction: row-reverse`, so the address never appears as a
 *     contiguous string in the DOM, in view-source, or in `textContent`.
 *  2. The " [at] " and " [dot] " separators are CSS pseudo-element content,
 *     so they are not text nodes at all.
 *  3. `user-select: none` blocks selection and copying.
 *
 * ACCEPTED TRADEOFF (confirmed with PNT): a legitimate human visitor cannot
 * copy-paste the address, and screen readers will announce the fragments out
 * of order. The Contact popup is the intended path for actually reaching PNT.
 *
 * Because of #3 this must never be the ONLY way to reach a given inbox.
 */
export default function ProtectedEmail({ email, className = '', accent = 'orange' }) {
  const { user, domain, tld } = email
  const accentClass = accent === 'blue' ? 'text-accent-alt' : 'text-accent'

  return (
    /* Every address on the site reads the same way: accent colored, bold, and
       monospaced, so the [at]/[dot] form is legible as a literal address
       rather than as prose. */
    <span
      className={`protected-email font-mono font-bold ${accentClass} ${className}`}
      aria-label="email address"
    >
      {/* Reversed on purpose — see the note above. */}
      <span>{tld}</span>
      <span className="sep-dot" />
      <span>{domain}</span>
      <span className="sep-at" />
      <span>{user}</span>
    </span>
  )
}
