import { useId } from 'react'
import './index.scss'

/** The Arte Diez "10" mark with the four-area colour stripe cleanly clipped inside the rounded tile. */
function Mark({ size = 32, stripe = true }: { size?: number; stripe?: boolean }) {
  const clipId = useId()
  const radius = size <= 24 ? 9 : 10

  return (
    <svg className="adz-mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <defs>
        <clipPath id={clipId}>
          <rect width="40" height="40" rx={radius} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="40" height="40" fill="#e4572e" />
        <text
          x="19.5"
          y={stripe ? 25.5 : 27}
          textAnchor="middle"
          fontSize={stripe ? 19.5 : 21.5}
          fontWeight="800"
          letterSpacing="-1.2"
          fill="#fff"
          fontFamily="var(--font-display), var(--font-body), sans-serif"
        >
          10
        </text>
        {stripe && (
          <g>
            <rect x="0" y="34.5" width="10" height="5.5" fill="#f3a712" />
            <rect x="10" y="34.5" width="10" height="5.5" fill="#a8c686" />
            <rect x="20" y="34.5" width="10" height="5.5" fill="#669bbc" />
            <rect x="30" y="34.5" width="10" height="5.5" fill="#29335c" />
          </g>
        )}
      </g>
    </svg>
  )
}

/**
 * Home link at the start of the breadcrumbs: plain school wordmark, aligned with the content column.
 * Payload sizes this slot for an 18px icon, so the slot is resized in index.scss.
 */
export function Icon() {
  return <span className="adz-home">Arte Diez</span>
}

/** Large logo used on login, forgot-password and create-first-user views. */
export function Logo() {
  return (
    <div className="adz-logo">
      <Mark size={50} />
      <div className="adz-logo__text">
        <span className="adz-logo__name">Arte Diez</span>
        <span className="adz-logo__sub">Escuela de Arte Número Diez · CMS</span>
      </div>
    </div>
  )
}
