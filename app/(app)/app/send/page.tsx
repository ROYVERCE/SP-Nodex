import { requireWalletPage } from "@/features/auth/server/guard";
import { db } from "@/lib/database/client";
import { normalizeTzPhone } from "@/features/payments/rules";
import { SendFlow } from "@/features/payments/components/send-flow";

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function SendPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const repeat = first(params.repeat);
  if (/^[0-9a-f-]{36}$/i.test(repeat)) {
    const wallet = await requireWalletPage();
    const { data } = await db()
      .from("payment_requests")
      .select("mpesa_recipient")
      .eq("wallet_id", wallet.id)
      .eq("id", repeat)
      .eq("status", "delivered")
      .maybeSingle();
    return <SendFlow initialName={data?.mpesa_recipient ?? ""} />;
  }
  const to = first(params.to);
  return <SendFlow initialPhone={normalizeTzPhone(to) ? to : ""} initialName={first(params.name).slice(0, 80)} />;
}
