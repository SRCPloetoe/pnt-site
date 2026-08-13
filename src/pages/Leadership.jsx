import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProfileCard from '../components/profile/ProfileCard.jsx'
import ProfileModal from '../components/profile/ProfileModal.jsx'
import Card from '../components/ui/Card.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import {
  BOARD_OF_ADVISORS,
  BOARD_OF_ADVISORS_FEATURED,
  BOARD_OF_DIRECTORS,
  DEPARTMENT_MANAGERS,
  EXECUTIVE_COMMITTEE,
} from '../data/leadership.js'
import { FORMS } from '../constants'

function memberDetails(member) {
  return [
    { icon: 'user', label: 'Name', value: member.name },
    {
      icon: 'tag',
      label: member.roles.length > 1 ? 'Roles' : 'Role',
      value: (
        <span className="block space-y-0.5">
          {member.roles.map((role) => (
            <span key={role} className="block">
              {role}
            </span>
          ))}
        </span>
      ),
    },
    { icon: 'calendar', label: 'Joined', value: member.joinDate },
    { icon: 'users', label: 'Grade', value: member.grade },
    { icon: 'school', label: 'School', value: member.school },
    { icon: 'map-pin', label: 'Region', value: member.region },
    { icon: 'linkedin', label: 'LinkedIn', value: member.linkedin ? 'Profile' : null, href: member.linkedin },
  ]
}

function MemberGrid({ members, onOpen }) {
  return (
    <Reveal as="ul" className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {members.map((member) => (
        <li key={member.id}>
          <ProfileCard
            image={member.image}
            title={member.name}
            subtitle={member.role}
            onOpen={() => onOpen(member)}
          />
        </li>
      ))}
    </Reveal>
  )
}

export default function Leadership() {
  const [active, setActive] = useState(null)

  return (
    <div>
      <PageHeader
        title="Leadership"
        subtitle="This is placeholder subtitle text about the students who run Project NexTech and the boards that support them."
      />

      <section>
        <SectionHeader subtitle="Runs the organization day to day">
          Executive Committee
        </SectionHeader>
        <MemberGrid members={EXECUTIVE_COMMITTEE} onOpen={setActive} />
      </section>

      <section className="mt-16">
        <SectionHeader subtitle="Leads each department's volunteers and projects">
          Department Managers
        </SectionHeader>
        <MemberGrid members={DEPARTMENT_MANAGERS} onOpen={setActive} />
      </section>

      <section className="mt-16">
        <SectionHeader subtitle="Provides governance and financial oversight">
          Board of Directors
        </SectionHeader>
        <MemberGrid members={BOARD_OF_DIRECTORS} onOpen={setActive} />
      </section>

      <section className="mt-16">
        <SectionHeader subtitle="Offers outside guidance on strategy and growth">
          Board of Advisors
        </SectionHeader>

        {/* One grid for all nine, with the chair spanning two rows. Normal grid
            auto-flow then does the rest: at three columns the first four
            name-only cards fill the two columns beside the chair and the fifth
            wraps underneath it; at two columns the third wraps underneath; at
            one column everything simply stacks. */}
        <Reveal as="ul" className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li className="row-span-2">
            <ProfileCard
              image={BOARD_OF_ADVISORS_FEATURED.image}
              title={BOARD_OF_ADVISORS_FEATURED.name}
              subtitle={BOARD_OF_ADVISORS_FEATURED.role}
            />
          </li>

          {BOARD_OF_ADVISORS.map((advisor) => (
            <li key={advisor.id}>
              <Card className="h-full px-4 py-3">
                <p className="font-display text-sm font-semibold leading-snug text-heading">
                  {advisor.name}
                </p>
                <p className="mt-0.5 text-xs text-muted">{advisor.role}</p>
              </Card>
            </li>
          ))}
        </Reveal>
      </section>

      <section className="mt-20 text-center">
        <SectionHeader small>Interested in applying?</SectionHeader>
        <p className="mt-3 text-muted">
          <Link to="/volunteer" className="link-internal">
            Become a volunteer
          </Link>
          , begin contributing, and complete the{' '}
          <a
            href={FORMS.leadershipApplication}
            target="_blank"
            rel="noreferrer"
            className="link-external"
          >
            Leadership Application
          </a>
          !
        </p>
      </section>

      <ProfileModal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.name}
        /* Header shows only the primary role, matching the card. The full list
           lives in the popup's ROLES detail row. */
        subtitle={active?.role}
        carousel={active?.carousel}
        paragraphs={active?.paragraphs ?? []}
        details={active ? memberDetails(active) : []}
      />
    </div>
  )
}
