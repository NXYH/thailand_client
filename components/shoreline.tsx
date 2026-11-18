// Decorative sand -> surf -> sea edge that sits above the footer. Waves drift via .shore-drift.
const wave = "M0 40 Q 90 10 180 40 T 360 40 T 540 40 T 720 40 T 900 40 T 1080 40 T 1260 40 T 1440 40 T 1620 40 T 1800 40 T 1980 40 T 2160 40 V 60 H 0 Z"

export function Shoreline() {
  return (
    <svg aria-hidden viewBox="0 0 1440 128" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-full block h-20 w-full overflow-hidden sm:h-32">
      <path d="M0 0 H1440 V70 Q 1200 48 960 62 T 480 58 T 0 70 Z" fill="#f3dfb0" />
      <path d="M0 62 Q 240 44 480 60 T 960 62 T 1440 58 V128 H0 Z" fill="#fff" />
      <path d="M0 74 Q 240 58 480 72 T 960 74 T 1440 70 V128 H0 Z" fill="#106482" />
      <defs>
        {/* fades to nothing so the waves melt into the flat footer body */}
        <linearGradient id="shore-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a8a9e" stopOpacity=".6" />
          <stop offset="1" stopColor="#1a8a9e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="shore-drift" style={{ ["--d" as string]: "14s" }}>
        <path d={wave} transform="translate(0 52)" fill="url(#shore-fade)" />
      </g>
      <g className="shore-drift" style={{ ["--d" as string]: "9s" }}>
        <path d={wave} transform="translate(-180 70)" fill="url(#shore-fade)" />
      </g>
      <g className="shore-bob" opacity=".35" fill="#e8833a">
        <path d="M1020 74 L1150 74 L1130 86 Q1085 90 1040 86 Z" />
        <path d="M1150 74 L1190 62 L1152 71 Z" />
        <rect x="1070" y="62" width="40" height="12" rx="3" />
      </g>
    </svg>
  )
}
