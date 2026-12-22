import { CollectionArt } from './collection-art'
import { SignalArt } from './signal-art'

const illustrations: Partial<Record<string, () => React.ReactNode>> = {
  dollshelf: CollectionArt,
  phroob: Studio,
  quantchat: SignalArt,
  thinkstrong: Memory,
  'the-mall-directory': Floors,
  animaquest: Compass,
  lifescroll: Garden,
}

export function ProductArt({ slug }: { slug: string }) {
  const Illustration = illustrations[slug]
  if (!Illustration) return null
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 560 360" fill="none" stroke="currentColor">
        <defs>
          <pattern
            id="points"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
            x="9"
            y="9"
          >
            <circle
              cx="9"
              cy="9"
              r=".9"
              fill="currentColor"
              stroke="none"
              opacity=".35"
            />
          </pattern>
          <radialGradient id="fade">
            <stop offset=".5" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="vignette">
            <rect width="560" height="360" fill="url(#fade)" />
          </mask>
        </defs>
        <rect
          width="560"
          height="360"
          fill="url(#points)"
          stroke="none"
          mask="url(#vignette)"
        />
        <Illustration />
      </svg>
    </div>
  )
}

function Memory() {
  return (
    <g transform="translate(280 180) rotate(-12)">
      {Array.from({ length: 36 }, (_, i) => {
        const x = ((i % 6) - 2.5) * 47
        const y = (Math.floor(i / 6) - 2.5) * 47
        const lit = [3, 8, 14, 19, 22, 27, 32].includes(i)
        return (
          <rect
            key={i}
            x={x - 20}
            y={y - 20}
            width="40"
            height="40"
            rx="9"
            fill="currentColor"
            fillOpacity={lit ? 0.75 : 0.045}
            strokeOpacity={lit ? 1 : 0.28}
          />
        )
      })}
    </g>
  )
}

function Floors() {
  return (
    <>
      {[2, 1, 0].map((n) => (
        <g
          key={n}
          transform={`translate(280 ${111 + 66 * n}) scale(1 .49) rotate(45)`}
          opacity={1 - n * 0.31}
        >
          <path
            d="M-144 -110 H144 V110 H-144Z"
            fill="var(--background)"
            strokeWidth="2.5"
          />
          <path
            d="M-132 -98 H-20 V-22 H-132Z M20 -98 H132 V-22 H20Z M-132 22 H-60 V98 H-132Z M-60 22 H-20 V98 H-60Z M20 22 H132 V98 H20Z M-92 -98 V-22 M-56 -98 V-22 M76 -98 V-22 M58 22 V98 M96 22 V98"
            fill="currentColor"
            fillOpacity=".13"
            strokeWidth="1.5"
          />
          <path
            d="M76 -98 H132 V-22 H76Z"
            fill="currentColor"
            fillOpacity={n === 0 ? 0.8 : 0.15}
          />
        </g>
      ))}
      <path d="M280 223V111H396V48" strokeDasharray="3 5" />
      <circle cx="396" cy="48" r="6" fill="currentColor" />
      <circle cx="396" cy="48" r="12" opacity=".55" />
    </>
  )
}

function Studio() {
  return (
    <g strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id="glass" x2=".85" y2="1">
          <stop stopColor="currentColor" stopOpacity=".25" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".025" />
        </linearGradient>
      </defs>
      <g transform="translate(88 62) skewY(-5)">
        <rect
          x="-13"
          y="14"
          width="304"
          height="213"
          rx="14"
          strokeOpacity=".3"
        />
        <rect width="304" height="213" rx="14" fill="var(--background)" />
        <rect width="304" height="213" rx="14" fill="url(#glass)" />
        <path d="M0 34H304M68 34V213" opacity=".5" />
        <path d="M18 18h.5M30 18h.5M42 18h.5" strokeWidth="5" />
        <path
          d="M17 57H50M17 72H44M17 87H53M17 102H40"
          opacity=".54"
          strokeWidth="3"
        />
        <rect
          x="88"
          y="54"
          width="194"
          height="138"
          rx="7"
          strokeDasharray="3 5"
          opacity=".48"
        />
        <path
          d="M151 98L122 122L151 146M198 98L227 122L198 146M186 85L163 159"
          strokeWidth="4"
        />
      </g>
      <g transform="translate(336 98) skewY(8)">
        <rect width="113" height="204" rx="19" fill="var(--background)" />
        <rect width="113" height="204" rx="19" fill="url(#glass)" />
        <path d="M44 12H69M40 193H73" strokeWidth="3" />
        <rect
          x="13"
          y="30"
          width="87"
          height="71"
          rx="7"
          fill="currentColor"
          fillOpacity=".13"
          strokeOpacity=".6"
        />
        <path
          d="M18 90L43 55L61 78L72 67L94 90Z"
          fill="currentColor"
          fillOpacity=".32"
        />
        <circle cx="75" cy="46" r="6" fill="currentColor" />
        <path
          d="M15 118H80M15 130H95M15 142H64"
          strokeWidth="3"
          opacity=".65"
        />
        <rect
          x="13"
          y="156"
          width="87"
          height="20"
          rx="5"
          fill="currentColor"
          fillOpacity=".55"
        />
      </g>
      <path
        d="M276 205L299 283L310 257L334 281L350 264L325 241L352 230Z"
        fill="currentColor"
        stroke="var(--background)"
        strokeWidth="5"
      />
    </g>
  )
}

function Compass() {
  return (
    <g transform="translate(280 180)">
      <circle r="131" opacity=".55" />
      <circle r="112" strokeWidth="11" strokeDasharray="1 4.864" />
      <circle r="98" opacity=".4" />
      {Array.from({ length: 8 }, (_, i) => (
        <g
          key={i}
          transform={`rotate(${i * 45 + 22}) scale(${i % 2 ? 0.6 : 1})`}
        >
          <path d="M-23 -23L0 -148L23 -23L0 0Z" fill="var(--background)" />
          <path
            d="M0 0V-148L23 -23Z"
            fill="currentColor"
            opacity={i === 0 ? 1 : 0.38}
          />
        </g>
      ))}
      <circle r="15" fill="var(--background)" strokeWidth="2" />
      <circle r="6" fill="currentColor" />
    </g>
  )
}

function Garden() {
  return (
    <g transform="translate(280 180)" strokeLinecap="round">
      <circle r="129" strokeWidth="2" opacity=".25" />
      <circle
        r="129"
        strokeWidth="4"
        strokeDasharray="573 811"
        transform="rotate(-90)"
      />
      <circle
        r="111"
        strokeWidth="9"
        strokeDasharray="1 10.624"
        opacity=".66"
      />
      <g strokeWidth="2">
        <path
          d="M0 55V2 Q-5 -49 62 -60 Q60 -4 0 2 M0 26Q-5 -26 -58 -25 Q-53 28 0 26Z"
          fill="currentColor"
          fillOpacity=".22"
        />
        <path d="M0 2L41 -41M0 26L-38 -8 M-51 62Q0 36 51 62" />
      </g>
      <circle
        cx="-124"
        cy="34"
        r="8"
        fill="currentColor"
        stroke="var(--background)"
        strokeWidth="3"
      />
    </g>
  )
}
