import type { PaymentStatus } from "./types";

export const TERMINAL = new Set<PaymentStatus>(["delivered", "expired", "failed"]);
