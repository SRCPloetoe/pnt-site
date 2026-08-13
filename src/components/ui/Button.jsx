import { Link } from 'react-router-dom'

/**
 * The one button in the system. Renders as a router Link, an anchor, or a
 * <button> depending on which of `to` / `href` / `onClick` is supplied.
 *
 * Buttons outside the site chrome carry the custom redirect cursor; pass
 * `chrome` for navbar/footer/popup buttons that should keep the normal
 * pointer.
 */

const VARIANTS = {
  primary:
    'bg-accent text-bg hover:bg-accent-hover border border-transparent font-medium',
  /* Same weight as `primary` but in PNT blue, for a secondary call to action
     sitting near an orange one. */
  alt: 'bg-accent-alt text-bg hover:bg-accent-alt-hover border border-transparent font-medium',
  secondary:
    'border border-border-strong text-heading hover:border-accent hover:text-accent',
  ghost: 'border border-transparent text-muted hover:text-heading',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
}

export default function Button({
  children,
  to,
  href,
  onClick,
  variant = 'secondary',
  size = 'md',
  chrome = false,
  className = '',
  ...rest
}) {
  const cursor = chrome ? '' : href ? 'cursor-external' : 'cursor-internal'

  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-sm',
    /* Slight press-in on click, for tactility. */
    'transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] motion-reduce:active:scale-100',
    VARIANTS[variant],
    SIZES[size],
    cursor,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <button type="button" onClick={onClick} className={classes} {...rest}>
      {children}
    </button>
  )
}
