# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A ground-up rebuild of **projectnextech.org** for Project NexTech (PNT), a student-led 501(c)(3) nonprofit providing free STEM education. It replaces an existing live React site that leaned on embedded Google Forms/Sheets and had weak mobile UX.

**`initial_prompt_v1.md` at the repo root is the authoritative spec.** Read it before doing design or content work — it defines page-by-page structure, the "article formatting" convention, and content rules. When it conflicts with the current live site, the brief wins (the live site is the thing being replaced).

## Deployment

**Live at https://srcploetoe.github.io/pnt-site/** (verified 2026-08-13).

| | |
|---|---|
| Deploy branch | `deploy/github-pages` |
| Workflow | `.github/workflows/deploy.yml` — lints, builds, publishes on push to that branch |
| Pages source | **GitHub Actions** (not "Deploy from a branch" — this repo holds source, not built output) |

Three things had to line up, and each failed the build once before it worked:

1. **Pages must be enabled** with build type `workflow`, or `actions/configure-pages` fails with "Get Pages site failed".
2. **The `github-pages` environment must allow the deploy branch.** It defaults to the repo's default branch only, and rejects everything else *after* a successful build.
3. **`VITE_BASE` must match the serving path.** Project pages serve from `/pnt-site/`, so the workflow sets it from the repo name. Runtime paths resolve through `asset()` in `src/lib/asset.js`.

Deep links work but return **HTTP 404** with the right body — `postbuild` copies `index.html` to `404.html`, GitHub serves that for unknown paths, and the router takes over. Content is correct; only the status code is wrong. This is inherent to SPAs on GitHub Pages.

### Moving to beta.projectnextech.org

`master` is kept for this and still carries `public/CNAME`. It is blocked on a **Cloudflare redirect rule** that 301s `beta` to the apex — the redirect is served by Cloudflare itself, so it must be removed in the Cloudflare dashboard (Rules → Redirect Rules / Page Rules / Bulk Redirects). DNS is Porkbun → Cloudflare nameservers.

When that clears: merge `deploy/github-pages` into `master`, restore `public/CNAME`, drop the `VITE_BASE` env block, and repoint the workflow trigger. `asset()` is a no-op at a domain root, so it stays. Set the DNS record to **DNS-only (grey cloud)** or GitHub cannot issue its certificate.

**Delete `public/robots.txt` before serving the real domain** — it currently disallows all crawling, which is right for a staging URL and wrong for production.

## Commands

```bash
npm run dev      # Vite dev server with HMR
npm run build    # production build to dist/
npm run preview  # serve the built dist/ locally
npm run lint     # eslint over the repo
```

No test runner is configured. If tests are wanted, Vitest is the natural fit — nothing is set up yet.

## Phase status

Work is sequenced into six phases. **Stop at the end of each phase and wait for the user to approve before starting the next.** At each phase end: state which phase finished, recap all six, update this file, and start the dev server.

| Phase | Scope | Status |
|---|---|---|
| 1 | Foundation — Tailwind, tokens, fonts, constants, cursors, router, media tree | ✅ **Complete** |
| 2 | Shared shell — navbar, footer, news bar, article format, cards, Contact popup | ✅ **Complete** |
| 3 | Simple pages — Home, About, Contribute, Terms, Policies | ✅ **Complete** |
| 4 | Complex pages — Curriculum, Leadership, Project Groups, Volunteer, Impact | ✅ **Complete** |
| 5 | Hardest — Programs (map + search), Dashboard | ✅ **Complete** |
| 6 | Light mode, animations, testing, launch doc | ✅ **Complete** |

**All six phases are done.** `LAUNCH_READINESS.md` at the repo root is now the
working document: it lists everything standing between this build and a live
site on projectnextech.org, tagged by blocker / content / backend / polish and
organized per page.

**Out of scope until explicitly requested:** real programs backend, real Google OAuth, deployment to GitHub Pages/custom domain, Cloudflare Web Analytics, real images, real leadership/partner/project-group data, impact report PDFs, production Donorbox wiring.

### Picking up at Phase 6

Nothing is committed — the entire rebuild lives in the working tree on `master`. Run `npm run dev` and everything is as it was.

Phase 6 is light mode plus its toggle, and the token system was built for exactly this:

- Redefine only the **semantic** layer (`--bg`, `--surface`, `--text`, `--accent`, …) under a `:root[data-theme='light']` block in `src/index.css`. The brand palette (`--pnt-*`) does not change.
- Add a toggle at the top right of the navbar, and default to the visitor's system preference.
- `@theme inline` means Tailwind utilities already reference the variables at runtime, so no component should need editing — **if one does, that component is violating the "never reference a `--pnt-*` value or raw hex" rule and should be fixed rather than special-cased.**
- Watch the pieces that assume a dark ground: the Leaflet dark tile URL in `PntMap`, the `--brand-discord` logo, the chart colors in `Dashboard`, and the `--accent-alt` blue lift (which exists *because* the true brand blue is dim on dark, and may want to revert to `--pnt-blue` in light mode).

## Stack

React 19 · Vite 8 · **Tailwind CSS v4** · **react-router-dom 7** · Leaflet + react-leaflet · Recharts · PapaParse · Fontsource (self-hosted fonts). Plain JS/JSX, no TypeScript.

Leaflet, Recharts, and PapaParse are installed but unused until Phases 4-5.

## Architecture

- **Entry chain:** `index.html` → `src/main.jsx` (fonts, `index.css`, `BrowserRouter`) → `src/App.jsx` (route table) → `RootLayout` → page.
- **`src/constants/index.js`** is the single source of truth for every non-media constant: org info, emails, social, Discord, big numbers, docs/forms, subjects, grades, regions, locations, nav, hero taglines, partner tiers. Never hardcode a link or number at a use site.
- **`src/data/courses.js`** holds the 22-course catalog. Kept separate from constants because it is content data, not site config.
- **`src/pages/*.jsx`** — one file per route. Home, About, Contribute, Terms, and Policies are real; the rest are still thin stubs wrapping `PageStub`. Replace stub bodies in place as phases land.
- **`src/data/`** — content data kept out of `constants`: `courses.js` (22-course catalog), `partners.js` (About page cards).
- **`public/media/**`** — all images, served from `/media/...`. Because they live in `public/`, the path shown in a placeholder is the literal drop-in path; no `import` needed.
- **`src/context/`** — `siteContext.js` holds the context object and `useSite` hook; `SiteProvider.jsx` holds the provider component. They are split so the react-refresh lint rule stays satisfied. Mounted in `main.jsx` above the router.

### Shared components

| Component | Notes |
|---|---|
| `ui/PageHeader` | Page title + subtitle. Left-aligned by default per the brief; `centered` opts out. Subtitle accepts JSX (Policies passes a `<Wordmark />`). |
| `ui/CountUp` | Animates on first scroll into view. See Phase 3 notes before editing. |
| `ui/BigNumber` | Count-up figure in accent + label in normal text, in a `Card`. Used by Home and, later, Impact. |
| `home/RotatingTagline` | Hero headline cycling the taglines. Reserves height from the longest line so the page doesn't jump. |
| `ui/Icon` | Inline SVG registry — stroked UI glyphs, filled brand marks. Add new icons to the registry, not as new files. |
| `ui/Button` | Renders as `Link` / `<a>` / `<button>` from `to` / `href` / `onClick`. Pass `chrome` to suppress the custom cursor. |
| `ui/Card` | The one card shell. Style card *contents* per page, never the frame. |
| `ui/Tag`, `ui/SectionHeader`, `ui/Wordmark` | `SectionHeader` has a `small` accent variant for the "Interested in applying?" prompts. |
| `ui/ImagePlaceholder` | Falls back to a dashed box showing its filepath. **`className` lands on an outer wrapper**, because the frame needs `w-full` and Tailwind resolves width conflicts by CSS source order — a caller's `w-20` would otherwise silently lose. |
| `ui/Carousel` | Translated track, dots, hover arrows, optional captions. |
| `ui/ProtectedEmail` | See below. |
| `article/Article` | See below. |
| `layout/*`, `ContactPopup` | Navbar, Footer, NewsBar, RootLayout, Contact popup. |

### Article formatting

`Article.jsx` implements the brief's two-column format. Author it as a flat list inside `<ArticleSection>`: body blocks (`<P>`, `<Highlight>`) flow down the left column, and rail blocks (`<Figure>`, `<Note>`, `<RailCarousel>`) jump to the right rail anchored to the run of body blocks they follow. Rail components are identified by a static `.rail = true` on the component — **any new rail block must set it**.

Three non-obvious things hold this together; don't "simplify" them away:

1. At `lg+` the rail cell is `h-0` and its contents are absolutely positioned. Without this, a tall image sizes its grid row and punches a gap into the prose.
2. `useRailLayout` measures after paint and pushes rail items down so they can't overlap, then sets a `minHeight` on the grid so a trailing rail item can't spill into the next section.
3. The grid is `content-start`. Without it, that `minHeight` gets distributed across the auto-sized rows and gaps the prose — which is exactly the bug it was added to fix.

`<Article fullWidth>` drops the rail (Terms uses this); the override is a CSS descendant rule in `index.css` so nested sections inherit it without a prop or context. The prose is deliberately **not** capped to a narrower reading measure in this variant — the brief specifies the left column "encompassing the full width", which is wider than ideal for reading but is what was asked for.

Below `lg` everything collapses to one column and rail blocks render inline in authoring order, centered and capped at `max-w-[420px]` — a full-bleed image reads badly woven into prose.

### Scraper-protected email

`ProtectedEmail` renders fragments in **reversed DOM order**, flipped back visually with `flex-direction: row-reverse`, with ` [at] ` / ` [dot] ` as pseudo-element content and `user-select: none`. The address is never contiguous in the DOM, view-source, or `textContent`.

The accepted cost (confirmed with PNT): humans can't copy-paste it, and screen readers read the fragments out of order. **Never make this the only route to an inbox** — the Contact popup is the intended path.

Every address on the site renders accent-colored, bold, and monospaced. That styling is baked into the component — don't override it per call site.

### Contact popup positioning

`ContactPopup` renders **inside the sticky `<header>`** in `Navbar.jsx`, positioned with `top-full`. That anchors it under the navbar whether or not the news bar is present and whether or not the page is scrolled, with no chrome-height measurement to keep in sync. Don't move it back up to `RootLayout`.

It closes via a document `pointerdown` listener rather than a full-screen backdrop element, because a backdrop would swallow the first click on every navbar link. The Contact button carries `data-contact-toggle` so that listener doesn't close the popup a beat before the button's own toggle runs.

### Stubbed authentication

`SiteProvider` holds one `isLoggedIn` boolean. First click of "Log In" *or* "Dashboard" opens google.com in a new tab and flips it; both entry points share the flag; the navbar then shows "Hi, Nexus". Deliberately not persisted — a reload signs you out. No Google Cloud setup exists or is needed yet.

### Design tokens — read before styling anything

`src/index.css` has two deliberate layers:

1. **Brand palette** (`--pnt-orange`, `--pnt-blue`, tier colors) — fixed hex, identical in light and dark.
2. **Semantic tokens** (`--bg`, `--surface`, `--text`, `--accent`, …) — what components consume. Dark is the default and lives on `:root`.

`@theme inline` maps semantics onto Tailwind utilities (`bg-surface`, `text-muted`, `text-accent`). The `inline` keyword matters: it keeps utilities referencing the CSS variable at runtime, which is what makes Phase 6 a token swap instead of a rewrite.

**Rule: never reference a `--pnt-*` value or a raw hex in a component.** Always go through a semantic token, or light mode will require touching every file.

Note `--accent-alt` is `#5c9de0`, a lifted variant of PNT blue `#4083cc`, because the true brand blue is too dim on the dark surfaces. The true value is still available as `--pnt-blue`.

### Design rules from the brief

- Dark mode only until Phase 6.
- **Small-radius or sharp corners only** — `--radius-xs/sm/md/lg` cap at 6px. No bubbly corners.
- Inter is the body face. Space Grotesk for headings/accent, JetBrains Mono for labels, dates, course codes. **"Project NexTech" is always set in Inter**, whatever the surrounding font.
- Text links: accent colored, underline on hover. Real buttons only where the brief calls for them (news bar, home CTAs).
- Placeholder copy must contain the literal word "placeholder" in every paragraph.
- Image placeholders must display the filepath they pull from.
- Semantic HTML throughout; no further accessibility work required beyond that.
- Cards share one design language sitewide even across different card types.

### Custom link cursors

`.link-internal` / `.link-external` (styled link + cursor) and `.cursor-internal` / `.cursor-external` (cursor only, for buttons) are defined in `index.css`, backed by `public/cursors/*.svg`.

Scope, as confirmed by the user: **content links and buttons outside the site chrome only.** The navbar, footer, and Contact popup keep the normal pointer. Custom cursors do not exist on touch devices, so they must stay purely decorative.

## Data provenance — invented and derived values

Everything below was inferred rather than supplied. **Flag these for PNT review; do not treat as fact.**

**Course content** (`src/data/courses.js`) — 20 of 22 descriptions are verbatim from the live site, captured 2026-08-12. Beyond that:

- **[4.3] Intro to Electromagnetism** and **[4.4] Intro to Astronomy** — entirely invented (not yet published on the live site). Descriptions contain "placeholder".
- **[2.1] / [2.2]** were renamed by the brief from "Intro to FLL" / "Intro to FTC" to "Intro to Basic Robotics" / "Intro to Advanced Robotics". Descriptions are still the live FLL/FTC text and mention F.I.R.S.T. explicitly — **these likely need rewriting** to match the new names.
- **[2.1] grade ranges** (ideal 5-7, OK 3-8) were specified directly by PNT; the live site listed only "Grades 4-8".
- **Open-ended OK ranges capped at grade 12**: [2.4] (was "8+"), [3.1] ("3+"), [3.2] ("5+"), [3.3] ("6+"), [3.4] ("6+").
- **[2.4] ideal range (9-12)** was inferred; the live site gave none.
- **Course tags** (NEW / MOST POPULAR / STUDENT FAVORITE) were assigned arbitrarily to exercise the design, each to at least two courses. PNT will reassign.
- **Materials** were normalized from the live site's freeform text into a tag vocabulary (Screen, Computers, Whiteboard, Paper, Pens/Pencils, Craft Materials, Household Materials, Water, Robot Kits, Workspace). "Projector/TV" became "Screen"; "(if possible)" became `optional: true`.

**Partners** (`src/data/partners.js`) — the first 7 entries are real, from the live About page (captured 2026-08-12), with real links. Their descriptions were rewritten to the ~50-word length the brief asks for, so they are faithful in substance but not verbatim. The last 5 are invented placeholders that exist only to fill the 12-card grid.

**Partner tiers were inferred, not sourced.** The live site states relationships but never tiers. Qualcomm's "Silver Sponsor" in particular is a guess from its ">$4,000 in grants" figure. PNT should correct all twelve.

**Other invented values:** the placeholder `favicon.ico` (a crude orange "N"); the Impact and Contribute subtitles; the `--accent-alt` blue lift described above; all Home carousel and About article placeholder copy; **the entire Terms page** — see below.

## Waiting on PNT

None of these block Phase 4 — build around them and ask when convenient.

**Inputs needed:**

1. **Donorbox campaign slug** — from the Donorbox dashboard (Campaign → Embed). Set `DONORBOX.campaignSlug` in `src/constants/index.js` and the real donation form replaces the placeholder on Contribute. Nothing else changes.
2. **Real quarterly impact report PDFs** — all four entries in `IMPACT_REPORTS` currently point at the same stand-in file committed at `public/documents/impact-reports/placeholder-report.pdf`, purely so the links are clickable. Replace per report.
3. **Partner tiers for all 12 cards** — every tier in `src/data/partners.js` was inferred and none are confirmed.
4. **Rewritten descriptions for [2.1] and [2.2]** — renamed to Basic/Advanced Robotics, but the descriptions are still the live FLL/FTC text and name F.I.R.S.T. explicitly.
5. **Real leadership and project group rosters** — `src/data/leadership.js` and `src/data/projectGroups.js` are 100% placeholder, including the invented secondary roles and group leads.
6. **Legal review of the whole Terms page**, especially limitation of liability.

*Resolved: the Google MyMap embed URL is now set in `MYMAP.embedUrl` and the map renders real program pins.*

**Design decisions raised but not yet answered:**

5. **The Policies Constitution embed sits on a white Google Docs background** against the dark site. Google Docs embeds can't be themed. Options: accept it, or restate the Constitution as native HTML and accept the drift risk. Currently accepting it.
6. **Terms prose runs the full container width**, which is wide for reading. The brief asked for the left column to "encompass the full width", so that is what it does. Easy to cap if PNT prefers.
7. **The Home carousel is full-bleed 16:9**, which is tall on a wide screen. Left as-is pending PNT's read once real photos are in.

## Open questions for later phases

- **GitHub Pages deep links (deploy phase).** `BrowserRouter` will 404 on refresh of e.g. `/curriculum` unless `dist/index.html` is copied to `dist/404.html` as a build step.

*Resolved in Phase 5: venue coordinates now exist (as approximations — see Phase 5 notes), and online programs became their own region. Resolved in Phase 4: the Discord widget is live and has a static fallback.*

## Phase 2 notes

Delivered: `SiteProvider` (stubbed login + Contact popup state); the UI primitives table above; the article formatting system; navbar with the two-stage collapse; footer; dismissible news bar; Contact popup with rotating CTA.

**Navbar collapse stages** (as specified by PNT): `≥xl` everything inline · `lg–xl` utility items fold into the hamburger, primary links stay inline · `<lg` everything but the logo folds in. The drawer's primary links are `lg:hidden` because above `lg` they are already inline.

The drawer closes from click handlers, **not** from an effect watching `location.pathname` — `react-hooks/set-state-in-effect` rejects the effect version, and it would cascade an extra render on every navigation.

`src/pages/Components.jsx` and its `/components` route are a **temporary review surface**. Delete both once the real pages exist — i.e. at the end of Phase 4.

*(Resolved in Phase 3: the Phase 1 foundation specimen that was `Home.jsx` is gone, replaced by the real Home page.)*

## Phase 3 notes

Delivered: Home, About, Contribute, Terms, Policies — all five real, replacing their stubs. New shared pieces: `ui/PageHeader`, `ui/CountUp`, `ui/BigNumber`, `home/RotatingTagline`, `data/partners.js`.

**`CountUp`** animates on first scroll into view via IntersectionObserver, easing out over 1.6s. Reduced motion is handled in the state initializer, not with a setState inside the effect — both `react-hooks/set-state-in-effect` and `react-hooks/refs` reject the more obvious spellings, so don't "tidy" it back.

**⚠️ The Terms page is placeholder legal copy and has not been reviewed by a lawyer.** It has realistic structure and length but no legal standing. The limitation-of-liability section in particular must be written or reviewed by a lawyer before launch. This is called out at the top of `src/pages/Terms.jsx` too.

**Donorbox is not wired up.** The live site exposes no campaign slug, so `DONORBOX.campaignSlug` in constants is `null` and Contribute renders a labelled placeholder with instructions instead of the form. Set the slug and the real iframe appears — no other change needed.

**The Policies Constitution embed renders on a white Google Docs background**, which will always clash with the dark site. Google Docs embeds can't be themed; the only alternatives are restating the Constitution as native HTML (which then drifts out of sync) or accepting the contrast.

Still temporary: `src/pages/Components.jsx` and its `/components` route.

## Phase 4 notes

Delivered: Curriculum, Leadership, Project Groups, Volunteer, Impact — all five real. New pieces: `curriculum/GradeRange`, `profile/ProfileCard`, `profile/ProfileModal`, `volunteer/DiscordWidget`, `data/leadership.js`, `data/projectGroups.js`, plus ~20 new icons in the `Icon` registry.

**`GradeRange`** draws the K-12 number-line: orange ideal bar over blue OK bar in one coordinate space, ticks per grade, subtle dividers at the two school transitions. Endpoint labels are *anchored* (left label to bar start, right label to bar end) rather than centered, so a range touching K or 12 can't clip outside the track.

**`ProfileCard` + `ProfileModal` are shared by Leadership and Project Groups.** The two pages differ only in labelling — name/role become group name/code, join date becomes group lead, grade becomes the member list — so `details` is a caller-supplied list of `{ icon, label, value, href? }` rather than a fixed shape. The modal renders through a portal so the card grid can't clip it, and locks body scroll while open.

**The Discord widget works against live data** — verified returning the real server name and online count, so "Enable Server Widget" is currently on. The static fallback still exists and triggers on any non-OK response; don't remove it, since the setting can be turned off at any time.

**Curriculum's subject slider picks a random subject per visit**, per the brief, chosen once in a `useState` initializer.

**Course card media** resolves through `courseMediaDir()` in `src/data/courses.js`, which derives the folder name from the course title. **Renaming a course means renaming its folder under `public/media/curriculum/`.**

New invented data: `src/data/leadership.js` (27 people) and `src/data/projectGroups.js` (20 groups) are entirely placeholder — names are literally "Placeholder Name N" so nothing can be mistaken for a real volunteer. Both pages are hand-maintained by design, so replacing these entries is the intended workflow.

Two new open items were added to constants, both rendering labelled placeholders until filled: `MYMAP.embedUrl` (Impact) and `IMPACT_REPORTS` (the four PDF paths don't exist yet).

Removed: `src/pages/Components.jsx` and the `/components` route. `PageStub` was briefly deleted with it and had to be restored — Programs and Dashboard still import it until Phase 5.

## Phase 4 review changes

A round of design feedback after Phase 4. The load-bearing bits:

**Alternating orange/blue is now automatic, never hand-assigned.** Three places do it, all driven by list position so reordering can't desync the sequence:
- `BigNumber` takes an `index` prop (Home and Impact pass the map index).
- `ArticleSection`'s `partition()` clones each `<Highlight>` with an injected `tone`, alternating down the section. Highlights are found via a static `Highlight.isHighlight` marker — **a new highlight-like block must set it** or it won't alternate.
- Curriculum's subject slider alternates by subject index.

**`GradeRange` was rebuilt** to absolute positioning inside one box: ideal labels and the K/12 extents on the top row, OK labels below them, then the orange bar sitting directly on top of the blue bar with edges touching, then a faint baseline. The bars can touch because the ideal range is always a subset of the OK range, so the blue endpoint labels sit horizontally outside the orange bar and never collide with it. The two school-transition markers run the full height.

**`Tag` gained a `size` prop** rather than letting callers shrink it through `className`. Both variants set a text size, and Tailwind resolves conflicting utilities by CSS source order — a className override would have won only by luck. Same class of bug as the `ImagePlaceholder` width issue.

**Curriculum's subject slider auto-cycles** every 10s, pausing 30s after a manual click. State is `{ paused, nonce }`: the nonce gives every click a fresh object identity so the timer restarts even when the clicked subject is already showing. A timestamp would read better but `Date.now()` in a component body trips `react-hooks/purity`.

**Discord total member count** comes from `DISCORD.inviteApi` (`/invites/{code}?with_counts=true`), a second request — the widget endpoint carries only the online count. Verified live at 495 members / 57 online. Failure of that request is non-fatal; the total is simply omitted.

**The Volunteer slideshow uses `aspect-[1440/839]`, not `aspect-video`.** A Slides embed is a 16:9 deck *plus* a control bar, so forcing 16:9 letterboxes it with black bars either side. 1440x839 is Google's own embed size.

**Discord's blurple is a token** (`--brand-discord` → `text-discord`), not a raw hex at the use site. It's a third-party brand color, deliberately exempt from the "always use a semantic token" rule but still centralized.

**`ProfileModal`'s `subtitle` accepts an array** and renders one line per entry — that's how multi-role leaders display.

**A `file:///` link to a PDF on someone's machine cannot work** from an http(s) page; browsers block that navigation outright. The requested placeholder PDF was therefore copied into `public/documents/impact-reports/` instead, which makes the links genuinely clickable.

## Phase 4 review changes, round 2

**Grade ranges now have a hard invariant.** `gradeIdeal` must sit *strictly* inside `gradeOk` — `okLow <= idealLow - 1` and `okHigh >= idealHigh + 1` — so all four bounds are distinct. That is what lets `GradeRange` put every label on a single row. Eight courses were widened to satisfy it; for [2.4] and [3.3] the OK bound was already capped at grade 12, so the *ideal* upper was pulled down to 11 instead. Preserve the invariant when editing ranges.

`GradeRange` now renders one label row: gray K and 12 extents alongside the blue OK and orange ideal bounds. When the OK range actually reaches K or 12, its blue label **replaces** the gray extent rather than stacking on it.

**Article highlight alternation is article-wide, not per-section.** `<Article>` walks its children, counts the highlights in each `ArticleSection`, and injects a cumulative `highlightOffset`. It is written as a reduce carrying the count rather than a mutating counter — `react-hooks/immutability` rejects reassigning a captured variable inside a callback.

**`ScrollToTop`** (in `RootLayout`) resets scroll on every navigation. React Router preserves scroll offset across routes, so without it a navbar click from halfway down one page lands halfway down the next. It uses a layout effect and `behavior: 'auto'` to override the global smooth-scroll.

**Carousels autoplay** every 5s with a play/pause control pinned bottom-left. They start paused when the visitor prefers reduced motion. The timer is keyed on `index`, so manually advancing also restarts the dwell.

**The Volunteer slideshow reserves the Slides control bar as a constant, not a ratio.** That bar is a fixed pixel height and does not scale with the iframe, so *any* pure aspect ratio — including Google's own 1440x839 — letterboxes the deck with thin black side bars. The fix is `padding-bottom: calc(56.25% + 30px)` on a wrapper (percentage padding resolves against width), with the iframe absolutely filling it.

**The navbar logo** is `public/media/logo.png` at `h-9`.

## Phase 5 notes

Delivered: Programs, Dashboard, and the Project Groups map. New pieces: `map/PntMap`, `programs/SearchPanel`, `data/venueCoordinates.js`, `data/dashboard.js`, `scripts/generate-programs-csv.mjs`, and the generated `public/data/programs.csv`.

**⚠️ Venue coordinates are hand-written approximations, not geocoded.** `src/data/venueCoordinates.js` is correct to the neighborhood, not the building. The fix is a one-time geocoding pass over each `LOCATIONS.address`, committed back to that file — never geocode at runtime. Project group positions are city-level and invented too, with deterministic offsets so co-located markers stay clickable.

**Programs data** comes from `public/data/programs.csv`, regenerated with `node scripts/generate-programs-csv.mjs .`. The generator uses a seeded PRNG, so re-running produces byte-identical output and the committed CSV stays diffable. Swapping in a real database means changing the fetch in `Programs.jsx`, not the UI.

**Online programs resolved the open question** by becoming their own region (`ONLINE_REGION`): they appear in results and in the region dropdown, but have no coordinates and so never plot. The results summary states how many were excluded from the map.

**Programs are grouped by venue before plotting.** Several programs commonly share a library, and stacking identical markers makes all but the top one unclickable.

**Three map gotchas worth keeping:**
1. Leaflet's stylesheet ships in a lazily-loaded chunk and therefore lands in the document *after* `index.css`. The dark-theme overrides beat it on **specificity** (`.leaflet-container` prefix), not source order — don't "simplify" those selectors.
2. Leaflet controls sit at `z-index: 1000` and punch straight through the Programs scrim, so `ZoomControl` is only rendered when the map is interactive. It is also moved to `topright`, since the search panel docks top-left.
3. Popups auto-pan without knowing about React overlays, so `popupPadTopLeft` is passed to keep them clear of the docked panel.

**Routes are code-split.** Programs, ProjectGroups, and Dashboard are `lazy()` imports because they are the only pages pulling in Leaflet or Recharts — bundling them eagerly put the initial download at 872 kB for every visitor. It is now 256 kB, with Recharts (369 kB) and Leaflet (154 kB) loading only on the pages that use them. `RootLayout`'s `<Suspense>` covers the wait.

**Recharts animates on mount**, so a screenshot taken immediately after load shows half-drawn bars and an empty donut. That is not a rendering bug — measure the DOM before concluding otherwise.

All Dashboard figures are placeholder (`src/data/dashboard.js`). Its date-range inputs and the **Recalculate** button are deliberately inert: the brief asks for working controls that don't yet filter, since there is no backend.

**`HOURS_COUNTED` is derived, not stored** — approved plus unverified, excluding denied — so the headline figure can never drift from the breakdown shown beside it. Unverified hours count because they were worked and are awaiting sign-off; denied hours are not the member's to claim.

**`DASHBOARD_LINK_GROUPS`** replaced the brief's flat main/additional split, which was hard to scan with every link on screen. Links are grouped by kind (Forms, Spreadsheets, Documents, Google Workspace, Site and social), each group carrying a default icon that individual links can override — the socials use their brand marks.

`src/components/PageStub.jsx` is gone — every route is now a real page.

## Phase 6 notes

Delivered: light mode with a navbar toggle, sitewide animations, a full
desktop/mobile pass in both themes, and `LAUNCH_READINESS.md`.

**Theme.** `SiteProvider` holds `theme` (the preference, which may be
`'system'`) and derives `resolvedTheme` (what is actually on screen). Anything
branching on appearance — the map's tile layer — reads `resolvedTheme`. On
`'system'` the `data-theme` attribute is *removed* so the CSS media query takes
over; an explicit choice sets it and persists to localStorage.

The light tokens appear **twice** in `index.css` — once under
`@media (prefers-color-scheme: light)` scoped to `:root:not([data-theme='dark'])`,
once under `:root[data-theme='light']`. Plain CSS has no way to share them.
**Keep the two blocks in sync.**

`--accent-alt` reverts to the true PNT blue `#4083cc` in light mode; the lifted
`#5c9de0` exists only because the brand blue is dim on dark surfaces.

**Animations.** `ui/Reveal` fades content up on scroll, once, via
IntersectionObserver. Reduced motion is handled in the state initializer
(starting `shown` at true) rather than with a setState in the effect. Applied
to `PageHeader`, `SectionHeader`, card grids, and Home's sections — **not**
inside `ArticleSection`, because a transformed ancestor becomes the
`offsetParent` and would corrupt the rail's `offsetTop` measurements.

Card hover lift, button press, and modal/popup entrances are all CSS, guarded
by `motion-reduce:` variants on top of the global reduced-motion rule.

**All image paths are `.png`.** The media READMEs say so too.

> **Encoding warning.** `Get-Content`/`Set-Content` in Windows PowerShell 5.1
> read as ANSI and write UTF-8-with-BOM, which double-encodes every non-ASCII
> character (em-dashes, curly quotes, accents) and prepends a BOM. A bulk
> find-and-replace done that way corrupted 83 files here and had to be reversed
> byte-by-byte. **Use Node for bulk text edits in this repo**, or pass
> `-Encoding utf8` explicitly to *both* read and write.

## Lint config

Flat config in `eslint.config.js`: JS recommended + `react-hooks` + `react-refresh` (Vite preset), browser globals, `dist` ignored. The react-refresh rule means a module exporting a component should not also export non-component values — relevant when adding context providers in Phase 2.

## Phase 1 notes

Delivered: dependencies; Tailwind v4 wired via `@tailwindcss/vite`; two-layer token system; self-hosted Inter/Space Grotesk/JetBrains Mono; `constants/index.js`; `data/courses.js`; cursor SVGs and utility classes; router with all 13 routes plus a `/discord` vanity redirect and a 404; 74 media folders each with a README; placeholder favicon.

*(Both of Phase 1's temporary pieces are now gone: the `Home.jsx` foundation specimen was replaced in Phase 3, and the placeholder `RootLayout` nav strip was replaced in Phase 2.)*

Removed as dead scaffold: `src/App.css`, `src/assets/` (Vite/React logos, hero.png), `public/icons.svg`, `public/favicon.svg`.
