import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";

const links = [
  { href: "/about", label: "About" },
  { href: "/learn", label: "How it works" },
  { href: "/learn#faq", label: "FAQ" },
  { href: "/security", label: "Security" },
  { href: "/help", label: "Help center" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand" aria-label="SP Nodex home">
              <Logo />
              <span>SP Nodex</span>
            </Link>
            <p className="footer-tagline">
              Bitcoin over Lightning in. Tanzanian Shillings on a Vodacom M-Pesa phone out. Built in Dar es Salaam.
            </p>
          </div>
          <div>
            <p className="footer-title">Explore</p>
            <nav className="footer-links" aria-label="Footer">
              {links.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <p className="footer-title">Talk to a human</p>
            <div className="footer-contact">
              <a href="mailto:contact@spnodex.xyz">
                <Icon name="mail" />
                contact@spnodex.xyz
              </a>
              <a href="tel:+255614303771">
                <Icon name="call" />
                +255 614 303 771
              </a>
              <span className="muted" style={{ fontSize: "0.86rem" }}>
                Dar es Salaam, Tanzania
              </span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 SP Nodex. Payments over Lightning, payouts to M-Pesa.</span>
          <span className="mono">spnodex.xyz</span>
        </div>
      </div>
    </footer>
  );
}
