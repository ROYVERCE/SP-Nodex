"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { recallWalletId, downloadWalletBackup } from "@/features/auth/components/wallet-id-storage";
import { copyText } from "@/lib/clipboard";
import { useToast } from "@/components/ui/toast";
import { useEffect } from "react";

type ThemeChoice = "light" | "dark" | "system";

function applyTheme(choice: ThemeChoice) {
  const resolved =
    choice === "light" || choice === "dark"
      ? choice
      : window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
  document.documentElement.dataset.theme = resolved;
  try {
    localStorage.setItem("spnodex-theme", choice);
  } catch {
    /* storage unavailable */
  }
}

export function SettingsPanel({ displayName, maskedId }: { displayName: string; maskedId: string }) {
  const toast = useToast();
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const [fullId, setFullId] = useState<string | null>(null);

  useEffect(() => {
    setFullId(recallWalletId());
    try {
      const stored = localStorage.getItem("spnodex-theme");
      if (stored === "light" || stored === "dark" || stored === "system") setTheme(stored);
    } catch {
      /* storage unavailable */
    }
  }, []);

  function chooseTheme(choice: ThemeChoice) {
    setTheme(choice);
    applyTheme(choice);
  }

  async function copyId() {
    if (!fullId) {
      toast("Log in again to reveal your full wallet ID.");
      return;
    }
    toast((await copyText(fullId)) ? "Wallet ID copied" : "Copy not available");
  }

  function downloadId() {
    if (!fullId) {
      toast("Log in again to reveal your full wallet ID.");
      return;
    }
    downloadWalletBackup(fullId, displayName);
    toast("Wallet backup downloaded");
  }

  return (
    <div className="wallet-stack">
      <section className="card wallet-identity">
        <span className="avatar avatar-lg" aria-hidden="true">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <div className="wallet-identity-text">
          <strong>{displayName}</strong>
          <code className="wallet-id-value">{fullId ?? maskedId}</code>
        </div>
      </section>

      <div className="section-row">
        <h2>Appearance</h2>
      </div>
      <div className="card card-compact">
        <div className="segmented" role="group" aria-label="Theme">
          {(["light", "dark", "system"] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              aria-pressed={theme === choice}
              onClick={() => chooseTheme(choice)}
            >
              {choice.charAt(0).toUpperCase() + choice.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="section-row">
        <h2>Wallet</h2>
      </div>
      <div className="card wallet-list">
        <button type="button" className="wallet-row" onClick={copyId}>
          <span className="wallet-row-icon">
            <Icon name="copy" />
          </span>
          <span className="wallet-row-main">
            <strong>Copy wallet ID</strong>
            <small>Keep it private — it is your login</small>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </button>
        <button type="button" className="wallet-row" onClick={downloadId}>
          <span className="wallet-row-icon">
            <Icon name="download" />
          </span>
          <span className="wallet-row-main">
            <strong>Download backup</strong>
            <small>Save your wallet ID as a file</small>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </button>
      </div>

      <div className="section-row">
        <h2>Support and legal</h2>
      </div>
      <div className="card wallet-list">
        <Link href="/app/help" className="wallet-row">
          <span className="wallet-row-icon">
            <Icon name="help" />
          </span>
          <span className="wallet-row-main">
            <strong>Help</strong>
            <small>Fix a problem or contact us</small>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </Link>
        <Link href="/about" className="wallet-row">
          <span className="wallet-row-icon">
            <Icon name="users" />
          </span>
          <span className="wallet-row-main">
            <strong>About SP Nodex</strong>
            <small>Our vision and mission</small>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </Link>
        <Link href="/terms" className="wallet-row">
          <span className="wallet-row-icon">
            <Icon name="file" />
          </span>
          <span className="wallet-row-main">
            <strong>Terms of Service</strong>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </Link>
        <Link href="/privacy" className="wallet-row">
          <span className="wallet-row-icon">
            <Icon name="lock" />
          </span>
          <span className="wallet-row-main">
            <strong>Privacy Policy</strong>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </Link>
      </div>

      <p className="hint">
        Need to switch wallets? Log out from the menu, then log in with your wallet ID.{" "}
        <Link href="/help" className={buttonClass({ variant: "ghost", size: "sm" })}>
          Visit Help center
        </Link>
      </p>
    </div>
  );
}
