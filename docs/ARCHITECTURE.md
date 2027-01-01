# Architecture

Draft, not medically reviewed. Synthetic patients only. The browser evaluates rules and constructs the plan. Server-side re-evaluation remains outstanding.

## The flow

```mermaid
flowchart LR
  A["Sign in<br/>src/ui/Login.tsx"] --> T
  T["Tablet screens<br/>src/ui"] -->|answers| E["Rule engine<br/>src/engine/evaluate.ts"]
  R["Rule data (JSON)<br/>rules/dm-bp/&lt;version&gt;"] --> E
  S["Research with sources<br/>research/"] -.built from.-> R
  E -->|"scores, plan lines with reasons and sources, red flags"| P["Plan screen"]
  P -->|"doctor edits and approves"| C[("Convex<br/>visits table")]
  C --> V["Past visits"]
  P -->|approved lines| F["Local patient chart and PDF"]
  V --> F
  T -.every tap.-> L[("Browser local storage<br/>unfinished visit")]
```

Plain text version:

```
doctor signs in (Convex Auth, username and password)
doctor taps answers (src/ui)
  -> evaluate(visit)  (src/engine, pure function)
       reads rules/dm-bp/<version>/*.json  (built from research/)
  -> result: scores, red flags as flags, draft plan lines
       inspect available reasons and source references
  -> doctor edits lines, adds a note, taps Approve plan
  -> saved to Convex (visits table), owned by the signed-in account
  -> Past visits lists and opens that account's saved visits
```

## Parts

| Part | Path | Job |
| --- | --- | --- |
| Sign-in | `src/main.tsx`, `src/ui/Login.tsx` | Shows sign-in until there is a session, then the workspace. |
| Screens | `src/ui/App.tsx`, `src/ui/SavedViews.tsx` | The visit, the plan review, past visits. |
| Plan review | `src/ui/review.ts` | Applies the doctor's removals and edits, keeps lines the rules lock off, writes the review text. |
| Patient copy | `src/ui/Consult.tsx`, `src/ui/patientSections.ts` | Groups approved patient lines for display. |
| Chart export | `src/ui/chart.ts`, `src/ui/chartPdf.ts` | Builds a common chart for new and saved visits and renders the PDF locally. |
| Clinic look | `src/styles/clinic.css`, `src/ui/Art.tsx` | Styles, fonts and illustration sheets. |
| Answer joining | `src/ui/model.ts` | Turns grouped screens into the answer shape the engine takes. |
| Plain reasons | `src/ui/why.ts` | Plain words for why a rule fired. |
| Saving | `src/ui/saved.ts` | Calls Convex to save, list and open visits. |
| Engine | `src/engine/evaluate.ts` | `evaluate(visit)`: one pure function. Same input, same output. No network, clock or random. |
| Rule loader | `src/engine/rules.ts` | Imports one versioned rule pack. |
| Types | `src/engine/types.ts` | Answers, visit, result, plan line. |
| Rule data | `rules/dm-bp/2027-01-02.1/` | `questions`, `scores`, `bands`, `redflags`, `plan`, `meta`. The engine also applies decisions in TypeScript, including the sleep-duration check in `evaluate.ts`. |
| Backend | `convex/schema.ts`, `convex/visits.ts` | `saveVisit`, `listVisits`, `getVisit`, `currentUser`. Each one needs a signed-in user and only touches that user's visits. |
| Auth | `convex/auth.ts`, `convex/auth.config.ts`, `convex/convex.config.ts`, `convex/users.ts` | Convex Auth with username and password. Configure authentication for the selected deployment. |

Red flags do not stop data entry. A completed visit produces a draft. Scope or other exclusions may leave no active recommendations, in which case the patient export is unavailable.

### Patient chart

The chart uses active patient-facing lines, preserves manual edits and includes applicable safety and clearance warnings. Private note, contact and score fields are excluded. Any text entered directly into a recommendation can still appear in the PDF. The clinician review text is a separate document.

The browser generates the PDF locally. On devices supporting file sharing, the user chooses the target application and recipient in the system share sheet. Otherwise, attach the download manually. Opening a share sheet does not establish delivery. The optional phone number simulation never sends a file.

## What is saved where

| What | Where | When |
| --- | --- | --- |
| Every tap of the visit in progress | This browser's local storage, under a key per account | At once, on every tap |
| The approved visit: answers, engine result, draft plan, the doctor's edits and note, approved plan, rule version | Convex `visits` table, with the owner's user id | When the doctor approves the plan |
| Accounts and sessions | Convex Auth tables | On sign-up and sign-in |

The app submits visit records on approval. Confirm that the save succeeded before leaving the visit. Each saved row is marked `synthetic: true` and stores the rule version it was made with; the engine result also carries an engine revision. Signing out does not erase an unfinished draft from the device, so a shared tablet should finish or discard the visit first. Rows saved before sign-in existed have no owner and cannot be read through these functions.

## Offline copy

`offline/make.mjs` packs a build made with `VITE_OFFLINE=1` into one HTML file, `offline/xustho-offline.html`. It opens from a folder with no network and no server. It runs the same engine and rules with no login and never saves online. It keeps the latest 30 approved visits in that browser's storage.

## Tests

`npm test` runs Vitest.

- `tests/engine.test.ts` runs the engine on the 30 synthetic patients in `tests/fixtures/11-test-patients.csv` (copied from `research/11-test-patients.csv`) and checks the expected results.
- `src/ui/join.test.ts` checks answer joining and the plain words on screen.
- `tests/review.test.ts` and `src/ui/consult.test.ts` check plan review and the patient copy.
- `src/ui/chart.test.ts` checks exclusions, clearance and clinician edits in the patient chart.

## Deploy

The [hosted demo](https://xustho-demo.vercel.app) uses Vercel. The repository's `vercel.json` runs `npm run build` and serves `dist/`. The GitHub checks workflow runs tests, a Convex type check and a build without deployment credentials. It does not deploy or enforce Vercel release policy.

Before releasing, verify the target project, source revision and deployment settings. Set `VITE_CONVEX_URL` to the intended Convex deployment and leave `VITE_OFFLINE` unset. Deploy compatible backend changes before releasing a frontend that requires them. Keep credentials outside Git and browser-exposed variables.

## Tracing a rule back to research

Where present, follow `source` and `source_rows` references back to the research tables.

- `"07 E1 (WHO 2025)"` means row E1 of `research/07-red-flags.csv`, from WHO, 2025.
- `"05 P6"` means row P6 of `research/05-dos-donts.csv`.
- `"09 C16"` means row C16 of `research/09-conflicts.csv`, where conflicting sources were settled.

Check each row for the underlying link, supporting text, publisher, year and outstanding review status. `research/11-rules.md` is the plain-words rule set the engine follows. See [research/README.md](../research/README.md).

## Before real patients

- Roles (doctor, coach) and clinic-level access on top of today's per-account sign-in, plus account recovery.
- Patient data hosted in India, with consent and privacy under India's data law.
- Server-side checks: rerun the rules and check approvals on the server, not only in the browser.
- Doctor review of every rule, number and plan line, including the rows still marked pending doctor.
- Recheck every research item that passed with a note (`research/demo-rechecks.md`) under the full runbook.

Where the product goes next: [ROADMAP.md](ROADMAP.md).
