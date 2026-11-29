import { z } from "zod";
import { formatCents, formatSignedCents, parseCents } from "./money";
import type { AdjustmentKind, BillInput, Features, GuardReport, Issue } from "./types";

const lineSchema = z.object({
  id: z.string(),
  description: z.string(),
  amount: z.string(),
});

const adjustmentKinds: AdjustmentKind[] = [
  "tax",
  "fee",
  "discount",
  "already-paid",
  "deposit",
];

const adjustmentSchema = z.object({
  id: z.string(),
  kind: z.enum(adjustmentKinds as [AdjustmentKind, ...AdjustmentKind[]]),
  description: z.string(),
  amount: z.string(),
});

export const billInputSchema = z.object({
  provider: z.string(),
  reference: z.string(),
  statedTotal: z.string(),
  statedLineCount: z.string(),
  lines: z.array(lineSchema),
  adjustments: z.array(adjustmentSchema),
});

const positiveAdjustments: AdjustmentKind[] = ["tax", "fee", "deposit"];

function blankReport(): GuardReport {
  return {
    ok: false,
    issues: [],
    lineCents: [],
    adjustmentCents: [],
    linesTotal: 0,
    adjustmentsTotal: 0,
    computedTotal: 0,
    statedCents: null,
    gap: null,
    equation: "",
  };
}

/**
 * Pure, deterministic gate. Every blocking issue means no statement may be
 * rendered. It never guesses: an unparseable amount is "cannot verify".
 */
export function reconcile(input: BillInput, features: Features): GuardReport {
  const report = blankReport();
  const parsedInput = billInputSchema.safeParse(input);
  if (!parsedInput.success) {
    report.issues.push({
      code: "input/invalid",
      severity: "blocking",
      message: "This bill has an invalid field. Check the highlighted entries.",
      path: "input",
      fix: "Enter plain text and amounts in dollars and cents.",
    });
    return report;
  }

  const total = parseCents(input.statedTotal);
  if (!total.ok) {
    report.issues.push({
      code: input.statedTotal.trim() === ""
        ? "total/missing"
        : "total/unparseable",
      severity: "blocking",
      message: "Stated total cannot be verified.",
      path: "statedTotal",
      fix: "Enter the amount printed on the bill, for example 155.00.",
    });
  } else {
    report.statedCents = total.cents;
  }

  if (input.lines.length === 0) {
    report.issues.push({
      code: "lines/empty",
      severity: "blocking",
      message: "No line items were entered, so there is nothing to reconcile.",
      path: "lines",
      fix: "Add a line or load the clean sample from the fixture bar.",
    });
  }

  const seen = new Map<string, number>();
  input.lines.forEach((line, index) => {
    const result = parseCents(line.amount);
    if (!result.ok) {
      report.issues.push({
        code: "line/unparseable",
        severity: "blocking",
        message: `Line ${index + 1} ("${line.description || "untitled"}") cannot be verified.`,
        path: `lines[${index}].amount`,
        fix: "Use dollars and cents, for example 120.00.",
      });
      return;
    }
    report.lineCents[index] = result.cents;
    report.linesTotal += result.cents;
    const key = `${line.description.trim().toLowerCase()}\u0000${result.cents}`;
    const first = seen.get(key);
    if (first !== undefined) {
      report.issues.push({
        code: "line/duplicate",
        severity: "blocking",
        message: `Line ${index + 1} exactly repeats line ${first + 1}: "${line.description}" at ${formatCents(result.cents)}.`,
        path: `lines[${index}]`,
        fix: "Merge the duplicates or confirm they are separate charges.",
      });
    } else {
      seen.set(key, index);
    }
  });

  if (features.lineCount && input.statedLineCount.trim() !== "") {
    const count = Number(input.statedLineCount);
    if (!Number.isInteger(count) || count < 0) {
      report.issues.push({
        code: "line-count/unparseable",
        severity: "blocking",
        message: "The bill's stated charge count cannot be verified.",
        path: "statedLineCount",
        fix: "Enter a whole number, for example 3.",
      });
    } else if (count !== input.lines.length) {
      report.issues.push({
        code: "line-count-mismatch",
        severity: "blocking",
        message: `The bill lists ${count} ${count === 1 ? "charge" : "charges"}; ${input.lines.length} ${input.lines.length === 1 ? "was" : "were"} entered.`,
        path: "statedLineCount",
        fix: `Check for a missing or extra line (entered: ${input.lines.length}, stated: ${count}).`,
      });
    }
  }

  if (features.adjustments) {
    input.adjustments.forEach((adjustment, index) => {
      const result = parseCents(adjustment.amount);
      if (!result.ok) {
        report.issues.push({
          code: "adjustment/unparseable",
          severity: "blocking",
          message: `${adjustment.kind} adjustment ${index + 1} cannot be verified.`,
          path: `adjustments[${index}].amount`,
          fix: "Use dollars and cents, for example 15.00.",
        });
        return;
      }
      const signed = positiveAdjustments.includes(adjustment.kind)
        ? result.cents
        : -result.cents;
      report.adjustmentCents[index] = signed;
      report.adjustmentsTotal += signed;
    });
  }

  report.computedTotal = report.linesTotal + report.adjustmentsTotal;
  if (report.statedCents !== null) {
    report.gap = report.statedCents - report.computedTotal;
    if (report.gap !== 0) {
      report.issues.push({
        code: "total/mismatch",
        severity: "blocking",
        message: `The lines add to ${formatCents(report.computedTotal)} but the stated total is ${formatCents(report.statedCents)} — a gap of ${formatCents(Math.abs(report.gap))}.`,
        path: "statedTotal",
        fix: `Recheck the omitted line, adjustment or total (difference ${formatCents(Math.abs(report.gap))}).`,
      });
    }
  }

  const parts = input.lines.map((_, index) => formatCents(report.lineCents[index] ?? 0));
  if (features.adjustments && input.adjustments.length > 0) {
    input.adjustments.forEach((adjustment, index) => {
      parts.push(`${adjustment.kind} ${formatSignedCents(report.adjustmentCents[index] ?? 0)}`);
    });
  }
  report.equation = `${parts.join(" + ")} = ${formatCents(report.computedTotal)}${report.statedCents !== null ? ` · stated ${formatCents(report.statedCents)}` : " · stated —"}`;
  report.ok = report.issues.every((issue: Issue) => issue.severity !== "blocking");
  return report;
}
