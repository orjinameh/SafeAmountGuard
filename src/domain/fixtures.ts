import type { BillInput } from "./types";

export interface Fixture {
  id: string;
  label: string;
  hint: string;
  flag?: "lineCount" | "adjustments";
  input: BillInput;
}

function line(id: string, description: string, amount: string) {
  return { id, description, amount };
}

const base = {
  provider: "Northside Medical Group",
  reference: "INV-2026-1048",
  statedLineCount: "2",
  adjustments: [] as BillInput["adjustments"],
};

export const fixtures: Fixture[] = [
  {
    id: "clean",
    label: "Clean sample",
    hint: "120.00 + 35.00 = 155.00",
    input: {
      ...base,
      statedTotal: "155.00",
      lines: [line("a", "Consultation", "120.00"), line("b", "Lab work", "35.00")],
    },
  },
  {
    id: "mismatch",
    label: "Inject mismatch",
    hint: "stated 180.00, lines 155.00",
    input: {
      ...base,
      statedTotal: "180.00",
      lines: [line("a", "Consultation", "120.00"), line("b", "Lab work", "35.00")],
    },
  },
  {
    id: "off-by-cent",
    label: "Off-by-one-cent",
    hint: "35.01 instead of 35.00",
    input: {
      ...base,
      statedTotal: "155.00",
      lines: [line("a", "Consultation", "120.00"), line("b", "Lab work", "35.01")],
    },
  },
  {
    id: "missing-row",
    label: "Missing row",
    hint: "one charge never typed",
    input: {
      ...base,
      statedTotal: "155.00",
      lines: [line("a", "Consultation", "120.00")],
    },
  },
  {
    id: "duplicate",
    label: "Duplicate row",
    hint: "same charge entered twice",
    input: {
      ...base,
      statedTotal: "190.00",
      statedLineCount: "3",
      lines: [
        line("a", "Consultation", "120.00"),
        line("b", "Lab work", "35.00"),
        line("c", "Lab work", "35.00"),
      ],
    },
  },
  {
    id: "count-mismatch",
    label: "Count mismatch",
    hint: "sum is right, a charge is missing",
    flag: "lineCount",
    input: {
      ...base,
      statedLineCount: "3",
      statedTotal: "155.00",
      lines: [line("a", "Consultation", "100.00"), line("b", "Lab work", "55.00")],
    },
  },
  {
    id: "tax-fix",
    label: "Tax line",
    hint: "120 + 35 + tax 15 = 170",
    flag: "adjustments",
    input: {
      ...base,
      statedTotal: "170.00",
      lines: [line("a", "Consultation", "120.00"), line("b", "Lab work", "35.00")],
      adjustments: [
        { id: "adj1", kind: "tax", description: "State tax", amount: "15.00" },
      ],
    },
  },
  {
    id: "already-paid",
    label: "Already paid",
    hint: "20.00 paid reduces the amount due",
    flag: "adjustments",
    input: {
      ...base,
      statedTotal: "135.00",
      lines: [line("a", "Consultation", "120.00"), line("b", "Lab work", "35.00")],
      adjustments: [
        { id: "adj1", kind: "already-paid", description: "Paid at visit", amount: "20.00" },
      ],
    },
  },
  {
    id: "malformed-adjustment",
    label: "Bad adjustment",
    hint: "unparseable adjustment blocks",
    flag: "adjustments",
    input: {
      ...base,
      statedTotal: "170.00",
      lines: [line("a", "Consultation", "120.00"), line("b", "Lab work", "35.00")],
      adjustments: [
        { id: "adj1", kind: "tax", description: "State tax", amount: "fifteen" },
      ],
    },
  },
];

export const cleanFixture = fixtures[0];

export function cloneFixture(fixture: Fixture): BillInput {
  return {
    ...fixture.input,
    lines: fixture.input.lines.map((item) => ({ ...item })),
    adjustments: fixture.input.adjustments.map((item) => ({ ...item })),
  };
}
