import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PntMap from '../components/map/PntMap.jsx'
import ProfileCard from '../components/profile/ProfileCard.jsx'
import ProfileModal from '../components/profile/ProfileModal.jsx'
import Icon from '../components/ui/Icon.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { PROJECT_GROUPS } from '../data/projectGroups.js'
import { DEFAULT_VIEW } from '../data/venueCoordinates.js'
import { FORMS } from '../constants'

/**
 * Same card and popup system as Leadership, with the fields relabelled per the
 * brief: name → group name, role → group code, join date → group lead, grade →
 * member list, school → affiliation, LinkedIn → group link.
 */
function groupDetails(group) {
  return [
    { icon: 'users', label: 'Group name', value: group.name },
    { icon: 'tag', label: 'Group code', value: group.code },
    { icon: 'school', label: 'School / team / type', value: group.affiliation },
    {
      icon: 'user',
      label: group.leads.length > 1 ? 'Group leads' : 'Group lead',
      value: (
        <span className="block space-y-0.5">
          {group.leads.map((lead) => (
            <span key={lead} className="block">
              {lead}
            </span>
          ))}
        </span>
      ),
    },
    {
      icon: 'users',
      label: 'Members',
      // Rendered as separate lines, per the brief.
      value: (
        <span className="block space-y-0.5">
          {group.members.map((member) => (
            <span key={member} className="block">
              {member}
            </span>
          ))}
        </span>
      ),
    },
    { icon: 'map-pin', label: 'Region', value: group.region },
    { icon: 'link', label: 'Group link', value: group.link ? 'Visit' : null, href: group.link },
  ]
}

export default function ProjectGroups() {
  const [active, setActive] = useState(null)

  const groupMarkers = useMemo(
    () =>
      PROJECT_GROUPS.map((group, index) => ({
        id: group.id,
        position: group.position,
        tone: index % 2 === 0 ? 'accent' : 'alt',
        popup: (
          <div className="w-52 p-3">
            <p className="font-display text-sm font-semibold text-heading">{group.name}</p>
            <p className="mt-0.5 font-mono text-xs text-faint">{group.code}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">{group.affiliation}</p>
            <p className="mt-1 text-xs text-muted">{group.region}</p>
          </div>
        ),
      })),
    [],
  )

  return (
    <div>
      <PageHeader
        title="Project Groups"
        subtitle="This is placeholder subtitle text about the school clubs, robotics teams, and community groups running Project NexTech programs locally."
      />

      {/* Where the active groups are, above the cards and below the subtitle. */}
      <div className="mb-10 h-[380px] overflow-hidden rounded-md border border-border">
        <PntMap markers={groupMarkers} center={DEFAULT_VIEW.center} zoom={DEFAULT_VIEW.zoom} />
      </div>

      <Reveal as="ul" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PROJECT_GROUPS.map((group) => (
          <li key={group.id}>
            <ProfileCard
              image={group.image}
              title={group.name}
              subtitle={group.code}
              /* Label styled like the Curriculum course code — uppercase mono
                 at the same size — with the lead names stacked underneath it,
                 one line and one icon per lead. */
              meta={
                <div>
                  <p className="font-mono text-xs uppercase text-faint">
                    {group.leads.length > 1 ? 'Group Leads' : 'Group Lead'}
                  </p>
                  <div className="mt-1 space-y-0.5">
                    {group.leads.map((lead) => (
                      <p key={lead} className="flex items-start gap-1.5 text-sm text-muted">
                        <span className="mt-0.5 shrink-0 text-accent-alt">
                          <Icon name="user" size={14} />
                        </span>
                        {lead}
                      </p>
                    ))}
                  </div>
                </div>
              }
              onOpen={() => setActive(group)}
            />
          </li>
        ))}
      </Reveal>

      <section className="mt-20 text-center">
        <SectionHeader small>Start your own group today!</SectionHeader>
        <p className="mt-3 text-muted">
          <Link to="/volunteer" className="link-internal">
            Become a volunteer
          </Link>
          , begin contributing, and complete the{' '}
          <a
            href={FORMS.projectGroupCreation}
            target="_blank"
            rel="noreferrer"
            className="link-external"
          >
            Project Group Creation Form
          </a>
          !
        </p>
      </section>

      <ProfileModal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.name}
        subtitle={active?.code}
        carousel={active?.carousel}
        paragraphs={active?.paragraphs ?? []}
        details={active ? groupDetails(active) : []}
      />
    </div>
  )
}
