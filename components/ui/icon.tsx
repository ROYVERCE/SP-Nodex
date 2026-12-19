import type { SVGProps } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock,
  Command,
  Copy,
  Download,
  Ellipsis,
  ExternalLink,
  FileText,
  Globe,
  House,
  KeyRound,
  Layers,
  List,
  ListFilter,
  Lock,
  LogOut,
  Mail,
  Menu,
  Moon,
  Phone,
  Plus,
  QrCode,
  Receipt,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  TrendingUp,
  TriangleAlert,
  User,
  Users,
  Wallet,
  X,
  Zap,
  Info,
  type LucideIcon,
} from "lucide-react";

/**
 * One icon set: Lucide, drawn on a 24 grid with consistent round caps, at a
 * single stroke weight for the whole product. Names describe what an icon
 * means here (a key is the wallet ID, a receipt is a payout), so swapping a
 * glyph never means touching the screens that use it.
 */
const icons = {
  bolt: Zap,
  send: Send,
  phone: Smartphone,
  shield: ShieldCheck,
  key: KeyRound,
  copy: Copy,
  menu: Menu,
  x: X,
  plus: Plus,
  arrow: ArrowRight,
  arrowUpRight: ArrowUpRight,
  chev: ChevronRight,
  chevDown: ChevronDown,
  clock: Clock,
  home: House,
  list: List,
  lock: Lock,
  info: Info,
  mail: Mail,
  layers: Layers,
  file: FileText,
  users: Users,
  qr: QrCode,
  alert: TriangleAlert,
  sun: Sun,
  moon: Moon,
  gear: Settings,
  download: Download,
  help: CircleHelp,
  call: Phone,
  user: User,
  check: Check,
  logout: LogOut,
  receipt: Receipt,
  external: ExternalLink,
  search: Search,
  spark: Sparkles,
  wallet: Wallet,
  trend: TrendingUp,
  filter: ListFilter,
  command: Command,
  more: Ellipsis,
  globe: Globe,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  name: IconName;
}

export function Icon({ name, className, strokeWidth, ...rest }: IconProps) {
  const Glyph = icons[name];
  return (
    <Glyph
      className={className ? `icon ${className}` : "icon"}
      strokeWidth={strokeWidth ?? 1.75}
      // The bolt is Lightning's mark, so it is solid like the logo.
      fill={name === "bolt" ? "currentColor" : "none"}
      aria-hidden="true"
      focusable="false"
      {...(rest as Record<string, unknown>)}
    />
  );
}
