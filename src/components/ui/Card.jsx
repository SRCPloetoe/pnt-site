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
        /* A 2px lift on hover — enough to feel responsive, small enough not to
           jostle a grid of cards. */
        interactive &&
          'transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lg motion-reduce:hover:translate-y-0',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </Tag>
  )
}
