import { z } from "zod";

import { MIN_TZS, MAX_TZS } from "@/features/payments/rules";
export { MIN_TZS, MAX_TZS, normalizeTzPhone, isVodacomMpesa } from "@/features/payments/rules";

export function maskPhone(phone255: string): string {
  return `+${phone255.slice(0, 5)}•••${phone255.slice(-3)}`;
}

export const createWalletSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[^\u0000-\u001f<>]+$/, "Invalid characters"),
});
export const loginSchema = z.object({
  walletId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^BTC-\d{16}$/),
});
export const quoteSchema = z.object({
  phone: z.string().min(9).max(20),
  amountTzs: z.number().int().min(MIN_TZS).max(MAX_TZS),
  recipientName: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[\p{L}\p{M}][\p{L}\p{M}'’ .-]*$/u, "Enter the recipient's full registered name"),
});
export const idempotencyKeySchema = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/);
