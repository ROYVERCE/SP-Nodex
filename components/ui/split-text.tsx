import { Fragment } from "react";

/**
 * Sets text one span per character so a heading can arrive letter by letter.
 * Words stay whole so a long heading still wraps between words. The spans
 * are hidden from assistive tech; give the heading an aria-label.
 */
export function SplitText({ text, offset = 0 }: { text: string; offset?: number }) {
  let index = offset;
  const words = text.split(" ");
  return (
    <>
      {words.map((word, w) => (
        <Fragment key={w}>
          <span className="word">
            {word.split("").map((c, i) => (
              <span key={i} className="ch" style={{ ["--i" as string]: index++ }}>
                {c}
              </span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
