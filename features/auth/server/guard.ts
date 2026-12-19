import "server-only";
import { redirect } from "next/navigation";
import { currentWallet, type AuthedWallet } from "./session";

export async function requireWalletPage(): Promise<AuthedWallet> {
  const wallet = await currentWallet();
  if (!wallet) redirect("/login");
  return wallet;
}
