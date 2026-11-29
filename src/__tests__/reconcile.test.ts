import { describe, expect, it } from "vitest";
import { cloneFixture, fixtures } from "../domain/fixtures";
import { formatCents, parseCents } from "../domain/money";
import { reconcile } from "../domain/reconcile";
import { canonicalPayload, fingerprintBill } from "../domain/fingerprint";
import { readFlags } from "../flags";
import type { BillInput, Features } from "../domain/types";

const off: Features = { lineCount: false, adjustments: false, fingerprint: false };
const all: Features = { lineCount: true, adjustments: true, fingerprint: true };

function fixture(id: string): BillInput {
  const found = fixtures.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown fixture ${id}`);
  return cloneFixture(found);
}

describe("strict money", () => {
  it("parses exact cents and rejects ambiguous strings", () => {
    expect(parseCents("120.0")).toEqual({ ok: true, cents: 12000 });
    expect(parseCents("$35.01")).toEqual({ ok: true, cents: 3501 });
    expect(formatCents(3501)).toBe("35.01");
    expect(parseCents("120.001").ok).toBe(false);
    expect(parseCents("1,200.00").ok).toBe(false);
    expect(parseCents("NaN").ok).toBe(false);
  });
});

describe("reconcile gate", () => {
  it("passes the clean sample", () => {
    const report = reconcile(fixture("clean"), off);
    expect(report.ok).toBe(true);
    expect(report.computedTotal).toBe(15500);
    expect(report.equation).toBe("120.00 + 35.00 = 155.00 · stated 155.00");
  });

  it("blocks the 25.00 mismatch", () => {
    const report = reconcile(fixture("mismatch"), off);
    expect(report.ok).toBe(false);
    expect(report.gap).toBe(2500);
    expect(report.issues.map((issue) => issue.code)).toContain("total/mismatch");
    expect(report.issues[0].message).toContain("25.00");
  });

  it("blocks an off-by-one-cent difference", () => {
    const report = reconcile(fixture("off-by-cent"), off);
    expect(report.ok).toBe(false);
    expect(report.gap).toBe(-1);
  });

  it("blocks a missing row", () => {
    const report = reconcile(fixture("missing-row"), off);
    expect(report.ok).toBe(false);
    expect(report.gap).toBe(3500);
  });

  it("blocks an exact duplicate line", () => {
    const report = reconcile(fixture("duplicate"), off);
    expect(report.ok).toBe(false);
    expect(report.issues.map((issue) => issue.code)).toContain("line/duplicate");
  });

  it("ignores the line count while the flag is off", () => {
    expect(reconcile(fixture("count-mismatch"), off).ok).toBe(true);
  });

  it("blocks a correct sum when the stated charge count is wrong", () => {
    const report = reconcile(fixture("count-mismatch"), all);
    expect(report.ok).toBe(false);
    const issue = report.issues.find((item) => item.code === "line-count-mismatch");
    expect(issue?.message).toContain("3 charges");
    expect(issue?.message).toContain("2 were entered");
  });

  it("accepts a tax adjustment and rejects the same bill without it", () => {
    const withTax = fixture("tax-fix");
    expect(reconcile(withTax, all).ok).toBe(true);
    const withoutTax = { ...withTax, adjustments: [] };
    const report = reconcile(withoutTax, all);
    expect(report.ok).toBe(false);
    expect(report.gap).toBe(1500);
  });

  it("treats already-paid as a reduction", () => {
    const report = reconcile(fixture("already-paid"), all);
    expect(report.ok).toBe(true);
    expect(report.computedTotal).toBe(13500);
  });

  it("blocks an unparseable adjustment", () => {
    const report = reconcile(fixture("malformed-adjustment"), all);
    expect(report.ok).toBe(false);
    expect(report.issues.map((issue) => issue.code)).toContain("adjustment/unparseable");
  });

  it("keeps the five core reports byte-identical when flags are off", () => {
    for (const id of ["clean", "mismatch", "off-by-cent", "missing-row", "duplicate"]) {
      expect(JSON.stringify(reconcile(fixture(id), off))).toBe(
        JSON.stringify(reconcile(fixture(id), { ...off, fingerprint: true })),
      );
    }
  });
});

describe("extra-check flags", () => {
  it("leaves every extra check off unless explicitly enabled", () => {
    const defaults = readFlags("");
    expect(defaults.lineCount).toBe(false);
    expect(defaults.adjustments).toBe(false);
    expect(defaults.fingerprint).toBe(false);
    expect(readFlags("?lc=1&adj=1&fp=1")).toMatchObject({
      lineCount: true,
      adjustments: true,
      fingerprint: true,
    });
  });
});

describe("fingerprint", () => {
  const bill = {
    provider: "Northside Medical Group",
    reference: "INV-2026-1048",
    statedTotal: "155.00",
    equation: "120.00 + 35.00 = 155.00 · stated 155.00",
    lines: [
      { description: "Consultation", amount: "120.00" },
      { description: "Lab work", amount: "35.00" },
    ],
    adjustments: [],
    fingerprint: null,
  };

  it("is stable for the same fields and changes with one cent", async () => {
    const first = await fingerprintBill(bill);
    expect(first).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(await fingerprintBill(bill)).toBe(first);
    const changed = await fingerprintBill({
      ...bill,
      lines: [{ ...bill.lines[0], amount: "120.01" }, bill.lines[1]],
    });
    expect(changed).not.toBe(first);
  });

  it("has a documented canonical recipe", () => {
    const payload = JSON.parse(canonicalPayload(bill)) as Record<string, unknown>;
    expect(payload.version).toBe("1.0.0");
    expect(payload.provider).toBe("Northside Medical Group");
  });
});
