import { PartnerMark, type PartnerName } from "@/components/ui/partner-mark";

const partners: { name: PartnerName; label: string }[] = [
  { name: "bitcoin", label: "Bitcoin" },
  { name: "lightning", label: "Lightning Network" },
  { name: "mpesa", label: "Vodacom M-Pesa" },
  { name: "lnbits", label: "LNbits" },
  { name: "chapsmart", label: "ChapSmart" },
];

/**
 * The rails a payment actually runs on. A slow spotlight moves along them, so
 * the row reads one name at a time instead of all five at once.
 */
export function PoweredBy() {
  return (
    <section className="rail" aria-labelledby="rail-label">
      <div className="wrap rail-inner">
        <p className="rail-label" id="rail-label">
          Every payment runs on
        </p>
        <ul className="rail-marks">
          {partners.map((partner, index) => (
            <li key={partner.label} style={{ animationDelay: `${index * 420}ms` }}>
              <PartnerMark name={partner.name} />
              <span>{partner.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
