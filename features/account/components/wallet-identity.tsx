export function WalletIdentity({ displayName, maskedId }: { displayName: string; maskedId: string }) {
  return (
    <section className="wallet-card">
      <div className="wallet-card-top">
        <span className="avatar avatar-lg" aria-hidden="true">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <div className="wallet-card-who">
          <strong>{displayName}</strong>
          <span>Lightning wallet</span>
        </div>
      </div>

      <div className="wallet-card-id">
        <span className="label">Wallet ID</span>
        <div className="wallet-card-id-row">
          <code className="wallet-id-value">{maskedId}</code>
        </div>
        <span className="hint">Keep a private backup for your next login.</span>
      </div>
    </section>
  );
}
