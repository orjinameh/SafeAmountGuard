import { Document, PageFooter, PageHeader, PageNumber, Text } from "@hyper-elements/react";
import { prop } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { StatementContent } from "./StatementContent";
import type { VerifiedBill } from "../domain/types";

const ink = "#182b33";
const muted = "#6d7c80";
const rule = "#d7d3c5";

const lineItem = prop.object(
  {
    description: prop.text({ label: "Charge description", required: true, maxLength: 90 }),
    amount: prop.text({ label: "Charge amount", required: true, pattern: "^\\d+\\.\\d{2}$" }),
  },
  { label: "Line item", required: true },
);

const adjustmentItem = prop.object(
  {
    label: prop.text({ label: "Adjustment label", required: true, maxLength: 90 }),
    amount: prop.text({ label: "Signed amount", required: true, pattern: "^[+-]?\\d+\\.\\d{2}$" }),
  },
  { label: "Adjustment", required: true },
);

/** The locked design: typed fields, one version, one place the statement comes from. */
export const SafeAmountStatement = template({
  id: "safeamount.SafeAmountStatement",
  version: "1.0.0",
  label: "SafeAmount statement",
  description: "A reconciliation-verified itemized statement; no statement exists for bad totals.",
  root: "Document",
  fields: {
    provider: prop.text({ label: "Provider", required: true, maxLength: 100 }),
    reference: prop.text({ label: "Reference", required: true, maxLength: 60 }),
    statedTotal: prop.text({ label: "Stated total", required: true, pattern: "^\\d+\\.\\d{2}$" }),
    equation: prop.text({ label: "Checked equation", required: true, maxLength: 500 }),
    lines: prop.list(lineItem, { label: "Line items", required: true, min: 1, max: 40 }),
    adjustments: prop.list(adjustmentItem, { label: "Adjustments", max: 20 }),
    fingerprint: prop.text({ label: "Reconciliation fingerprint", maxLength: 9 }),
  },
  example: {
    provider: "Northside Medical Group",
    reference: "INV-2026-1048",
    statedTotal: "155.00",
    equation: "120.00 + 35.00 = 155.00 · stated 155.00",
    lines: [
      { description: "Consultation", amount: "120.00" },
      { description: "Lab work", amount: "35.00" },
    ],
    adjustments: [],
    fingerprint: "",
  },
  render(values) {
    const bill: VerifiedBill = {
      provider: values.provider,
      reference: values.reference,
      statedTotal: values.statedTotal,
      equation: values.equation,
      lines: values.lines,
      adjustments: values.adjustments,
      fingerprint: values.fingerprint || null,
    };
    return (
      <Document
        size="A4"
        margin={{ top: 48, right: 48, bottom: 48, left: 48 }}
        title={`Statement ${bill.reference}`}
        style={{ color: ink, fontFamily: "Arial, Helvetica, sans-serif", gap: 14, backgroundColor: "#fffdf7" }}
      >
        <PageHeader style={{ padding: { bottom: 8 }, border: { width: 1, style: "solid", color: rule } }}>
          <Text style={{ fontSize: 10, color: muted, letterSpacing: 1.4, textTransform: "uppercase" }}>
            SafeAmount Guard · verified statement
          </Text>
        </PageHeader>
        <Document.Page>
          <StatementContent bill={bill} />
        </Document.Page>
        <PageFooter style={{ padding: { top: 8 }, border: { width: 1, style: "solid", color: rule } }}>
          <Text style={{ fontSize: 10, color: muted }}>
            Reconciled by SafeAmount Guard · page <PageNumber /> · built from fields you entered
          </Text>
        </PageFooter>
      </Document>
    );
  },
});

export function statementDocumentProps(bill: VerifiedBill) {
  return {
    provider: bill.provider,
    reference: bill.reference,
    statedTotal: bill.statedTotal,
    equation: bill.equation,
    lines: bill.lines,
    adjustments: bill.adjustments,
    fingerprint: bill.fingerprint ?? "",
  };
}
