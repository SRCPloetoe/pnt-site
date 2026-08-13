import PageHeader from '../components/ui/PageHeader.jsx'
import Wordmark from '../components/ui/Wordmark.jsx'
import { DOCS } from '../constants'

/**
 * The Constitution is embedded rather than restated, so this page can never
 * drift out of sync with the document itself.
 *
 * The /preview embed requires the Google Doc to be shared as "anyone with the
 * link can view". If the frame renders a sign-in prompt, that sharing setting
 * is the thing to check first.
 */
export default function Policies() {
  return (
    <div>
      <PageHeader
        title="Organization policies"
        subtitle={
          <>
            <Wordmark /> uses a Constitution to keep track of all of its policies
          </>
        }
      />

      <iframe
        src={DOCS.constitutionEmbed}
        title="Project NexTech Constitution"
        className="h-[80vh] min-h-[600px] w-full rounded-sm border border-border bg-surface"
      />

      <p className="mt-4 text-sm text-muted">
        Having trouble with the embedded document?{' '}
        <a href={DOCS.constitution} target="_blank" rel="noreferrer" className="link-external">
          Open the Constitution in Google Docs
        </a>
        .
      </p>
    </div>
  )
}
