import Icon from './Icon.jsx'

/**
 * Small label chip — materials lists, member roles, department badges,
 * course highlight tags. Mono type so tags read as metadata, not prose.
 *
 * Size is a prop rather than something callers override through `className`:
 * both variants set a text size, and Tailwind resolves conflicting utilities
 * by CSS source order, so a className override would win only by accident.
 */

const TONES = {
  neutral: 'border-border text-muted',
  accent: 'border-accent/40 text-accent bg-accent-wash',
  alt: 'border-accent-alt/40 text-accent-alt bg-accent-alt-wash',
  quiet: 'border-border/60 text-faint',
}

const SIZES = {
  sm: 'gap-1.5 px-2 py-0.5 text-[11px]',
  /* Used for the Curriculum course badges, which share a row with the course
     code and info icon — bold keeps them legible at this size. */
  xs: 'gap-1 px-1.5 py-0 text-[9px] font-bold',
}

export default function Tag({ children, icon, tone = 'neutral', size = 'sm', className = '' }) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-xs border',
        'font-mono uppercase tracking-wide',
        SIZES[size],
        TONES[tone],
        className,
      ].join(' ')}
    >
      {icon && <Icon name={icon} size={size === 'xs' ? 10 : 12} />}
      {children}
    </span>
  )
}
