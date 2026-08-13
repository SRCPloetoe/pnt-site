import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react'
import Carousel from '../ui/Carousel.jsx'
import ImagePlaceholder from '../ui/ImagePlaceholder.jsx'

/**
 * ARTICLE FORMATTING
 * ==================
 * The layout the brief calls "article formatting": a wide left column of prose
 * with a narrow right rail holding images and notes, where each rail item sits
 * at the vertical position of the text it was authored next to.
 *
 * AUTHORING
 * ---------
 *   <Article>
 *     <ArticleSection title="History">
 *       <P>First paragraph…</P>
 *       <Figure src="/media/about/history/history-01.jpg" caption="…" />
 *       <P>Second paragraph…</P>
 *       <Highlight>A pulled quote.</Highlight>
 *     </ArticleSection>
 *   </Article>
 *
 * Body blocks (<P>, <Highlight>, anything else) flow down the left column.
 * Rail blocks (<Figure>, <Note>, <RailCarousel>) carry a static `.rail = true`
 * and jump to the right column, anchored to the top of the run of body blocks
 * they follow.
 *
 * HOW THE ANCHORING WORKS
 * -----------------------
 * Children are partitioned into groups — "some body blocks plus the one rail
 * block that followed them" — and each group becomes a grid row.
 *
 * The naive version, letting the grid size each row, makes a tall image
 * stretch its row and punch a gap into the prose. So at >=lg the rail cell is
 * collapsed to zero height and its contents are absolutely positioned: row
 * heights are then driven purely by the prose, and the left column never gaps.
 *
 * The cost is that rail items can overlap when two are anchored close
 * together, so `useRailLayout` measures them after paint and pushes each one
 * down just far enough to clear the previous. A rail item ends up "at its
 * anchor, or as close below it as will fit".
 *
 * Below lg everything collapses to one column and rail blocks render inline in
 * authoring order — the weave the brief asks for on mobile.
 */

const RAIL_WIDTH = 300
const RAIL_GAP = 32
const DESKTOP_QUERY = '(min-width: 1024px)'

/* ------------------------------------------------------------------ layout */

function useRailLayout(containerRef, railCount) {
  const railRefs = useRef([])

  const layout = useCallback(() => {
    const container = containerRef.current
    if (!container) return

    const rails = railRefs.current.filter(Boolean)

    if (!window.matchMedia(DESKTOP_QUERY).matches) {
      for (const rail of rails) rail.style.transform = ''
      container.style.minHeight = ''
      return
    }

    let previousBottom = -Infinity
    let lowest = 0

    for (const rail of rails) {
      // The rail cell is a zero-height grid item, so its offsetTop is the top
      // of the row it anchors to. The grid container is `relative`, making it
      // the offsetParent, so every measurement shares one coordinate space.
      const anchorTop = rail.parentElement.offsetTop
      const top = Math.max(anchorTop, previousBottom + RAIL_GAP)

      rail.style.transform = top === anchorTop ? '' : `translateY(${top - anchorTop}px)`

      previousBottom = top + rail.offsetHeight
      lowest = Math.max(lowest, previousBottom)
    }

    // Stop a trailing rail item from spilling into whatever follows.
    container.style.minHeight = lowest ? `${lowest}px` : ''
  }, [containerRef])

  useLayoutEffect(() => {
    layout()

    const container = containerRef.current
    if (!container) return undefined

    // Prose reflow, image loads, and font swaps all change the geometry.
    const observer = new ResizeObserver(layout)
    observer.observe(container)
    for (const rail of railRefs.current.filter(Boolean)) observer.observe(rail)

    const media = window.matchMedia(DESKTOP_QUERY)
    media.addEventListener('change', layout)

    return () => {
      observer.disconnect()
      media.removeEventListener('change', layout)
    }
    // railCount re-attaches the observers when the section's content changes.
  }, [containerRef, layout, railCount])

  useEffect(() => {
    // Late webfont application shifts prose height after observers are wired.
    document.fonts?.ready?.then(layout).catch(() => {})
  }, [layout])

  return railRefs
}

/* ------------------------------------------------------------- body blocks */

export function P({ children, className = '' }) {
  return <p className={`leading-[1.75] text-text ${className}`}>{children}</p>
}

/**
 * Centered pull quote or statistic inside the prose column.
 *
 * `tone` is injected automatically by ArticleSection, which alternates
 * orange/blue down the section — authors never set it by hand, so inserting or
 * removing a highlight can't leave the sequence wrong.
 */
export function Highlight({ children, cite, tone = 'accent', className = '' }) {
  const color = tone === 'alt' ? 'text-accent-alt' : 'text-accent'

  return (
    <figure className={`px-4 text-center ${className}`}>
      <blockquote className={`font-display text-lg leading-snug ${color}`}>{children}</blockquote>
      {cite && (
        <figcaption className="mt-2 font-mono text-[11px] uppercase tracking-wide text-faint">
          {cite}
        </figcaption>
      )}
    </figure>
  )
}
Highlight.isHighlight = true

/* ------------------------------------------------------------- rail blocks */

export function Figure({ src, caption, heading, alt, ratio = '4:3' }) {
  return (
    <figure>
      <ImagePlaceholder src={src} alt={alt ?? caption ?? ''} ratio={ratio} />
      {(heading || caption) && (
        <figcaption className="mt-2">
          {heading && (
            <span className="block font-display text-sm font-semibold text-heading">{heading}</span>
          )}
          {caption && <span className="block text-sm leading-relaxed text-muted">{caption}</span>}
        </figcaption>
      )}
    </figure>
  )
}
Figure.rail = true

/** A carousel that lives in the rail rather than the prose column. */
export function RailCarousel({ items, ratio = '4:3', showCaptions = true }) {
  return <Carousel items={items} ratio={ratio} showCaptions={showCaptions} />
}
RailCarousel.rail = true

/**
 * Sidenote block. Accepts arbitrary children because the Impact page uses this
 * slot for its list of quarterly report PDFs.
 */
export function Note({ title, children }) {
  return (
    <aside className="border-l-2 border-accent/40 pl-3">
      {title && (
        <p className="mb-1 font-mono text-[11px] uppercase tracking-wide text-faint">{title}</p>
      )}
      <div className="text-sm leading-relaxed text-muted">{children}</div>
    </aside>
  )
}
Note.rail = true

/* ----------------------------------------------------------------- section */

const isHighlight = (child) => isValidElement(child) && child.type?.isHighlight === true

/** Highlights a section contains, so <Article> can offset the next section. */
function countHighlights(children) {
  return Children.toArray(children).filter(isHighlight).length
}

function partition(children, highlightOffset) {
  const groups = []
  let body = []
  let highlightIndex = highlightOffset

  for (const child of Children.toArray(children)) {
    if (isValidElement(child) && child.type?.rail === true) {
      groups.push({ body, rail: child })
      body = []
      continue
    }

    if (isHighlight(child)) {
      body.push(cloneElement(child, { tone: highlightIndex % 2 === 0 ? 'accent' : 'alt' }))
      highlightIndex += 1
      continue
    }

    body.push(child)
  }

  if (body.length > 0) groups.push({ body, rail: null })

  return groups
}

/**
 * `highlightOffset` is injected by <Article>; it is the number of highlights in
 * all preceding sections, so the orange/blue alternation continues across
 * section boundaries instead of restarting at each heading.
 */
export function ArticleSection({ title, id, children, highlightOffset = 0, className = '' }) {
  const containerRef = useRef(null)
  const groups = partition(children, highlightOffset)
  const railRefs = useRailLayout(containerRef, groups.length)

  return (
    <section id={id} className={className}>
      {title && (
        <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">{title}</h2>
      )}

      {/* content-start matters: the layout hook sets a minHeight to reserve room
          for a trailing rail item, and without it the grid would distribute that
          extra height across the auto-sized rows and gap the prose. */}
      <div
        ref={containerRef}
        className="article-grid relative grid grid-cols-1 content-start gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_300px]"
      >
        {groups.map((group, groupIndex) => (
          <div key={groupIndex} className="contents">
            <div className="col-start-1 min-w-0 space-y-5">{group.body}</div>

            {group.rail ? (
              /* Below lg the rail weaves inline, where a full-bleed image reads
                 badly — so it stays capped near the rail's desktop measure and
                 centered in the column. */
              <div className="article-rail mx-auto max-w-[420px] lg:relative lg:col-start-2 lg:mx-0 lg:h-0 lg:max-w-none">
                <div
                  ref={(node) => {
                    railRefs.current[groupIndex] = node
                  }}
                  className="lg:absolute lg:top-0 lg:w-full"
                >
                  {group.rail}
                </div>
              </div>
            ) : (
              <div className="hidden lg:col-start-2 lg:block lg:h-0" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

/* --------------------------------------------------- enhanced article meta */

/**
 * The byline block for "enhanced article formatting" — authors, date, and
 * external links, sitting under the subtitle and above the two-column layout.
 */
export function ArticleMeta({ authors = [], date, links = [] }) {
  return (
    <div className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-border py-3 font-mono text-xs text-muted">
      {authors.length > 0 && (
        <span>
          <span className="text-faint">By </span>
          {authors.join(', ')}
        </span>
      )}
      {date && <span className="text-faint">{date}</span>}
      {links.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="link-external">
          {link.label}
        </a>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------------- article */

/**
 * `fullWidth` drops the rail entirely — used by Terms, which the brief
 * specifies as enhanced article formatting where the left column "encompasses
 * the full width". The prose is deliberately NOT capped to a narrower reading
 * measure here, per that instruction. The override lives in index.css so
 * nested sections pick it up without context.
 */
export default function Article({ children, fullWidth = false, className = '' }) {
  /* Walk the sections in order, handing each the running highlight count so
     the orange/blue alternation is continuous across the whole article rather
     than resetting per section. Non-section children (ArticleMeta) pass
     through untouched.
     Written as a reduce carrying the count rather than a mutating counter —
     `react-hooks/immutability` rejects reassigning a captured variable inside
     a callback. */
  const { sections } = Children.toArray(children).reduce(
    (accumulated, child) => {
      if (!isValidElement(child) || child.type !== ArticleSection) {
        return { ...accumulated, sections: [...accumulated.sections, child] }
      }

      return {
        count: accumulated.count + countHighlights(child.props.children),
        sections: [
          ...accumulated.sections,
          cloneElement(child, { highlightOffset: accumulated.count }),
        ],
      }
    },
    { count: 0, sections: [] },
  )

  return (
    <div
      className={['article space-y-14', fullWidth && 'article--full', className]
        .filter(Boolean)
        .join(' ')}
      style={{ '--rail-width': `${RAIL_WIDTH}px` }}
    >
      {sections}
    </div>
  )
}
