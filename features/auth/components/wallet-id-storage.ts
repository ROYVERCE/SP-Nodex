const LEGACY_KEY = "spnodex-wallet-id";

// Read legacy IDs only to let users back up their last copy before removing it.
export function readLegacyWalletId(): string | null {
  try {
    const id = sessionStorage.getItem(LEGACY_KEY);
    return id && /^BTC-\d{16}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function removeLegacyWalletId(): boolean {
  try {
    sessionStorage.removeItem(LEGACY_KEY);
    return true;
  } catch {
    return false;
  }
}

export function downloadWalletBackup(id: string, name?: string) {
  const body = [
    "SP Nodex wallet backup",
    ...(name ? [`Display name: ${name}`] : []),
    `Wallet ID: ${id}`,
    "",
    "Keep this private. Anyone with this ID can open your wallet.",
    "If you lose it, it cannot be recovered.",
  ].join("\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "sp-nodex-wallet.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
