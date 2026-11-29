export interface LineItem {
  id: string;
  description: string;
  amount: string;
}

export type AdjustmentKind =
  | "tax"
  | "fee"
  | "discount"
  | "already-paid"
  | "deposit";

export interface Adjustment {
  id: string;
  kind: AdjustmentKind;
  description: string;
  amount: string;
}

export interface BillInput {
  provider: string;
  reference: string;
  statedTotal: string;
  statedLineCount: string;
  lines: LineItem[];
  adjustments: Adjustment[];
}

export interface Issue {
  code: string;
  severity: "blocking" | "warning";
  message: string;
  path: string;
  fix?: string;
}

export interface GuardReport {
  ok: boolean;
  issues: Issue[];
  lineCents: number[];
  adjustmentCents: number[];
  linesTotal: number;
  adjustmentsTotal: number;
  computedTotal: number;
  statedCents: number | null;
  gap: number | null;
  equation: string;
}

export interface VerifiedBill {
  provider: string;
  reference: string;
  statedTotal: string;
  lines: Array<{ description: string; amount: string }>;
  adjustments: Array<{ label: string; amount: string }>;
  equation: string;
  fingerprint: string | null;
}

export interface Features {
  lineCount: boolean;
  adjustments: boolean;
  fingerprint: boolean;
}
