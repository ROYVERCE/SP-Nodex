import { estimateSats } from "@/features/payments/rules";

// Illustrative only. Live quotes always use provider metadata.
export const exampleSats = (tzs: number) => estimateSats(tzs, 626);
