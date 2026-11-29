import { Divider, Document, Email, Heading, List, ListItem, PageFooter, PageHeader, PageNumber, Text } from "@hyper-elements/react";
import { formatCents } from "../domain/money";
import type { GuardReport } from "../domain/types";

const ink = "#182b33";
const muted = "#6d7c80";
const blocked = "#b4461f";
const rule = "#d7d3c5";
const wash = "#fbe9df";

function NoticeContent({ report }: { report: GuardReport }) {
  return (
    <>
      <Text style={{ fontSize: 11, color: blocked, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>
        BLOCKED · no statement produced
      </Text>
      <Heading level={1} style={{ fontSize: 26, color: ink, fontWeight: 700 }}>
        This total did not reconcile
      </Heading>
      <Text style={{ fontSize: 13, color: ink }}>
        SafeAmount Guard refuses to render a statement when any check blocks it. Correct the items below, then the statement can be produced.
      </Text>

      <Divider style={{ borderTop: { width: 2, style: "solid", color: blocked } }} />

      <Text style={{ fontSize: 12, fontWeight: 700, color: ink }}>What was checked</Text>
      <Text style={{ fontSize: 13, color: ink, fontFamily: "Courier New, monospace" }}>{report.equation || "No arithmetic could be checked."}</Text>
      <Text style={{ fontSize: 13, color: ink, fontFamily: "Courier New, monospace" }}>
        Stated total: {report.statedCents === null ? "cannot verify" : formatCents(report.statedCents)} · computed: {formatCents(report.computedTotal)} · gap: {report.gap === null ? "cannot verify" : formatCents(Math.abs(report.gap))}
      </Text>

      <Divider style={{ borderTop: { width: 1, style: "solid", color: rule } }} />

      <Text style={{ fontSize: 12, fontWeight: 700, color: blocked }}>Blocking issues</Text>
      <List>
        {report.issues.map((issue, index) => (
          <ListItem key={`${issue.code}-${index}`} style={{ fontSize: 13, color: ink }}>
            {issue.message}
          </ListItem>
        ))}
      </List>

      <Divider style={{ borderTop: { width: 1, style: "solid", color: rule } }} />
      <Text style={{ fontSize: 11, color: muted }}>
        Neutral next step: ask the issuer for an itemised bill that shows these amounts. This notice is arithmetic, not legal or payment advice.
      </Text>
    </>
  );
}

export function BlockedDocument({ report }: { report: GuardReport }) {
  return (
    <Document
      size="A4"
      margin={{ top: 48, right: 48, bottom: 48, left: 48 }}
      title="BLOCKED — no statement produced"
      style={{ color: ink, fontFamily: "Arial, Helvetica, sans-serif", gap: 14, backgroundColor: wash }}
    >
      <PageHeader style={{ padding: { bottom: 8 }, border: { width: 1, style: "solid", color: blocked } }}>
        <Text style={{ fontSize: 10, color: blocked, letterSpacing: 1.4, fontWeight: 700 }}>
          SafeAmount Guard · fail-closed diagnostic
        </Text>
      </PageHeader>
      <Document.Page>
        <NoticeContent report={report} />
      </Document.Page>
      <PageFooter style={{ padding: { top: 8 }, border: { width: 1, style: "solid", color: rule } }}>
        <Text style={{ fontSize: 10, color: muted }}>No statement was rendered · page <PageNumber /></Text>
      </PageFooter>
    </Document>
  );
}

export function BlockedEmail({ report }: { report: GuardReport }) {
  return (
    <Email
      width={600}
      lang="en"
      title="BLOCKED — no statement produced"
      previewText="SafeAmount Guard blocked this statement: the total did not reconcile"
      style={{ backgroundColor: wash, color: ink, fontFamily: "Arial, Helvetica, sans-serif", gap: 14 }}
    >
      <NoticeContent report={report} />
    </Email>
  );
}
