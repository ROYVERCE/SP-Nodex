import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";

const links = [
  { href: "/about", label: "About" },
  { href: "/learn", label: "How it works" },
  { href: "/learn#faq", label: "FAQ" },
  { href: "/security", label: "Security" },
  { href: "/help", label: "Help" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

const socials = [
  {
    href: "https://www.instagram.com/spnodex",
    label: "Instagram",
    path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm5 5.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm5.2-1.7h.01",
  },
  {
    href: "https://x.com/spnodex",
    label: "X",
    path: "M4 4l16 16M20 4 4 20",
  },
  {
    href: "https://www.tiktok.com/@spnodex",
    label: "TikTok",
    path: "M15 3v11.5a4.5 4.5 0 1 1-4-4.47M15 3c.5 3 2.5 5 5.5 5.4",
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <Link href="/" className="brand" aria-label="SP Nodex home">
            <Logo />
            <span>SP Nodex</span>
          </Link>
          <nav className="footer-links" aria-label="Footer">
            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="footer-mid">
          <div className="footer-contact">
            <a href="mailto:contact@spnodex.xyz">
              <Icon name="mail" />
              contact@spnodex.xyz
            </a>
            <a href="tel:+255614303771">
              <Icon name="call" />
              +255 614 303 771
            </a>
          </div>
          <div className="footer-socials" aria-label="Social media">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                className="social-link"
                aria-label={social.label}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={social.path} />
                </svg>
              </a>
            ))}
          </div>
          <span className="footer-location">Dar es Salaam, Tanzania</span>
        </div>

        <div className="footer-bottom">
          <span>© 2026 SP Nodex. Payments over Lightning, payouts to M-Pesa.</span>
          <span className="mono">spnodex.xyz</span>
        </div>
      </div>
    </footer>
  );
}
