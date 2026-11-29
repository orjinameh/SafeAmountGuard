import { Email } from "@hyper-elements/react";
import { StatementContent } from "./StatementContent";
import type { VerifiedBill } from "../domain/types";

export function StatementEmail({ bill }: { bill: VerifiedBill }) {
  return (
    <Email
      width={600}
      lang="en"
      title={`Statement ${bill.reference}`}
      previewText={`Statement for ${bill.provider}: ${bill.statedTotal} verified`}
      style={{
        backgroundColor: "#f4f1e8",
        color: "#182b33",
        fontFamily: "Arial, Helvetica, sans-serif",
        gap: 14,
      }}
    >
      <StatementContent bill={bill} />
    </Email>
  );
}
