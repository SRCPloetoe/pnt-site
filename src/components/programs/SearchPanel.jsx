import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import { FILTER_ANY, GRADES, ONLINE_REGION, REGIONS, SUBJECTS } from '../../constants'

/**
 * The four filters and the Search button.
 *
 * Rendered twice over the page's lifetime in two shapes: large and centered
 * over a frozen map before the first search, then compact and docked to the
 * side once results exist. `compact` switches between them.
 */

function Field({ label, children }) {
  return (
    <label className="block text-left">
      <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wide text-faint">
        {label}
      </span>
      {children}
    </label>
  )
}

const inputClass =
  'w-full rounded-sm border border-border bg-surface-sunken px-2.5 py-2 text-sm text-text ' +
  'focus:border-accent focus:outline-none'

export default function SearchPanel({
  filters,
  onChange,
  onSearch,
  hasPastDates,
  compact = false,
}) {
  const { startDate, endDate, grade, subjects, region } = filters

  /**
   * "Any" is a derived state, not a stored one: it means "no specific subset".
   * Selecting every subject is the same thing as selecting none, so both
   * collapse back to Any.
   */
  const anySubjects = subjects.length === 0 || subjects.length === SUBJECTS.length

  const toggleSubject = (id) => {
    const next = subjects.includes(id)
      ? subjects.filter((value) => value !== id)
      : [...subjects, id]

    onChange({ ...filters, subjects: next.length === SUBJECTS.length ? [] : next })
  }

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      <div className={compact ? 'space-y-3' : 'grid gap-4 sm:grid-cols-2'}>
        <Field label="Start date">
          <input
            type="date"
            value={startDate}
            onChange={(event) => onChange({ ...filters, startDate: event.target.value })}
            className={inputClass}
          />
        </Field>

        <Field label="End date">
          <input
            type="date"
            value={endDate}
            onChange={(event) => onChange({ ...filters, endDate: event.target.value })}
            className={inputClass}
          />
        </Field>
      </div>

      {hasPastDates && (
        <p className="flex items-start gap-1.5 text-left text-xs text-accent">
          <span className="mt-0.5 shrink-0">
            <Icon name="info" size={13} />
          </span>
          Your date range includes dates in the past.
        </p>
      )}

      <Field label="Student grade">
        <select
          value={grade}
          onChange={(event) => onChange({ ...filters, grade: event.target.value })}
          className={inputClass}
        >
          <option value={FILTER_ANY}>Any</option>
          {GRADES.map((entry) => (
            <option key={entry.grade} value={entry.grade}>
              {entry.label} / {entry.ages} years old
            </option>
          ))}
        </select>
      </Field>

      <Field label="Subject">
        <div className={compact ? 'space-y-1.5' : 'grid gap-1.5 sm:grid-cols-2'}>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-text">
            <input
              type="checkbox"
              checked={anySubjects}
              onChange={() => onChange({ ...filters, subjects: [] })}
              className="accent-[var(--accent)]"
            />
            Any
          </label>

          {SUBJECTS.map((subject) => (
            <label
              key={subject.id}
              className="flex cursor-pointer items-center gap-2 text-sm text-text"
            >
              <input
                type="checkbox"
                checked={!anySubjects && subjects.includes(subject.id)}
                onChange={() => toggleSubject(subject.id)}
                className="accent-[var(--accent)]"
              />
              {subject.label}
            </label>
          ))}
        </div>
      </Field>

      <Field label="Region">
        <select
          value={region}
          onChange={(event) => onChange({ ...filters, region: event.target.value })}
          className={inputClass}
        >
          <option value={FILTER_ANY}>Any</option>
          {REGIONS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          <option value={ONLINE_REGION}>{ONLINE_REGION}</option>
        </select>
      </Field>

      <Button variant="primary" onClick={onSearch} className="w-full" size={compact ? 'sm' : 'md'}>
        Search
      </Button>
    </div>
  )
}
