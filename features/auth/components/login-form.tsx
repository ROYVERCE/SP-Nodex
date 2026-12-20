"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useAppHref, useMarketingHref } from "@/components/ui/app-surface";
import { Spinner } from "@/components/ui/spinner";
import { api, errorMessage } from "@/lib/api/client";
import { WalletCardArt } from "./wallet-card-art";
import { LegacyWalletBackup } from "./legacy-wallet-backup";

export function LoginForm() {
  const router = useRouter();
  const appHref = useAppHref();
  const marketingHref = useMarketingHref();
  const [walletId, setWalletId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = walletId.trim().toUpperCase();
    if (!/^BTC-\d{16}$/.test(value)) {
      setError("Enter a wallet ID like BTC-0000000000000000.");
      return;
    }
    setError("");
    setBusy(true);
    const result = await api<{ displayName: string }>("/api/wallet/login", {
      method: "POST",
      body: { walletId: value },
    });
    if (!result.ok) {
      setBusy(false);
      setError(errorMessage(result, "Wallet ID not recognized."));
      return;
    }
    setWalletId("");
    router.push(appHref("/"));
    router.refresh();
  }

  const looksValid = /^BTC-\d{16}$/.test(walletId.trim().toUpperCase());
  const typedDigits = walletId
    .toUpperCase()
    .replace(/^BTC-?/, "")
    .replace(/\D/g, "")
    .slice(0, 16);

  return (
    <div className="auth-split">
      <WalletCardArt name="" placeholder="Opens on log in" digits={typedDigits} label="Wallet ID" />
      <div className="auth-card card">
        <div className="auth-tabs" role="tablist" aria-label="Wallet access">
          <Link href="/create" className="auth-tab" role="tab" aria-selected="false">
            Create wallet
          </Link>
          <Link href="/login" className="auth-tab" role="tab" aria-selected="true">
            Log in
          </Link>
        </div>

        <div className="auth-head">
          <span className="auth-step">Welcome back</span>
          <h1>Open your wallet</h1>
          <p className="muted">Enter the wallet ID you saved when you created your wallet.</p>
        </div>

        <form className="auth-form" onSubmit={onLogin} noValidate>
          <div className="field">
            <div className="label-row">
              <label className="label" htmlFor="wallet-id">
                Wallet ID
              </label>
              <span className="label-check" data-ok={looksValid ? "true" : undefined}>
                <Icon name="check" />
                {looksValid ? "Looks right" : "BTC- and 16 digits"}
              </span>
            </div>
            <input
              id="wallet-id"
              className="input input-lg input-mono"
              value={walletId}
              placeholder="BTC-0000000000000000"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={Boolean(error) || undefined}
              onChange={(event) => {
                // Accept the ID however it was saved: spaces, lower case, no prefix.
                const raw = event.target.value.toUpperCase().replace(/\s/g, "");
                const digitsOnly = /^\d+$/.test(raw);
                setWalletId(digitsOnly && raw.length >= 4 ? `BTC-${raw}` : raw);
                if (error) setError("");
              }}
              inputMode="text"
              maxLength={24}
            />
          </div>

          {error ? (
            <p className="error-text" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className={buttonClass({ variant: "primary", size: "lg", block: true })}
            disabled={busy}
          >
            {busy ? <Spinner /> : null}
            {busy ? "Opening wallet…" : "Log in"}
          </button>
        </form>

        <div className="callout">
          <Icon name="info" />
          <span>
            Lost your wallet ID? It cannot be recovered because we only store a hash of it. Create a new wallet or{" "}
            <a href={marketingHref("/help")} className="inline-link">
              get help
            </a>
            .
          </span>
        </div>
        <LegacyWalletBackup />
      </div>
    </div>
  );
}
