/**
 * Generated surfaces. Every value is fixed, not random, so the server and the
 * browser draw the same thing, and each one says something true about the
 * product: channels carrying payments, a ledger of sats, lines staying up.
 */

const GLYPHS = "₿ 0 1 ⚡ 0 0 1 ₿ 1 0 ⚡ 1 0 0 ₿ 1 ⚡ 0 1 0 0 ₿ 1 0 ⚡ 0 1 1 ₿ 0 ⚡ 1 0 1 0 ₿";

export function LedgerTexture({ label, sub }: { label: string; sub?: string }) {
  return (
    <div className="texture texture-ledger" aria-hidden="true">
      <div className="texture-glyphs">
        {Array.from({ length: 9 }, (_, row) => (
          <span key={row}>{GLYPHS}</span>
        ))}
      </div>
      <div className="texture-plate">
        <strong>{label}</strong>
        {sub ? <small>{sub}</small> : null}
      </div>
    </div>
  );
}

const LINES = [
  { id: "LN-01", ticks: 34 },
  { id: "LN-02", ticks: 34 },
  { id: "LN-03", ticks: 34 },
];

export function UptimeTexture() {
  return (
    <div className="texture texture-uptime" aria-hidden="true">
      {LINES.map((line, row) => (
        <div className="texture-line" key={line.id}>
          <div className="texture-ticks">
            {Array.from({ length: line.ticks }, (_, index) => (
              <span key={index} style={{ animationDelay: `${(index * 70 + row * 240) % 2400}ms` }} />
            ))}
          </div>
          <div className="texture-line-foot">
            <span className="mono">{line.id}</span>
            <span className="mono texture-online">
              <i />
              ONLINE
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function GridTexture() {
  return (
    <svg className="texture texture-grid" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id="nodex-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0v32" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#nodex-grid)" />
    </svg>
  );
}

export function GrainTexture() {
  return (
    <svg className="texture texture-grain" aria-hidden="true">
      <filter id="nodex-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#nodex-grain)" />
    </svg>
  );
}
