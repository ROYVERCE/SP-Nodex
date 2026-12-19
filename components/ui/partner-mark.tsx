export type PartnerName = "bitcoin" | "lightning" | "mpesa" | "lnbits" | "chapsmart";

/**
 * Partner marks drawn to match the real logos of the services SP Nodex uses,
 * sized for a 18px box and tinted with each brand's own colour.
 */
/** The square glyph alone, for places where the name is set beside it. */
export function PartnerGlyph({ name }: { name: PartnerName }) {
  if (name === "bitcoin" || name === "lightning") return <PartnerMark name={name} />;
  if (name === "lnbits") {
    return (
      <svg className="partner-mark" viewBox="0 0 24 24" role="img" aria-label="LNbits">
        <circle cx="12" cy="12" r="12" fill="#673ab7" />
        <path fill="#fff" d="M13.6 4.6 7.6 13.2h3.6l-1 6.2 6.2-8.7h-3.6l.8-6.1Z" />
      </svg>
    );
  }
  if (name === "chapsmart") {
    return (
      <svg className="partner-mark" viewBox="0 0 24 24" role="img" aria-label="ChapSmart">
        <rect width="24" height="24" rx="7" fill="#0f9d58" />
        <path fill="#fff" d="M14.2 4.8 7.4 13.4h3.5l-.8 5.8 6.4-8.1h-3.5l1.2-6.3Z" />
      </svg>
    );
  }
  return <PartnerMark name="mpesa" />;
}

export function PartnerMark({ name }: { name: PartnerName }) {
  if (name === "bitcoin") {
    return (
      <svg className="partner-mark" viewBox="0 0 24 24" role="img" aria-label="Bitcoin">
        <circle cx="12" cy="12" r="12" fill="#f7931a" />
        <path
          fill="#fff"
          d="M17.1 10.4c.2-1.4-.9-2.1-2.3-2.6l.5-1.9-1.2-.3-.5 1.8-.9-.2.5-1.8-1.2-.3-.5 1.9-2.3-.6-.3 1.3s.9.2.8.2c.5.1.5.4.5.6l-1.3 5.2c-.1.1-.2.3-.5.2l-.9-.2-.6 1.4 2.2.5-.5 1.9 1.2.3.5-1.9.9.2-.5 1.9 1.2.3.5-1.9c2 .4 3.5.2 4.1-1.6.5-1.4 0-2.3-1.1-2.8.8-.2 1.3-.7 1.5-1.7Zm-2.6 3.7c-.4 1.4-2.8.7-3.6.5l.6-2.5c.8.2 3.4.6 3 2Zm.4-3.7c-.3 1.3-2.3.6-3 .5l.6-2.3c.7.1 2.8.4 2.4 1.8Z"
        />
      </svg>
    );
  }

  if (name === "lightning") {
    return (
      <svg className="partner-mark" viewBox="0 0 24 24" role="img" aria-label="Lightning Network">
        <circle cx="12" cy="12" r="12" fill="#7b1af7" />
        <path fill="#fff" d="M13.6 4.2 7.4 13h3.7l-1.1 6.8 6.4-9h-3.8l1-6.6Z" />
      </svg>
    );
  }

  if (name === "mpesa") {
    return (
      <svg className="partner-wordmark" viewBox="0 0 92 24" role="img" aria-label="M-Pesa">
        <rect width="92" height="24" rx="4" fill="#e60000" />
        <text
          x="46"
          y="16.6"
          textAnchor="middle"
          fill="#fff"
          fontFamily="var(--font-sans), system-ui, sans-serif"
          fontSize="12"
          fontWeight="700"
          letterSpacing="0.6"
        >
          M-PESA
        </text>
      </svg>
    );
  }

  if (name === "lnbits") {
    return (
      <svg className="partner-wordmark" viewBox="0 0 86 24" role="img" aria-label="LNbits">
        <circle cx="12" cy="12" r="9" fill="#673ab7" />
        <path fill="#fff" d="M13.1 6.4 8.6 12.8h2.7l-.8 4.8 4.6-6.5h-2.7l.7-4.7Z" />
        <text
          x="27"
          y="16.4"
          fill="currentColor"
          fontFamily="var(--font-sans), system-ui, sans-serif"
          fontSize="12.5"
          fontWeight="600"
          letterSpacing="-0.2"
        >
          LNbits
        </text>
      </svg>
    );
  }

  return (
    <svg className="partner-wordmark" viewBox="0 0 108 24" role="img" aria-label="ChapSmart">
      <rect x="1" y="3" width="18" height="18" rx="5" fill="#0f9d58" />
      <path
        fill="#fff"
        d="M13.4 7.6 8.2 13.9h2.6l-.6 3.6 4.7-5.9h-2.6l1.1-4Z"
      />
      <text
        x="25"
        y="16.4"
        fill="currentColor"
        fontFamily="var(--font-sans), system-ui, sans-serif"
        fontSize="12.5"
        fontWeight="600"
        letterSpacing="-0.2"
      >
        ChapSmart
      </text>
    </svg>
  );
}
