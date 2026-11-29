import type { Dispatch } from "react";
import { parseCents } from "../domain/money";
import type { AdjustmentKind } from "../domain/types";
import type { BillAction, BillState } from "../state/billState";

interface Props {
  state: BillState;
  dispatch: Dispatch<BillAction>;
  flags: { lineCount: boolean; adjustments: boolean };
}

const adjustmentKinds: AdjustmentKind[] = ["tax", "fee", "discount", "already-paid", "deposit"];

function amountHint(value: string, emptyMessage: string) {
  if (value.trim() === "") return emptyMessage;
  return parseCents(value).ok ? "" : "Use dollars and cents, e.g. 120.00";
}

export function BillEditor({ state, dispatch, flags }: Props) {
  const { bill } = state;
  const totalHint = amountHint(bill.statedTotal, "The amount printed on the bill.");
  return (
    <section className="panel editor" aria-labelledby="editor-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">01 / The bill</p>
          <h2 id="editor-title">Type what the bill says</h2>
        </div>
        <span className="privacy-chip">stays in your browser</span>
      </div>
      <p className="panel-intro">No upload, no parsing, no account. Every number below is checked before any statement can exist.</p>

      <div className="field-grid">
        <div className="field">
          <label htmlFor="provider">Provider / issuer</label>
          <input
            id="provider"
            value={bill.provider}
            onChange={(event) => dispatch({ type: "field", field: "provider", value: event.target.value })}
            placeholder="Northside Medical Group"
            maxLength={100}
          />
        </div>
        <div className="field">
          <label htmlFor="reference">Reference</label>
          <input
            id="reference"
            value={bill.reference}
            onChange={(event) => dispatch({ type: "field", field: "reference", value: event.target.value })}
            placeholder="INV-2026-1048"
            maxLength={60}
          />
        </div>
      </div>

      <div className="field-grid total-grid">
        <div className="field">
          <label htmlFor="stated-total">Stated total</label>
          <div className="money-input">
            <span aria-hidden="true">$</span>
            <input
              id="stated-total"
              data-demo="stated-total"
              value={bill.statedTotal}
              inputMode="decimal"
              aria-invalid={Boolean(totalHint)}
              aria-describedby="total-hint"
              onChange={(event) => dispatch({ type: "field", field: "statedTotal", value: event.target.value })}
              placeholder="155.00"
            />
          </div>
          <p id="total-hint" className={`field-hint${totalHint && bill.statedTotal.trim() ? " is-error" : ""}`}>{totalHint}</p>
        </div>
        {flags.lineCount ? (
          <div className="field">
            <label htmlFor="line-count">Bill says this many charges</label>
            <input
              id="line-count"
              value={bill.statedLineCount}
              inputMode="numeric"
              onChange={(event) => dispatch({ type: "field", field: "statedLineCount", value: event.target.value })}
              placeholder="3"
            />
            <p className="field-hint">A correct sum with a missing row still blocks.</p>
          </div>
        ) : null}
      </div>

      <div className="lines-heading">
        <h3>Line items</h3>
        <button type="button" className="button button-quiet" onClick={() => dispatch({ type: "add-line" })}>
          + Add line
        </button>
      </div>
      <div className="lines" role="group" aria-label="Line items">
        {bill.lines.length === 0 ? (
          <div className="inline-empty">
            <span>No line items yet. Add a line or load the clean sample.</span>
            <button type="button" className="button button-primary" onClick={() => dispatch({ type: "add-line" })}>Add the first line</button>
          </div>
        ) : null}
        {bill.lines.map((line, index) => {
          const hint = amountHint(line.amount, "Amount for this line.");
          return (
            <div className="line-row" key={line.id}>
              <span className="line-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div className="field">
                <label className="sr-only" htmlFor={`line-desc-${line.id}`}>Description for line {index + 1}</label>
                <input
                  id={`line-desc-${line.id}`}
                  value={line.description}
                  onChange={(event) => dispatch({ type: "line", index, field: "description", value: event.target.value })}
                  placeholder="What was charged"
                  maxLength={90}
                />
              </div>
              <div className="field line-amount">
                <label className="sr-only" htmlFor={`line-amount-${line.id}`}>Amount for line {index + 1}</label>
                <input
                  id={`line-amount-${line.id}`}
                  data-demo={`line-amount-${index}`}
                  className="mono"
                  value={line.amount}
                  inputMode="decimal"
                  aria-invalid={Boolean(hint) && line.amount.trim() !== ""}
                  aria-describedby={`line-hint-${line.id}`}
                  onChange={(event) => dispatch({ type: "line", index, field: "amount", value: event.target.value })}
                  placeholder="0.00"
                />
                <span id={`line-hint-${line.id}`} className="sr-only">{hint || "Amount in dollars and cents."}</span>
              </div>
              <button
                type="button"
                className="button button-icon"
                onClick={() => dispatch({ type: "remove-line", index })}
                aria-label={`Remove line ${index + 1}`}
                title={`Remove line ${index + 1}`}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      {flags.adjustments ? (
        <div className="adjustments">
          <div className="lines-heading">
            <h3>Adjustments</h3>
            <button type="button" className="button button-quiet" onClick={() => dispatch({ type: "add-adjustment" })}>
              + Add adjustment
            </button>
          </div>
          <p className="field-hint">Tax, fees and deposits add; discounts and amounts already paid subtract.</p>
          {bill.adjustments.length === 0 ? (
            <p className="inline-empty-text">No adjustments on this bill. Add one only if the bill lists it.</p>
          ) : null}
          {bill.adjustments.map((adjustment, index) => (
            <div className="line-row adjustment-row" key={adjustment.id}>
              <div className="field">
                <label className="sr-only" htmlFor={`adj-kind-${adjustment.id}`}>Adjustment kind {index + 1}</label>
                <select
                  id={`adj-kind-${adjustment.id}`}
                  value={adjustment.kind}
                  onChange={(event) => dispatch({ type: "adjustment-kind", index, value: event.target.value as AdjustmentKind })}
                >
                  {adjustmentKinds.map((kind) => <option key={kind} value={kind}>{kind}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="sr-only" htmlFor={`adj-desc-${adjustment.id}`}>Adjustment description {index + 1}</label>
                <input
                  id={`adj-desc-${adjustment.id}`}
                  value={adjustment.description}
                  onChange={(event) => dispatch({ type: "adjustment", index, field: "description", value: event.target.value })}
                  placeholder="What the bill calls it"
                />
              </div>
              <div className="field line-amount">
                <label className="sr-only" htmlFor={`adj-amount-${adjustment.id}`}>Adjustment amount {index + 1}</label>
                <input
                  id={`adj-amount-${adjustment.id}`}
                  data-demo={`adj-amount-${index}`}
                  className="mono"
                  value={adjustment.amount}
                  inputMode="decimal"
                  onChange={(event) => dispatch({ type: "adjustment", index, field: "amount", value: event.target.value })}
                  placeholder="15.00"
                />
              </div>
              <button
                type="button"
                className="button button-icon"
                onClick={() => dispatch({ type: "remove-adjustment", index })}
                data-demo={`remove-adjustment-${index}`}
                aria-label={`Remove adjustment ${index + 1}`}
                title={`Remove adjustment ${index + 1}`}
              >×</button>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
