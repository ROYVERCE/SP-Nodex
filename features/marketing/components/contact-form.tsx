"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/toast";

export function ContactForm() {
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Enter your name.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Tell us how we can help, in at least 10 characters.");
      return;
    }
    setError("");
    const body = `${message.trim()}\n\nFrom: ${name.trim()} <${email.trim() || "no email given"}>`;
    window.location.href = `mailto:contact@spnodex.xyz?subject=${encodeURIComponent(
      `SP Nodex support: ${name.trim()}`,
    )}&body=${encodeURIComponent(body)}`;
    toast("Opening your email app");
  }

  return (
    <form className="card contact-form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label className="label" htmlFor="contact-name">
          Your name
        </label>
        <input
          id="contact-name"
          className="input"
          value={name}
          maxLength={60}
          placeholder="Your name"
          autoComplete="name"
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="field">
        <label className="label" htmlFor="contact-email">
          Email <span className="hint">Optional</span>
        </label>
        <input
          id="contact-email"
          className="input"
          type="email"
          value={email}
          maxLength={80}
          placeholder="you@example.com"
          autoComplete="email"
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="field">
        <label className="label" htmlFor="contact-message">
          Message{" "}
          <span className="field-counter" aria-hidden="true">
            {message.length}/1000
          </span>
        </label>
        <textarea
          id="contact-message"
          className="textarea"
          value={message}
          maxLength={1000}
          placeholder="Tell us how we can help (at least 10 characters)."
          onChange={(event) => setMessage(event.target.value)}
        />
      </div>
      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}
      <div className="contact-submit">
        <p className="hint">This opens your email app so you can review and send the message.</p>
        <button type="submit" className="btn btn-primary">
          Open email app
        </button>
      </div>
    </form>
  );
}
