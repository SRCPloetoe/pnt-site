import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Carousel from '../ui/Carousel.jsx'
import Icon from '../ui/Icon.jsx'

/**
 * Detail popup for a Leadership member or a Project Group.
 *
 * Layout follows the brief: a wide left panel holding a 4:3 carousel above a
 * scrollable body of text, and a narrow right panel of labelled details with
 * icons. Below `lg` the two panels stack.
 *
 * Rendered through a portal so the grid and card that own the trigger can
 * never clip it.
 *
 * `details` is a list of { icon, label, value, href? } — the caller decides
 * what those rows mean, which is how one component serves both a person
 * (join date, grade, school) and a group (lead, members, type).
 */
export default function ProfileModal({ open, onClose, title, subtitle, carousel, paragraphs, details }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    // Stop the page behind the modal from scrolling with it.
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    dialogRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-black/70 motion-safe:animate-[fade-in_180ms_ease-out]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative my-auto w-full max-w-4xl rounded-md border border-border bg-surface-raised shadow-2xl focus:outline-none motion-safe:animate-[pop-in_220ms_ease-out]"
      >
        {/* Tight bottom padding here and a small top padding below keep the
            gap between the subtitle and the carousel narrow. */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 pb-3 pt-5">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-semibold text-heading">{title}</h2>
            <p className="mt-0.5 text-sm text-muted">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-xs p-1 text-faint transition-colors hover:text-heading"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="grid gap-6 px-5 pb-5 pt-4 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="min-w-0">
            {carousel?.length > 0 && <Carousel items={carousel} ratio="4:3" />}

            <div className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-2">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="text-sm leading-relaxed text-text">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <dl className="space-y-4 lg:border-l lg:border-border lg:pl-6">
            {details
              .filter((detail) => detail.value)
              .map((detail) => (
                <div key={detail.label}>
                  <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-faint">
                    <Icon name={detail.icon} size={12} />
                    {detail.label}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-text">
                    {detail.href ? (
                      <a
                        href={detail.href}
                        target="_blank"
                        rel="noreferrer"
                        className="link-external"
                      >
                        {detail.value}
                      </a>
                    ) : (
                      detail.value
                    )}
                  </dd>
                </div>
              ))}
          </dl>
        </div>
      </div>
    </div>,
    document.body,
  )
}
