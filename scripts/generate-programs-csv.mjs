/**
 * Generates the dummy program database at public/data/programs.csv.
 *
 * Run with:  node scripts/generate-programs-csv.mjs
 *
 * This is a STAND-IN for the real program database. The Programs page reads
 * the CSV at runtime, so swapping in a real export (or an API) later means
 * changing the fetch, not the UI.
 *
 * Output is deterministic: a seeded PRNG means re-running produces byte-identical
 * output, so the committed CSV stays diffable and nobody gets a spurious
 * 300-row change. Bump SEED only if you actually want a different dataset.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const SEED = 20260813
const TARGET_ROWS = 300
const START_DATE = new Date(Date.UTC(2025, 0, 1))
const END_DATE = new Date(Date.UTC(2027, 11, 31))

const root = resolve(process.argv[2] ?? '.')
const { COURSES } = await import(
  pathToFileURL(resolve(root, 'src/data/courses.js')).href
)
const { LOCATIONS, SESSIONS } = await import(
  pathToFileURL(resolve(root, 'src/constants/index.js')).href
)

/* ----------------------------------------------------------- deterministic RNG */

/** mulberry32 — small, fast, and stable across Node versions. */
function makeRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const random = makeRandom(SEED)
const pick = (list) => list[Math.floor(random() * list.length)]
const between = (min, max) => min + Math.floor(random() * (max - min + 1))

/** UUID v4 shape, drawn from the seeded RNG so it stays reproducible. */
function uuid() {
  const hex = '0123456789abcdef'
  let out = ''
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) out += '-'
    else if (i === 14) out += '4'
    else if (i === 19) out += hex[(Math.floor(random() * 16) & 0x3) | 0x8]
    else out += hex[Math.floor(random() * 16)]
  }
  return out
}

/* ------------------------------------------------------------------ formatting */

const pad = (n) => String(n).padStart(2, '0')

function formatDate(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

/** Minutes since midnight → "HH:MM" on a 24-hour clock. */
function formatTime(minutes) {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

/** Wraps a field in quotes when it contains a comma or a quote. */
function csvField(value) {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/* ----------------------------------------------------------------- generation */

const dayRange = Math.round((END_DATE - START_DATE) / 86400000)
const venues = LOCATIONS.filter((location) => !location.online)
const onlineVenue = LOCATIONS.find((location) => location.online)

const rows = []

for (let i = 0; i < TARGET_ROWS; i++) {
  const course = pick(COURSES)

  // Roughly one program in eight runs online.
  const isOnline = random() < 0.125
  const venue = isOnline ? onlineVenue : pick(venues)

  const date = new Date(START_DATE.getTime() + between(0, dayRange) * 86400000)

  // Programs start between 09:00 and 17:00 on a 15-minute grid, and run
  // 1-3 hours, also on a 15-minute grid.
  const startMinutes = 9 * 60 + between(0, 32) * 15
  const durationMinutes = between(4, 12) * 15

  rows.push({
    Date: formatDate(date),
    Course: course.code,
    'Minimum Grade': course.gradeOk[0],
    'Maximum Grade': course.gradeOk[1],
    Session: pick(SESSIONS),
    'Start Time': formatTime(startMinutes),
    'End Time': formatTime(startMinutes + durationMinutes),
    Location: venue.name,
    Address: venue.address,
    // Online programs have no region; the Programs page treats that as its own
    // filter case rather than assigning them to a city.
    Region: venue.region ?? 'Online',
    'Signup Link': `https://projectnextech.org/signup/${uuid().slice(0, 8)}`,
    UID: uuid(),
  })
}

// Chronological order, so the raw file is readable and diffs stay local.
rows.sort((a, b) => (a.Date < b.Date ? -1 : a.Date > b.Date ? 1 : 0))

const headers = Object.keys(rows[0])
const csv = [
  headers.join(','),
  ...rows.map((row) => headers.map((header) => csvField(row[header])).join(',')),
].join('\n')

const outPath = resolve(root, 'public/data/programs.csv')
mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, `${csv}\n`)

console.log(`wrote ${rows.length} programs to ${outPath}`)
