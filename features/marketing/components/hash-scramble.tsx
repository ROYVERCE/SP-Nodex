"use client";

import { useEffect, useState } from "react";

const ID = "BTC-4821093755126604";
const HASH = "9f2c41ae07d3b86e1e41";
const GLYPHS = "0123456789abcdef";

/**
 * The wallet ID turning into what we store. Characters resolve left to
 * right, hold, then run back, so the one-way step is something you watch.
 */
export function HashScramble() {
  const [text, setText] = useState(ID);
  const [stored, setStored] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let toHash = true;
    let timer: ReturnType<typeof setTimeout>;
    const total = ID.length;

    const tick = () => {
      frame += 1;
      const from = toHash ? ID : HASH;
      const to = toHash ? HASH : ID;
      const settled = Math.floor(frame / 2);
      let out = "";
      for (let i = 0; i < total; i += 1) {
        if (i < settled) out += to[i];
        else if (i < settled + 4) out += GLYPHS[(frame * 7 + i * 3) % GLYPHS.length];
        else out += from[i];
      }
      setText(out);
      if (settled >= total) {
        setStored(toHash);
        toHash = !toHash;
        frame = 0;
        timer = setTimeout(tick, 2600);
        return;
      }
      timer = setTimeout(tick, 38);
    };
    timer = setTimeout(tick, 1400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="hash-box" data-stored={stored || undefined} aria-hidden="true">
      <span className="hash-tag">{stored ? "What we store" : "What you keep"}</span>
      <code>{text}</code>
    </div>
  );
}
