import { SCHOOL_TRANSITIONS } from '../../constants'

/**
 * The K-12 grade number-line on a Curriculum card.
 *
 * All four bounds sit on ONE label row, which is only possible because the
 * data guarantees four strictly distinct values ordered
 * `okLow < idealLow < idealHigh < okHigh` — see the range rules in
 * src/data/courses.js. Below that row the orange ideal bar sits directly on
 * top of the blue OK bar, edges touching, over a faint baseline.
 *
 * The gray K and 12 extents share that same row. When the OK range actually
 * reaches K or 12 its blue label *replaces* the gray one rather than stacking
 * on top of it.
 *
 * Labels are anchored, not centered: lows align to the left of their position
 * and highs to the right, so nothing clips past either end of the track.
 */

const MIN_GRADE = 0
const MAX_GRADE = 12

/* Vertical layout, in px. One label row keeps this compact. */
const LABEL_TOP = 0
const IDEAL_BAR_TOP = 14
const BAR_HEIGHT = 5
const OK_BAR_TOP = IDEAL_BAR_TOP + BAR_HEIGHT
const BASELINE_TOP = OK_BAR_TOP + BAR_HEIGHT
const TRANSITION_HEIGHT = BASELINE_TOP + 2
const TRACK_HEIGHT = BASELINE_TOP + 1

const percent = (grade) => ((grade - MIN_GRADE) / (MAX_GRADE - MIN_GRADE)) * 100
const gradeLabel = (grade) => (grade === 0 ? 'K' : String(grade))

function Label({ grade, colorClass, align }) {
  return (
    <span
      className={`absolute font-mono text-[10px] leading-none ${colorClass} ${
        align === 'right' ? '-translate-x-full' : ''
      }`}
      style={{ top: LABEL_TOP, left: `${percent(grade)}%` }}
    >
      {gradeLabel(grade)}
    </span>
  )
}

function Bar({ range, top, colorClass }) {
  const [start, end] = range
  const left = percent(start)
  const width = Math.max(percent(end) - left, 1.5)

  return (
    <div
      className={`absolute rounded-xs ${colorClass}`}
      style={{ top, left: `${left}%`, width: `${width}%`, height: BAR_HEIGHT }}
    />
  )
}

export default function GradeRange({ ideal, ok }) {
  const [okLow, okHigh] = ok
  const [idealLow, idealHigh] = ideal

  // The gray extents give way when a blue bound already occupies that spot.
  const showGrayK = okLow !== MIN_GRADE
  const showGrayMax = okHigh !== MAX_GRADE

  return (
    <div className="select-none">
      <div className="relative" style={{ height: TRACK_HEIGHT }}>
        {SCHOOL_TRANSITIONS.map((transition) => (
          <span
            key={transition.after}
            title={transition.label}
            className="absolute top-0 w-px bg-border-strong"
            style={{ left: `${percent(transition.after + 0.5)}%`, height: TRANSITION_HEIGHT }}
          />
        ))}

        {showGrayK && <Label grade={MIN_GRADE} colorClass="text-faint" align="left" />}
        {showGrayMax && <Label grade={MAX_GRADE} colorClass="text-faint" align="right" />}

        <Label grade={okLow} colorClass="text-accent-alt" align="left" />
        <Label grade={idealLow} colorClass="text-accent" align="left" />
        <Label grade={idealHigh} colorClass="text-accent" align="right" />
        <Label grade={okHigh} colorClass="text-accent-alt" align="right" />

        <Bar range={ideal} top={IDEAL_BAR_TOP} colorClass="bg-accent" />
        <Bar range={ok} top={OK_BAR_TOP} colorClass="bg-accent-alt" />

        <span className="absolute inset-x-0 h-px bg-border" style={{ top: BASELINE_TOP }} />
      </div>

      <p className="mt-3 font-mono text-[11px]">
        <span className="text-accent">
          Grades {gradeLabel(idealLow)}-{gradeLabel(idealHigh)} ideal
        </span>
        <span className="text-faint">, </span>
        <span className="text-accent-alt">
          Grades {gradeLabel(okLow)}-{gradeLabel(okHigh)} OK
        </span>
      </p>
    </div>
  )
}
