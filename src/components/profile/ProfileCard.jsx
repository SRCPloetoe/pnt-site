import Card from '../ui/Card.jsx'
import ImagePlaceholder from '../ui/ImagePlaceholder.jsx'

/**
 * The card used by both Leadership and Project Groups: a square image on the
 * left, identity on the right, and an optional "Learn more" that opens the
 * detail popup.
 *
 * The two pages differ only in labelling — a person's name and role become a
 * group's name and code — so they share this component rather than each
 * growing their own near-duplicate.
 */
export default function ProfileCard({ image, title, subtitle, meta, onOpen }) {
  return (
    <Card interactive className="flex h-full gap-4 p-4">
      <ImagePlaceholder src={image} ratio="1:1" className="w-32 shrink-0" alt="" />

      <div className="flex min-w-0 flex-col">
        <h3 className="font-display font-semibold leading-snug text-heading">{title}</h3>
        <p className="mt-0.5 text-sm text-muted">{subtitle}</p>

        {/* Extra identity row — Project Groups uses this for the group lead(s). */}
        {meta && <div className="mt-2">{meta}</div>}

        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            className="link-internal mt-auto pt-3 text-left text-sm"
          >
            Learn more
          </button>
        )}
      </div>
    </Card>
  )
}
