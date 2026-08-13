/**
 * Page title and subtitle. Left-aligned by default, which the brief sets as
 * the site-wide default; pass `centered` for the pages that opt out.
 */
import Reveal from './Reveal.jsx'

export default function PageHeader({ title, subtitle, centered = false, children }) {
  return (
    <Reveal as="header" className={`mb-10 ${centered ? 'text-center' : ''}`}>
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      {subtitle && (
        <p
          className={`mt-4 text-lg leading-relaxed text-muted ${
            centered ? 'mx-auto max-w-2xl' : 'max-w-2xl'
          }`}
        >
          {subtitle}
        </p>
      )}
      {children}
    </Reveal>
  )
}
