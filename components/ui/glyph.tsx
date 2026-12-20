import type { ComponentProps } from "react";
import { Icon } from "./icon";

export function Glyph({ className = "", ...props }: ComponentProps<typeof Icon>) {
  return <Icon className={`glyph ${className}`} {...props} />;
}
