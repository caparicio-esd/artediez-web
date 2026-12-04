import './index.scss'

/** The "10" mark with the area colour stripe. Uses currentColor so it works in light and dark themes. */
const Mark = ({ size = 32 }: { size?: number }) => (
  <svg className="adz-mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
    <rect width="40" height="40" rx="10" fill="#e4572e" />
    <text
      x="20"
      y="26.5"
      textAnchor="middle"
      fontSize="19"
      fontWeight="800"
      letterSpacing="-1"
      fill="#fff"
      fontFamily="var(--font-display), var(--font-body)"
    >
      10
    </text>
    <g>
      <rect x="0" y="35" width="10" height="5" fill="#f3a712" />
      <rect x="10" y="35" width="10" height="5" fill="#a8c686" />
      <rect x="20" y="35" width="10" height="5" fill="#669bbc" />
      <rect x="30" y="35" width="10" height="5" fill="#29335c" />
    </g>
  </svg>
)

/** Nav icon / admin favicon. */
export function Icon() {
  return <Mark size={28} />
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
