import type { VerifiedBill } from "./types";

export const TEMPLATE_VERSION = "1.0.0";

/** Stable bytes: field order is fixed, cents are numbers, nothing is guessed. */
export function canonicalPayload(bill: Omit<VerifiedBill, "fingerprint">): string {
  return JSON.stringify({
    version: TEMPLATE_VERSION,
    provider: bill.provider,
    reference: bill.reference,
    statedTotal: bill.statedTotal,
    lines: bill.lines.map((line) => [line.description, line.amount]),
    adjustments: bill.adjustments.map((item) => [item.label, item.amount]),
  });
}

export async function fingerprintBill(
  bill: Omit<VerifiedBill, "fingerprint">,
): Promise<string | null> {
  if (typeof globalThis.crypto?.subtle === "undefined") return null;
  const bytes = new TextEncoder().encode(canonicalPayload(bill));
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return `${hex.slice(0, 4).toUpperCase()}-${hex.slice(4, 8).toUpperCase()}`;
}
