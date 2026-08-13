import { useEffect, useState } from 'react'
import { HERO_TAGLINES } from '../../constants'

/**
 * The hero headline, cycling through the taglines in the order the brief
 * lists them.
 *
 * The longest tagline is rendered invisibly underneath to reserve height, so
 * the page below doesn't jump as the lines swap.
 */

const ROTATE_MS = 4000

export default function RotatingTagline() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_TAGLINES.length), ROTATE_MS)
    return () => clearInterval(id)
  }, [])

  const longest = HERO_TAGLINES.reduce((a, b) => (a.length >= b.length ? a : b))

  return (
    <h1 className="relative font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
      {/* Height reservation only — never announced or shown. */}
      <span className="invisible block" aria-hidden="true">
        {longest}
      </span>

      <span
        key={index}
        className="absolute inset-0 block motion-safe:animate-[cta-rise_500ms_ease-out]"
      >
        {HERO_TAGLINES[index]}
      </span>
    </h1>
  )
}
