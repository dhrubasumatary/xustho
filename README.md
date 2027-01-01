# Xustho (সুস্থ)

A doctor in a busy OPD has a few minutes per patient. Diabetes and blood pressure advice usually ends up as one line: *eat less sugar, walk more*. Xustho turns those few minutes into a real plan.

The doctor asks the questions on the tablet and taps the answers. Xustho scores the risk, marks anything the doctor should look at, and drafts a diet and exercise plan built from what this patient eats, how they work and how they live. The doctor edits it, approves it and hands it over.

**[Live demo](https://xustho-demo.vercel.app)**, sign in with `demo` / `xustho-demo-2027`. It comes with three sample visits.

![Approved plan](docs/plan.png)

## How it works

```
answers  ->  rule engine  ->  scores + flags + plan lines  ->  doctor edits  ->  approved visit
```

- **The rules are data, not code.** Questions, score bands, red flags and plan lines live in versioned JSON under `rules/`. If a number changes, the JSON changes and the code stays the same.
- **Every rule has a source.** Each plan line and cut point points back to a row in `research/`, and that row cites the guideline it came from: the ICMR diet guide, WHO, the Indian Diabetes Risk Score, CBAC and others.
- **The engine is pure.** `src/engine/` takes answers and returns results. It has no UI and no network, so it runs and is tested on its own.
- **The doctor decides.** Red flags show up for the doctor and never stop the visit. Every patient gets a draft plan, and nothing is final until the doctor approves it.

This version covers adults with type 2 diabetes risk or high blood pressure. It uses 28 questions, 25 red flags and about 50 sourced plan lines.

## Stack

[Vite](https://vite.dev) + [React](https://react.dev) 19 + TypeScript. [Convex](https://www.convex.dev) saves visits, and [Convex Auth](https://docs.convex.dev/auth/convex-auth) handles sign-in. [Vercel](https://vercel.com) hosts it, and [Vitest](https://vitest.dev) runs the tests.

## Run it

You need Node.js 22.12 or newer.

```sh
npm ci
npx convex dev --once   # first run: pick your own Convex dev project; writes .env.local
npm run dev             # http://localhost:5173
```

```sh
npm test                                  # engine, review and UI helper tests
npm run build                             # type check + production build
npx tsc --noEmit -p convex/tsconfig.json  # type check Convex functions
```

## Where things are

| Path | What |
| --- | --- |
| `src/engine/` | Rule engine |
| `rules/dm-bp/<version>/` | Rule data (JSON), each entry sourced |
| `src/ui/` | Screens |
| `convex/` | Schema, auth, saved visits |
| `tests/` | Engine tests on made-up patients |
| `research/` | The sourced research behind every rule |
| `offline/` | Script that packs the app into one HTML file that runs with no network |
| `docs/` | [Architecture](docs/ARCHITECTURE.md), [Roadmap](docs/ROADMAP.md) |

`AGENTS.md` and `CLAUDE.md` are Convex's notes for coding agents. The Convex CLI expects them.

## Where it stands

This is a working demo. It uses made-up patients only, and no doctor has reviewed the rules yet. The look is being redone. The rules and the research stay as they are.

Before it sees a real patient, it needs doctor review of every rule, clinic roles, data stored in India, and server-side checks. See the [Roadmap](docs/ROADMAP.md).

---

Built by Namaskar AI · © 2027 Claviq Private Limited
