import { z } from "zod";

// Strict, locale-independent money input. No parseFloat on formatted strings,
// no thousands separators, no rounding guesses. One to two decimal places.
const MONEY_PATTERN = /^\s*\$?\s*(\d+)(?:\.(\d{1,2}))?\s*$/;
export const moneySchema = z.string().refine((value) => MONEY_PATTERN.test(value), {
  message: "Use dollars and cents, for example 120.00",
});

export type ParseResult =
  | { ok: true; cents: number }
  | { ok: false; message: string };

export function parseCents(raw: string): ParseResult {
  const parsed = moneySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Use dollars and cents, for example 120.00" };
  }
  const match = MONEY_PATTERN.exec(raw);
  if (!match) {
    return { ok: false, message: "Use dollars and cents, for example 120.00" };
  }
  const whole = Number(match[1]);
  if (!Number.isSafeInteger(whole)) {
    return { ok: false, message: "Amount is too large to check safely" };
  }
  const fraction = (match[2] ?? "").padEnd(2, "0");
  return { ok: true, cents: whole * 100 + Number(fraction) };
}

export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  return `${sign}${Math.floor(absolute / 100)}.${String(absolute % 100).padStart(2, "0")}`;
}

export function formatSignedCents(cents: number): string {
  if (cents > 0) return `+${formatCents(cents)}`;
  return formatCents(cents);
}
