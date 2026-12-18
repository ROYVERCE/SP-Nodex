import type { PaymentStatus } from "@/features/payments/types";

export interface Transaction {
  id: string;
  createdAt: string;
  amountTzs: number;
  amountSats: number;
  status: PaymentStatus;
  reference: string;
  recipient: string;
  recipientName: string | null;
  receipt: string | null;
  paidAt: string | null;
  deliveredAt: string | null;
  receiptAvailable: boolean;
}
