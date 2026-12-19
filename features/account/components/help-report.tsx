"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { recallWalletId } from "@/features/auth/components/wallet-id-storage";

const TOPICS = [
  "My payment is still waiting",
  "I paid but M-Pesa has not arrived",
  "My invoice expired",
  "I entered the wrong recipient details",
  "Something else",
];

export function HelpReport({ displayName, maskedId }: { displayName: string; maskedId: string }) {
  const toast = useToast();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [reference, setReference] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [fullId, setFullId] = useState<string | null>(null);

  useEffect(() => {
    setFullId(recallWalletId());
    try {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref) setReference(ref);
    } catch {
      /* no query string */
    }
  }, []);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = details.trim();
    if (message.length < 10) {
      setError("Describe the problem in at least 10 characters.");
      return;
    }
    setError("");
    const walletId = fullId ?? maskedId;
    const body = `Problem: ${topic}\nSupport reference: ${reference.trim() || "none"}\nWallet: ${displayName} (${walletId})\n\n${message}`;
    window.location.href = `mailto:contact@spnodex.xyz?subject=${encodeURIComponent(
      `SP Nodex help: ${topic}`,
    )}&body=${encodeURIComponent(body)}`;
    toast("Opening your email app");
  }

  return (
    <div className="card form-card">
      <div className="form-head">
        <span className="kicker">Report a problem</span>
        <h2>Tell us what happened</h2>
        <p className="muted">We open your email app with your wallet details filled in.</p>
      </div>
      <form className="form-stack" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label className="label" htmlFor="help-topic">
            What happened?
          </label>
          <select
            id="help-topic"
            className="select"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
          >
            {TOPICS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="help-ref">
            Support reference
          </label>
          <input
            id="help-ref"
            className="input"
            placeholder="Shown on the payment screen"
            autoComplete="off"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="help-details">
            Details
          </label>
          <textarea
            id="help-details"
            className="textarea"
            maxLength={800}
            placeholder="Recipient number, amount and what you see"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
          />
        </div>
        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-primary btn-block">
          Send to support
        </button>
      </form>
      <div className="help-actions">
        <a className="btn btn-secondary" href="tel:+255614303771">
          <Icon name="call" />
          Call us
        </a>
        <a className="btn btn-secondary" href="/help">
          Help center
        </a>
      </div>
    </div>
  );
}
