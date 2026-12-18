import type { SVGProps } from "react";

const paths: Record<string, { d?: string; fill?: boolean; circles?: [number, number, number][]; rects?: [number, number, number, number, number?][] }> = {
  bolt: { d: "M13 2 4 14h7l-1 8 9-12h-7l1-8z", fill: true },
  send: { d: "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" },
  phone: { d: "M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM11 18h2" },
  shield: { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4" },
  key: { d: "M2 15.5a4.5 4.5 0 1 0 8.2-2.5L21 2m-4 4 3 3m-6 0 2 2" },
  copy: { d: "M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" },
  menu: { d: "M4 7h16M4 12h16M4 17h16" },
  x: { d: "M18 6 6 18M6 6l12 12" },
  plus: { d: "M12 5v14M5 12h14" },
  arrow: { d: "M5 12h14M12 5l7 7-7 7" },
  arrowUpRight: { d: "M7 17 17 7M8 7h9v9" },
  chev: { d: "m9 6 6 6-6 6" },
  clock: { d: "M12 6v6l4 2", circles: [[12, 12, 10]] },
  home: { d: "M3 10.5 12 3l9 7.5V21H3z" },
  list: { d: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" },
  lock: { d: "M8 11V7a4 4 0 0 1 8 0v4", rects: [[5, 11, 14, 10, 2]] },
  info: { d: "M12 16v-4M12 8h.01", circles: [[12, 12, 10]] },
  mail: { d: "m22 7-10 6L2 7", rects: [[2, 4, 20, 16, 2]] },
  layers: { d: "m12 2 10 5-10 5L2 7l10-5ZM2 17l10 5 10-5M2 12l10 5 10-5" },
  file: { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6ZM14 2v6h6M8 13h8M8 17h8" },
  users: { d: "M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6", circles: [[9, 8, 4]] },
  qr: { d: "M14 14h3v3h-3zM20 14v.01M14 20h.01M20 20h.01M17 20v-3", rects: [[3, 3, 7, 7, 1], [14, 3, 7, 7, 1], [3, 14, 7, 7, 1]] },
  alert: { d: "M12 3 2 20h20L12 3ZM12 10v4M12 17h.01" },
  sun: { d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4", circles: [[12, 12, 4]] },
  moon: { d: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" },
  gear: { d: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" },
  download: { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" },
  help: { d: "M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01", circles: [[12, 12, 10]] },
  call: { d: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" },
  user: { d: "M4 21a8 8 0 0 1 16 0", circles: [[12, 8, 4]] },
  check: { d: "m5 12 5 5L20 7" },
  logout: { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" },
  receipt: { d: "M5 3h14v18l-2-1.5L15 21l-3-1.5L9 21l-2-1.5L5 21V3ZM8 8h8M8 12h8M8 16h5" },
  external: { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" },
  search: { d: "m21 21-4.3-4.3", circles: [[11, 11, 7]] },
  spark: { d: "m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" },
  wallet: { d: "M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7M16 13h4", rects: [] },
};

export type IconName = keyof typeof paths;

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
}

export function Icon({ name, className, ...rest }: IconProps) {
  const def = paths[name];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={def.fill ? undefined : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ? `icon ${className}` : "icon"}
      aria-hidden="true"
      {...rest}
    >
      {def.circles?.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
      {def.rects?.map(([x, y, width, height, rx]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} rx={rx ?? 0} />
      ))}
      {def.d ? <path d={def.d} fill={def.fill ? "currentColor" : "none"} stroke={def.fill ? "none" : "currentColor"} /> : null}
    </svg>
  );
}
