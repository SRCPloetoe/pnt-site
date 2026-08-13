import { useEffect } from 'react'

/** Bounces a vanity route straight to an external destination. */
export default function ExternalRedirect({ to }) {
  useEffect(() => {
    window.location.replace(to)
  }, [to])

  return (
    <p className="p-8 font-mono text-sm text-muted">
      Redirecting to <span className="text-accent-alt">{to}</span>…
    </p>
  )
}
