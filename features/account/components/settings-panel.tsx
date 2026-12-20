"use client";

import Link from "next/link";
import { useTheme } from "@/components/site/use-theme";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useAppHref, useMarketingHref } from "@/components/ui/app-surface";

export function SettingsPanel({ displayName, maskedId }: { displayName: string; maskedId: string }) {
  const { choice: theme, chooseTheme } = useTheme();
  const appHref = useAppHref();
  const marketingHref = useMarketingHref();

  return (
    <div className="wallet-stack">
      <section className="card wallet-identity">
        <span className="avatar avatar-lg" aria-hidden="true">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <div className="wallet-identity-text">
          <strong>{displayName}</strong>
          <code className="wallet-id-value">{maskedId}</code>
        </div>
      </section>

      <div className="section-row">
        <h2>Appearance</h2>
      </div>
      <div className="card card-compact">
        <div className="segmented" role="group" aria-label="Theme">
          {(["light", "dark", "system"] as const).map((choice) => (
            <button key={choice} type="button" aria-pressed={theme === choice} onClick={() => chooseTheme(choice)}>
              {choice.charAt(0).toUpperCase() + choice.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="section-row">
        <h2>Wallet</h2>
      </div>
      <div className="card card-compact">
        <p className="muted">
          For your security, the full wallet ID is only shown when the wallet is created. Keep your saved backup
          somewhere private. Support cannot retrieve the ID for you.
        </p>
      </div>

      <div className="section-row">
        <h2>Support and legal</h2>
      </div>
      <div className="card wallet-list">
        <Link href={appHref("/help")} className="wallet-row">
          <span className="wallet-row-icon">
            <Icon name="help" />
          </span>
          <span className="wallet-row-main">
            <strong>Help</strong>
            <small>Fix a problem or contact us</small>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </Link>
        <a href={marketingHref("/about")} className="wallet-row">
          <span className="wallet-row-icon">
            <Icon name="users" />
          </span>
          <span className="wallet-row-main">
            <strong>About SP Nodex</strong>
            <small>Our vision and mission</small>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </a>
        <a href={marketingHref("/terms")} className="wallet-row">
          <span className="wallet-row-icon">
            <Icon name="file" />
          </span>
          <span className="wallet-row-main">
            <strong>Terms of Service</strong>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </a>
        <a href={marketingHref("/privacy")} className="wallet-row">
          <span className="wallet-row-icon">
            <Icon name="lock" />
          </span>
          <span className="wallet-row-main">
            <strong>Privacy Policy</strong>
          </span>
          <Icon name="chev" className="wallet-row-chev" />
        </a>
      </div>

      <p className="hint">
        Need to switch wallets? Log out from the menu, then log in with your wallet ID.{" "}
        <a href={marketingHref("/help")} className={buttonClass({ variant: "ghost", size: "sm" })}>
          Visit Help center
        </a>
      </p>
    </div>
  );
}
