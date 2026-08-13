import Article, {
  ArticleSection,
  Figure,
  Highlight,
  Note,
  P,
  RailCarousel,
} from '../components/article/Article.jsx'
import BigNumber from '../components/ui/BigNumber.jsx'
import Icon from '../components/ui/Icon.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import { asset } from '../lib/asset.js'
import { BIG_NUMBERS, IMPACT_REPORTS, MYMAP } from '../constants'

/** Long captions, per the brief — these stand in for volunteer quotes. */
const VOLUNTEER_CAROUSEL = [
  'This is a placeholder caption standing in for a direct quote from a volunteer about what running their first program taught them, why they came back for a second one, and what they would tell a student considering signing up to teach.',
  'This is a placeholder caption standing in for a quote from a volunteer who moved from assisting classes to leading a department, describing what changed about the work and what they had to learn to make that step.',
  'This is a placeholder caption standing in for a quote from a volunteer who started a project group in their own city, covering how they recruited other students and what the first few months actually looked like.',
].map((caption, index) => ({
  src: `/media/impact/volunteers/volunteers-${String(index + 1).padStart(2, '0')}.png`,
  caption,
}))

function MyMapEmbed() {
  if (!MYMAP.embedUrl) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border-strong bg-surface-sunken p-6 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-faint">
          Google MyMap embed
        </p>
        <p className="max-w-md text-sm leading-relaxed text-muted">
          The map of everywhere we have run programs appears here once an embed URL is set.
          In Google My Maps choose Share → Embed, copy the iframe&rsquo;s{' '}
          <code className="font-mono text-xs text-text">src</code>, and set{' '}
          <code className="font-mono text-xs text-text">MYMAP.embedUrl</code> in{' '}
          <code className="font-mono text-xs text-text">src/constants/index.js</code>.
        </p>
      </div>
    )
  }

  return (
    <iframe
      src={MYMAP.embedUrl}
      title="Map of Project NexTech programs"
      className="aspect-video w-full rounded-sm border border-border bg-surface-sunken"
    />
  )
}

export default function Impact() {
  return (
    <div>
      <PageHeader
        title="See our impact"
        subtitle="This is placeholder subtitle text describing how we measure the reach of our programs and what the numbers below actually count."
      />

      {/* Full width of the content container, matching the navbar's bounds. */}
      <section>
        <MyMapEmbed />
      </section>

      <section className="mt-10">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {BIG_NUMBERS.map((number, index) => (
            <Reveal as="li" key={number.key} delay={(index % 4) * 70}>
              {/* Offsetting by the row index turns the alternation into a
                  checkerboard, so the second row of four starts on blue
                  instead of repeating the first row's orange. */}
              <BigNumber number={number} index={index + Math.floor(index / 4)} />
            </Reveal>
          ))}
        </ul>
      </section>

      <div className="mt-20">
        <Article>
          <ArticleSection title="Impact on our students" id="students">
            <P>
              This is placeholder text about what students take away from our programs. It
              should run three to six sentences and be specific about what changes for a
              student between walking in and walking out.
            </P>
            <Figure
              src="/media/impact/students/students-01.png"
              caption="Placeholder caption for a photo of students during a program."
            />

            <Highlight>
              A placeholder highlight line, ideally a statistic about student outcomes.
            </Highlight>

            <P>
              This is a placeholder paragraph about the students who come back for multiple
              courses, and what we see change across a series rather than a single session.
            </P>

            <Highlight>
              A second placeholder highlight line about what students say afterwards.
            </Highlight>

            <P>
              This is a placeholder paragraph about students who went on to compete in
              science fairs, join robotics teams, or start their own projects.
            </P>
            <Figure
              src="/media/impact/students/students-02.png"
              caption="Placeholder caption for a photo of a student presenting their work."
            />
          </ArticleSection>

          <ArticleSection title="Building volunteers and leaders" id="volunteers">
            <P>
              This is placeholder text about what running programs does for the volunteers
              themselves, who are students too. Three to six sentences.
            </P>
            <RailCarousel items={VOLUNTEER_CAROUSEL} />

            <Highlight>A placeholder highlight line about volunteer growth.</Highlight>

            <P>
              This is a placeholder paragraph about how volunteers move into department and
              leadership roles, and what they take on when they do.
            </P>

            <Highlight>
              A second placeholder highlight line, ideally a volunteer statistic.
            </Highlight>

            <P>
              This is a placeholder paragraph about where our volunteers go afterwards and
              what they carry with them from the experience.
            </P>
          </ArticleSection>

          <ArticleSection title="Shaping better communities" id="communities">
            <P>
              This is placeholder text about what changes for a neighborhood when free STEM
              programming runs there consistently. It should cover the role our library and
              school partners play in making that possible.
            </P>
            <Figure
              src="/media/impact/communities/communities-01.png"
              caption="Placeholder caption for a photo from a community program."
            />

            <P>
              This is a placeholder paragraph about the regions we have reached and what we
              have learned about starting up somewhere new.
            </P>
          </ArticleSection>

          <ArticleSection title="Quarterly impact reports" id="reports">
            <P>
              This is placeholder text explaining what goes into a quarterly impact report
              and how we compile the figures. Three to four sentences.
            </P>
            <Note title="All reports">
              <ul className="space-y-1.5">
                {IMPACT_REPORTS.map((report, index) => (
                  <li key={report.label}>
                    <a
                      href={asset(report.path)}
                      target="_blank"
                      rel="noreferrer"
                      /* Alternates orange/blue down the list, matching the Big
                         Numbers and article highlights. */
                      className={`cursor-external flex items-start gap-1.5 underline underline-offset-2 transition-colors ${
                        index % 2 === 0
                          ? 'text-accent hover:text-accent-hover'
                          : 'text-accent-alt hover:text-accent-alt-hover'
                      }`}
                    >
                      <span className="mt-1 shrink-0">
                        <Icon name="document" size={13} />
                      </span>
                      {report.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Note>

            <P>
              This is a placeholder paragraph about how far back the reports go and what
              changed in how we counted things between the earliest ones and today.
            </P>
          </ArticleSection>
        </Article>
      </div>
    </div>
  )
}
