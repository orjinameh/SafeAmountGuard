# SafeAmount Guard

[![Hyper Elements 0.5.2](https://img.shields.io/badge/@hyper--elements%2Freact-0.5.2-0f6e5b)](https://www.npmjs.com/package/@hyper-elements/react)
[![React 19.3.1](https://img.shields.io/badge/React-19.3.1-149eca)](https://react.dev/)
[![TypeScript 7.0.2](https://img.shields.io/badge/TypeScript-7.0.2-3178c6)](https://www.typescriptlang.org/)
[![Vite 8.4.0](https://img.shields.io/badge/Vite-8.4.0-646cff)](https://vite.dev/)

**A bill statement that refuses to lie.** You type the provider, the stated total and each line item. SafeAmount Guard turns every amount into integer cents, reconciles the lines against the total, and renders a print-ready `<Document>` statement and a matching `<Email>` only when the numbers add up. If they do not, it renders a **BLOCKED** diagnostic instead — so a wrong total can never be mistaken for a checked one.

![SafeAmount Guard demo: a clean verified statement, then the gate flipping to BLOCKED](docs/demo.gif)

[Watch the narrated demo (~118 s)](docs/demo.mp4) · [See the clean statement](docs/screenshot-1.png) · Static proof: [clean statement](public/demo/statement-clean.html) / [blocked notice](public/demo/statement-blocked.html)

No live deployment: the brief does not require one, and no bill data ever leaves your browser.

## The problem

A patient opens a bill, adds the charges, and still cannot tell what they owe. In a published survey, "60.5 percent of respondents rated their medical bills as confusing" and "48.8 percent said 'the amount owed was a surprise'" ([Becker's Hospital Review](https://www.beckershospitalreview.com/finance/61-of-patients-confused-by-medical-bills-survey-finds/)); the same survey hears of multiple bills for one service and patients who "just ignore them." A client-payment article blames late payment on "a discrepancy over the amount due, work completed, or erroneous information" ([Invoice Ninja](https://invoiceninja.com/5-reasons-why-clients-pay-freelance-invoices-late/)). One utility customer: "Power Company is slapping me with a $1000 bill and won't budge" ([Reddit](https://www.reddit.com/r/legaladvice/comments/oy47bn/power_company_is_slapping_me_with_a_1000_bill_and/)).

The money at stake is the amount on the line: an unexplained back-bill, a charge entered twice, a total that does not add up. Existing options stop short of proving the arithmetic before a statement exists:

- Decoders [keepmd.org/eob-decoder](https://keepmd.org/eob-decoder), [healthplandecoder.com](https://healthplandecoder.com) and [nexusdocs.ai/billclear.html](https://nexusdocs.ai/billclear.html) explain bill prose in plain English, but need readable text and do not render a statement you own.
- Validators [flowparse.io](https://flowparse.io/invoice-validation), [invoiceinspect.app](https://invoiceinspect.app/invoice-calculation-checker) and [temlavo.com](https://temlavo.com/docs/checks) check numbers for reviewers, not a recipient-facing Document and Email.
- The spreadsheet habit fails silently: "=SUM(B2:B100) covers rows 2 to 100 and nothing else. If someone adds a row 101, the total silently ignores it" ([Reddit](https://redd.it/1xpbwyf)).

## The solution

- **Type once, get two artifacts.** An itemized A4 print statement and a 600 px email with a plain-text twin, both rendered from one locked Hyper Elements design.
- **Fail closed, not decorate.** Amounts parse to integer cents; unparseable amounts, a missing total, empty lines, exact duplicate rows and a line-sum mismatch withhold the statement entirely.
- **See what was checked.** The VERIFIED strip prints the equation, the Diagnostics tab shows codes and paths, and the **Fingerprint** toggle (or `?fp=1`) stamps a fingerprint of the checked fields.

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
| Same-challenge entries ([Metered #261](https://github.com/hyper-elements/hyper-elements/discussions/261), [Quittance #417](https://github.com/hyper-elements/hyper-elements/discussions/417), [#441](https://github.com/hyper-elements/hyper-elements/discussions/441)) | Multi-output kits, computed balances and honesty gates | Built for their own scenarios; this one answers exactly one question from typed fields |
| SafeAmount Guard | Typed fields → integer cents → fail-closed gate → Document, Email and text | No parsing, no PDF, no legal advice; adjustments need the **Adjustments** toggle or `?adj=1` |

**Trust model.** The app never asks for an account, API key, payment detail or the raw bill, and sends nothing anywhere. It does not parse prose or PDFs and gives no legal, rights or dispute advice. A fingerprint, when enabled, proves only which typed fields were checked — not that a bill is genuine. Blocked output carries no statement and no fingerprint.

## Try it in 60 seconds

From the `project/` folder of this repository:

```bash
npm install
npm run dev        # open http://localhost:5173
```

The clean sample is preloaded: **Northside Medical Group / INV-2026-1048**, `120.00 + 35.00 = stated 155.00`. This is a synthetic fixture, not a real bill.

1. Switch **Document → Email → Plain text** to see one dataset in three outputs.
2. Click **Inject mismatch**. The gate flips to **BLOCKED**; the report names the `25.00` gap and neither output tab contains a statement.
3. Set **Stated total** back to `155.00`. The statement returns; click **Copy HTML** or **Download .html**.
4. Optional amplifiers, all off on a plain visit: tick **Count guard**, **Adjustments** or **Fingerprint** in the visible **Amplifiers** fieldset below the fixture bar, or append `?lc=1`, `?adj=1` or `?fp=1` to the URL. Ticking a box updates the address bar immediately, deep links still load the enabled state, and the matching amplifier fixtures appear only when their check is on (try **Count mismatch**, **Tax line** and **Bad adjustment**).

Verify and regenerate the committed proof pages:

```bash
npm test            # 20 vitest checks
npm run build       # typecheck + production bundle in dist/
npm run prerender   # rewrites public/demo/*.html and *.txt
```

No environment variables, API keys, accounts, database or network service are required. There is no `.env.example` because there is nothing to configure; no secrets exist in the repository.

## Features

Everything below is **working**, not simulated; the three amplifiers are off by default and can be enabled either with the visible checkboxes or with their URL flags.

| Feature | Status | Where to see it |
|---|---|---|
| Strict `parseCents()` (regex + zod) — no float parsing of formatted money | Working | `src/domain/money.ts` |
| Fail-closed `reconcile()` gate: unparseable amount, missing/unparseable total, empty lines, exact duplicates, line-sum mismatch | Working | `src/domain/reconcile.ts`, **Inject mismatch** fixture |
| A4 `<Document>` statement with header, footer and page number | Working | Document tab, `src/designs/StatementDocument.tsx` |
| 600 px `<Email>` plus plain-text twin from one design | Working | Email and Plain text tabs, `src/designs/StatementEmail.tsx` |
| Diagnostics strip via `formatDiagnostics()`; retryable `ElementsError` state | Working | Diagnostics tab, `src/designs/render.ts` |
| Copy HTML / download `.html` and prerendered static proof pages | Working | Output tabs, `public/demo/` |
| Five core fixtures + three amplifier fixtures; 20 Vitest checks | Working | `src/domain/fixtures.ts`, `src/__tests__/` |
| Visible **Amplifiers** fieldset: labelled Count guard / Adjustments / Fingerprint checkboxes that update state immediately and mirror `lc`/`adj`/`fp` into the URL via `history.replaceState`; deep links and tab changes preserve the query string | Working | Amplifiers fieldset below the fixture bar, `src/components/AmplifierControl.tsx`, `src/flags.ts`, `src/App.tsx` |
| Three restrained anime.js v4 moments, skipped under `prefers-reduced-motion` | Working | `src/motion/useSignatureMotion.ts` |
| S1 · expected charge-count guard (**Count guard** checkbox or `?lc=1`) | Working | **Count mismatch** fixture: right sum, missing charge, still blocked |
| S2 · signed adjustments (**Adjustments** checkbox or `?adj=1`) | Working | **Tax line**, **Already paid**, **Bad adjustment** fixtures |
| S3 · SHA-256 reconciliation fingerprint (**Fingerprint** checkbox or `?fp=1`) | Working | Document footer and Email text; changes on a one-cent edit |

## How it meets the judging criteria

- **Originality:** the fail-closed gate is the hero — a statement is withheld, not decorated. See the BLOCKED frame in the demo GIF; the red-team scan of same-challenge bill entries found computed or displayed totals but no refusal to render a lying statement.
- **Design quality:** paper/ink/mint tokens, A4 and 600 px layouts, loading/empty/error/disabled/focus states and reduced-motion reveals in `src/styles.css` and `src/motion/useSignatureMotion.ts`.
- **Practical value:** a wrong total cannot be rendered as verified. Click **Inject mismatch** in the demo and read the named `25.00` gap; no parsing and no legal claims stand in the way.
- **Effective use of Hyper Elements:** `@hyper-elements/react` 0.5.2 supplies `<Document>`, `<Email>`, `template()` with typed `prop.text()`/`prop.list()` fields, `render()`, `validate()`, `formatDiagnostics()` and `ElementsError` — all in `src/designs/statementTemplate.tsx` and `src/designs/render.ts`.
- **Overall execution:** 20 passing Vitest checks (including the visible toggle and URL-sync tests), a passing `npm run build`, 11/11 Playwright DOM assertions in the demo stage, committed static fallback artifacts and a cited README.

## Architecture and stack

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

React 19.3.1 + TypeScript + Vite is the local build harness; `@hyper-elements/react` 0.5.2 is the mandated sponsor library; zod validates inputs and animejs v4 handles restrained motion. Next.js, MongoDB, server routes, env vars, accounts and deployment are deliberately absent: the brief mandates only Hyper Elements and React 18+ and states that a live deployment is not required. All logic runs in the browser; `npm run prerender` reuses the same components to write the static proof pages.

## Limitations and roadmap

**What does not work yet**

- Typed fields only: no PDF, OCR, pasted-prose parsing, LLM or multi-page ingestion. The clean bill is a synthetic sample.
- No legal, rights, dispute-worthiness or payment advice.
- No accounts, saved bills, history, sharing, API calls or deployment.
- No PDF or Canvas/image output: those need Node-only peer dependencies and font bytes.
- Without **Adjustments** (checkbox or `?adj=1`), an honest bill with tax, discounts, fees or an already-paid amount will block, because the core gate compares typed lines with the stated total. That is a deliberate false-block trade-off in favour of never approving an unchecked number.
- The fingerprint proves **which fields were checked**, not that a bill is genuine.
- `npm run build` emits a chunk-size warning (~969 kB of JS, Hyper Elements in the client bundle) and two advisory lint warnings; neither affects output correctness. React resolved to 19.3.1, which satisfies the brief's React 18+ requirement.
- The demo was checked by DOM assertions and programmatic frame/caption checks; no human visual review of the frames was recorded.

**Next (from the amplifier roadmap)**

1. Route the gate through template `check()` with snapshots so "checked = rendered" is enforced by the library, and drive UI validation from one field spec.
2. Add a free email-client proof tab via `renderInEmailClients()`, and a "before" pane that shows the source bill beside the rows without parsing it.
3. With a Node pre-render step: PDF output, a Canvas share card, native builder design JSON and a session check log.
4. Explicitly never: parsing prose or PDFs, dispute or legal advice, saved bills, accounts, keys or approval-gated APIs.

## Evidence and sources

Problem claims used above, with discovery IDs from the research pipeline:

- P25, P26, P27, P56 — "60.5 percent ... confusing", "48.8 percent ... surprise", multiple bills for one service, bills ignored into collections: [Becker's Hospital Review survey](https://www.beckershospitalreview.com/finance/61-of-patients-confused-by-medical-bills-survey-finds/)
- P55 — "a discrepancy over the amount due, work completed, or erroneous information": [Invoice Ninja](https://invoiceninja.com/5-reasons-why-clients-pay-freelance-invoices-late/)
- P22 — "Power Company is slapping me with a $1000 bill and won't budge": [Reddit](https://www.reddit.com/r/legaladvice/comments/oy47bn/power_company_is_slapping_me_with_a_1000_bill_and/)
- Spreadsheet row-101 failure (same thread, short link): [Reddit](https://redd.it/1xpbwyf)
- Decoder and validator alternatives: [keepmd](https://keepmd.org/eob-decoder), [healthplandecoder](https://healthplandecoder.com), [billclear](https://nexusdocs.ai/billclear.html), [flowparse](https://flowparse.io/invoice-validation), [invoiceinspect](https://invoiceinspect.app/invoice-calculation-checker), [temlavo](https://temlavo.com/docs/checks)
- Challenge rules and dates: [official discussion #209](https://github.com/hyper-elements/hyper-elements/discussions/209) · template gallery: [hyperelements.dev/templates](https://www.hyperelements.dev/templates) · library docs: [hyperelements.dev/docs](https://www.hyperelements.dev/docs)

**Team:** two builders. **License:** no LICENSE file was added in this build; the mandated [Hyper Elements library](https://github.com/hyper-elements/hyper-elements) is MIT-licensed. **Acknowledgements:** built with `@hyper-elements/react`, the open-source React content engine by the Unlayer team, for the Hyper Elements Template Challenge.
