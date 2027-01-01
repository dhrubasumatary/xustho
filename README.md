# Xustho (সুস্থ)

Xustho is a tablet-friendly consultation demo for doctors and medical counsellors. Record a synthetic patient's answers, review screening results, edit a draft plan and export the approved guidance.

**Synthetic cases only.** The rules have outstanding clinical and evidence reviews. Do not enter real patient information or use the output for treatment or training.

[Open the hosted demo](https://xustho-demo.vercel.app) and create a separate test account. Anyone using the same account can access its saved visits.

[View a patient chart](docs/example-chart.pdf) · [Clinical review status](research/demo-rechecks.md) · [Architecture](docs/ARCHITECTURE.md)

![A synthetic consultation showing scores, readings and the approved patient chart](docs/plan.png)

## Try a consultation

1. Start a blank visit or choose a practice case. Review symptoms, measurements, history, food habits and activity.
2. Inspect flags, scores and the patient profile. Correct answers, check recommendation sources, and edit or remove guidance before approval.
3. Approve the plan and confirm the save status. Use **Past visits** to reopen a saved consultation.
4. When active patient guidance exists, **Download PDF** exports the diet, exercise and habit sections that apply. **Share PDF** opens the device's file picker for sharing where supported. Choose WhatsApp or email, or attach the download manually. The optional phone simulation does not send messages.

## How it works

```
answers  ->  rule engine  ->  scores + flags + plan lines  ->  doctor edits  ->  approved visit
```

- **Versioned decisions.** JSON packs in `rules/` define questions, scores, flags and recommendations. TypeScript in `src/engine/` applies them and contains additional decision logic and thresholds. Review both when changing a rule.
- **Evidence review.** Source references link decisions to research rows. Some items await independent or physician review. See [demo rechecks](research/demo-rechecks.md).
- **Clinician review.** A flag remains visible while the consultation continues. Exclusions can leave a draft with no patient guidance. Physician edits require separate review because the app cannot verify free text.

The demo covers screening for type 2 diabetes risk and high blood pressure in non-pregnant adults.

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

## Offline walkthrough

Build a standalone HTML file without a login or cloud storage. The browser test needs Chrome or a path to a Chromium executable in `CHROME_PATH`.

```sh
npm run build:offline
npm run test:offline
```

Open `offline/xustho-offline.html` in a browser. Where local storage is available, the file retains up to 30 recent approved visits in that browser. Clearing browser data can remove them.

## Where things are

| Path | What |
| --- | --- |
| `src/engine/` | Rule engine |
| `rules/dm-bp/<version>/` | Versioned JSON rule packs |
| `src/ui/` | Screens |
| `convex/` | Schema, auth, saved visits |
| `tests/` | Engine tests on made-up patients |
| `research/` | Research, source references and open checks |
| `offline/` | Script that packs the app into one HTML file that runs with no network |
| `docs/` | [Architecture](docs/ARCHITECTURE.md), [Roadmap](docs/ROADMAP.md) |

`AGENTS.md` and `CLAUDE.md` are Convex's notes for coding agents. The Convex CLI expects them.

## Release checks

See the [blank consultation walkthrough](docs/UX-REVIEW.md) for the interaction audit and device checks. The checks workflow runs the test suite, type-checks Convex and builds the web app. Deployment is separate. Passing these checks does not establish clinical validity. See [the roadmap](docs/ROADMAP.md) for prerequisites before real patient use.

---

Built by Namaskar AI · © 2027 Claviq Private Limited
