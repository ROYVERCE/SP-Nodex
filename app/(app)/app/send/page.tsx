import { SendFlow } from "@/features/payments/components/send-flow";

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function SendPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  // Only digits and a name of sane length; anything else starts blank.
  const to = first(params.to).replace(/[^\d+]/g, "").slice(0, 13);
  const name = first(params.name).slice(0, 60);
  return <SendFlow initialPhone={to} initialName={name} />;
}
