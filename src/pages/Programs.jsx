import { useEffect, useMemo, useState } from 'react'
import Papa from 'papaparse'
import PntMap from '../components/map/PntMap.jsx'
import SearchPanel from '../components/programs/SearchPanel.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import { getCourse } from '../data/courses.js'
import { DEFAULT_VIEW, REGION_VIEWS, VENUE_COORDINATES } from '../data/venueCoordinates.js'
import { asset } from '../lib/asset.js'
import { DATA_PATHS, FILTER_ANY, GRADES, ONLINE_REGION } from '../constants'

/**
 * PROGRAMS
 * ========
 * The one page that breaks the site's layout conventions: it is centered
 * rather than left-aligned, and modeled on the Google Flights landing page.
 *
 * Before the first search the map is frozen behind a scrim with the search
 * window centered over it. Searching unfreezes the map, docks the window to
 * the side, and plots the results.
 *
 * Programs are grouped by venue before plotting — several programs commonly
 * run at the same library, and stacking identical markers would make all but
 * the top one unclickable.
 *
 * Data comes from public/data/programs.csv, a generated stand-in for the real
 * database (see scripts/generate-programs-csv.mjs). Swapping in a real API
 * means changing this fetch, not the UI.
 */

/* Computed once at module load rather than during render — `new Date()` in a
   component body trips react-hooks/purity. */
const TODAY = new Date()

function toIsoDate(date) {
  return date.toISOString().slice(0, 10)
}

function addDays(date, days) {
  return new Date(date.getTime() + days * 86400000)
}

const TODAY_ISO = toIsoDate(TODAY)

const INITIAL_FILTERS = {
  startDate: TODAY_ISO,
  endDate: toIsoDate(addDays(TODAY, 30)),
  grade: FILTER_ANY,
  subjects: [],
  region: FILTER_ANY,
}

function matches(program, filters) {
  if (program.date < filters.startDate || program.date > filters.endDate) return false

  if (filters.grade !== FILTER_ANY) {
    const grade = Number(filters.grade)
    if (grade < program.minGrade || grade > program.maxGrade) return false
  }

  // An empty subject list means "Any" — see SearchPanel for why.
  if (filters.subjects.length > 0 && !filters.subjects.includes(program.subject)) return false

  if (filters.region !== FILTER_ANY && program.region !== filters.region) return false

  return true
}

/** Frames the map around whatever the search returned. */
function viewFor(markers, region) {
  if (region !== FILTER_ANY && REGION_VIEWS[region]) return REGION_VIEWS[region]
  if (markers.length === 0) return DEFAULT_VIEW

  const lats = markers.map((marker) => marker.position[0])
  const lngs = markers.map((marker) => marker.position[1])
  const spread = Math.max(
    Math.max(...lats) - Math.min(...lats),
    Math.max(...lngs) - Math.min(...lngs),
  )

  return {
    center: [
      (Math.min(...lats) + Math.max(...lats)) / 2,
      (Math.min(...lngs) + Math.max(...lngs)) / 2,
    ],
    zoom: spread > 60 ? 2 : spread > 20 ? 3 : spread > 5 ? 5 : spread > 1 ? 8 : 11,
  }
}

function gradeLabel(grade) {
  return grade === 0 ? 'K' : String(grade)
}

function DetailRow({ icon, children }) {
  return (
    <p className="flex items-start gap-1.5">
      <span className="mt-0.5 shrink-0 text-faint">
        <Icon name={icon} size={12} />
      </span>
      <span>{children}</span>
    </p>
  )
}

function VenuePopup({ venue, programs }) {
  return (
    <div className="max-h-64 w-64 overflow-y-auto p-3">
      <p className="font-display text-sm font-semibold text-heading">{venue}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-muted">{programs[0].address}</p>

      <ul className="mt-3 space-y-3">
        {programs.map((program) => {
          const course = getCourse(program.course)
          return (
            <li key={program.uid} className="border-t border-border pt-2 text-xs text-text">
              <p className="font-mono text-[11px] text-accent">[{program.course}]</p>
              <p className="mb-1.5 font-medium text-heading">{course?.title ?? 'Course'}</p>

              <div className="space-y-1 text-muted">
                <DetailRow icon="calendar">
                  {program.date} · {program.session}
                </DetailRow>
                <DetailRow icon="clock">
                  {program.startTime} – {program.endTime}
                </DetailRow>
                <DetailRow icon="users">
                  Grades {gradeLabel(program.minGrade)}–{gradeLabel(program.maxGrade)}
                </DetailRow>
                <DetailRow icon="globe">{program.region}</DetailRow>
              </div>

              <a
                href={program.signupLink}
                target="_blank"
                rel="noreferrer"
                className="link-external mt-1.5 inline-block text-xs"
              >
                Sign up
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function Programs() {
  const [programs, setPrograms] = useState([])
  const [loadError, setLoadError] = useState(false)
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [applied, setApplied] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    fetch(asset(DATA_PATHS.programsCsv), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`programs.csv returned ${response.status}`)
        return response.text()
      })
      .then((text) => {
        const parsed = Papa.parse(text, { header: true, skipEmptyLines: true })
        setPrograms(
          parsed.data.map((row) => ({
            uid: row.UID,
            date: row.Date,
            course: row.Course,
            // The leading digit of a course code is its subject id.
            subject: Number(row.Course.split('.')[0]),
            minGrade: Number(row['Minimum Grade']),
            maxGrade: Number(row['Maximum Grade']),
            session: row.Session,
            startTime: row['Start Time'],
            endTime: row['End Time'],
            location: row.Location,
            address: row.Address,
            region: row.Region,
            signupLink: row['Signup Link'],
          })),
        )
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setLoadError(true)
      })

    return () => controller.abort()
  }, [])

  const results = useMemo(
    () => (applied ? programs.filter((program) => matches(program, applied)) : []),
    [programs, applied],
  )

  /* One marker per venue, carrying every program running there. */
  const markers = useMemo(() => {
    const byVenue = new Map()

    for (const program of results) {
      const position = VENUE_COORDINATES[program.location]
      if (!position) continue // online, or a venue with no coordinates yet
      if (!byVenue.has(program.location)) byVenue.set(program.location, [])
      byVenue.get(program.location).push(program)
    }

    return [...byVenue.entries()].map(([venue, venuePrograms]) => ({
      id: venue,
      position: VENUE_COORDINATES[venue],
      tone: 'accent',
      popup: <VenuePopup venue={venue} programs={venuePrograms} />,
    }))
  }, [results])

  const view = useMemo(
    () => (applied ? viewFor(markers, applied.region) : DEFAULT_VIEW),
    [markers, applied],
  )

  const hasPastDates = filters.startDate < TODAY_ISO
  const onlineCount = results.filter((program) => program.region === ONLINE_REGION).length
  const searched = applied !== null

  const gradeSummary =
    applied && applied.grade !== FILTER_ANY
      ? GRADES.find((entry) => entry.grade === Number(applied.grade))?.label
      : 'Any grade'

  return (
    <div className="text-center">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Find a program
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-muted">
        Every upcoming Project NexTech program, free to attend. Search by date, grade,
        subject, and region.
      </p>

      <div className="relative mt-8 h-[640px] overflow-hidden rounded-md border border-border">
        <PntMap
          markers={markers}
          center={view.center}
          zoom={view.zoom}
          interactive={searched}
          /* Clears the docked search panel on the left. */
          popupPadTopLeft={searched ? [320, 24] : [24, 24]}
        />

        {!searched && (
          /* Pre-search: the map is visible but frozen behind a scrim, with the
             window centered over it. */
          <div className="absolute inset-0 z-[500] flex items-center justify-center bg-bg/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-md border border-border bg-surface p-6 shadow-2xl">
              <SearchPanel
                filters={filters}
                onChange={setFilters}
                onSearch={() => setApplied(filters)}
                hasPastDates={hasPastDates}
              />
            </div>
          </div>
        )}

        {searched && (
          /* Post-search: the window docks to the side so the map is usable. */
          <div className="absolute inset-x-3 top-3 z-[500] max-h-[calc(100%-1.5rem)] overflow-y-auto rounded-md border border-border bg-surface/95 p-4 shadow-2xl backdrop-blur sm:inset-x-auto sm:left-3 sm:w-[290px]">
            <SearchPanel
              compact
              filters={filters}
              onChange={setFilters}
              onSearch={() => setApplied(filters)}
              hasPastDates={hasPastDates}
            />
          </div>
        )}
      </div>

      {loadError && (
        <p className="mt-4 text-sm text-accent">
          Could not load the program list. Try refreshing the page.
        </p>
      )}

      {searched && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
          <span>
            <span className="font-display text-lg font-semibold text-accent">
              {results.length}
            </span>{' '}
            {results.length === 1 ? 'program' : 'programs'} found
          </span>
          <span className="text-faint">{gradeSummary}</span>
          {onlineCount > 0 && (
            <span className="text-faint">
              {onlineCount} online {onlineCount === 1 ? 'program is' : 'programs are'} not shown
              on the map
            </span>
          )}
          <Button size="sm" variant="ghost" onClick={() => setApplied(null)}>
            Start over
          </Button>
        </div>
      )}
    </div>
  )
}
