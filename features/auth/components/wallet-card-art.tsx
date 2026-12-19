"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/logo";

const GLYPHS = "0123456789";

/**
 * The wallet, drawn as the thing it stands in for: a card with your name and
 * your ID on it. It fills in as you type, and on the save step the real ID
 * resolves digit by digit. It leans toward the pointer, and only that.
 */
export function WalletCardArt({
  name,
  digits,
  reveal = false,
  label = "Wallet ID",
  placeholder = "Your name",
}: {
  placeholder?: string;
  name: string;
  /** Up to 16 digits; the rest show as dots. */
  digits: string;
  /** Run the resolve animation once when the real ID arrives. */
  reveal?: boolean;
  label?: string;
}) {
  const card = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(digits);

  useEffect(() => {
    if (!reveal || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(digits);
      return;
    }
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      frame += 1;
      const settled = Math.floor(frame / 2);
      let out = "";
      for (let i = 0; i < digits.length; i += 1) {
        out += i < settled ? digits[i] : GLYPHS[(frame * 3 + i * 7) % 10];
      }
      setShown(out);
      if (settled < digits.length) timer = setTimeout(tick, 34);
    };
    timer = setTimeout(tick, 280);
    return () => clearTimeout(timer);
  }, [digits, reveal]);

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = card.current;
    if (!el || event.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    el.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  }

  function onLeave() {
    const el = card.current;
    if (el) el.style.transform = "";
  }

  const groups = Array.from({ length: 4 }, (_, g) =>
    Array.from({ length: 4 }, (_, i) => shown[g * 4 + i] ?? "•").join(""),
  );
  const filled = Math.min(digits.length, 16);

  return (
    <div className="wcard-stage" onPointerMove={onMove} onPointerLeave={onLeave} aria-hidden="true">
      <div className="wcard" ref={card} data-complete={filled === 16 || undefined}>
        <div className="wcard-top">
          <span className="wcard-brand">
            <Logo />
            SP Nodex
          </span>
          <span className="wcard-net">Lightning</span>
        </div>

        <div className="wcard-id">
          <small>{label}</small>
          <p>
            <span className="wcard-prefix">BTC</span>
            {groups.map((group, g) => (
              <span key={g} className="wcard-group">
                {group.split("").map((c, i) => (
                  <i key={i} data-on={g * 4 + i < filled || undefined}>
                    {c}
                  </i>
                ))}
              </span>
            ))}
          </p>
        </div>

        <div className="wcard-bottom">
          <span>
            <small>Holder</small>
            <strong data-empty={!name.trim() || undefined}>{name.trim() || placeholder}</strong>
          </span>
          <span className="wcard-meter" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <i key={i} data-on={i < filled || undefined} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
