import { describe, expect, it } from "vitest";
import { BlockedDocument, BlockedEmail } from "../designs/BlockedNotice";
import { StatementEmail } from "../designs/StatementEmail";
import { SafeAmountStatement, statementDocumentProps } from "../designs/statementTemplate";
import { renderDesign } from "../designs/render";
import { cloneFixture, fixtures } from "../domain/fixtures";
import { formatCents } from "../domain/money";
import { reconcile } from "../domain/reconcile";
import type { Features, VerifiedBill } from "../domain/types";

function fixture(id: string) {
  const found = fixtures.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown fixture ${id}`);
  return cloneFixture(found);
}

function verified(bill: ReturnType<typeof fixture>, features: Features): VerifiedBill {
  const report = reconcile(bill, features);
  return {
    provider: bill.provider,
    reference: bill.reference,
    statedTotal: bill.statedTotal,
    equation: report.equation,
    lines: bill.lines.map((line, index) => ({
      description: line.description,
      amount: formatCents(report.lineCents[index] ?? 0),
    })),
    adjustments: [],
    fingerprint: null,
  };
}

describe("Hyper Elements rendering", () => {
  it("renders the template Document and the Email from one verified bill", async () => {
    const bill = verified(fixture("clean"), { lineCount: false, adjustments: false, fingerprint: false });
    const document = await renderDesign(<SafeAmountStatement {...statementDocumentProps(bill)} />);
    const email = await renderDesign(<StatementEmail bill={bill} />);
    expect(document.html).toContain("Northside Medical Group");
    expect(document.text).toContain("155.00");
    expect(email.html).toContain("Amount due");
    expect(email.text).toContain("120.00");
  });

  it("renders blocked artifacts with no statement content", async () => {
    const input = fixture("mismatch");
    const report = reconcile(input, { lineCount: false, adjustments: false, fingerprint: false });
    expect(report.ok).toBe(false);
    const document = await renderDesign(<BlockedDocument report={report} />);
    const email = await renderDesign(<BlockedEmail report={report} />);
    expect(document.html).toContain("BLOCKED");
    expect(document.text).toContain("25.00");
    expect(document.text).not.toContain("Amount due");
    expect(email.text).not.toContain("Amount due");
    expect(document.html).not.toContain("Fingerprint");
    expect(email.text).not.toContain("Fingerprint");
  });
});
