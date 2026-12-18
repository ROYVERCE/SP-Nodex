import { Icon } from "@/components/ui/icon";

const partners = [
  { label: "Lightning Network", icon: "bolt" as const },
  { label: "Bitcoin", icon: "wallet" as const },
  { label: "M-Pesa", icon: "phone" as const },
  { label: "LNbits", icon: "layers" as const },
  { label: "ChapSmart", icon: "qr" as const },
];

export function PoweredBy() {
  return (
    <section className="powered" aria-labelledby="powered-label">
      <div className="wrap powered-row">
        <p className="powered-label" id="powered-label">
          Powered by
        </p>
        <div className="marquee">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div className="marquee-group" key={copy} aria-hidden={copy === 1}>
                {[...partners, ...partners].map((partner, index) => (
                  <span className="marquee-item" key={`${copy}-${partner.label}-${index}`}>
                    <Icon name={partner.icon} />
                    {partner.label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
