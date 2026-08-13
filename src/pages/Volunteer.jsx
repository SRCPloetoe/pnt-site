import Article, {
  ArticleSection,
  Figure,
  Highlight,
  P,
  RailCarousel,
} from '../components/article/Article.jsx'
import DiscordWidget from '../components/volunteer/DiscordWidget.jsx'
import Icon from '../components/ui/Icon.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Wordmark from '../components/ui/Wordmark.jsx'
import { asset } from '../lib/asset.js'
import { DISCORD, MEDIA_LINKS } from '../constants'

/**
 * Pulls the video id out of whatever YouTube URL shape the constant holds, so
 * PNT can paste a normal watch/share link rather than an embed URL.
 */
function youtubeId(url) {
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)
  return match?.[1] ?? null
}

/**
 * Height of the Google Slides control bar. Fixed, not proportional.
 *
 * Measured rather than assumed: at a 1024px-wide iframe the deck was still
 * letterboxed by ~6px per side, which back-solves to a bar of ~37px. (Google's
 * own 1440x839 embed size implies 29px, which is wrong in practice.)
 *
 * Erring 1px high is deliberate — overshooting adds an invisible sliver of
 * vertical letterbox, whereas undershooting brings the black side bars back.
 */
const SLIDES_CONTROL_BAR_PX = 38

const CAROUSEL_IN_PERSON = [
  'Placeholder caption about teaching a class at a local library branch.',
  'Placeholder caption about setting up materials before students arrive.',
  'Placeholder caption about mentoring a robotics team after school.',
  'Placeholder caption about running a booth at a community event.',
].map((caption, index) => ({
  src: `/media/volunteer/in-person/in-person-${String(index + 1).padStart(2, '0')}.png`,
  caption,
}))

const CAROUSEL_ONLINE = [
  'Placeholder caption about writing curriculum for a new course.',
  'Placeholder caption about teaching an online session to students abroad.',
  'Placeholder caption about designing graphics for social media.',
  'Placeholder caption about building tools for the software department.',
].map((caption, index) => ({
  src: `/media/volunteer/online/online-${String(index + 1).padStart(2, '0')}.png`,
  caption,
}))

export default function Volunteer() {
  const videoId = youtubeId(MEDIA_LINKS.volunteerInfoVideo)

  return (
    <div>
      <PageHeader
        title="Become a volunteer"
        subtitle={
          <>
            Join the global community of students who run <Wordmark />
          </>
        }
      />

      <section>
        <SectionHeader>Watch the video</SectionHeader>
        <div className="mx-auto mt-8 max-w-5xl">
          {videoId ? (
            /* Muted is required — browsers block autoplay with sound. */
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1`}
              title="Volunteer information video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full rounded-sm border border-border bg-surface-sunken"
            />
          ) : (
            <p className="rounded-sm border border-dashed border-border-strong p-6 text-center text-sm text-muted">
              Could not read a video id from{' '}
              <code className="font-mono text-xs">MEDIA_LINKS.volunteerInfoVideo</code>.
            </p>
          )}
        </div>
      </section>

      <section className="mt-16">
        <SectionHeader>Join our Discord server</SectionHeader>

        <div className="mx-auto mt-8 grid max-w-4xl items-center gap-10 sm:grid-cols-2">
          <DiscordWidget />

          <div className="text-center">
            <a
              href={DISCORD.invite}
              target="_blank"
              rel="noreferrer"
              aria-label="Join the Project NexTech Discord server"
              className="relative inline-block text-discord transition-opacity hover:opacity-80"
            >
              <Icon name="discord" size={120} />
              {/* Redirect cursor glyph as a static affordance. It stays PNT
                  blue while the logo itself keeps Discord's own blurple. */}
              <img
                src={asset('/cursors/link-external.svg')}
                alt=""
                width="40"
                height="40"
                className="pointer-events-none absolute -bottom-1 -right-3"
              />
            </a>

            <p className="mt-5 text-base leading-relaxed text-muted">
              We run nearly all of our operations through Discord. Join at{' '}
              <a
                href={DISCORD.invite}
                target="_blank"
                rel="noreferrer"
                className="link-external"
              >
                {DISCORD.vanity}
              </a>{' '}
              or by clicking the logo above.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-16">
        <Article>
          <ArticleSection title="Why volunteer" id="why-volunteer">
            <P>
              This is placeholder text about what volunteers get out of running programs with{' '}
              <Wordmark />. It should run three to five sentences and be honest about the
              time commitment as well as the payoff.
            </P>
            <ul className="ml-5 list-disc space-y-1 text-text marker:text-accent">
              <li>Placeholder bullet about teaching experience.</li>
              <li>Placeholder bullet about verified volunteer hours.</li>
              <li>Placeholder bullet about leadership opportunities.</li>
              <li>Placeholder bullet about joining a global community of students.</li>
            </ul>
            <Highlight>
              A placeholder highlight line about why students keep volunteering.
            </Highlight>
            <Figure
              src="/media/volunteer/why-volunteer/why-volunteer-01.png"
              caption="Placeholder caption for a photo of volunteers running a program."
            />

            <P>
              This is a placeholder closing paragraph for this section, pointing at the two
              ways to contribute described below.
            </P>
          </ArticleSection>

          <ArticleSection title="Ways to contribute in person" id="in-person">
            <P>
              This is placeholder text about teaching programs in person at libraries,
              schools, and community spaces. Two to three sentences.
            </P>
            <RailCarousel items={CAROUSEL_IN_PERSON} />

            <Highlight>A placeholder highlight line about in-person teaching.</Highlight>

            <P>
              This is a placeholder paragraph about assisting rather than leading a class,
              which is how most volunteers start out.
            </P>

            <Highlight>A second placeholder highlight line about in-person work.</Highlight>

            <P>
              This is a placeholder paragraph about helping run events, prepare materials,
              and set up venues before a program begins.
            </P>
          </ArticleSection>

          <ArticleSection title="Ways to contribute online" id="online">
            <P>
              This is placeholder text about the departments that operate entirely online —
              curriculum, social media, business, communications, and software.
            </P>
            <RailCarousel items={CAROUSEL_ONLINE} />

            <Highlight>A placeholder highlight line about remote contribution.</Highlight>

            <P>
              This is a placeholder paragraph about writing and reviewing curriculum for the
              courses other volunteers teach.
            </P>

            <P>
              This is a placeholder paragraph about teaching programs online to students in
              regions where we have no in-person presence.
            </P>

            <Highlight>A second placeholder highlight line about online work.</Highlight>

            <P>
              This is a placeholder paragraph about building and maintaining the tools the
              organization runs on, including this website.
            </P>
          </ArticleSection>
        </Article>
      </div>

      <section className="mt-16">
        <SectionHeader>Slideshow for prospective volunteers</SectionHeader>
        <div className="mx-auto mt-8 max-w-5xl">
          {/* A Slides embed is a 16:9 deck PLUS a control bar, and that bar is
              a FIXED pixel height — it does not scale with the iframe. So a
              plain aspect ratio (even Google's own 1440x839) leaves the deck
              slightly letterboxed with black bars either side at any other
              width. Reserving 16:9 for the deck and adding the bar's height as
              a constant makes the deck fill the width exactly.

              padding-bottom percentages resolve against the container's WIDTH,
              which is what makes this work. */}
          <div
            className="relative w-full"
            style={{ paddingBottom: `calc(56.25% + ${SLIDES_CONTROL_BAR_PX}px)` }}
          >
            <iframe
              src={MEDIA_LINKS.volunteerSlidesEmbed}
              title="Slideshow for prospective volunteers"
              allowFullScreen
              className="absolute inset-0 h-full w-full rounded-sm border border-border bg-surface-sunken"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
