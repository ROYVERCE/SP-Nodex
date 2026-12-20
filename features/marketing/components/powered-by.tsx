import { PartnerGlyph, type PartnerName } from "@/components/ui/partner-mark";

const route: { name: PartnerName; label: string; role: string }[] = [
  { name: "bitcoin", label: "Bitcoin", role: "Your sats" },
  { name: "lightning", label: "Lightning", role: "Carries the payment" },
  { name: "lnbits", label: "LNbits", role: "Issues the invoice" },
  { name: "chapsmart", label: "ChapSmart", role: "Converts to Shillings" },
  { name: "mpesa", label: "Vodacom M-Pesa", role: "Lands on the phone" },
];

/**
 * Not a logo wall: the route itself. Each service is a stop, in the order a
 * payment passes through them, and a pulse travels the route on a loop.
 */
export function PoweredBy() {
  return (
    <section className="route-strip" aria-labelledby="route-label">
      <div className="wrap">
        <p className="route-label" id="route-label">
          Every payment runs on
        </p>
        <div className="route-track">
          {/* The payment itself, riding the route: sats until ChapSmart, Shillings after. */}
          <span className="route-token" aria-hidden="true">
            <b>6,398 sats</b>
            <b>10,000 TZS</b>
          </span>
          <ol className="route-stops">
            {route.map((stop, index) => (
              <li key={stop.name} className="route-stop" style={{ ["--i" as string]: index }}>
                <span className="route-glyph">
                  <PartnerGlyph name={stop.name} />
                </span>
                <strong>{stop.label}</strong>
                <small>{stop.role}</small>
                {index < route.length - 1 ? (
                  <span className="route-hop" aria-hidden="true">
                    <i />
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
