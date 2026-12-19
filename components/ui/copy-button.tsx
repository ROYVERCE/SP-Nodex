"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { copyText } from "@/lib/clipboard";

/**
 * Copying is the one action people repeat here, so it answers in place:
 * the icon turns over to a tick and holds it long enough to read.
 */
export function CopyButton({
  value,
  label,
  ariaLabel,
  className = "icon-btn",
  successMessage = "Copied",
  missingMessage = "Nothing to copy",
}: {
  value: string | null;
  label?: string;
  ariaLabel?: string;
  className?: string;
  successMessage?: string;
  missingMessage?: string;
}) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  async function onCopy() {
    if (!value) {
      toast(missingMessage);
      return;
    }
    const ok = await copyText(value);
    if (!ok) {
      toast("Copy is not available in this browser");
      return;
    }
    setCopied(true);
    toast(successMessage);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      className={className}
      data-copied={copied}
      aria-label={ariaLabel ?? label ?? "Copy"}
      onClick={onCopy}
    >
      <span className="copy-swap" aria-hidden="true">
        <Icon name="copy" className="icon-idle" />
        <Icon name="check" className="icon-done" />
      </span>
      {label ? <span>{label}</span> : null}
    </button>
  );
}
