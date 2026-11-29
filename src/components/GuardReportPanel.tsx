import { formatCents } from "../domain/money";
import type { GuardReport } from "../domain/types";
import { useSignatureMotion } from "../motion/useSignatureMotion";

interface Props {
  report: GuardReport;
  fingerprint: string | null;
  fingerprintFlag: boolean;
  fingerprintAvailable: boolean;
}

export function GateStrip({ report }: { report: GuardReport }) {
  const gateRef = useSignatureMotion<HTMLDivElement>(
    report.ok ? "verified" : "blocked",
    "gate",
  );
  return (
    <div
      ref={gateRef}
      data-demo="gate"
      className={`gate-strip ${report.ok ? "gate-verified" : "gate-blocked"}`}
      role="status"
      aria-live="polite"
    >
      <span className="gate-word" data-animate>
        <span className="gate-glyph" aria-hidden="true">{report.ok ? "✓" : "!"}</span>
        {report.ok ? "VERIFIED" : "BLOCKED"}
      </span>
      <span className="gate-copy" data-animate>{report.ok ? "Statement may be rendered" : "No statement will be rendered"}</span>
      <span className="gate-eq mono" data-animate>{report.equation || "Awaiting amounts"}</span>
    </div>
  );
}

export function GuardReportPanel({ report, fingerprint, fingerprintFlag, fingerprintAvailable }: Props) {
  const fingerprintRef = useSignatureMotion<HTMLParagraphElement>(fingerprint ?? "none", "fingerprint");
  const blocking = report.issues.filter((issue) => issue.severity === "blocking");
  return (
    <section className="report" aria-labelledby="report-title">
      <div className="report-heading">
        <h2 id="report-title">Guard report</h2>
        <span className="report-count">{report.issues.length} {report.issues.length === 1 ? "check" : "checks"} reported</span>
      </div>
      <dl className="number-strip">
        <div><dt>Lines add to</dt><dd className="mono">{formatCents(report.linesTotal)}</dd></div>
        <div><dt>Adjustments</dt><dd className="mono">{formatCents(report.adjustmentsTotal)}</dd></div>
        <div><dt>Stated</dt><dd className="mono">{report.statedCents === null ? "—" : formatCents(report.statedCents)}</dd></div>
        <div className={report.gap && report.gap !== 0 ? "gap-nonzero" : ""}>
          <dt>Gap</dt><dd className="mono">{report.gap === null ? "—" : formatCents(Math.abs(report.gap))}</dd>
        </div>
      </dl>
      {blocking.length > 0 ? (
        <ul className="issue-list">
          {blocking.map((issue, index) => (
            <li key={`${issue.code}-${index}`}>
              <code>{issue.code}</code>
              <p>{issue.message}</p>
              {issue.fix ? <p className="issue-fix">Fix: {issue.fix}</p> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="report-clean">All checks passed. Each amount was parsed to integer cents and the arithmetic reconciles.</p>
      )}
      {fingerprintFlag ? (
        <p className="fingerprint-line" ref={fingerprintRef}>
          <span>Fingerprint</span>{" "}
          <strong className="mono" data-demo="fingerprint" data-animate>{fingerprint ?? (fingerprintAvailable ? "····-····" : "unavailable")}</strong>
          {!fingerprintAvailable ? " · secure context required" : ""}
        </p>
      ) : null}
    </section>
  );
}
