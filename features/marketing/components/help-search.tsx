"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { SplitText } from "@/components/ui/split-text";
import { SupportTicket } from "@/features/marketing/components/visuals/support-ticket";
import type { FaqEntry } from "./faq-list";

const TOPICS = ["Waiting", "Not arrived", "Expired", "Wrong number", "Lost wallet ID"];
const TOPIC_QUERY: Record<string, string> = {
  Waiting: "waiting",
  "Not arrived": "arrived",
  Expired: "expired",
  "Wrong number": "wrong",
  "Lost wallet ID": "wallet id",
};

/**
 * The help page is a search. The box sits in the page head where the eye
 * lands; typing or picking a topic filters the answers below and opens the
 * ones that match, so the fix is on screen without another click.
 */
export function HelpCenter({ items, lead }: { items: FaqEntry[]; lead: string }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();

  // "/" jumps to the search from anywhere on the page, as it does on most docs.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (event.key !== "/" || target?.closest("input, textarea, [contenteditable]")) return;
      event.preventDefault();
      input.current?.focus();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const shown = useMemo(
    () => (q ? items.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(q)) : items),
    [items, q],
  );

  return (
    <>
      <header className="page-head page-head-split help-head">
        <div className="wrap page-head-grid">
          <div className="page-head-copy">
            <p className="page-kicker">Help center</p>
            <h1 aria-label="How can we help?">
              <span aria-hidden="true">
                <SplitText text="How can we help?" />
              </span>
            </h1>
            <p className="lead">{lead}</p>

            <div className="help-search">
              <label className="help-search-box">
                <Icon name="search" />
                <span className="sr-only">Search help</span>
                <input
                  ref={input}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Describe the problem"
                  autoComplete="off"
                  enterKeyHint="search"
                />
                {query ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      input.current?.focus();
                    }}
                  >
                    <Icon name="x" />
                  </button>
                ) : (
                  <kbd aria-hidden="true">/</kbd>
                )}
              </label>
              <div className="help-topics" role="group" aria-label="Common topics">
                {TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={q === TOPIC_QUERY[topic]}
                    onClick={() => setQuery(q === TOPIC_QUERY[topic] ? "" : TOPIC_QUERY[topic])}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="page-stage">
            <SupportTicket />
          </div>
        </div>
      </header>

      <section className="section-tight help-results-section">
        <div className="wrap help-results">
          <p className="help-count" aria-live="polite">
            {q
              ? `${shown.length} ${shown.length === 1 ? "answer" : "answers"} for \u201c${query.trim()}\u201d`
              : `${items.length} common problems`}
          </p>
          <div className="faq-list">
            {shown.length === 0 ? (
              <p className="help-none">
                Nothing matches that yet. Write to us below with your support reference and we will look it up.
              </p>
            ) : (
              shown.map((item) => (
                <details className="faq-item" key={item.question} open={q ? true : undefined}>
                  <summary>
                    <span>{item.question}</span>
                    <span className="faq-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </summary>
                  <div className="faq-body">
                    <p>{item.answer}</p>
                  </div>
                </details>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}
