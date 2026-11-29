# SafeAmount Guard

[![Hyper Elements 0.5.2](https://img.shields.io/badge/@hyper--elements%2Freact-0.5.2-0f6e5b)](https://www.npmjs.com/package/@hyper-elements/react)
[![React 19.3.1](https://img.shields.io/badge/React-19.3.1-149eca)](https://react.dev/)
[![TypeScript 7.0.2](https://img.shields.io/badge/TypeScript-7.0.2-3178c6)](https://www.typescriptlang.org/)
[![Vite 8.4.0](https://img.shields.io/badge/Vite-8.4.0-646cff)](https://vite.dev/)

**A bill statement that refuses to lie.** You type the provider, the stated total and each line item. SafeAmount Guard turns every amount into integer cents, reconciles the lines against the total, and renders a print-ready `<Document>` statement and a matching `<Email>` only when the numbers add up. If they do not, it renders a **BLOCKED** diagnostic instead — so a wrong total can never be mistaken for a checked one.

![SafeAmount Guard demo: a clean verified statement, then the gate flipping to BLOCKED](docs/demo.gif)

**Live demo:** [safe-amount-guard.vercel.app](https://safe-amount-guard.vercel.app)

[Watch the narrated demo (~118 s)](docs/demo.mp4) · [See the clean statement](docs/screenshot-1.png) · Proof pages: [clean statement](public/demo/statement-clean.html) / [blocked notice](public/demo/statement-blocked.html)

There is no account to create, and bill details are never uploaded — you can use the live demo or run a copy entirely in your own browser.

## The problem

A patient opens a bill, adds the charges, and still cannot tell what they owe. In a published survey, "60.5 percent of respondents rated their medical bills as confusing" and "48.8 percent said 'the amount owed was a surprise'" ([Becker's Hospital Review](https://www.beckershospitalreview.com/finance/61-of-patients-confused-by-medical-bills-survey-finds/)); the same survey hears of multiple bills for one service and patients who "just ignore them." A client-payment article blames late payment on "a discrepancy over the amount due, work completed, or erroneous information" ([Invoice Ninja](https://invoiceninja.com/5-reasons-why-clients-pay-freelance-invoices-late/)). One utility customer: "Power Company is slapping me with a $1000 bill and won't budge" ([Reddit](https://www.reddit.com/r/legaladvice/comments/oy47bn/power_company_is_slapping_me_with_a_1000_bill_and/)).

The money at stake is the amount on the line: an unexplained back-bill, a charge entered twice, a total that does not add up. Existing options stop short of proving the arithmetic before a statement exists:

- Decoders [keepmd.org/eob-decoder](https://keepmd.org/eob-decoder), [healthplandecoder.com](https://healthplandecoder.com) and [nexusdocs.ai/billclear.html](https://nexusdocs.ai/billclear.html) explain bill prose in plain English, but need readable text and do not render a statement you own.
- Validators [flowparse.io](https://flowparse.io/invoice-validation), [invoiceinspect.app](https://invoiceinspect.app/invoice-calculation-checker) and [temlavo.com](https://temlavo.com/docs/checks) check numbers for reviewers, not a recipient-facing Document and Email.
- The spreadsheet habit fails silently: "=SUM(B2:B100) covers rows 2 to 100 and nothing else. If someone adds a row 101, the total silently ignores it" ([Reddit](https://redd.it/1xpbwyf)).

## The solution

- **Type once, get two artifacts.** An itemized A4 print statement and a 600 px email with a plain-text twin, both rendered from one locked Hyper Elements design.
- **Fail closed, not decorate.** Amounts parse to integer cents; unparseable amounts, a missing total, empty lines, exact duplicate rows and a line-sum mismatch withhold the statement entirely.
- **See what was checked.** The VERIFIED strip prints the equation, the Diagnostics tab shows codes and paths, and the **Fingerprint** check (or `?fp=1`) stamps a fingerprint of the checked fields.

**Before:** a total you cannot reconcile and no record of whether anyone checked it. **After:** a VERIFIED statement with `120.00 + 35.00 = 155.00 · stated 155.00` printed on it, or a BLOCKED notice naming the exact `25.00` gap — never a statement carrying a wrong number.

### How it works

```mermaid
flowchart LR
    A["Type provider, stated total and line items"] --> B["parseCents: string to integer cents"]
    B --> C{"reconcile: fail-closed gate"}
    C -- blocked --> D["Blocked Document + Blocked Email<br/>issues and exact arithmetic, no statement"]
    C -- verified --> E["One locked Hyper Elements design"]
    E --> F["Document: A4 print HTML"]
    E --> G["Email: 600 px HTML"]
    E --> H["Plain-text twin"]
    D --> I["Preview tabs, copy HTML, download .html"]
    F --> I
    G --> I
    H --> I
```

## Why this approach

A statement is only useful if the number on it has been checked. An explainer that cannot verify arithmetic can turn a confusing bill into a confidently wrong one, so the gate runs first and the design renders only from reconciled data. That is a deterministic check on a browser-only stack: no model, no API, no data custody, and no claim the product cannot support.

| Approach | What it does well | Where it stops for this job |
|---|---|---|
| Paste-and-explain decoders (keepmd, healthplandecoder, billclear) | Plain-English explanation of a bill you can supply as text | Need source prose; not a statement you render as your own Document and Email |
| Invoice validators (flowparse, invoiceinspect, temlavo) | Multiple arithmetic and consistency checks for reviewers | Return validation results, not a recipient-facing fail-closed statement artifact |
| Spreadsheet `=SUM` | Flexible, familiar arithmetic | A newly appended row can sit outside the range without any warning |
| SafeAmount Guard | Typed fields → integer cents → fail-closed gate → Document, Email and text | No parsing, no PDF, no legal advice; adjustments need the **Adjustments** check or `?adj=1` |

**Trust model.** The app never asks for an account, API key, payment detail or the raw bill, and sends nothing anywhere. It does not parse prose or PDFs and gives no legal, rights or dispute advice. A fingerprint, when enabled, proves only which typed fields were checked — not that a bill is genuine. Blocked output carries no statement and no fingerprint.

## Try it in 60 seconds

From the `project/` folder of this repository:

```bash
npm install
npm run dev        # open http://localhost:5173
```

The clean sample is preloaded: **Northside Medical Group / INV-2026-1048**, `120.00 + 35.00 = stated 155.00`. It is a synthetic fixture, not a real bill.

1. Switch **Document → Email → Plain text** to see one dataset in three outputs.
2. Click **Inject mismatch**. The gate flips to **BLOCKED**; the report names the `25.00` gap and neither output tab contains a statement.
3. Set **Stated total** back to `155.00`. The statement returns; click **Copy HTML** or **Download .html**.
4. Optional extra checks, all off on a plain visit: tick **Count guard**, **Adjustments** or **Fingerprint** in the **Extra checks** panel below the fixture bar, or append `?lc=1`, `?adj=1` or `?fp=1` to the URL. Ticking a box updates the address bar immediately, deep links still load the enabled state, and the matching fixtures appear only when their check is on (try **Count mismatch**, **Tax line** and **Bad adjustment**).

Verify and regenerate the static proof pages:

```bash
npm test            # 20 checks
npm run build       # typecheck + production bundle in dist/
npm run prerender   # rewrites public/demo/*.html and *.txt
```

No environment variables, API keys, accounts, database or network service are required. There is no `.env.example` because there is nothing to configure; no secrets exist in the repository.

## Features

| Capability | Where to see it |
|---|---|
| Strict `parseCents()` (regex + zod) — no float parsing of formatted money | `src/domain/money.ts` |
| Fail-closed `reconcile()` gate: unparseable amount, missing/unparseable total, empty lines, exact duplicates, line-sum mismatch | `src/domain/reconcile.ts`, **Inject mismatch** fixture |
| A4 `<Document>` statement with header, footer and page number | Document tab, `src/designs/StatementDocument.tsx` |
| 600 px `<Email>` plus plain-text twin from one design | Email and Plain text tabs, `src/designs/StatementEmail.tsx` |
| Diagnostics strip via `formatDiagnostics()`; retryable `ElementsError` state | Diagnostics tab, `src/designs/render.ts` |
| Copy HTML / download `.html` and static proof pages | Output tabs, `public/demo/` |
| Nine sample fixtures and 20 automated checks | `src/domain/fixtures.ts`, `src/__tests__/` |
| **Extra checks** panel: labelled Count guard / Adjustments / Fingerprint checkboxes that update state immediately and mirror `lc`/`adj`/`fp` into the URL; deep links and tab changes preserve the query string | Below the fixture bar, `src/flags.ts`, `src/App.tsx` |
| Three restrained anime.js v4 moments, skipped under `prefers-reduced-motion` | `src/motion/useSignatureMotion.ts` |
| Count guard: a right sum still blocks when a charge is missing | **Count guard** check or `?lc=1`, then **Count mismatch** |
| Adjustments: signed tax / fee / deposit and discount / already-paid rows | **Adjustments** check or `?adj=1`, then **Tax line**, **Already paid**, **Bad adjustment** |
| Fingerprint: stable SHA-256 marker of the checked fields | **Fingerprint** check or `?fp=1`; change one cent to see it change |

## How Hyper Elements is used

`@hyper-elements/react` 0.5.2 provides the rendering layer and the template definition:

- `template()` defines `safeamount.SafeAmountStatement` v1.0.0 with typed `prop.text()` and `prop.list()` fields, an example, and a `render()` that outputs the locked design.
- `<Document>`, `<PageHeader>`, `<PageFooter>` and `<PageNumber>` turn that design into A4 print HTML with a header, footer and page number.
- `<Email>` renders the same content at 600 px with preview text. `render()` returns HTML and a plain-text twin, so each statement ships in both forms.
- `validate()` runs before `render()` as a second gate, `formatDiagnostics()` produces the Diagnostics tab, and `ElementsError` is surfaced as a retryable error state.
- Blocked notices use the same library components, so the checked and unchecked paths share one rendering model. `npm run prerender` reuses them to write the static HTML/text proof pages.

## Architecture

```mermaid
flowchart TD
    UI["BillEditor: React state reducer"] --> Money["money.ts: strict string to integer cents"]
    Money --> Gate["reconcile.ts: pure fail-closed report"]
    Gate -- blocked --> Blocked["BlockedNotice.tsx: BlockedDocument + BlockedEmail"]
    Gate -- verified --> Design["designs/: one locked statement template"]
    Design --> Doc["StatementDocument.tsx: A4 print HTML"]
    Design --> Mail["StatementEmail.tsx: 600 px HTML"]
    Design --> Text["render.ts: plain-text twin"]
    Blocked --> Out["PreviewPane: iframe tabs, copy, download"]
    Doc --> Out
    Mail --> Out
    Text --> Out
```

React 19.3.1, TypeScript and Vite make up the app; zod validates inputs and animejs v4 handles restrained motion. All logic runs in the browser. You can try the hosted demo or build `dist/` and serve the static bundle yourself — either way there is no server, database, account or environment variable involved.

## Limitations and ideas for later

- Typed fields only: no PDF, OCR, pasted-prose parsing, LLM or multi-page ingestion. The clean bill is a synthetic sample.
- No legal, rights, dispute-worthiness or payment advice.
- No accounts, saved bills, history, sharing or API calls.
- No PDF or Canvas/image output; those need Node-only peer dependencies and font bytes.
- Without **Adjustments** (check or `?adj=1`), an honest bill with tax, discounts, fees or an already-paid amount will block, because the core gate compares typed lines with the stated total. That is a deliberate false-block trade-off in favour of never approving an unchecked number.
- The fingerprint proves **which fields were checked**, not that a bill is genuine.
- `npm run build` emits a chunk-size warning (~970 kB of JS, Hyper Elements in the client bundle) and two advisory lint warnings; neither affects output correctness.
- No screen-reader audit or human visual review of the sample renders has been published.

Ideas for later: enforce "checked = rendered" through the template `check()` API with snapshots; drive UI validation from one field spec; add an email-client preview tab and a source-beside-rows pane; with a Node pre-render step, add PDF and Canvas outputs, builder design JSON and a session check log. Parsing prose or PDFs, dispute advice, saved bills, accounts and keys are intentionally out of scope.

## Sources

- Medical-bill confusion, surprise amounts and ignored bills: [Becker's Hospital Review survey](https://www.beckershospitalreview.com/finance/61-of-patients-confused-by-medical-bills-survey-finds/)
- Late payment from amount discrepancies: [Invoice Ninja](https://invoiceninja.com/5-reasons-why-clients-pay-freelance-invoices-late/)
- Unexplained utility back-bill: [Reddit](https://www.reddit.com/r/legaladvice/comments/oy47bn/power_company_is_slapping_me_with_a_1000_bill_and/)
- Spreadsheet sum range failure: [Reddit](https://redd.it/1xpbwyf)
- Alternatives: [keepmd](https://keepmd.org/eob-decoder), [healthplandecoder](https://healthplandecoder.com), [billclear](https://nexusdocs.ai/billclear.html), [flowparse](https://flowparse.io/invoice-validation), [invoiceinspect](https://invoiceinspect.app/invoice-calculation-checker), [temlavo](https://temlavo.com/docs/checks)
- Library: [Hyper Elements docs](https://www.hyperelements.dev/docs) and [template gallery](https://www.hyperelements.dev/templates)

**Team:** two builders. **License:** MIT, matching the [Hyper Elements library](https://github.com/hyper-elements/hyper-elements) this project builds on. **Acknowledgements:** built with `@hyper-elements/react` by the Unlayer team, and shaped by the public bill-confusion reports linked above.
