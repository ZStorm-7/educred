// The picture behind the top of the home page: paper, a morning sun, rolling fields,
// and one path that climbs from grade 6 to grade 12.
const STOPS = [[150, 250, "6"], [520, 176, "9"], [455, 74, "12"]];

export default function HeroSky() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="halo"><i /></div>
      <svg className="hills" viewBox="0 0 1200 300" preserveAspectRatio="none">
        <path className="hill-far" d="M0 140C180 60 330 70 520 130S900 190 1200 70V300H0Z" />
        <path className="hill-mid" d="M0 210C220 130 420 150 640 205S1010 230 1200 160V300H0Z" />
        <path className="hill-near" d="M0 265C260 215 500 235 720 265S1060 275 1200 240V300H0Z" />
        <path className="furrow" d="M40 245C250 180 430 190 610 235M700 245C860 262 1030 240 1180 195M90 285C300 250 460 262 600 285" />
      </svg>
      <svg className="trail" viewBox="0 0 600 300">
        <path className="trail-line" d="M60 300C90 250 210 262 300 240S560 215 520 176S330 150 350 115S440 100 455 74" />
        {STOPS.map(([x, y, grade]) => (
          <g key={grade} transform={`translate(${x} ${y})`}><path className="post" d="M0 0V-34" /><path className="flag" d="M0-34H34L27-25L34-16H0Z" /><text x="14" y="-20">{grade}</text></g>
        ))}
      </svg>
    </div>
  );
}
