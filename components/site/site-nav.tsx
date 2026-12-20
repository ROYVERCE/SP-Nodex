"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "./theme-toggle";

const primary = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/help", label: "Help center" },
  { href: "/learn", label: "How it works" },
  { href: "/contact", label: "Contact" },
];

const drawerPrimary: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/about", label: "About us", icon: "users" },
  { href: "/help", label: "Help center", icon: "help" },
  { href: "/learn", label: "How it works", icon: "layers" },
  { href: "/contact", label: "Contact", icon: "mail" },
];

const legal: { href: string; label: string; icon: IconName }[] = [
  { href: "/terms", label: "Terms of Service", icon: "file" },
  { href: "/privacy", label: "Privacy Policy", icon: "lock" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap nav-inner">
          <Link href="/" className="brand" aria-label="SP Nodex home">
            <Logo />
            <span>SP Nodex</span>
          </Link>
          <nav className="nav-links" aria-label="Main">
            {primary.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <ThemeToggle />
            <Link href="/login" className="btn btn-secondary btn-sm nav-login">
              Log in
            </Link>
            <Link href="/create" className="btn btn-primary btn-sm nav-create">
              Create wallet
            </Link>
            <button
              ref={burgerRef}
              type="button"
              className="icon-btn burger"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="site-drawer"
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <div id="site-drawer" className="drawer" data-open={open} aria-hidden={!open}>
        <div className="drawer-veil" onClick={() => setOpen(false)} />
        <div ref={panelRef} className="drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="drawer-head">
            <Link href="/" className="brand" onClick={() => setOpen(false)}>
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
          <nav className="drawer-nav" aria-label="Mobile">
            {drawerPrimary.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="drawer-link"
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            ))}
            <div className="drawer-rule" />
            {legal.map((item) => (
              <Link key={item.href} href={item.href} className="drawer-link" onClick={() => setOpen(false)}>
                <Icon name={item.icon} />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="drawer-cta">
            <Link href="/login" className="btn btn-secondary btn-block" onClick={() => setOpen(false)}>
              Log in
            </Link>
            <Link href="/create" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
              Create wallet
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
