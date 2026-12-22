const illustrations: Partial<Record<string, () => React.ReactNode>> = {
  dollshelf: Collection,
  phroob: Studio,
  quantchat: Signal,
  'brain-trainer': Memory,
  'the-mall-directory': Floors,
  lattice: Lattice,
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

// Two profiles interpolated into a rippling surface. The points on the
// leading edge are decorative, independent of any financial data.
function Signal() {
  return (
    <>
      <defs>
        <linearGradient id="signal">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset=".24" stopColor="currentColor" stopOpacity=".75" />
          <stop offset=".52" stopColor="currentColor" stopOpacity=".45" />
          <stop offset=".72" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="currentColor" stopOpacity=".45" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke="url(#signal)">
        {Array.from({ length: 54 }, (_, i) => {
          const t = i / 53
          const y = 60 * Math.sin(t * Math.PI)
          return (
            <path
              key={i}
              strokeWidth={i === 0 ? 2 : 1}
              opacity={i === 0 ? 1 : 0.78 - 0.52 * t}
              d={`M0 ${258 - 88 * t}
          C92 ${258 - 90 * t} ${90 + t * 58} ${144 + 144 * t} ${162 + t * 54} ${144 + 144 * t}
          S${218 + t * 47} ${206 - 78 * t - y} ${260 + t * 60} ${206 - 78 * t - y}
          C${329 + t * 33} ${206 - 78 * t - y} ${318 + t * 51} ${54 + 205 * t} ${396 + t * 14} ${54 + 205 * t}
          S${486 - t * 12} ${188 + 62 * t - y} 560 ${188 + 62 * t - y}`}
            />
          )
        })}
      </g>
      {[
        [162, 144],
        [260, 206],
        [396, 54],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d={`M0 -28 V${305 - y}`} strokeDasharray="2 5" opacity=".45" />
          <circle r="27" stroke="none" fill="url(#glow)" />
          <circle r="9" opacity=".5" />
          <circle
            r="4"
            fill="currentColor"
            stroke="var(--background)"
            strokeWidth="1.5"
          />
        </g>
      ))}
    </>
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

function Lattice() {
  return (
    <>
      {Array.from({ length: 5 }, (_plane, layer) => (
        <g
          key={layer}
          transform={`translate(280 ${106 + 37 * layer})`}
          opacity={1 - layer * 0.14}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i} transform={`translate(${(i - 2) * 41} ${(i - 2) * 19})`}>
              <path d="M-82 38L82 -38" strokeOpacity=".6" />
              <path
                transform="scale(-1 1)"
                d={`M${(i - 2) * 82 - 82} 38L${(i - 2) * 82 + 82} -38`}
                strokeOpacity=".55"
              />
              {Array.from({ length: 5 }, (_node, j) => (
                <g
                  key={j}
                  transform={`translate(${(j - 2) * 41} ${(2 - j) * 19})`}
                >
                  {layer < 4 ? <path d="M0 0V37" opacity=".6" /> : null}
                  <circle r="3" fill="currentColor" />
                </g>
              ))}
            </g>
          ))}
        </g>
      ))}
    </>
  )
}

function Collection() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id="satin" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="currentColor" stopOpacity=".44" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".06" />
        </linearGradient>
        <g id="card">
          <rect
            x="-87"
            y="-119"
            width="174"
            height="238"
            rx="16"
            fill="var(--background)"
            strokeWidth="1.4"
          />
          <rect
            x="-80"
            y="-112"
            width="160"
            height="224"
            rx="11"
            fill="url(#satin)"
            fillOpacity=".4"
            strokeOpacity=".35"
          />
        </g>
        <path
          id="glint"
          d="M0 -14 Q2 -2 11 0 Q2 2 0 14 Q-2 2 -11 0 Q-2 -2 0 -14Z"
          fill="currentColor"
          stroke="none"
        />
      </defs>
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${280 + side * 84} 191) rotate(${side * 19})`}
          opacity=".66"
        >
          <use href="#card" />
          <use href="#glint" x={side * 50} y="-78" />
          <use href="#glint" x={side * 39} y="30" />
          <path d="M-60 77H60 M-60 87H43" opacity=".55" />
        </g>
      ))}
      <g transform="translate(280 165)">
        <use href="#card" />
        <g strokeWidth="1.6">
          <path d="M-10 -77a10 10 0 1 1 15 8 Q0 -66 0 -60L-43 -38H43L0 -60" />
          <path
            fill="var(--background)"
            d="M-23 -52L-14 -56Q0 -23 14 -56L23 -52L26 -32L17 -9Q47 19 60 61Q0 89 -60 61Q-47 19 -17 -9L-26 -32Z"
          />
          <path
            fill="url(#satin)"
            d="M-23 -52L-14 -56Q0 -23 14 -56L23 -52L26 -32L17 -9Q47 19 60 61Q0 89 -60 61Q-47 19 -17 -9L-26 -32Z"
          />
          <path d="M-19 -15Q0 -11 19 -15M-17 -9Q0 -5 17 -9 M-56 52Q0 77 56 52" />
          <path
            d="M-12 -8 Q-29 22 -35 60M-5 -7L-11 64M5 -7L11 64 M12 -8Q29 22 35 60"
            opacity=".55"
          />
        </g>
        <use href="#glint" x="-51" y="-3" />
        <use href="#glint" x="49" y="-55" />
        <use href="#glint" transform="translate(58 -69) scale(.42)" />
      </g>
      <use href="#glint" x="62" y="151" />
      <use href="#glint" x="499" y="224" />
    </g>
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
