export type PaymentStatus =
  | "pending_payment"
  | "paid_processing"
  | "delivered"
  | "expired"
  | "failed";

export interface QuoteResponse {
  recipient: string;
  recipientName: string;
  amountTzs: number;
  providerFeePercent: number;
  estimatedSats: number;
  quoteExpiresAt: string;
}

export interface PaymentResponse {
  id: string;
  invoice: string;
  amountSats: number;
  amountTzs: number;
  status: PaymentStatus;
  expiresAt: string;
  supportRef: string;
}

export interface PaymentStatusResponse {
  status: PaymentStatus;
  amountTzs: number;
  supportRef: string;
  receipt: string | null;
  needsSupport: boolean;
  providerUnavailable?: boolean;
  providerReason?: string;
}

export interface SendFormValues {
  phone: string;
  recipientName: string;
  amountTzs: number;
}
