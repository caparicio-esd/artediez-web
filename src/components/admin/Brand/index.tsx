import './index.scss'

/** The "10" mark with the area colour stripe. Uses currentColor so it works in light and dark themes. */
const Mark = ({ size = 32, stripe = true }: { size?: number; stripe?: boolean }) => (
  <svg className="adz-mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
    <rect width="40" height="40" rx="10" fill="#e4572e" />
    <text
      x="20"
      y={stripe ? 26.5 : 27.5}
      textAnchor="middle"
      fontSize={stripe ? 19 : 21}
      fontWeight="800"
      letterSpacing="-1"
      fill="#fff"
      fontFamily="var(--font-display), var(--font-body)"
    >
      10
    </text>
    {stripe && (
      <g>
        <rect x="0" y="35" width="10" height="5" fill="#f3a712" />
        <rect x="10" y="35" width="10" height="5" fill="#a8c686" />
        <rect x="20" y="35" width="10" height="5" fill="#669bbc" />
        <rect x="30" y="35" width="10" height="5" fill="#29335c" />
      </g>
    )}
  </svg>
)

/**
 * Home link at the start of the breadcrumbs: the mark plus the app name, like an app switcher.
 * Payload sizes this slot for an 18px icon, so the slot is resized in index.scss.
 */
export function Icon() {
  return (
    <span className="adz-home">
      <Mark size={22} stripe={false} />
      <span className="adz-home__name">Arte Diez</span>
    </span>
  )
}

/** Large logo (login, create-first-user…). */
export function Logo() {
  return (
    <div className="adz-logo">
      <Mark size={56} />
      <div className="adz-logo__text">
        <span className="adz-logo__name">Arte Diez</span>
        <span className="adz-logo__sub">Escuela de Arte Número Diez · CMS</span>
      </div>
    </div>
  )
}
