import type { AdjustmentKind, BillInput } from "../domain/types";

export interface BillState {
  bill: BillInput;
  activeFixture: string | null;
}

export type BillAction =
  | { type: "load"; id: string; bill: BillInput }
  | { type: "field"; field: "provider" | "reference" | "statedTotal" | "statedLineCount"; value: string }
  | { type: "line"; index: number; field: "description" | "amount"; value: string }
  | { type: "add-line" }
  | { type: "remove-line"; index: number }
  | { type: "adjustment"; index: number; field: "description" | "amount"; value: string }
  | { type: "adjustment-kind"; index: number; value: AdjustmentKind }
  | { type: "add-adjustment" }
  | { type: "remove-adjustment"; index: number }
  | { type: "clear-adjustments" };

let sequence = 0;
const nextId = () => `row-${++sequence}`;

export function initialState(bill: BillInput): BillState {
  return {
    bill: { ...bill, lines: bill.lines.map((line) => ({ ...line })), adjustments: [] },
    activeFixture: "clean",
  };
}

export function billReducer(state: BillState, action: BillAction): BillState {
  switch (action.type) {
    case "load":
      return {
        bill: {
          ...action.bill,
          lines: action.bill.lines.map((line) => ({ ...line })),
          adjustments: action.bill.adjustments.map((item) => ({ ...item })),
        },
        activeFixture: action.id,
      };
    case "field":
      return { ...state, activeFixture: null, bill: { ...state.bill, [action.field]: action.value } };
    case "line":
      return {
        ...state,
        activeFixture: null,
        bill: {
          ...state.bill,
          lines: state.bill.lines.map((line, index) =>
            index === action.index ? { ...line, [action.field]: action.value } : line,
          ),
        },
      };
    case "add-line":
      return {
        ...state,
        activeFixture: null,
        bill: {
          ...state.bill,
          lines: [...state.bill.lines, { id: nextId(), description: "", amount: "" }],
        },
      };
    case "remove-line":
      return {
        ...state,
        activeFixture: null,
        bill: { ...state.bill, lines: state.bill.lines.filter((_, index) => index !== action.index) },
      };
    case "adjustment":
      return {
        ...state,
        activeFixture: null,
        bill: {
          ...state.bill,
          adjustments: state.bill.adjustments.map((item, index) =>
            index === action.index ? { ...item, [action.field]: action.value } : item,
          ),
        },
      };
    case "adjustment-kind":
      return {
        ...state,
        activeFixture: null,
        bill: {
          ...state.bill,
          adjustments: state.bill.adjustments.map((item, index) =>
            index === action.index ? { ...item, kind: action.value } : item,
          ),
        },
      };
    case "add-adjustment":
      return {
        ...state,
        activeFixture: null,
        bill: {
          ...state.bill,
          adjustments: [
            ...state.bill.adjustments,
            { id: nextId(), kind: "tax", description: "", amount: "" },
          ],
        },
      };
    case "remove-adjustment":
      return {
        ...state,
        activeFixture: null,
        bill: {
          ...state.bill,
          adjustments: state.bill.adjustments.filter((_, index) => index !== action.index),
        },
      };
    case "clear-adjustments":
      return { ...state, activeFixture: null, bill: { ...state.bill, adjustments: [] } };
  }
}
