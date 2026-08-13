import { useEffect, useRef, useState } from 'react'

/**
 * Fades content up as it scrolls into view, once.
 *
 * Kept deliberately small: a short rise and a fade, nothing that moves far or
 * lasts long. The brief asks for "very simple animations peppered throughout",
 * so this is applied to page sections rather than to individual elements.
 *
 * Reduced motion is handled in the state initializer — starting `shown` at
 * true means the content is simply there, with no observer and no transition.
 * (Setting state inside the effect instead would trip
 * `react-hooks/set-state-in-effect`.)
 *
 * `delay` staggers siblings; keep it small, since anything long enough to
 * notice reads as sluggish rather than polished.
 */

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const [shown, setShown] = useState(() => prefersReducedMotion())
  const ref = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return undefined

    const element = ref.current
    if (!element) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        observer.disconnect()
        setShown(true)
      },
      /* Slightly inside the viewport, so content animates as it arrives rather
         than after it is already fully visible. */
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      style={shown && delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={[
        'transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none',
        shown ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </Tag>
  )
}
