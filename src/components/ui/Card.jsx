/**
 * The shared card shell.
 *
 * The brief asks that cards share one design language sitewide even when they
 * hold different content — partner cards, leadership cards, project group
 * cards, curriculum cards, and big-number cards all wrap in this. Keep
 * per-page styling to the card's *contents*, not its frame.
 */
export default function Card({ children, as: Tag = 'div', interactive = false, className = '' }) {
  return (
    <Tag
      className={[
        'rounded-md border border-border bg-surface',
        interactive && 'transition-colors hover:border-border-strong',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </Tag>
  )
}
