"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { copyText } from "@/lib/clipboard";
import { recallWalletId } from "@/features/auth/components/wallet-id-storage";

export function WalletIdentity({ displayName, maskedId }: { displayName: string; maskedId: string }) {
  const toast = useToast();
  const [fullId, setFullId] = useState<string | null>(null);

  useEffect(() => {
    const stored = recallWalletId();
    if (stored) setFullId(stored);
  }, []);

  const shownId = fullId ?? maskedId;

  async function onCopy() {
    if (!fullId) {
      toast("Log in again to reveal your full wallet ID.");
      return;
    }
    toast((await copyText(fullId)) ? "Wallet ID copied" : "Copy not available");
  }

  return (
    <section className="card wallet-identity">
      <span className="avatar avatar-lg" aria-hidden="true">
        {displayName.charAt(0).toUpperCase()}
      </span>
      <div className="wallet-identity-text">
        <strong>{displayName}</strong>
        <code className="wallet-id-value">{shownId}</code>
        {!fullId ? (
          <span className="hint">Your full ID is kept only in the tab where you created or logged in.</span>
        ) : null}
      </div>
      <button type="button" className="icon-btn" aria-label="Copy wallet ID" onClick={onCopy}>
        <Icon name="copy" />
      </button>
    </section>
  );
}
