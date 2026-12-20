"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { Icon, type IconName } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api/client";
import { useAppHref, useMarketingHref } from "@/components/ui/app-surface";
import { appPublicPath } from "@/lib/routing";
import { LegacyWalletBackup } from "@/features/auth/components/legacy-wallet-backup";

const primary: { href: string; label: string; icon: IconName; exact?: boolean }[] = [
  { href: "/", label: "Wallet", icon: "home", exact: true },
  { href: "/send", label: "Send BTC", icon: "send" },
  { href: "/activity", label: "Activity", icon: "list" },
  { href: "/settings", label: "Settings", icon: "gear" },
];

const secondary: { href: string; label: string; icon: IconName }[] = [
  { href: "/about", label: "About us", icon: "users" },
  { href: "/learn", label: "How it works", icon: "layers" },
  { href: "/terms", label: "Terms of Service", icon: "file" },
  { href: "/privacy", label: "Privacy Policy", icon: "lock" },
];

const titles: Record<string, string> = {
  "/": "Wallet",
  "/send": "Send BTC",
  "/activity": "Activity",
  "/settings": "Settings",
  "/help": "Help",
};

function isActive(pathname: string, href: string, exact?: boolean) {
  if (pathname === href) return true;
  if (exact) return false;
  return href !== "/" && pathname.startsWith(`${href}/`);
}

export function AppShell({ displayName, children }: { displayName: string; children: React.ReactNode }) {
  const rawPathname = usePathname();
  // usePathname may report either the public path (/send) or the rewritten
  // internal route (/app/send), depending on how the navigation started.
  const pathname = appPublicPath(rawPathname);
  const appHref = useAppHref();
  const marketingHref = useMarketingHref();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    const result = await api("/api/wallet/logout", { method: "POST" });
    if (!result.ok) {
      setLoggingOut(false);
      toast("Unable to log out right now. Try again.");
      return;
    }
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  const title = titles[pathname] ?? "Wallet";

  return (
    <div className="wallet-shell">
      <aside className="wallet-side">
        <Link href={appHref("/")} className="brand wallet-side-brand" aria-label="SP Nodex wallet">
          <Logo />
          <span>SP Nodex</span>
        </Link>
        <nav className="wallet-side-nav" aria-label="Wallet">
          {primary.map((item) => (
            <Link
              key={item.href}
              href={appHref(item.href)}
              className="wallet-nav-item"
              aria-current={isActive(pathname, item.href, item.exact) ? "page" : undefined}
            >
              <Icon name={item.icon} selected={isActive(pathname, item.href, "exact" in item && item.exact === true)} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="wallet-side-spacer" />
        <Link
          href={appHref("/help")}
          className="wallet-nav-item"
          aria-current={isActive(pathname, "/help") ? "page" : undefined}
        >
          <Icon name="help" />
          Help
        </Link>
        <button type="button" className="wallet-nav-item wallet-logout" onClick={logout} disabled={loggingOut}>
          <Icon name="logout" />
          {loggingOut ? "Logging out…" : "Log out"}
        </button>
        <div className="wallet-side-user">
          <span className="avatar" aria-hidden="true">
            {displayName.charAt(0).toUpperCase()}
          </span>
          <span className="wallet-side-user-name">{displayName}</span>
        </div>
      </aside>

      <div className="wallet-main">
        <header className="wallet-top">
          <Link href={appHref("/")} className="brand wallet-top-brand" aria-label="SP Nodex wallet">
            <Logo />
            <span>SP Nodex</span>
          </Link>
          <h1>{title}</h1>
          <span className="wallet-grow" />
          <ThemeToggle />
          <button
            ref={burgerRef}
            type="button"
            className="icon-btn wallet-burger"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="wallet-drawer"
            onClick={() => setOpen(true)}
          >
            <Icon name="menu" />
          </button>
        </header>
        <main id="main" className="wallet-content">
          <LegacyWalletBackup />
          {children}
        </main>
      </div>

      <nav className="wallet-tabbar" aria-label="Wallet">
        {primary.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(pathname, item.href, item.exact) ? "page" : undefined}
          >
            <Icon name={item.icon} selected={isActive(pathname, item.href, "exact" in item && item.exact === true)} />
            <span>{item.label === "Send BTC" ? "Send" : item.label}</span>
          </Link>
        ))}
      </nav>

      <div id="wallet-drawer" className="drawer" data-open={open} aria-hidden={!open}>
        <div className="drawer-veil" onClick={() => setOpen(false)} />
        <div ref={panelRef} className="drawer-panel" role="dialog" aria-modal="true" aria-label="Wallet menu">
          <div className="drawer-head">
            <Link href={appHref("/")} className="brand" onClick={() => setOpen(false)}>
              <Logo />
              <span>SP Nodex</span>
            </Link>
            <button
              ref={closeRef}
              type="button"
              className="icon-btn"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <Icon name="x" />
            </button>
          </div>
          <nav className="drawer-nav" aria-label="Wallet">
            {primary.map((item) => (
              <Link
                key={item.href}
                href={appHref(item.href)}
                className="drawer-link"
                aria-current={isActive(pathname, item.href, item.exact) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon
                  name={item.icon}
                  selected={isActive(pathname, item.href, "exact" in item && item.exact === true)}
                />
                {item.label}
              </Link>
            ))}
            <div className="drawer-rule" />
            <Link
              href={appHref("/help")}
              className="drawer-link"
              aria-current={isActive(pathname, "/help") ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <Icon name="help" selected={isActive(pathname, "/help")} />
              Help
            </Link>
            {secondary.map((item) => (
              <a key={item.href} href={marketingHref(item.href)} className="drawer-link" onClick={() => setOpen(false)}>
                <Icon
                  name={item.icon}
                  selected={isActive(pathname, item.href, "exact" in item && item.exact === true)}
                />
                {item.label}
              </a>
            ))}
          </nav>
          <div className="drawer-cta">
            <div className="drawer-user">
              <span className="avatar" aria-hidden="true">
                {displayName.charAt(0).toUpperCase()}
              </span>
              <span>{displayName}</span>
            </div>
            <button type="button" className="btn btn-secondary btn-block" onClick={logout} disabled={loggingOut}>
              <Icon name="logout" />
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
