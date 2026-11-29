import type { RenderOutput } from "../designs/render";
import { useSignatureMotion } from "../motion/useSignatureMotion";

export type OutputTab = "statement" | "email" | "text" | "diagnostics";

interface Props {
  tab: OutputTab;
  status: "idle" | "loading" | "ready" | "error";
  output: RenderOutput | null;
  error: string | null;
  blocked: boolean;
  onTab: (tab: OutputTab) => void;
  onCopyHtml: () => void;
  onCopyText: () => void;
  onDownload: () => void;
  onRetry: () => void;
  notice: string;
}

const tabs: Array<{ id: OutputTab; label: string }> = [
  { id: "statement", label: "Document" },
  { id: "email", label: "Email" },
  { id: "text", label: "Plain text" },
  { id: "diagnostics", label: "Diagnostics" },
];

function Skeleton({ kind }: { kind: OutputTab }) {
  return (
    <div className={`preview-skeleton ${kind === "email" ? "skeleton-email" : "skeleton-document"}`} aria-hidden="true">
      <span className="skeleton-rule" />
      <span className="skeleton-title" />
      <span className="skeleton-line" />
      <span className="skeleton-row" />
      <span className="skeleton-row" />
      <span className="skeleton-row" />
      <span className="skeleton-total" />
    </div>
  );
}

export function PreviewPane({
  tab, status, output, error, blocked, onTab, onCopyHtml, onCopyText, onDownload, onRetry, notice,
}: Props) {
  const artifactRef = useSignatureMotion<HTMLDivElement>(
    `${tab}-${status}-${output?.html.length ?? 0}-${blocked}`,
    "artifact",
  );
  return (
    <section className="panel preview" aria-labelledby="preview-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">02 / The artifact</p>
          <h2 id="preview-title">{blocked ? "Fail-closed notice" : "Rendered output"}</h2>
        </div>
        <div className="artifact-actions">
          <button type="button" data-demo="copy-html" className="button button-quiet" onClick={onCopyHtml} disabled={status !== "ready"}>Copy HTML</button>
          <button type="button" data-demo="copy-text" className="button button-quiet" onClick={onCopyText} disabled={status !== "ready"}>Copy text</button>
          <button type="button" data-demo="download-html" className="button button-quiet" onClick={onDownload} disabled={status !== "ready"}>Download .html</button>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Output format">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            className={`tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => onTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        className="tab-body"
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        ref={artifactRef}
      >
        {status === "loading" ? <Skeleton kind={tab} /> : null}
        {status === "error" ? (
          <div className="state-error" data-reveal>
            <h3>This design could not be rendered</h3>
            <p>{error ?? "An unknown rendering error occurred."}</p>
            <button type="button" className="button button-primary" onClick={onRetry}>Retry render</button>
          </div>
        ) : null}
        {status === "idle" ? (
          <div className="state-empty" data-reveal>
            <h3>Nothing to show yet</h3>
            <p>Enter a stated total and line amounts. The guard checks every keystroke.</p>
          </div>
        ) : null}
        {status === "ready" && output ? (
          <>
            {tab === "statement" || tab === "email" ? (
              <div className={`iframe-wrap ${tab === "email" ? "iframe-email" : "iframe-document"}`} data-reveal>
                <iframe
                  data-demo="preview-frame"
                  title={tab === "email" ? "Rendered email preview" : "Rendered document preview"}
                  sandbox=""
                  srcDoc={output.html}
                />
              </div>
            ) : null}
            {tab === "text" ? (
              <pre className="text-preview mono" data-reveal>{output.text || "No plain text was produced for this design."}</pre>
            ) : null}
            {tab === "diagnostics" ? (
              <div className="diagnostics" data-reveal>
                <p className="diagnostics-intro">Hyper Elements diagnostics plus the guard's own checks. Codes and field paths are shown, not hidden.</p>
                {output.diagnostics.length > 0 ? (
                  <ul>{output.diagnostics.map((item, index) => <li key={index} className="mono">{item}</li>)}</ul>
                ) : (
                  <p className="report-clean">No library diagnostics. The design passed validate() and render().</p>
                )}
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      <p className="action-notice" role="status" aria-live="polite">{notice}</p>
    </section>
  );
}
