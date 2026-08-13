import PageHeader from '../components/ui/PageHeader.jsx'
import ProtectedEmail from '../components/ui/ProtectedEmail.jsx'
import Wordmark from '../components/ui/Wordmark.jsx'
import { DONORBOX, EMAILS } from '../constants'

const PARTNERSHIP_TYPES = [
  {
    label: 'Operating partners',
    tone: 'accent',
    body: 'Organizations we co-host programs with, or work alongside on curriculum and events. This is placeholder text describing what an operating partnership involves.',
  },
  {
    label: 'Supporting partners',
    tone: 'alt',
    body: 'Organizations providing in-kind support — software, space, materials, or services. This is placeholder text describing what we typically receive and give back.',
  },
  {
    label: 'Sponsors',
    tone: 'accent',
    body: 'Organizations funding us directly through grants or donations, recognized at bronze, silver, and gold tiers. This is placeholder text about what sponsorship funds.',
  },
  {
    label: 'Program hosts',
    tone: 'alt',
    body: 'Libraries, schools, and community spaces that give us a room to teach in. This is placeholder text about what hosting a program actually asks of a venue.',
  },
  {
    label: 'Curriculum collaborators',
    tone: 'accent',
    body: 'Organizations that co-develop courses with our curriculum department. This is placeholder text describing how a collaboration of that kind usually starts.',
  },
]

const DONATION_POINTS = [
  {
    tone: 'accent',
    body: 'Every program we run is free to attend, so donations are what cover materials, kits, and printing. This is placeholder text about where the money goes first.',
  },
  {
    tone: 'alt',
    body: 'Funding lets us reach regions where students have no local STEM programming at all. This is placeholder text about expanding to new areas.',
  },
  {
    tone: 'accent',
    body: 'We are a registered 501(c)(3) nonprofit, so your donation is tax-deductible. This is placeholder text confirming what documentation you receive.',
  },
]

function Bullet({ tone, label, children }) {
  const dot = tone === 'alt' ? 'bg-accent-alt' : 'bg-accent'

  return (
    <li className="flex gap-3">
      <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
      <span className="text-sm leading-relaxed text-muted">
        {label && (
          <span className={tone === 'alt' ? 'text-accent-alt' : 'text-accent'}>{label} — </span>
        )}
        {children}
      </span>
    </li>
  )
}

function DonorboxEmbed() {
  if (!DONORBOX.campaignSlug) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border-strong bg-surface-sunken p-6 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-faint">
          Donorbox embed
        </p>
        <p className="max-w-xs text-sm leading-relaxed text-muted">
          The donation form appears here once a campaign slug is set. Copy it from the
          Donorbox dashboard under Campaign → Embed, then set{' '}
          <code className="font-mono text-xs text-text">DONORBOX.campaignSlug</code> in{' '}
          <code className="font-mono text-xs text-text">src/constants/index.js</code>.
        </p>
      </div>
    )
  }

  return (
    <iframe
      src={`${DONORBOX.embedBase}${DONORBOX.campaignSlug}`}
      title="Donate to Project NexTech"
      name="donorbox"
      allow="payment"
      seamless="seamless"
      className="h-[900px] w-full rounded-sm border border-border bg-surface"
    />
  )
}

export default function Contribute() {
  return (
    <div>
      <PageHeader
        title="Help our students further our mission"
        subtitle="This is placeholder subtitle text about the two ways to support our work — partnering with us directly, or funding the programs we already run."
      />

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
        <section>
          <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">
            Partner with <Wordmark />
          </h2>

          <ul className="space-y-3">
            {PARTNERSHIP_TYPES.map((type) => (
              <Bullet key={type.label} tone={type.tone} label={type.label}>
                {type.body}
              </Bullet>
            ))}
          </ul>

          <p className="mt-6 text-sm leading-relaxed text-muted">
            If any of these sound like a fit, email us and we can work out the details
            together.
          </p>
          <p className="mt-2">
            <ProtectedEmail email={EMAILS.ec} className="text-sm" />
          </p>
        </section>

        <section>
          <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">
            Donate to <Wordmark />
          </h2>

          <ul className="space-y-3">
            {DONATION_POINTS.map((point) => (
              <Bullet key={point.body} tone={point.tone}>
                {point.body}
              </Bullet>
            ))}
          </ul>

          <div className="mt-6">
            <DonorboxEmbed />
          </div>
        </section>
      </div>
    </div>
  )
}
