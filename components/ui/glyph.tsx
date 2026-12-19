import type { SVGProps } from "react";

/**
 * Glyphs drawn for SP Nodex on a 24 grid: a 1.6 stroke with round ends, and
 * one solid or tinted part per glyph so each reads at a glance, the way a
 * printed instrument label does. Used where the product is shown off; the
 * app keeps its Lucide set.
 */
const paths = {
  arrow: (
    <>
      <path d="M4.5 12h14" />
      <path d="m13 6.5 5.5 5.5-5.5 5.5" />
    </>
  ),
  bolt: <path d="M13.4 2.6 5.2 13.3h5.9l-1.3 8.1 8.3-10.7h-6l1.3-8.1Z" fill="currentColor" stroke="none" />,
  phone: (
    <>
      <rect x="6" y="2.6" width="12" height="18.8" rx="3.2" />
      <rect x="8" y="6.4" width="8" height="10.6" rx="1.2" fill="currentColor" stroke="none" opacity="0.22" />
      <path d="M10.6 4.6h2.8" />
    </>
  ),
  invoice: (
    <>
      <path d="M6 3.4h12v17.2l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3Z" />
      <path d="M12.6 6.6 9.4 11h3l-.6 3.4 3.2-4.4h-3Z" fill="currentColor" stroke="none" />
    </>
  ),
  check: <path d="m5 12.6 4.6 4.4L19 7.4" strokeWidth="2" />,
  delivered: (
    <>
      <circle cx="12" cy="12" r="9" fill="currentColor" stroke="none" opacity="0.18" />
      <path d="m7.6 12.3 3 2.9 5.8-6" strokeWidth="2" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v10.5" />
      <path d="m7.6 10.2 4.4 4.4 4.4-4.4" />
      <path d="M5 19.6h14" />
    </>
  ),
  chev: <path d="m9.5 6 6 6-6 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.4V12l3.2 2" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  zero: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M7.2 16.8 16.8 7.2" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.4" width="14" height="10" rx="2.6" />
      <path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6" />
      <circle cx="12" cy="15.4" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="12" r="4.2" />
      <circle cx="8" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <path d="M12.2 12H21M18 12v3.2M21 12v2.2" />
    </>
  ),
};

export type GlyphName = keyof typeof paths;

interface GlyphProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  name: GlyphName;
}

export function Glyph({ name, className, ...rest }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ? `icon glyph ${className}` : "icon glyph"}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
