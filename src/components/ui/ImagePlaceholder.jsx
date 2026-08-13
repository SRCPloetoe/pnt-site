import { useState } from 'react'
import Icon from './Icon.jsx'
import { asset } from '../../lib/asset.js'

/**
 * An image slot that degrades into a labelled placeholder.
 *
 * The brief requires empty image areas to display the filepath they pull from,
 * so PNT can fill the site in one file at a time. Because media lives in
 * `public/`, the path shown here is the literal path to drop a file into —
 * add the file, refresh, and the real image replaces the placeholder with no
 * code change.
 */

/* Kept unexported so this module exports only a component, per the
   react-refresh lint rule. */
const RATIOS = {
  '16:9': 'aspect-[16/9]',
  '4:3': 'aspect-[4/3]',
  '1:1': 'aspect-square',
  '3:2': 'aspect-[3/2]',
}

/**
 * `className` lands on an OUTER wrapper rather than on the aspect-ratio frame.
 * The frame needs `w-full`, and Tailwind resolves conflicting width utilities
 * by CSS source order, not by class-string order — so a caller passing `w-20`
 * would silently lose to it. Keeping them on separate elements means caller
 * sizing always wins.
 */
export default function ImagePlaceholder({
  src,
  alt = '',
  ratio = '4:3',
  className = '',
  imgClassName = '',
}) {
  const [failed, setFailed] = useState(false)
  const frame = `${RATIOS[ratio] ?? RATIOS['4:3']} w-full overflow-hidden rounded-sm`

  return (
    <div className={className}>
      {!src || failed ? (
        <div
          className={`${frame} flex flex-col items-center justify-center gap-2 border border-dashed border-border-strong bg-surface-sunken p-3 text-center`}
        >
          <Icon name="image" size={18} className="text-faint" />
          <code className="break-all font-mono text-[10px] leading-relaxed text-faint">
            {src || 'no path set'}
          </code>
          <span className="font-mono text-[10px] text-faint/70">{ratio}</span>
        </div>
      ) : (
        <div className={`${frame} bg-surface-sunken`}>
          {/* Nearly every media path on the site arrives here, so resolving
              the base URL once in this component covers most of them. The
              placeholder above still shows the authored path, which is what
              someone dropping files in needs to see. */}
          <img
            src={asset(src)}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover ${imgClassName}`}
          />
        </div>
      )}
    </div>
  )
}
