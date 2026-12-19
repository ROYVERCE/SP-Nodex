import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { SocialMark, type SocialName } from "@/components/ui/social-mark";

const columns: { heading: string; links: { href: string; label: string }[] }[] = [
  {
    heading: "Product",
    links: [
      { href: "/learn", label: "How it works" },
      { href: "/learn#faq", label: "FAQ" },
      { href: "/security", label: "Security" },
      { href: "/create", label: "Create wallet" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/help", label: "Help center" },
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
];

const socials: { href: string; label: string; name: SocialName }[] = [
  { href: "https://www.instagram.com/spnodex", label: "Instagram", name: "instagram" },
  { href: "https://x.com/spnodex", label: "X", name: "x" },
  { href: "https://www.tiktok.com/@spnodex", label: "TikTok", name: "tiktok" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-intro">
            <Link href="/" className="brand" aria-label="SP Nodex home">
              <Logo />
              <span>SP Nodex</span>
            </Link>
            <p>Pay in Bitcoin over Lightning. They receive Shillings on M-Pesa, usually inside a minute.</p>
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
                  <SocialMark name={social.name} />
                </a>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <nav className="footer-col" key={column.heading} aria-label={column.heading}>
              <h3>{column.heading}</h3>
              <div className="footer-links">
                {column.links.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </nav>
          ))}

          <div className="footer-col">
            <h3>Contact</h3>
            <div className="footer-contact">
              <a href="mailto:contact@spnodex.xyz">
                <Icon name="mail" />
                contact@spnodex.xyz
              </a>
              <a href="tel:+255614303771">
                <Icon name="call" />
                +255 614 303 771
              </a>
              <Link href="/contact">
                <Icon name="send" />
                Send a message
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SP Nodex</span>
          <span className="footer-location">Made in Dar es Salaam</span>
          <a href="#main" className="footer-top-link">
            Back to top
            <Icon name="arrowUpRight" />
          </a>
        </div>
      </div>
    </footer>
  );
}
