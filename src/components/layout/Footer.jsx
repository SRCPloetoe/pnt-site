import { NavLink } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import { NAV_FOOTER, ORG, SOCIAL, SOCIAL_ORDER } from '../../constants'

/**
 * Terms/Policies left, copyright centered, social icons right.
 * Footer links are site chrome, so they keep the normal pointer rather than
 * the custom redirect cursors.
 */
export default function Footer() {
  return (
    <footer className="border-t border-accent-alt/60 bg-surface">
      <div className="mx-auto grid max-w-[1180px] gap-4 px-6 py-6 text-sm md:grid-cols-3 md:items-center">
        <nav className="flex justify-center gap-5 md:justify-start">
          {NAV_FOOTER.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive
                  ? 'text-accent underline decoration-accent/70 decoration-2 underline-offset-[6px]'
                  : 'text-muted transition-colors hover:text-heading'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <p className="text-center text-xs text-faint">
          © {ORG.copyrightYear} {ORG.legalName} All rights reserved.
        </p>

        <div className="flex justify-center gap-4 md:justify-end">
          {SOCIAL_ORDER.map((key) => (
            <a
              key={key}
              href={SOCIAL[key].url}
              target="_blank"
              rel="noreferrer"
              aria-label={SOCIAL[key].label}
              className="text-muted transition-colors hover:text-accent"
            >
              <Icon name={key} size={18} title={SOCIAL[key].label} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
