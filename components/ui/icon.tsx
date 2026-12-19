import type { SVGProps } from "react";

/**
 * One icon set, drawn on a 24 grid with a 1.6 stroke, round caps and round
 * joins. Shapes are chosen for what they actually mean here: a bolt is
 * Lightning, a receipt is a payout, a key is the wallet ID.
 */
const icons = {
  bolt: (
    <path d="M13.2 2.8 5.6 13.4h4.9l-.7 7.8 7.6-10.6h-4.9l.7-7.8Z" fill="currentColor" stroke="none" />
  ),
  send: (
    <>
      <path d="M21.4 2.6 10.6 13.4" />
      <path d="M21.4 2.6 14.7 21.4l-3.9-7.9-7.9-3.9 18.5-7Z" />
    </>
  ),
  phone: (
    <>
      <rect x="6.2" y="2.2" width="11.6" height="19.6" rx="2.6" />
      <path d="M10.6 5.4h2.8M10.8 18.6h2.4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 21.6c4.3-1.9 7.2-5.3 7.2-9.3V5.7L12 2.9 4.8 5.7v6.6c0 4 2.9 7.4 7.2 9.3Z" />
      <path d="m9.1 11.9 2 2 3.8-4" />
    </>
  ),
  key: (
    <>
      <circle cx="7.4" cy="15.6" r="3.6" />
      <path d="m10.1 13.1 8.3-8.3M15.9 7.3l2.2 2.2M18.4 4.8l2.2 2.2" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11.2" height="11.2" rx="2.4" />
      <path d="M5.6 15H5a1.9 1.9 0 0 1-1.9-1.9V5.6c0-1 .8-1.9 1.9-1.9h7.5c1 0 1.9.8 1.9 1.9v.6" />
    </>
  ),
  menu: <path d="M3.8 7.2h16.4M3.8 12h16.4M3.8 16.8h16.4" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  plus: <path d="M12 5.2v13.6M5.2 12h13.6" />,
  arrow: <path d="M4.4 12h15.2M13 5.4 19.6 12 13 18.6" />,
  arrowUpRight: <path d="M7.4 16.6 16.6 7.4M8.6 7.4h8v8" />,
  chev: <path d="m9.4 5.6 6.4 6.4-6.4 6.4" />,
  chevDown: <path d="m5.6 9.4 6.4 6.4 6.4-6.4" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <path d="M12 6.8V12l3.4 2" />
    </>
  ),
  home: (
    <>
      <path d="M3.4 10.6 12 3.4l8.6 7.2v9a1.6 1.6 0 0 1-1.6 1.6H5a1.6 1.6 0 0 1-1.6-1.6Z" />
      <path d="M9.6 21.2v-6.4h4.8v6.4" />
    </>
  ),
  list: (
    <>
      <path d="M9 6.4h11.4M9 12h11.4M9 17.6h11.4" />
      <path d="M4.4 6.4h.01M4.4 12h.01M4.4 17.6h.01" />
    </>
  ),
  lock: (
    <>
      <rect x="4.6" y="10.4" width="14.8" height="10.6" rx="2.4" />
      <path d="M8.2 10.4V7.6a3.8 3.8 0 0 1 7.6 0v2.8" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <path d="M12 16.4v-4.8M12 7.9h.01" />
    </>
  ),
  mail: (
    <>
      <rect x="2.8" y="4.8" width="18.4" height="14.4" rx="2.4" />
      <path d="m3.6 7.6 7.3 5.1c.7.5 1.6.5 2.2 0l7.3-5.1" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 8.4 4.2L12 11.4 3.6 7.2 12 3Z" />
      <path d="m3.6 12 8.4 4.2 8.4-4.2M3.6 16.8 12 21l8.4-4.2" />
    </>
  ),
  file: (
    <>
      <path d="M13.6 2.8H6.8A2 2 0 0 0 4.8 4.8v14.4a2 2 0 0 0 2 2h10.4a2 2 0 0 0 2-2V8.4Z" />
      <path d="M13.6 2.8v5.6h5.6M8.6 13.4h6.8M8.6 17h4.8" />
    </>
  ),
  users: (
    <>
      <circle cx="9.4" cy="8.4" r="3.6" />
      <path d="M3.2 20.4a6.2 6.2 0 0 1 12.4 0" />
      <path d="M16.4 5.2a3.6 3.6 0 0 1 0 6.8M17.4 14.6a6.2 6.2 0 0 1 3.4 5.8" />
    </>
  ),
  qr: (
    <>
      <rect x="3.2" y="3.2" width="6.8" height="6.8" rx="1.4" />
      <rect x="14" y="3.2" width="6.8" height="6.8" rx="1.4" />
      <rect x="3.2" y="14" width="6.8" height="6.8" rx="1.4" />
      <path d="M14 14h3.2v3.2H14zM20.8 14v.01M14 20.8v.01M20.8 20.8v.01M17.6 20.8v-2" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 3.9 2.6 17.4a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9.6v4.2M12 17.2h.01" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M4.4 4.4l1.6 1.6M18 18l1.6 1.6M2.6 12h2.2M19.2 12h2.2M4.4 19.6 6 18M18 6l1.6-1.6" />
    </>
  ),
  moon: <path d="M20.8 13.4A9 9 0 1 1 10.6 3.2a7 7 0 0 0 10.2 10.2Z" />,
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.1 14.6a1.6 1.6 0 0 0 .3 1.8l.1.1a1.9 1.9 0 1 1-2.7 2.7l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.2a1.9 1.9 0 1 1-3.8 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a1.9 1.9 0 1 1-2.7-2.7l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1h-.2a1.9 1.9 0 1 1 0-3.8h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a1.9 1.9 0 1 1 2.7-2.7l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5v-.2a1.9 1.9 0 1 1 3.8 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a1.9 1.9 0 1 1 2.7 2.7l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.2a1.9 1.9 0 1 1 0 3.8h-.1a1.6 1.6 0 0 0-1.5 1Z" />
    </>
  ),
  download: (
    <>
      <path d="M20.8 15.4v3.4a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2v-3.4" />
      <path d="M7.6 10.6 12 15l4.4-4.4M12 15V3.2" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <path d="M9.4 9.4a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.7-2.6 2.7M12 17.2h.01" />
    </>
  ),
  call: (
    <path d="M21.4 16.9v2.8a1.9 1.9 0 0 1-2.1 1.9 18.9 18.9 0 0 1-8.2-2.9 18.6 18.6 0 0 1-5.7-5.7A18.9 18.9 0 0 1 2.5 4.7 1.9 1.9 0 0 1 4.4 2.6h2.8a1.9 1.9 0 0 1 1.9 1.6c.1 1 .4 1.8.7 2.7a1.9 1.9 0 0 1-.4 2L8.2 10.1a15.2 15.2 0 0 0 5.7 5.7l1.2-1.2a1.9 1.9 0 0 1 2-.4c.9.3 1.7.6 2.7.7a1.9 1.9 0 0 1 1.6 2Z" />
  ),
  user: (
    <>
      <circle cx="12" cy="8.2" r="3.9" />
      <path d="M4.6 20.8a7.4 7.4 0 0 1 14.8 0" />
    </>
  ),
  check: <path d="m5.2 12.4 4.6 4.6L18.8 7" />,
  logout: (
    <>
      <path d="M9.4 21H5.6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.8" />
      <path d="m15.8 16.8 4.8-4.8-4.8-4.8M20.6 12H9.4" />
    </>
  ),
  receipt: (
    <>
      <path d="M5.4 2.8h13.2v18.4l-2.2-1.5-2.2 1.5-2.2-1.5-2.2 1.5-2.2-1.5-2.2 1.5Z" />
      <path d="M8.8 8h6.4M8.8 11.8h6.4M8.8 15.6h4" />
    </>
  ),
  external: (
    <>
      <path d="M17.8 13.4v5.4a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2V8.2a2 2 0 0 1 2-2h5.4" />
      <path d="M14.6 3.2h6.2v6.2M10.4 13.6 20.8 3.2" />
    </>
  ),
  search: (
    <>
      <circle cx="10.9" cy="10.9" r="7" />
      <path d="m20.8 20.8-4.9-4.9" />
    </>
  ),
  spark: <path d="m12 3 1.9 5.4L19.4 10l-5.5 1.6L12 17l-1.9-5.4L4.6 10l5.5-1.6L12 3Z" />,
  wallet: (
    <>
      <path d="M3.4 7.4a2 2 0 0 1 2-2h11.2v2" />
      <rect x="3.4" y="7.4" width="17.2" height="13.2" rx="2.4" />
      <path d="M15.8 14h2" />
    </>
  ),
  trend: (
    <>
      <path d="m3.6 16.4 5.2-5.2 3.4 3.4 7-7" />
      <path d="M14.2 7.6h5v5" />
    </>
  ),
  filter: <path d="M3.6 5.4h16.8l-6.6 7.8v6.2l-3.6-2.2v-4L3.6 5.4Z" />,
  command: (
    <path d="M7.6 3.6a2.4 2.4 0 1 1 0 4.8H4.8m2.8 0h8.8m0 0a2.4 2.4 0 1 1 2.4-2.4v2.4m-2.4 0v8.8m0 0a2.4 2.4 0 1 0 2.4 2.4v-2.4m-2.4 0H7.6m0 0a2.4 2.4 0 1 0-2.8 2.4h2.8m0 0V8.4" />
  ),
  more: <path d="M5.6 12h.01M12 12h.01M18.4 12h.01" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <path d="M2.8 12h18.4M12 2.8a14 14 0 0 1 0 18.4 14 14 0 0 1 0-18.4Z" />
    </>
  ),
} as const;

export type IconName = keyof typeof icons;

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
}

export function Icon({ name, className, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ? `icon ${className}` : "icon"}
      aria-hidden="true"
      {...rest}
    >
      {icons[name]}
    </svg>
  );
}
