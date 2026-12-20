"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Icon } from "@/components/ui/icon";
import { useAppHref, useMarketingHref } from "@/components/ui/app-surface";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { api, errorMessage } from "@/lib/api/client";
import { WalletCardArt } from "./wallet-card-art";
import { downloadWalletBackup } from "./wallet-id-storage";

interface CreatedWallet {
  walletId: string;
  displayName: string;
}

export function CreateWalletForm() {
  const router = useRouter();
  const appHref = useAppHref();
  const marketingHref = useMarketingHref();
  const toast = useToast();
  const [displayName, setDisplayName] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<CreatedWallet | null>(null);
  const [saved, setSaved] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const backupHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!created) return;
    backupHeading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [created]);

  async function onCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = displayName.trim();
    if (name.length < 2) {
      setError("Enter a display name of at least 2 characters.");
      nameRef.current?.focus();
      return;
    }
    if (!terms) {
      setError("Accept the Terms of Service and Privacy Policy to continue.");
      return;
    }
    setError("");
    setBusy(true);
    const result = await api<CreatedWallet>("/api/wallet/create", {
      method: "POST",
      body: { displayName: name },
    });
    setBusy(false);
    if (!result.ok) {
      setError(errorMessage(result, "Wallet creation is temporarily unavailable. Please try again."));
      return;
    }
    setCreated(result.data);
  }

  function onDownload() {
    if (created) downloadWalletBackup(created.walletId, created.displayName);
  }

  function onEnter() {
    if (!created || !saved) return;
    setCreated(null);
    router.push(appHref("/"));
    router.refresh();
  }

  if (created) {
    return (
      <div className="auth-split">
        <WalletCardArt
          name={created.displayName}
          digits={created.walletId.replace(/\D/g, "")}
          reveal
          label="Your wallet ID"
        />
        <div className="auth-card card">
          <div className="auth-head">
            <span className="auth-step">
              <i data-on="true" />
              <i data-on="true" />
              Step 2 of 2
            </span>
            <h1 ref={backupHeading} tabIndex={-1}>
              Save your wallet ID
            </h1>
            <p className="muted">
              This ID is your only login. We store only a hash of it, so it cannot be recovered if you lose it.
            </p>
          </div>

          <div className="id-box" aria-label="Your wallet ID">
            {created.walletId}
          </div>

          <div className="callout">
            <Icon name="alert" />
            <span>Keep this private. Anyone with this ID can open your wallet as you.</span>
          </div>

          <div className="auth-actions">
            <CopyButton
              value={created.walletId}
              label="Copy ID"
              ariaLabel="Copy your wallet ID"
              successMessage="Wallet ID copied"
              className={buttonClass({ variant: "secondary" })}
            />
            <button type="button" className={buttonClass({ variant: "secondary" })} onClick={onDownload}>
              <Icon name="download" />
              Download backup
            </button>
          </div>

          <label className="checkbox-row">
            <input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} />
            <span>I saved my wallet ID somewhere safe.</span>
          </label>

          <button
            type="button"
            className={buttonClass({ variant: "primary", size: "lg", block: true })}
            disabled={!saved}
            onClick={onEnter}
          >
            Enter your wallet
            <Icon name="arrow" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-split">
      <WalletCardArt name={displayName} digits="" label="Wallet ID preview" />
      <div className="auth-card card">
        <div className="auth-tabs" role="tablist" aria-label="Wallet access">
          <Link href="/create" className="auth-tab" role="tab" aria-selected="true">
            Create wallet
          </Link>
          <Link href="/login" className="auth-tab" role="tab" aria-selected="false">
            Log in
          </Link>
        </div>

        <div className="auth-head">
          <span className="auth-step">
            <i data-on="true" />
            <i />
            Step 1 of 2
          </span>
          <h1>Create your wallet</h1>
          <p className="muted">Pick a display name. We’ll generate your wallet ID.</p>
        </div>

        <form className="auth-form" onSubmit={onCreate} noValidate>
          <div className="field">
            <div className="label-row">
              <label className="label" htmlFor="display-name">
                Display name
              </label>
              <span className="label-count">{displayName.length}/30</span>
            </div>
            <input
              ref={nameRef}
              id="display-name"
              className="input input-lg"
              value={displayName}
              maxLength={30}
              placeholder="Asha Mwaipaya"
              autoComplete="off"
              aria-invalid={Boolean(error) || undefined}
              onChange={(event) => setDisplayName(event.target.value)}
            />
            <p className="field-hint">Use 2 to 30 characters.</p>
          </div>

          <label className="checkbox-row">
            <input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} />
            <span>
              I am 18 or older and accept the{" "}
              <a href={marketingHref("/terms")} target="_blank" rel="noopener">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href={marketingHref("/privacy")} target="_blank" rel="noopener">
                Privacy Policy
              </a>
              .
            </span>
          </label>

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
            {busy ? "Creating wallet…" : "Create wallet"}
          </button>
        </form>

        <p className="auth-note">
          Already have a wallet ID?{" "}
          <Link href="/login" className="inline-link">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
