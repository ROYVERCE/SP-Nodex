/**
 * Generated surfaces. Every value is fixed, not random, so the server and the
 * browser draw the same thing.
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
