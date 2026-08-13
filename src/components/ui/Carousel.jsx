import { useCallback, useEffect, useId, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import ImagePlaceholder from './ImagePlaceholder.jsx'

/**
 * Horizontal image carousel used across the site: the Home hero strip, article
 * asides, leadership popups, and curriculum cards.
 *
 * `items` is an array of { src, caption?, heading?, alt? }. Captions are
 * optional — curriculum cards pass none.
 *
 * Slides move as a translated track so a single reduced-motion guard disables
 * the animation without disabling the control.
 */
const AUTOPLAY_MS = 5000

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function Carousel({
  items = [],
  ratio = '16:9',
  showCaptions = true,
  autoPlay = true,
  className = '',
}) {
  const [index, setIndex] = useState(0)
  /* Starts paused when the visitor asks for reduced motion; they can still
     start it by hand. */
  const [playing, setPlaying] = useState(() => autoPlay && !prefersReducedMotion())
  const trackId = useId()
  const liveRef = useRef(null)

  const count = items.length
  const go = useCallback(
    (next) => setIndex(((next % count) + count) % count),
    [count],
  )

  const prev = useCallback(() => go(index - 1), [go, index])
  const next = useCallback(() => go(index + 1), [go, index])

  useEffect(() => {
    if (liveRef.current) {
      liveRef.current.textContent = `Slide ${index + 1} of ${count}`
    }
  }, [index, count])

  useEffect(() => {
    if (!playing || count < 2) return undefined
    // Keyed on `index` so manually advancing also restarts the dwell time.
    const id = setTimeout(() => setIndex((current) => (current + 1) % count), AUTOPLAY_MS)
    return () => clearTimeout(id)
  }, [playing, index, count])

  if (count === 0) return null

  const current = items[index]

  return (
    <div className={`group/carousel ${className}`}>
      <div className="relative overflow-hidden rounded-sm border border-border bg-surface-sunken">
        <div
          id={trackId}
          className="flex transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {items.map((item, i) => (
            <div key={item.src ?? i} className="w-full shrink-0">
              <ImagePlaceholder
                src={item.src}
                alt={item.alt ?? item.caption ?? ''}
                ratio={ratio}
              />
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              aria-controls={trackId}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-sm border border-border-strong bg-bg/80 p-1.5 text-heading opacity-0 transition-opacity hover:border-accent hover:text-accent focus-visible:opacity-100 group-hover/carousel:opacity-100"
            >
              <Icon name="chevron-left" size={16} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              aria-controls={trackId}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm border border-border-strong bg-bg/80 p-1.5 text-heading opacity-0 transition-opacity hover:border-accent hover:text-accent focus-visible:opacity-100 group-hover/carousel:opacity-100"
            >
              <Icon name="chevron-right" size={16} />
            </button>
          </>
        )}
      </div>

      <span ref={liveRef} aria-live="polite" className="sr-only" />

      {count > 1 && (
        /* Dots stay centered in the track; the play/pause control is pinned to
           the left so it doesn't shift as the dot count changes. */
        <div className="relative mt-2 flex min-h-6 items-center justify-center">
          <button
            type="button"
            onClick={() => setPlaying((current) => !current)}
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            aria-pressed={playing}
            className="absolute left-0 rounded-xs p-1 text-faint transition-colors hover:text-accent"
          >
            <Icon name={playing ? 'pause' : 'play'} size={14} />
          </button>

          <div className="flex gap-1.5">
            {items.map((item, i) => (
              <button
                key={item.src ?? i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                className={`h-1.5 rounded-xs transition-all ${
                  i === index ? 'w-5 bg-accent' : 'w-1.5 bg-border-strong hover:bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {showCaptions && (current.heading || current.caption) && (
        <div className="mt-2">
          {current.heading && (
            <p className="font-display text-sm font-semibold text-heading">{current.heading}</p>
          )}
          {current.caption && (
            <p className="text-sm leading-relaxed text-muted">{current.caption}</p>
          )}
        </div>
      )}
    </div>
  )
}
