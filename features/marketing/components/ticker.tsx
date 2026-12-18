const items = [
  "Lightning Network",
  "Vodacom M-Pesa",
  "2.2% fee, shown first",
  "2,500 – 100,000 TZS",
  "Non-custodial",
  "Receipts in PDF",
];

export function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[0, 1].map((copy) => (
          <div className="ticker-group" key={copy}>
            {items.map((item) => (
              <span className="ticker-item" key={`${copy}-${item}`}>
                <span className="ticker-star">✦</span>
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
