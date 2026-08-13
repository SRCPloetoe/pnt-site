import Article, {
  ArticleSection,
  Figure,
  Highlight,
  P,
  RailCarousel,
} from '../components/article/Article.jsx'
import Card from '../components/ui/Card.jsx'
import ImagePlaceholder from '../components/ui/ImagePlaceholder.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Wordmark from '../components/ui/Wordmark.jsx'
import { PARTNERS } from '../data/partners.js'
import { PARTNER_TIERS } from '../constants'

const ABOUT_CAROUSEL = [
  {
    heading: 'Placeholder heading',
    caption: 'A placeholder caption for the first photo in the About us carousel.',
  },
  {
    heading: 'Placeholder heading',
    caption: 'A placeholder caption for the second photo in the About us carousel.',
  },
  {
    heading: 'Placeholder heading',
    caption: 'A placeholder caption for the third photo in the About us carousel.',
  },
  {
    heading: 'Placeholder heading',
    caption: 'A placeholder caption for the fourth photo in the About us carousel.',
  },
  {
    heading: 'Placeholder heading',
    caption: 'A placeholder caption for the fifth photo in the About us carousel.',
  },
].map((item, index) => ({
  ...item,
  src: `/media/about/about-us/about-us-${String(index + 1).padStart(2, '0')}.png`,
}))

function PartnerCard({ partner }) {
  const tier = PARTNER_TIERS[partner.tier]

  return (
    <Card interactive className="flex h-full gap-4 p-4">
      <ImagePlaceholder src={partner.logo} ratio="1:1" className="w-20 shrink-0" alt="" />

      <div className="min-w-0">
        <h3 className="font-display font-semibold leading-snug">
          <a href={partner.url} target="_blank" rel="noreferrer" className="link-external">
            {partner.name}
          </a>
        </h3>
        <p className={`mt-0.5 text-sm ${tier.className} ${tier.bold ? 'font-semibold' : ''}`}>
          {tier.label}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">{partner.description}</p>
      </div>
    </Card>
  )
}

export default function About() {
  return (
    <div>
      <PageHeader
        title="What is Project NexTech?"
        subtitle="We teach STEM to students and do everything else needed to make that happen through an international student-led nonprofit."
      />

      <Article>
        <ArticleSection title="About us" id="about-us">
          <P>
            This is placeholder text introducing who we are and what we do. It should run four
            or five sentences and give a reader arriving cold a clear sense of the
            organization before they go any further. Describe the students we teach, the
            volunteers who teach them, and the scale we operate at today. Keep the tone plain
            and confident rather than promotional. Close with what makes the model unusual —
            that it is run end to end by students.
          </P>
          <RailCarousel items={ABOUT_CAROUSEL} />
        </ArticleSection>

        <ArticleSection title="History" id="history">
          <P>
            This is placeholder text for the opening of our history, covering the founding of{' '}
            <Wordmark /> and the very first program we ever ran. It should say who started the
            organization, where, and what problem they were trying to solve. Three to six
            sentences is the right length for each paragraph in this section.
          </P>
          <Figure
            src="/media/about/history/history-01.png"
            caption="Placeholder caption for a photo of the first Project NexTech program ever run."
          />

          <P>
            This is a placeholder paragraph covering the earliest period of growth, when the
            organization moved from a single classroom to a recurring schedule of programs.
            Describe the first partnerships, the first volunteers who joined from outside the
            founding group, and what changed once programs ran regularly.
          </P>
          <Figure
            src="/media/about/history/history-02.png"
            caption="Placeholder caption for a photo from our earliest period of growth."
          />

          <Highlight>
            A placeholder highlight line marking a turning point in the organization&rsquo;s
            history.
          </Highlight>

          <P>
            This is a placeholder paragraph about expanding beyond San Diego, both to other
            cities in the United States and to programs run internationally. Cover how remote
            programs made that possible and which regions came first.
          </P>
          <Figure
            src="/media/about/history/history-03.png"
            caption="Placeholder caption for a photo from our first programs outside San Diego."
          />

          <P>
            This is a placeholder paragraph about formalizing the organization — incorporating
            as a nonprofit, establishing the Executive Committee and boards, and writing the
            Constitution that still governs how decisions get made.
          </P>
          <Figure
            src="/media/about/history/history-04.png"
            caption="Placeholder caption for a photo from the period when the organization formalized."
          />

          <Highlight>
            A second placeholder highlight line, drawn from somewhere later in this section.
          </Highlight>

          <P>
            This is a placeholder paragraph bringing the history up to the present day, and
            pointing at where the organization is heading next. It should end on the work
            still ahead rather than on past achievements.
          </P>
          <Figure
            src="/media/about/history/history-05.png"
            caption="Placeholder caption for a recent photo representing where the organization is today."
          />
        </ArticleSection>

        <ArticleSection title="Philosophy" id="philosophy">
          <P>
            This is placeholder text about how we think STEM should be taught. Cover why our
            programs are project-based and hands-on rather than lecture-driven, and what we
            think students actually retain from a single session. Three to five sentences.
          </P>

          <Highlight>
            A placeholder highlight line capturing the core of our teaching philosophy.
          </Highlight>

          <P>
            This is a placeholder paragraph about why the organization is run by students
            rather than adults, and what that changes about how our classes feel to the
            students attending them.
          </P>

          <P>
            This is a placeholder paragraph about access — why every program is free, what
            &ldquo;underserved&rdquo; means in practice for us, and how the partnerships
            described below make that possible.
          </P>
        </ArticleSection>
      </Article>

      <section className="mt-20">
        <SectionHeader>Our partners</SectionHeader>

        <Reveal
          as="ul"
          className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {PARTNERS.map((partner) => (
            <li key={partner.name}>
              <PartnerCard partner={partner} />
            </li>
          ))}
        </Reveal>
      </section>
    </div>
  )
}
