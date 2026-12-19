"use client";

import { useEffect, useState } from "react";

export function CookieNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("spnodex-cookie") !== "ok") setShow(true);
    } catch {
      /* storage unavailable */
    }
  }, []);

  function dismiss() {
    setShow(false);
    try {
      localStorage.setItem("spnodex-cookie", "ok");
    } catch {
      /* storage unavailable */
    }
  }

  return (
    <div className="cookie-notice" data-show={show} role="region" aria-label="Cookie notice" aria-hidden={!show}>
      <p>
        One essential cookie keeps you logged in. No ads or tracking.{" "}
        <a href="/privacy#cookies">Details</a>
      </p>
      <button type="button" className="btn btn-secondary btn-sm" onClick={dismiss}>
        OK
      </button>
    </div>
  );
}
