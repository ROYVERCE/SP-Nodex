import type { PaymentStatus } from "@/features/payments/types";

const styles: Record<PaymentStatus, string> = {
  pending_payment: "pill-neutral",
  paid_processing: "pill-brand",
  delivered: "pill-mint",
  expired: "pill-muted",
  failed: "pill-danger",
};

export const STATUS_LABEL: Record<PaymentStatus, string> = {
  pending_payment: "Waiting",
  paid_processing: "Processing",
  delivered: "Delivered",
  expired: "Expired",
  failed: "Failed",
};

export function StatusPill({ status }: { status: PaymentStatus }) {
  return <span className={`pill ${styles[status]}`}>{STATUS_LABEL[status] ?? status}</span>;
}
