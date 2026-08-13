import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section>
      <p className="font-mono text-xs uppercase tracking-widest text-faint">404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">
        This page doesn&rsquo;t exist
      </h1>
      <p className="mt-3 text-muted">
        Try heading back to the{' '}
        <Link to="/" className="link-internal">
          home page
        </Link>
        .
      </p>
    </section>
  )
}
