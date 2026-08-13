import Icon from '../ui/Icon.jsx'
import { NEWS_BAR } from '../../constants'

/**
 * Announcement strip above the navbar: centered text plus a button, with a
 * close control on the right. Dismissal is held in RootLayout state, so it
 * survives navigation but resets on reload — deliberate, so an announcement
 * is not permanently lost after one stray click.
 */
export default function NewsBar({ onDismiss }) {
  if (!NEWS_BAR.enabled) return null

  return (
    <div className="border-b border-border bg-surface-sunken">
      <div className="mx-auto flex max-w-[1180px] items-center gap-3 px-4 py-2 sm:px-6">
        <p className="flex flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm text-muted">
          <span>{NEWS_BAR.text}</span>
          <a
            href={NEWS_BAR.buttonHref}
            target="_blank"
            rel="noreferrer"
            className="cursor-external rounded-xs border border-accent/50 px-2 py-0.5 text-xs font-medium text-accent transition-colors hover:bg-accent-wash"
          >
            {NEWS_BAR.buttonLabel}
          </a>
        </p>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss announcement"
          className="shrink-0 rounded-xs p-1 text-faint transition-colors hover:text-heading"
        >
          <Icon name="close" size={14} />
        </button>
      </div>
    </div>
  )
}
