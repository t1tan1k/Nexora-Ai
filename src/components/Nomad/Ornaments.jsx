// Kyrgyz ornaments drawn with currentColor, so they follow the theme and accent.

/** Түндүк — the crown of the yurt: two rings, crossed laths and the roof poles around it. */
export function Tunduk({ className = '', spin = false }) {
  return (
    <svg
      className={`tunduk ${spin ? 'spin' : ''} ${className}`}
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path className="tunduk-rings" strokeWidth="2" d="M104 60a44 44 0 1 1-88 0a44 44 0 1 1 88 0M100 60a40 40 0 1 1-80 0a40 40 0 1 1 80 0" />
      <path
        className="tunduk-laths"
        strokeWidth="3"
        d="M47.0 22.2Q43.0 60 47.0 97.8 M60.0 20.0Q60.0 60 60.0 100.0 M73.0 22.2Q77.0 60 73.0 97.8 M22.2 47.0Q60 43.0 97.8 47.0 M20.0 60.0Q60 60.0 100.0 60.0 M22.2 73.0Q60 77.0 97.8 73.0"
      />
      <path
        className="tunduk-spokes"
        strokeWidth="1.6"
        d="M106.0 60.0L117.0 60.0 M104.4 71.9L115.1 74.8 M99.8 83.0L109.4 88.5 M92.5 92.5L100.3 100.3 M83.0 99.8L88.5 109.4 M71.9 104.4L74.8 115.1 M60.0 106.0L60.0 117.0 M48.1 104.4L45.2 115.1 M37.0 99.8L31.5 109.4 M27.5 92.5L19.7 100.3 M20.2 83.0L10.6 88.5 M15.6 71.9L4.9 74.8 M14.0 60.0L3.0 60.0 M15.6 48.1L4.9 45.2 M20.2 37.0L10.6 31.5 M27.5 27.5L19.7 19.7 M37.0 20.2L31.5 10.6 M48.1 15.6L45.2 4.9 M60.0 14.0L60.0 3.0 M71.9 15.6L74.8 4.9 M83.0 20.2L88.5 10.6 M92.5 27.5L100.3 19.7 M99.8 37.0L109.4 31.5 M104.4 48.1L115.1 45.2"
      />
    </svg>
  )
}

/** Кочкор мүйүз — the ram's horn motif. */
export function Horn({ className = '' }) {
  return (
    <svg
      className={`horn ${className}`}
      viewBox="0 0 48 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M24 22V12C24 6 19 3 14 4.5S7.5 11 11.5 13 17 10 14.5 8.3M24 12C24 6 29 3 34 4.5S40.5 11 36.5 13 31 10 33.5 8.3M24 22l-4 2M24 22l4 2" />
    </svg>
  )
}

/** A thin ornament line: horns repeated, with a diamond in the middle. */
export function OrnamentDivider({ className = '' }) {
  return (
    <div className={`orn-divider ${className}`} aria-hidden="true">
      <span className="orn-line" />
      <Horn />
      <span className="orn-line" />
    </div>
  )
}
