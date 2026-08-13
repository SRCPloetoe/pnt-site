/**
 * Center-aligned section header.
 *
 * Per the brief, a "Section header" outside article formatting is centered on
 * the page. `small` renders the accent-colored, smaller variant used for the
 * "Interested in applying?" and "Start your own group today!" prompts.
 */
export default function SectionHeader({ children, subtitle, small = false, id, className = '' }) {
  if (small) {
    return (
      <h2
        id={id}
        className={`text-center font-display text-xl font-semibold text-accent ${className}`}
      >
        {children}
      </h2>
    )
  }

  return (
    <div className={`text-center ${className}`}>
      <h2 id={id} className="font-display text-3xl font-semibold tracking-tight">
        {children}
      </h2>
      {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
    </div>
  )
}
