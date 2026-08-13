import Card from './Card.jsx'
import CountUp from './CountUp.jsx'

/**
 * One Big Number in a small, subtle card: the figure animates up in an accent
 * color, the label stays in normal text color. Prefixes and suffixes ($, +, k+)
 * are static so they don't animate alongside the digits.
 *
 * `index` drives the alternating orange/blue treatment across a row — callers
 * pass the position in the list rather than picking a color themselves, so a
 * reordered list re-alternates correctly.
 *
 * Used on Home (a subset) and Impact (all eight).
 */
export default function BigNumber({ number, index = 0, className = '' }) {
  const { value, prefix, suffix, decimals = 0, label } = number
  const color = index % 2 === 0 ? 'text-accent' : 'text-accent-alt'

  return (
    <Card className={`px-4 py-5 ${className}`}>
      <p
        className={`font-display text-4xl font-semibold tracking-tight sm:text-5xl ${color}`}
      >
        {prefix}
        <CountUp value={value} decimals={decimals} />
        {suffix}
      </p>
      <p className="mt-2 text-sm leading-snug text-muted">{label}</p>
    </Card>
  )
}
