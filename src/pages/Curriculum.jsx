import { useEffect, useState } from 'react'
import GradeRange from '../components/curriculum/GradeRange.jsx'
import Card from '../components/ui/Card.jsx'
import Carousel from '../components/ui/Carousel.jsx'
import Icon from '../components/ui/Icon.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import Tag from '../components/ui/Tag.jsx'
import { COURSES, courseMediaDir, normalizeMaterial } from '../data/courses.js'
import { MATERIAL_ICONS, SUBJECTS } from '../constants'

const SHOTS_PER_CARD = 5

function carouselItems(course) {
  const dir = courseMediaDir(course)
  return Array.from({ length: SHOTS_PER_CARD }, (_, index) => ({
    src: `${dir}/shot-${String(index + 1).padStart(2, '0')}.png`,
    alt: '',
  }))
}

/**
 * The two info-icon variants the brief specifies, distinguished by color and
 * by the message they carry. Driven entirely by `course.sequential`.
 */
function SequenceInfo({ sequential }) {
  const text = sequential
    ? 'The sessions of this curriculum must be run sequentially.'
    : 'Each session of this curriculum can be run independently.'

  return (
    <span className="group/info relative inline-flex shrink-0">
      <button
        type="button"
        aria-label={text}
        className={sequential ? 'text-accent' : 'text-accent-alt'}
      >
        <Icon name="info" size={16} />
      </button>

      {/* Anchored to the right so it can't spill past the card edge. */}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 w-56 rounded-sm border border-border-strong bg-surface-raised p-2 text-xs leading-relaxed text-text opacity-0 shadow-xl transition-opacity group-hover/info:opacity-100 group-focus-within/info:opacity-100"
      >
        {text}
      </span>
    </span>
  )
}

function CourseCard({ course }) {
  return (
    <Card interactive className="flex h-full flex-col p-4">
      <Carousel items={carouselItems(course)} ratio="16:9" showCaptions={false} />

      {/* Code, badges, and the info icon share one row — badges shrink to fit
          and go bold to stay legible at that size. */}
      <div className="mt-4 flex items-center gap-2">
        <p className="shrink-0 font-mono text-xs text-faint">[{course.code}]</p>

        <div className="flex min-w-0 flex-wrap gap-1">
          {course.tags.map((tag) => (
            <Tag key={tag} tone="accent" size="xs">
              {tag}
            </Tag>
          ))}
        </div>

        <span className="ml-auto flex shrink-0">
          <SequenceInfo sequential={course.sequential} />
        </span>
      </div>

      <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug">{course.title}</h3>

      <div className="mt-5">
        <GradeRange ideal={course.gradeIdeal} ok={course.gradeOk} />
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {course.materials.map((material) => {
          const { label, optional } = normalizeMaterial(material)
          return (
            <Tag key={label} icon={MATERIAL_ICONS[label] ?? 'tag'} tone={optional ? 'quiet' : 'neutral'}>
              {label}
              {optional && ' (optional)'}
            </Tag>
          )
        })}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted">{course.description}</p>
    </Card>
  )
}

const CYCLE_MS = 10000
const PAUSE_AFTER_CLICK_MS = 30000

export default function Curriculum() {
  // A different subject leads each visit, per the brief. Chosen once on mount.
  const [subjectId, setSubjectId] = useState(
    () => SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)].id,
  )
  /**
   * `paused` lengthens the next interval after a manual click; `nonce` exists
   * so every click produces a fresh object identity, which restarts the timer
   * below even when the clicked subject is the one already showing.
   *
   * A timestamp would read more naturally here, but `Date.now()` in a
   * component body trips `react-hooks/purity` — a counter is equivalent and
   * pure.
   */
  const [cycle, setCycle] = useState({ paused: false, nonce: 0 })

  useEffect(() => {
    const id = setTimeout(
      () => {
        setSubjectId((current) => {
          const position = SUBJECTS.findIndex((subject) => subject.id === current)
          return SUBJECTS[(position + 1) % SUBJECTS.length].id
        })
        setCycle((current) => ({ paused: false, nonce: current.nonce + 1 }))
      },
      cycle.paused ? PAUSE_AFTER_CLICK_MS : CYCLE_MS,
    )

    return () => clearTimeout(id)
  }, [subjectId, cycle])

  const selectSubject = (id) => {
    setSubjectId(id)
    setCycle((current) => ({ paused: true, nonce: current.nonce + 1 }))
  }

  const courses = COURSES.filter((course) => course.subject === subjectId)

  return (
    <div>
      <PageHeader
        title="Curriculum"
        subtitle="Every course we teach, with the grade ranges and materials each one needs. This is placeholder subtitle text for program hosts choosing what to run."
      />

      <div
        role="tablist"
        aria-label="Subject"
        className="flex flex-wrap gap-1 rounded-md border border-border bg-surface p-1"
      >
        {SUBJECTS.map((subject, index) => {
          const isActive = subject.id === subjectId
          // Subjects alternate orange/blue down the row.
          const isBlue = index % 2 === 1

          return (
            <button
              key={subject.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => selectSubject(subject.id)}
              className={[
                'flex-1 whitespace-nowrap rounded-sm px-3 py-2 text-sm transition-colors',
                'underline-offset-[6px] decoration-2',
                isActive
                  ? isBlue
                    ? 'bg-accent-alt-wash text-accent-alt underline decoration-accent-alt/70'
                    : 'bg-accent-wash text-accent underline decoration-accent/70'
                  : isBlue
                    ? 'text-accent-alt/70 hover:bg-surface-raised hover:text-accent-alt'
                    : 'text-accent/70 hover:bg-surface-raised hover:text-accent',
              ].join(' ')}
            >
              {subject.label}
            </button>
          )
        })}
      </div>

      {/* Keyed on the subject so switching tabs replays the reveal, which
          makes the swap read as intentional rather than as a flicker. */}
      <Reveal
        key={subjectId}
        as="ul"
        className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {courses.map((course) => (
          <li key={course.code}>
            <CourseCard course={course} />
          </li>
        ))}
      </Reveal>
    </div>
  )
}
