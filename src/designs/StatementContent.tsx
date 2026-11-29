import { Divider, Heading, Span, Table, TableCell, TableRow, Text } from "@hyper-elements/react";
import type { VerifiedBill } from "../domain/types";

const ink = "#182b33";
const muted = "#5b6f76";
const rule = "#d7d3c5";
const verified = "#0f6e5b";

export function StatementContent({ bill }: { bill: VerifiedBill }) {
  return (
    <>
      <Text style={{ fontSize: 11, color: muted, letterSpacing: 2, textTransform: "uppercase" }}>
        Statement of charges · reconciled
      </Text>
      <Heading level={1} style={{ fontSize: 27, color: ink, fontWeight: 700 }}>
        {bill.provider || "Provider not named"}
      </Heading>
      <Text style={{ fontSize: 12, color: muted }}>
        Reference <Span style={{ fontWeight: 700, color: ink }}>{bill.reference || "—"}</Span>
      </Text>

      <Divider style={{ borderTop: { width: 2, style: "solid", color: ink } }} />

      <Text style={{ fontSize: 10, color: muted, letterSpacing: 1.5, textTransform: "uppercase" }}>
        Amount due
      </Text>
      <Text style={{ fontSize: 34, fontWeight: 700, color: verified, lineHeight: 1.15 }}>
        {bill.statedTotal}
      </Text>
      <Text style={{ fontSize: 12, color: muted }}>
        The line items below were checked against this total before this statement was produced.
      </Text>

      <Divider style={{ borderTop: { width: 1, style: "solid", color: rule } }} />

      <Table
        style={{
          width: "100%",
          cellPadding: [10, 8],
          rowBorder: { width: 1, style: "solid", color: rule },
          borderCollapse: "collapse",
          fontSize: 13,
        }}
      >
        <TableRow header style={{ backgroundColor: "#f4f1e8" }}>
          <TableCell style={{ width: "62%" }}>Charge</TableCell>
          <TableCell style={{ textAlign: "right", width: "38%" }}>Amount</TableCell>
        </TableRow>
        {bill.lines.map((item, index) => (
          <TableRow key={`${item.description}-${index}`}>
            <TableCell>{item.description || `Line ${index + 1}`}</TableCell>
            <TableCell style={{ textAlign: "right", fontFamily: "Courier New, monospace" }}>
              {item.amount}
            </TableCell>
          </TableRow>
        ))}
        {bill.adjustments.map((item, index) => (
          <TableRow key={`${item.label}-${index}`}>
            <TableCell>{item.label}</TableCell>
            <TableCell style={{ textAlign: "right", fontFamily: "Courier New, monospace" }}>
              {item.amount}
            </TableCell>
          </TableRow>
        ))}
        <TableRow footer style={{ backgroundColor: "#e3f2eb" }}>
          <TableCell style={{ fontWeight: 700 }}>Stated total (verified)</TableCell>
          <TableCell style={{ textAlign: "right", fontWeight: 700, fontFamily: "Courier New, monospace" }}>
            {bill.statedTotal}
          </TableCell>
        </TableRow>
      </Table>

      <Text style={{ fontSize: 11, color: muted, fontFamily: "Courier New, monospace" }}>
        Check: {bill.equation}
      </Text>

      {bill.fingerprint ? (
        <Text style={{ fontSize: 11, color: muted }}>
          Fingerprint <Span style={{ fontWeight: 700, color: ink }}>{bill.fingerprint}</Span> · of the fields you entered — proves which numbers were checked, not that the bill is genuine.
        </Text>
      ) : null}

      <Divider style={{ borderTop: { width: 1, style: "solid", color: rule } }} />
      <Text style={{ fontSize: 10, color: muted }}>
        v1 · built from the fields you entered, never parsed. No statement is produced when the total does not reconcile.
      </Text>
    </>
  );
}
