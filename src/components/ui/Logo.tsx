// PitchIQ mark: a cricket ball (circle + two seam stitch arcs) carrying the
// "IQ" monogram. Single-color-scheme vector — crisp at any size.
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-label="PitchIQ logo"
      role="img"
    >
      {/* Ball */}
      <circle cx="20" cy="20" r="19" fill="#2563EB" />
      <circle cx="20" cy="20" r="19" stroke="#1D4ED8" strokeWidth="1.5" />
      {/* Seam — two stitch arcs */}
      <path
        d="M7 31 C 14 24, 26 24, 33 31"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="2.6 2.8"
        fill="none"
      />
      <path
        d="M7 34.5 C 14 27.5, 26 27.5, 33 34.5"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="2.2 2.8"
        fill="none"
      />
      {/* IQ monogram */}
      <text
        x="20"
        y="21.5"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="var(--font-geist), system-ui, sans-serif"
        fontSize="14"
        fontWeight="700"
        letterSpacing="-0.5"
        fill="#FFFFFF"
      >
        IQ
      </text>
    </svg>
  );
}
