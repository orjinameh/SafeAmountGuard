import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { ReactElement } from "react";
import { ElementsError } from "@hyper-elements/react";
import { ExtraChecksControl } from "./components/ExtraChecksControl";
import { BillEditor } from "./components/BillEditor";
import { FixtureBar } from "./components/FixtureBar";
import { GateStrip, GuardReportPanel } from "./components/GuardReportPanel";
import { PreviewPane, type OutputTab } from "./components/PreviewPane";
import { renderDesign, type RenderOutput } from "./designs/render";
import { BlockedDocument, BlockedEmail } from "./designs/BlockedNotice";
import { StatementEmail } from "./designs/StatementEmail";
import { SafeAmountStatement, statementDocumentProps } from "./designs/statementTemplate";
import { cleanFixture, fixtures } from "./domain/fixtures";
import { fingerprintBill } from "./domain/fingerprint";
import { formatCents, formatSignedCents } from "./domain/money";
import { reconcile } from "./domain/reconcile";
import type { VerifiedBill } from "./domain/types";
import {
  activeFlagList,
  readFlags,
  toggleFlagInSearch,
  updateFlagState,
  type ExtraCheckKey,
  type FlagState,
} from "./flags";
import { billReducer, initialState } from "./state/billState";

type Status = "idle" | "loading" | "ready" | "error";

export default function App() {
  const [state, dispatch] = useReducer(billReducer, cleanFixture.input, initialState);
  const [flags, setFlags] = useState<FlagState>(() => readFlags(window.location.search));
  const activeFlags = useMemo(() => activeFlagList(flags), [flags]);
  const [tab, setTab] = useState<OutputTab>(() => {
    const hash = window.location.hash.replace("#", "");
    return hash === "email" || hash === "text" || hash === "diagnostics" ? hash : "statement";
  });
  const [status, setStatus] = useState<Status>("idle");
  const [output, setOutput] = useState<RenderOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [renderNonce, setRenderNonce] = useState(0);
  const renderToken = useRef(0);

  const report = useMemo(() => reconcile(state.bill, flags), [state.bill, flags]);
  const bill: VerifiedBill = useMemo(() => ({
    provider: state.bill.provider,
    reference: state.bill.reference,
    statedTotal: state.bill.statedTotal,
    equation: report.equation,
    lines: state.bill.lines.map((line, index) => ({
      description: line.description,
      amount: formatCents(report.lineCents[index] ?? 0),
    })),
    adjustments: flags.adjustments ? state.bill.adjustments.map((item, index) => ({
      label: `${item.kind}${item.description ? ` · ${item.description}` : ""}`,
      amount: formatSignedCents(report.adjustmentCents[index] ?? 0),
    })) : [],
    fingerprint: null,
  }), [state.bill, report, flags.adjustments]);

  useEffect(() => {
    let cancelled = false;
    if (!report.ok || !flags.fingerprint || !flags.fingerprintAvailable) {
      setFingerprint(null);
      return;
    }
    fingerprintBill(bill).then((value) => {
      if (!cancelled) setFingerprint(value);
    }).catch(() => {
      if (!cancelled) setFingerprint(null);
    });
    return () => { cancelled = true; };
  }, [bill, report.ok, flags.fingerprint, flags.fingerprintAvailable]);

  useEffect(() => {
    const token = ++renderToken.current;
    setStatus("loading");
    setError(null);
    setNotice("");
    let element: ReactElement;
    try {
      if (!report.ok) {
        element = tab === "email" ? <BlockedEmail report={report} /> : <BlockedDocument report={report} />;
      } else if (tab === "email") {
        element = <StatementEmail bill={{ ...bill, fingerprint }} />;
      } else {
        element = <SafeAmountStatement {...statementDocumentProps({ ...bill, fingerprint })} />;
      }
    } catch (problem) {
      setStatus("error");
      setError(problem instanceof Error ? problem.message : "The design could not be prepared.");
      return;
    }

    renderDesign(element).then((result) => {
      if (token !== renderToken.current) return;
      setOutput(result);
      setStatus("ready");
    }).catch((problem: unknown) => {
      if (token !== renderToken.current) return;
      setOutput(null);
      setStatus("error");
      setError(problem instanceof ElementsError
        ? `Hyper Elements rejected this design:\n${problem.message}`
        : problem instanceof Error ? problem.message : "An unknown rendering error occurred.");
    });
  }, [bill, fingerprint, report, tab, renderNonce]);

  function toggleFlag(key: ExtraCheckKey) {
    const search = toggleFlagInSearch(window.location.search, key);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search}${window.location.hash}`,
    );
    setFlags((current) => updateFlagState(current, key));
  }

  function loadFixture(id: string) {
    const fixture = fixtures.find((item) => item.id === id);
    if (!fixture) return;
    dispatch({ type: "load", id, bill: fixture.input });
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice(`${label} copied to clipboard.`);
    } catch {
      setNotice("Clipboard is unavailable here. Select the text or download the HTML instead.");
    }
  }

  function download() {
    if (!output) return;
    try {
      const blob = new Blob([output.html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `safeamount-${bill.reference.replace(/[^a-z0-9-]/gi, "") || "statement"}.html`;
      anchor.click();
      URL.revokeObjectURL(url);
      setNotice("HTML downloaded.");
    } catch {
      setNotice("Download is unavailable in this browser. Copy the HTML instead.");
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true"><span>SA</span></span>
          <div>
            <p className="brand-name">SafeAmount <strong>Guard</strong></p>
            <p className="brand-sub">A bill statement that refuses to lie.</p>
          </div>
        </div>
        <div className="header-right">
          {activeFlags.length > 0 ? (
            <div className="flag-list" aria-label="Enabled extra checks">
              {activeFlags.map((flag) => <span key={flag} className="flag-chip">{flag}=1</span>)}
            </div>
          ) : null}
          <p className="header-note">Integer cents · fail-closed · browser only</p>
        </div>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">Hyper Elements template challenge · v1</p>
          <h1>Type the bill. <em>The guard decides if it can be true.</em></h1>
          <p className="hero-lede">Every amount is parsed to integer cents and checked against the stated total. If anything does not reconcile, no statement is rendered — only a diagnostic that names the gap.</p>
        </section>

        <FixtureBar activeFixture={state.activeFixture} flags={flags} onLoad={loadFixture} />
        <ExtraChecksControl flags={flags} onToggle={toggleFlag} />

        <div className="workbench">
          <BillEditor state={state} dispatch={dispatch} flags={flags} />
          <div className="output-column">
            <GateStrip report={report} />
            <GuardReportPanel
              report={report}
              fingerprint={fingerprint}
              fingerprintFlag={flags.fingerprint}
              fingerprintAvailable={flags.fingerprintAvailable}
            />
            <PreviewPane
              tab={tab}
              status={status}
              output={output}
              error={error}
              blocked={!report.ok}
              onTab={(next) => {
                setTab(next);
                const hash = next === "statement" ? "" : `#${next}`;
                window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
              }}
              onCopyHtml={() => output && copy(output.html, "HTML")}
              onCopyText={() => output && copy(output.text, "Plain text")}
              onDownload={download}
              onRetry={() => setRenderNonce((value) => value + 1)}
              notice={notice}
            />
          </div>
        </div>
      </main>

      <footer className="site-footer">
        <p>No parsing, no legal advice, no accounts, no data sent anywhere. Labels, amounts and arithmetic come only from what you typed.</p>
        <p className="fallback-links">
          Static proof artifacts: <a href="/demo/statement-clean.html" target="_blank" rel="noreferrer">clean statement</a> · <a href="/demo/statement-blocked.html" target="_blank" rel="noreferrer">blocked notice</a>
        </p>
      </footer>
    </div>
  );
}
