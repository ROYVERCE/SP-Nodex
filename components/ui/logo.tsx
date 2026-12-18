import Link from "next/link";

export function Logo() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M13.4 2 4.5 13.6h6.3L9.8 22l9.7-12.4h-6.4L13.4 2Z" />
      </svg>
    </span>
  );
}

export function Brand({ href = "/", className = "brand" }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={className} aria-label="SP Nodex home">
      <Logo />
      <span>SP Nodex</span>
    </Link>
  );
}
