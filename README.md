# Xustho

Xustho is a tablet tool the doctor holds during a visit. The doctor taps the patient's answers, and Xustho drafts a personalised diet plan and exercise plan. Red flags are shown to the doctor as flags; they never block the visit. The doctor edits the draft and approves it.

Live demo: [xustho-demo.vercel.app](https://xustho-demo.vercel.app)

**Status:** Demo prototype, synthetic patients only, draft and not medically reviewed; the UI is changing fast.

Current scope: adults with type 2 diabetes risk or high blood pressure, not pregnant.

## Stack

- [Vite](https://vite.dev) + [React](https://react.dev) 19 + TypeScript
- [Convex](https://www.convex.dev) for saved visits, with [Convex Auth](https://docs.convex.dev/auth/convex-auth) (username and password) for sign-in
- [Vercel](https://vercel.com) for hosting
- [Vitest](https://vitest.dev) for tests

## Run it

Needs Node.js 22.12 or newer.

```sh
npm ci
npx convex dev --once   # first time: pick your own Convex dev project; writes .env.local
npm run dev             # http://localhost:5173
```

The app reads `VITE_CONVEX_URL` from `.env.local`. That file is not in the repo. Create a test account on the sign-in screen. Sign-up is open and has no email recovery; an account does not prove medical credentials.

```sh
npm test                                  # Vitest: engine, review and UI helper tests
npm run build                             # type check, then production build into dist/
npx tsc --noEmit -p convex/tsconfig.json  # type check the Convex functions
```

Rebuild the offline copy (PowerShell):

```powershell
$env:VITE_OFFLINE='1'
npx vite build --outDir offline/build --base ./
node offline/make.mjs
Remove-Item Env:VITE_OFFLINE
```

## Folder map

| Path | What it holds |
| --- | --- |
| `src/engine/` | Rule engine: answers in, scores, red flags and plan lines out. Pure TypeScript, no UI. |
| `rules/dm-bp/<version>/` | Rule data as JSON: questions, score bands, red flags, plan lines. Each entry names its source. |
| `src/ui/` | React screens: sign-in, the visit, the plan review, the patient copy, past visits. |
| `src/styles/` | CSS, fonts and illustration sheets for the clinic look. |
| `convex/` | Convex schema, sign-in setup and the functions that save and list each account's visits. |
| `tests/` | Engine tests against synthetic test patients (`tests/fixtures/`), and plan review tests. UI helper tests sit next to their code in `src/ui/`. |
| `offline/` | Script that packs the app into one HTML file that runs with no network or login, plus the built file. |
| `research/` | The sourced research the rules were built from (read-only copy). |
| `docs/` | Architecture and roadmap. |

`AGENTS.md` and `CLAUDE.md` hold Convex's notes for coding agents; the Convex CLI expects them.

## Where the rules come from

The rules were written from a separate research step. It collected guidance with a source for every number and rule (for example the ICMR 2024 diet guide, WHO, and the Indian Diabetes Risk Score). Each plan line, band and red flag in `rules/` keeps a pointer to its research row in [research/](research/README.md). No rule has been reviewed by a doctor yet.

All patients in tests and demos are made up and tagged synthetic.

## Docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the parts fit together, what is saved where, tracing a rule to its source.
- [docs/ROADMAP.md](docs/ROADMAP.md): what works now, what comes before real patients, and later plans.
- [research/README.md](research/README.md): map of the research steps and files.

## Before any real patient

- **Login and roles:** sign-in exists; doctor and coach roles and clinic-level access do not yet.
- **Data in India:** store patient data in an Indian region and meet Indian health-data rules.
- **Doctor review:** a doctor checks every rule, number and plan line.
- **Server-side checks:** rerun the rules and check approvals on the server, not only in the browser.

---

Built by Namaskar AI · © 2027 Claviq Private Limited
