import { ArrowsLeftRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowsLeftRight";
import { ChatCircleDotsIcon } from "@phosphor-icons/react/dist/ssr/ChatCircleDots";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react/dist/ssr/PaperPlaneTilt";
import { BackspaceIcon } from "@phosphor-icons/react/dist/ssr/Backspace";
import { PlayIcon } from "@phosphor-icons/react/dist/ssr/Play";
import { PauseIcon } from "@phosphor-icons/react/dist/ssr/Pause";
import type { SVGProps } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/ssr/ArrowSquareOut";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr/Check";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/ssr/CheckCircle";
import { ClockIcon } from "@phosphor-icons/react/dist/ssr/Clock";
import { ClockCounterClockwiseIcon } from "@phosphor-icons/react/dist/ssr/ClockCounterClockwise";
import { CommandIcon } from "@phosphor-icons/react/dist/ssr/Command";
import { CopySimpleIcon } from "@phosphor-icons/react/dist/ssr/CopySimple";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/ssr/DotsThree";
import { DownloadSimpleIcon } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { FileTextIcon } from "@phosphor-icons/react/dist/ssr/FileText";
import { FunnelSimpleIcon } from "@phosphor-icons/react/dist/ssr/FunnelSimple";
import { GlobeIcon } from "@phosphor-icons/react/dist/ssr/Globe";
import { InfoIcon } from "@phosphor-icons/react/dist/ssr/Info";
import { InvoiceIcon } from "@phosphor-icons/react/dist/ssr/Invoice";
import { KeyIcon } from "@phosphor-icons/react/dist/ssr/Key";
import { LightningIcon } from "@phosphor-icons/react/dist/ssr/Lightning";
import { ListIcon } from "@phosphor-icons/react/dist/ssr/List";
import { LockSimpleIcon } from "@phosphor-icons/react/dist/ssr/LockSimple";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { DeviceMobileIcon } from "@phosphor-icons/react/dist/ssr/DeviceMobile";
import { MoonIcon } from "@phosphor-icons/react/dist/ssr/Moon";
import { PhoneIcon } from "@phosphor-icons/react/dist/ssr/Phone";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr/Plus";
import { ProhibitIcon } from "@phosphor-icons/react/dist/ssr/Prohibit";
import { QrCodeIcon } from "@phosphor-icons/react/dist/ssr/QrCode";
import { ReceiptIcon } from "@phosphor-icons/react/dist/ssr/Receipt";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/ssr/ShieldCheck";
import { SignOutIcon } from "@phosphor-icons/react/dist/ssr/SignOut";
import { SlidersHorizontalIcon } from "@phosphor-icons/react/dist/ssr/SlidersHorizontal";
import { SparkleIcon } from "@phosphor-icons/react/dist/ssr/Sparkle";
import { SquaresFourIcon } from "@phosphor-icons/react/dist/ssr/SquaresFour";
import { StackIcon } from "@phosphor-icons/react/dist/ssr/Stack";
import { SunIcon } from "@phosphor-icons/react/dist/ssr/Sun";
import { TrendUpIcon } from "@phosphor-icons/react/dist/ssr/TrendUp";
import { UserIcon } from "@phosphor-icons/react/dist/ssr/User";
import { UsersIcon } from "@phosphor-icons/react/dist/ssr/Users";
import { WalletIcon } from "@phosphor-icons/react/dist/ssr/Wallet";
import { WarningIcon } from "@phosphor-icons/react/dist/ssr/Warning";
import { XIcon } from "@phosphor-icons/react/dist/ssr/X";

const icons = {
  bolt: LightningIcon,
  pause: PauseIcon,
  play: PlayIcon,
  backspace: BackspaceIcon,
  transfers: ArrowsLeftRightIcon,
  send: PaperPlaneTiltIcon,
  phone: DeviceMobileIcon,
  shield: ShieldCheckIcon,
  key: KeyIcon,
  copy: CopySimpleIcon,
  menu: ListIcon,
  x: XIcon,
  plus: PlusIcon,
  arrow: ArrowRightIcon,
  arrowUpRight: ArrowUpRightIcon,
  chev: CaretRightIcon,
  chevDown: CaretDownIcon,
  clock: ClockIcon,
  home: SquaresFourIcon,
  list: ClockCounterClockwiseIcon,
  lock: LockSimpleIcon,
  info: InfoIcon,
  mail: EnvelopeSimpleIcon,
  layers: StackIcon,
  file: FileTextIcon,
  users: UsersIcon,
  qr: QrCodeIcon,
  alert: WarningIcon,
  sun: SunIcon,
  moon: MoonIcon,
  gear: SlidersHorizontalIcon,
  download: DownloadSimpleIcon,
  help: ChatCircleDotsIcon,
  call: PhoneIcon,
  user: UserIcon,
  check: CheckIcon,
  logout: SignOutIcon,
  receipt: ReceiptIcon,
  external: ArrowSquareOutIcon,
  search: MagnifyingGlassIcon,
  spark: SparkleIcon,
  wallet: WalletIcon,
  trend: TrendUpIcon,
  filter: FunnelSimpleIcon,
  command: CommandIcon,
  more: DotsThreeIcon,
  globe: GlobeIcon,
  invoice: InvoiceIcon,
  delivered: CheckCircleIcon,
  zero: ProhibitIcon,
};

export type IconName = keyof typeof icons;

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  name: IconName;
  selected?: boolean;
}

export function Icon({ name, selected, className = "", ...props }: IconProps) {
  const Symbol = icons[name];
  return (
    <Symbol
      className={`icon ${className}`}
      weight={selected || ["bolt", "play", "pause"].includes(name) ? "fill" : "regular"}
      aria-hidden="true"
      focusable="false"
      {...props}
    />
  );
}
