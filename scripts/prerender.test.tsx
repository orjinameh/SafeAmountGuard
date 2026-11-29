import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { it } from "vitest";
import { BlockedDocument } from "../src/designs/BlockedNotice";
import { renderDesign } from "../src/designs/render";
import { SafeAmountStatement, statementDocumentProps } from "../src/designs/statementTemplate";
import { cloneFixture, fixtures } from "../src/domain/fixtures";
import { formatCents } from "../src/domain/money";
import { reconcile } from "../src/domain/reconcile";
import type { VerifiedBill } from "../src/domain/types";

const features = { lineCount: false, adjustments: false, fingerprint: false };

function fixture(id: string) {
  const found = fixtures.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown fixture ${id}`);
  return cloneFixture(found);
}

function write(relative: string, html: string) {
  const destination = resolve(process.cwd(), relative);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, html, "utf8");
}

it("writes the committed demo fallback artifacts", async () => {
  const input = fixture("clean");
  const report = reconcile(input, features);
  const bill: VerifiedBill = {
    provider: input.provider,
    reference: input.reference,
    statedTotal: input.statedTotal,
    equation: report.equation,
    lines: input.lines.map((line, index) => ({
      description: line.description,
      amount: formatCents(report.lineCents[index] ?? 0),
    })),
    adjustments: [],
    fingerprint: null,
  };
  const clean = await renderDesign(<SafeAmountStatement {...statementDocumentProps(bill)} />);
  const mismatch = fixture("mismatch");
  const blockedReport = reconcile(mismatch, features);
  const blocked = await renderDesign(<BlockedDocument report={blockedReport} />);
  write("public/demo/statement-clean.html", clean.html);
  write("public/demo/statement-blocked.html", blocked.html);
  write("public/demo/statement-clean.txt", clean.text);
  write("public/demo/statement-blocked.txt", blocked.text);
});
