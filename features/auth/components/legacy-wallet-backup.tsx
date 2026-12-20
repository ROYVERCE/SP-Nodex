"use client";

import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { downloadWalletBackup, readLegacyWalletId, removeLegacyWalletId } from "./wallet-id-storage";

/** Upgrade path for tabs that already held the only recoverable copy of a wallet ID. */
export function LegacyWalletBackup() {
  const [available, setAvailable] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setAvailable(Boolean(readLegacyWalletId()));
  }, []);

  if (!available) return null;

  function download() {
    const id = readLegacyWalletId();
    if (id) downloadWalletBackup(id);
  }

  function remove() {
    if (!saved) return;
    if (removeLegacyWalletId()) setAvailable(false);
    else setError(true);
  }

  return (
    <section className="card card-compact wallet-stack" aria-label="Legacy wallet backup">
      <p>
        An older version saved a wallet ID in this tab. Save a private backup before removing this copy.
        This may be the only copy of that login.
      </p>
      <button type="button" className={buttonClass({ variant: "secondary" })} onClick={download}>
        Download saved ID
      </button>
      <label className="checkbox-row">
        <input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} />
        <span>I have safely backed up this ID.</span>
      </label>
      <button type="button" className={buttonClass({ variant: "secondary" })} disabled={!saved} onClick={remove}>
        Remove this browser copy
      </button>
      {error ? <p className="error-text" role="alert">Could not remove the browser copy.</p> : null}
    </section>
  );
}
