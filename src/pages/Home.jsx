import RotatingTagline from '../components/home/RotatingTagline.jsx'
import BigNumber from '../components/ui/BigNumber.jsx'
import Button from '../components/ui/Button.jsx'
import Carousel from '../components/ui/Carousel.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import Wordmark from '../components/ui/Wordmark.jsx'
import { useSite } from '../context/siteContext.js'
import { BIG_NUMBERS, HOME_CTAS } from '../constants'

/**
 * Captions live here rather than in filenames so they can be edited without
 * renaming media. Drop files into public/media/home/carousel/ to fill these.
 */
const CAROUSEL = [
  'A placeholder caption for a photo from one of our library programs.',
  'A placeholder caption showing students building during a maker space workshop.',
  'A placeholder caption from a robotics mentoring session.',
  'A placeholder caption showing volunteers preparing materials before a class.',
  'A placeholder caption from a programming course in progress.',
  'A placeholder caption showing a student presenting a science fair project.',
  'A placeholder caption from a physics demonstration.',
  'A placeholder caption showing an international program run online.',
  'A placeholder caption from a natural sciences experiment.',
  'A placeholder caption showing our volunteers at a community event.',
  'A placeholder caption from a partner-hosted program.',
  'A placeholder caption showing students at the end of a course.',
].map((caption, index) => ({
  src: `/media/home/carousel/home-carousel-${String(index + 1).padStart(2, '0')}.png`,
  caption,
}))

export default function Home() {
  const { openContact } = useSite()
  const homeNumbers = BIG_NUMBERS.filter((number) => number.onHome)

  return (
    <div className="space-y-16">
      <section>
        <RotatingTagline />
        <p className="mt-4 text-lg text-muted">
          <Wordmark className="text-heading" /> is a student-led nonprofit organization
        </p>
      </section>

      {/* Capped rather than full-bleed: at the container's full width a 16:9
          frame is tall enough to push the CTAs and Big Numbers off-screen. */}
      <Reveal as="section" className="mx-auto max-w-[900px] text-center">
        <Carousel items={CAROUSEL} ratio="16:9" />
      </Reveal>

      <Reveal as="section">
        <ul className="flex flex-wrap gap-3">
          {HOME_CTAS.map((cta) => (
            <li key={cta.label}>
              {cta.to ? (
                <Button to={cta.to} variant={cta.to === '/programs' ? 'primary' : 'secondary'}>
                  {cta.label}
                </Button>
              ) : (
                /* "Host a program" opens the Contact popup rather than routing. */
                <Button onClick={openContact}>{cta.label}</Button>
              )}
            </li>
          ))}
        </ul>
      </Reveal>

      <section>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {homeNumbers.map((number, index) => (
            /* Staggered so the row assembles left to right. */
            <Reveal as="li" key={number.key} delay={index * 70}>
              <BigNumber number={number} index={index} />
            </Reveal>
          ))}
        </ul>
      </section>
    </div>
  )
}
