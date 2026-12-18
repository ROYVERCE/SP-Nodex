import type { Metadata } from "next";
import { CreateWalletForm } from "@/features/auth/components/create-wallet-form";

export const metadata: Metadata = {
  title: "Create wallet",
  description: "Create an SP Nodex wallet in seconds. No email, no password.",
  alternates: { canonical: "/create" },
};

export default function CreatePage() {
  return <CreateWalletForm />;
}
