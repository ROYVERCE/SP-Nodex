const KEY = "spnodex-wallet-id";

/** The full wallet ID is only ever kept in this tab's sessionStorage — never on the server. */
export function rememberWalletId(id: string) {
  try {
    sessionStorage.setItem(KEY, id);
  } catch {
    /* storage unavailable */
  }
}

export function recallWalletId(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function forgetWalletId() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

export function downloadWalletBackup(id: string, name: string) {
  const body = [
    "SP Nodex wallet backup",
    `Display name: ${name}`,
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
