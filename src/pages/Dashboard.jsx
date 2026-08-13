import { useState } from 'react'
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Icon from '../components/ui/Icon.jsx'
import ImagePlaceholder from '../components/ui/ImagePlaceholder.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Tag from '../components/ui/Tag.jsx'
import { useSite } from '../context/siteContext.js'
import {
  BADGES,
  CLASSIFICATION_BREAKDOWN,
  DEPARTMENT_BREAKDOWN,
  HOURS_COUNTED,
  MEMBERSHIPS,
  PROFILE,
  RECENT_REQUESTS,
  VERDICT_BREAKDOWN,
} from '../data/dashboard.js'
import { DASHBOARD_LINK_GROUPS, DASHBOARD_QUICK_LINKS, FORMS } from '../constants'

/**
 * DASHBOARD
 * =========
 * Gated behind the stubbed `isLoggedIn` flag — see SiteProvider for why that
 * is a boolean rather than real auth. Signed out, this page offers the same
 * action the navbar's Log In does.
 *
 * All figures come from src/data/dashboard.js and are placeholder. The date
 * range inputs are deliberately inert: the brief asks for working inputs that
 * do not yet filter anything, since there is no backend to query.
 */

/* Charts pull from the theme rather than hardcoding hex, so Phase 6 recolors
   them along with everything else. */
const CHART_COLORS = [
  'var(--accent)',
  'var(--accent-alt)',
  'var(--pnt-orange-soft)',
  'var(--pnt-blue-dim)',
  'var(--pnt-orange-dim)',
  'var(--tier-silver)',
  'var(--text-faint)',
]

const VERDICT_COLORS = {
  Approved: 'var(--accent)',
  Unverified: 'var(--accent-alt)',
  Denied: 'var(--text-faint)',
}

function tooltipStyle() {
  return {
    contentStyle: {
      background: 'var(--surface-raised)',
      border: '1px solid var(--border-strong)',
      borderRadius: 4,
      fontSize: 12,
    },
    labelStyle: { color: 'var(--heading)' },
    itemStyle: { color: 'var(--text)' },
  }
}

function Panel({ title, action, children, className = '' }) {
  return (
    <Card className={`p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold text-heading">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  )
}

function VerdictChart() {
  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={VERDICT_BREAKDOWN}
            dataKey="value"
            nameKey="label"
            innerRadius={45}
            outerRadius={70}
            stroke="var(--surface)"
            strokeWidth={2}
          >
            {VERDICT_BREAKDOWN.map((entry) => (
              <Cell key={entry.label} fill={VERDICT_COLORS[entry.label]} />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle()} formatter={(value) => `${value} hrs`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

function BreakdownChart({ data }) {
  return (
    <div style={{ height: data.length * 30 + 20 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 16 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="label"
            width={170}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            {...tooltipStyle()}
            cursor={{ fill: 'var(--surface-raised)' }}
            formatter={(value) => `${value} hrs`}
          />
          <Bar dataKey="value" radius={2} barSize={12}>
            {data.map((entry, index) => (
              <Cell key={entry.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

const VERDICT_TONE = {
  Approved: 'accent',
  Unverified: 'alt',
  Denied: 'quiet',
}

function SignedOut({ onSignIn }) {
  return (
    <div className="mx-auto max-w-md text-center">
      <PageHeader
        centered
        title="Dashboard"
        subtitle="Sign in with your Project NexTech account to see your volunteer hours, badges, and links."
      />
      <Button variant="primary" onClick={onSignIn}>
        Log in
      </Button>
    </div>
  )
}

export default function Dashboard() {
  const { isLoggedIn, signIn } = useSite()
  /* Inert by design — there is no backend to query yet. */
  const [range, setRange] = useState({ start: '', end: '' })

  if (!isLoggedIn) return <SignedOut onSignIn={signIn} />

  return (
    <div>
      <PageHeader
        title={`Hi, ${PROFILE.name.split(' ')[0]}`}
        subtitle="Your volunteer record, badges, and everything you need to run programs."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* ------------------------------------------------ left: the data */}
        <div className="min-w-0 space-y-6">
          <Panel
            title="Volunteer hours"
            action={
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  aria-label="Start date"
                  value={range.start}
                  onChange={(event) => setRange({ ...range, start: event.target.value })}
                  className="rounded-sm border border-border bg-surface-sunken px-2 py-1 text-xs text-text focus:border-accent focus:outline-none"
                />
                <span className="text-xs text-faint">to</span>
                <input
                  type="date"
                  aria-label="End date"
                  value={range.end}
                  onChange={(event) => setRange({ ...range, end: event.target.value })}
                  className="rounded-sm border border-border bg-surface-sunken px-2 py-1 text-xs text-text focus:border-accent focus:outline-none"
                />
                {/* Inert alongside the date inputs — there is nothing to
                    recalculate against until the hours backend exists. */}
                <Button variant="primary" size="sm" onClick={() => {}}>
                  Recalculate
                </Button>
              </div>
            }
          >
            <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
              <div>
                <p className="font-display text-5xl font-semibold tracking-tight text-accent">
                  {HOURS_COUNTED}
                </p>
                <p className="mt-1 text-sm text-muted">
                  hours, all time
                  <span className="mt-0.5 block text-xs text-faint">
                    approved and unverified, excluding denied
                  </span>
                </p>
              </div>
              <VerdictChart />
            </div>

            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
              {VERDICT_BREAKDOWN.map((entry) => (
                <li key={entry.label} className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: VERDICT_COLORS[entry.label] }}
                  />
                  {entry.label} · {entry.value} hrs
                </li>
              ))}
            </ul>

            <p className="mt-5 font-mono text-[11px] uppercase tracking-wide text-faint">
              By department
            </p>
            <BreakdownChart data={DEPARTMENT_BREAKDOWN} />

            <p className="mt-4 font-mono text-[11px] uppercase tracking-wide text-faint">
              By classification
            </p>
            <BreakdownChart data={CLASSIFICATION_BREAKDOWN} />

            <div className="mt-5">
              <Button href={FORMS.hoursRequest} size="sm" variant="alt">
                Get signed hours form
              </Button>
            </div>
          </Panel>

          <Panel title="Recent hour requests">
            <div className="-mx-2 overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="text-faint">
                    {['Hours', 'Verdict', 'Department', 'Date', 'Type', 'Confirmer', 'Logged'].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="border-b border-border px-2 pb-2 font-mono text-[10px] font-normal uppercase tracking-wide"
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {RECENT_REQUESTS.map((request) => (
                    <tr key={request.link} className="border-b border-border/60 text-muted">
                      <td className="px-2 py-2 font-mono text-text">{request.hours}</td>
                      <td className="px-2 py-2">
                        <Tag size="xs" tone={VERDICT_TONE[request.verdict]}>
                          {request.verdict}
                        </Tag>
                      </td>
                      <td className="px-2 py-2">{request.department}</td>
                      <td className="px-2 py-2 font-mono">{request.date}</td>
                      <td className="px-2 py-2">{request.type}</td>
                      <td className="px-2 py-2">{request.confirmer}</td>
                      <td className="px-2 py-2 font-mono text-[10px] text-faint">
                        {request.time}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="grid gap-6 sm:grid-cols-2">
            <Panel title="Badges">
              <ul className="flex flex-wrap gap-2">
                {BADGES.map((badge) => (
                  <li key={badge.label}>
                    <Tag tone={badge.earned ? 'accent' : 'quiet'}>{badge.label}</Tag>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-faint">
                Faded badges are placeholder milestones not yet earned.
              </p>
            </Panel>

            <Panel title="Departments and groups">
              <ul className="flex flex-wrap gap-2">
                {MEMBERSHIPS.map((membership) => (
                  <li key={membership.label}>
                    <Tag icon={membership.icon} tone="alt">
                      {membership.label}
                    </Tag>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <Panel title="Links">
            <ul className="mb-6 flex flex-wrap gap-2">
              {DASHBOARD_QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Button href={link.url} variant="primary" size="sm">
                    <Icon name={link.icon} size={13} />
                    {link.label}
                  </Button>
                </li>
              ))}
            </ul>

            {/* Two independent columns rather than a flowing grid, so a short
                group doesn't leave a gap under itself waiting on the tall
                group beside it. */}
            <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {['left', 'right'].map((column) => (
                <div key={column} className="space-y-6">
                  {DASHBOARD_LINK_GROUPS.filter((group) => group.column === column).map(
                    (group) => (
                      <div key={group.title}>
                        <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-faint">
                          <Icon name={group.icon} size={12} />
                          {group.title}
                        </p>
                        <ul className="space-y-1.5">
                          {group.links.map((link) => (
                            <li key={link.label}>
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className="link-external flex items-start gap-1.5 text-sm"
                              >
                                <span className="mt-0.5 shrink-0">
                                  <Icon name={link.icon ?? group.icon} size={13} />
                                </span>
                                {link.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ),
                  )}
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* --------------------------------------------- right: the profile */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5 text-center">
            <ImagePlaceholder
              src={PROFILE.photo}
              ratio="1:1"
              alt=""
              className="mx-auto w-44"
            />

            <p className="mt-4 font-display text-lg font-semibold text-heading">
              {PROFILE.name}
            </p>

            <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
              {PROFILE.roles.map((role) => (
                <li key={role}>
                  <Tag size="xs" tone="accent">
                    {role}
                  </Tag>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-3 text-left">
              {[
                { icon: 'users', label: 'Grade', value: PROFILE.grade },
                { icon: 'school', label: 'School', value: PROFILE.school },
                { icon: 'robot', label: 'Robotics team', value: PROFILE.roboticsTeam },
                { icon: 'discord', label: 'Discord user ID', value: PROFILE.discordUserId },
                { icon: 'mail', label: 'Personal email', value: PROFILE.personalEmail },
                { icon: 'school', label: 'School email', value: PROFILE.schoolEmail },
                {
                  icon: 'cake',
                  label: 'Birthday',
                  value: PROFILE.birthday.value,
                  visibility: PROFILE.birthday.visibility,
                },
                {
                  icon: 'phone',
                  label: 'Phone number',
                  value: PROFILE.phone.value,
                  visibility: PROFILE.phone.visibility,
                },
                { icon: 'calendar', label: 'Joined', value: PROFILE.joinDate },
              ].map((row) => (
                <div key={row.label}>
                  <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-faint">
                    <Icon name={row.icon} size={12} />
                    {row.label}
                  </dt>
                  <dd className="mt-0.5 break-words text-sm text-text">{row.value}</dd>

                  {/* Reports the current setting only — nothing here changes it. */}
                  {row.visibility && (
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-faint">
                      <Icon name={row.visibility === 'public' ? 'globe' : 'lock'} size={10} />
                      {row.visibility === 'public'
                        ? 'Public to members'
                        : 'Private to management'}
                    </p>
                  )}
                </div>
              ))}
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  )
}
