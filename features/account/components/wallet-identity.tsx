"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { recallWalletId } from "@/features/auth/components/wallet-id-storage";

export function WalletIdentity({ displayName, maskedId }: { displayName: string; maskedId: string }) {
  const [fullId, setFullId] = useState<string | null>(null);

  useEffect(() => {
    const stored = recallWalletId();
    if (stored) setFullId(stored);
  }, []);

  const shownId = fullId ?? maskedId;

  return (
    <section className="wallet-card">
      <div className="wallet-card-top">
        <span className="avatar avatar-lg" aria-hidden="true">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <div className="wallet-card-who">
          <strong>{displayName}</strong>
          <span>Non custodial. Lightning only.</span>
        </div>
        <span className="pill pill-mint">Ready to send</span>
      </div>

      <div className="wallet-card-id">
        <span className="label">Wallet ID</span>
        <div className="wallet-card-id-row">
          <code className="wallet-id-value">{shownId}</code>
          <CopyButton
            value={fullId}
            ariaLabel="Copy wallet ID"
            successMessage="Wallet ID copied"
            missingMessage="Log in again to reveal your full wallet ID."
          />
        </div>
        {!fullId ? (
          <span className="hint">Your full ID is kept only in the tab where you created or logged in.</span>
        ) : null}
      </div>
    </section>
  );
}
