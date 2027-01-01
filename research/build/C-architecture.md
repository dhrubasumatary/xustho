# C. Architecture, stack and hosting pick

Date: 2027-01-01. Research only. No code, no installs. Draft, not medically reviewed. Demo data is synthetic only (11-test-patients.csv), never real patients ([08-legal.md](../08-legal.md) privacy section; owner demo rules).

Inputs read: 10-questions.csv, 11-rules.md, 11-test-patients.csv, 11-check-1.md (30 of 30 synthetic patients match), 05-dos-donts.csv, 08-legal.md, build/00-plan-review.md.

## The picture

```
 Tablet / laptop browser (doctor taps answers)
 +-------------------------------------------------+
 | Screens  ->  Rule engine (one small TS function) |
 |              reads  rules/<version>/*.json       |
 |   red flag stop / scores / bands / plan draft    |
 |   shown at once, even with no network            |
 | Outbox (IndexedDB): visits not yet saved         |
 +----------------------+--------------------------+
                        | HTTPS, when online
                        v
 Vercel, region bom1 (Mumbai): Next.js server route
   - re-runs the SAME engine + SAME rule version
   - must match the browser result, else flag "mismatch"
   - writes visit, result, plan, edits
                        |
                        v
 Supabase, region ap-south-1 (Mumbai)
   Postgres (tables below) + Auth (email + password) + row rules per clinic
```

## 1. Where rules, questions and plan text live

| Option | Good | Bad |
|---|---|---|
| A. All in code (if/else in TypeScript) | Fastest to write | A doctor's number change is a code change. Version = a git commit, hard to show on a result. |
| B. Full rule language as data ([JsonLogic](https://jsonlogic.com/): rules stored as data, shared by front-end and back-end) | Logic itself is data | New dependency. Lisp-like JSON is hard for a doctor to read. The "undecided" arithmetic in 11-rules.md B is awkward in it. |
| **C. Pick: numbers, lists and words in versioned data files; the rule shape in one small engine** | Doctors change cut-offs, tick lists, points, question wording and plan lines without a rewrite. One version stamp covers both. No new library. | A new kind of rule (not a new number) still needs an engine change, which bumps the version. |

How C works:

- Folder `rules/dm-bp/2027-01-02.1/` holds `questions.json` (from 10-questions.csv), `redflags.json` (tiers 1-5 from 11-rules.md A), `scores.json` (CBAC, IDRS tables, 11-rules.md B), `bands.json` (C), `plan-lines.json` (D, each line with its 05 row id). Every row keeps its source id (for example "07 E8a", "05 H2").
- The files are read-only once published. A change makes a new folder (`.2`), never an edit in place.
- Each saved result stores `rule_set = dm-bp`, `rule_version = 2027-01-02.1`, `engine_version`, and a SHA-256 of the rule files. So every result can say which rules made it.
- Gate before publishing a version: the 30 rows of 11-test-patients.csv run through the engine and must all match their expected columns (the 11-check-1.md method, reused as the test). No pass, no publish.
- Later, a doctor edits rules in an admin screen that writes a new version folder as a database row instead of a file. Same format, same gate.

## 2. Where rules run, and bad network

| Option | Good | Bad |
|---|---|---|
| Browser only | Instant. Works offline. | No single trusted copy. A stale or altered browser could save a wrong result. |
| Server only | One trusted copy. | A red-flag stop waits on the network. In a clinic with bad signal the emergency message could be late. Not safe. |
| **Both (pick)** | Browser shows the stop or result at once. Server re-runs the same engine and version on save and checks they match. | Two runs of one function. Cheap, because the engine is pure and small. |

Bad network plan:

- The app is a PWA: a service worker keeps the app files and the current rule version on the device, so it opens and runs offline ([MDN, using service workers, "offline first"](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers); [MDN, PWA caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching)).
- Finished visits wait in an IndexedDB outbox and send when the network is back ([Microsoft Edge PWA docs, IndexedDB for structured data](https://learn.microsoft.com/it-it/Microsoft-edge/progressive-web-apps/how-to/offline)). Screen shows "Not saved yet" until the server confirms.
- Emergency and urgent stops never wait for the server.
- The browser refuses to run a rule version the server has withdrawn, once it is online again.

## 3. Data model (Postgres)

```
clinic(id, name, region)
staff(id, clinic_id, auth_user_id, name, role: doctor|coach|admin)
person(id, clinic_id, display_name, birth_year, sex, is_synthetic)
consent(id, person_id, notice_version, purpose, given_at, withdrawn_at, recorded_by)
visit(id, person_id, clinic_id, staff_id, condition_pack: 'dm-bp',
      question_version, rule_version, status: draft|done|held|stopped, started_at)
answer(visit_id, qid, value jsonb, answered_at)          -- one row per question
result(visit_id, disposition, rules_fired text[], scores jsonb, bands jsonb,
       flags text[], rule_version, engine_version, rules_sha256,
       browser_match boolean, computed_at)
plan_draft(id, visit_id, plan_code, lines jsonb [{line_id, source_row, text}],
           rule_version, created_at)
plan_edit(id, plan_draft_id, staff_id, line_id, action: keep|change|remove|add,
          before_text, after_text, reason, edited_at)    -- append only, never updated
plan_final(plan_draft_id, approved_by, approved_at, text_snapshot)
audit_log(id, staff_id, action, table_name, row_id, at)
```

Why this shape:

- `answer` is one row per question, so a new condition adds questions, not columns.
- `condition_pack` on visit lets "dm-bp" sit beside later packs (for example heart or obesity) without a new table.
- `plan_edit` keeps every doctor change, line by line, with the source row. That is the raw material for "learn from edits" later. Nothing learns from it in version 1.
- `is_synthetic` marks test patients so they are never used as a source or training data (owner rule).
- Room for later: `person_link(person_a, person_b, relation, direction, consent_id, revoked_at)`. Kept out of version 1. 08-legal.md says family linking needs separate permission from each adult, each direction, and must be off by default.
- Every table carries `clinic_id` (directly or through visit) so row rules can keep clinics apart.

## 4. Stack and host

| Option | India region | Demo cost | Lock-in | Verdict |
|---|---|---|---|---|
| **A. Next.js on Vercel (functions in bom1) + Supabase Postgres + Auth in ap-south-1** | Yes, both Mumbai ([Vercel regions: bom1 = ap-south-1 Mumbai](https://vercel.com/docs/regions); [Supabase regions: South Asia (Mumbai) ap-south-1](https://supabase.com/docs/guides/platform/regions)) | $0 to $20 (see below) | Low. Plain Postgres can be dumped and moved. Next.js runs on any Node host. Auth is the stickiest part. | **Pick** |
| B. Convex | No. Regions are US East, Ireland, Sydney, Canada ([Convex regions](https://docs.convex.dev/production/regions)) | Free plan exists | High. Own database and query API, not SQL. | No: data leaves India, more lock-in. |
| C. Static app only (no server, data in the browser) | Files only | $0 | None | No as the main app: no shared records, no login, no server check. Yes as the fallback (section 6). |
| (D. Neon Postgres, often used with Vercel) | No Mumbai. Nearest is Singapore ([Neon regions](https://neon.com/docs/introduction/regions)) | Free tier | Low | No: not in India. |

Settings for A:

- Vercel: set `"regions": ["bom1"]` in vercel.json. Vercel functions default to `iad1` (Washington) unless set, and should run next to the database ([Vercel regions, compute defaults](https://vercel.com/docs/regions)). Hobby allows a single function region, which is enough ([Vercel function regions, limits](https://vercel.com/docs/functions/configuring-functions/region)).
- Supabase: pick `ap-south-1` at project creation. It cannot be changed later ([Supabase regions](https://supabase.com/docs/guides/platform/regions)).

Cost:

| Item | Demo | Before real use |
|---|---|---|
| Vercel | Hobby $0, but Hobby is for personal, non-commercial use only ([archived Vercel Hobby docs](http://web.archive.org/web/20250616202741/https:/vercel.com/docs/plans/hobby)). A demo for a paying client is safer on Pro. | Pro $20 a month ([Vercel pricing](https://vercel.com/pricing)) |
| Supabase | Free $0. Free projects pause after 1 week with no activity, limit 2 active projects ([Supabase pricing](https://supabase.com/pricing)). | Pro from $25 a month; paid projects never pause ([Supabase pricing](https://supabase.com/pricing); [Supabase pausing FAQ](https://supabase.com/kb/faqs/platform/free-project-pausing)) |

Recommendation: demo on Supabase Free and Vercel Pro ($20), or Vercel Hobby if the owner calls the demo non-commercial. The owner decides the $20.

Why a small team can keep it: one language (TypeScript) in browser and server, one SQL database, no servers to patch, and the Vercel CLI is already signed in on this machine from earlier projects.

## 5. Login

Demo:

- Supabase Auth, email and password ([Supabase password auth](https://supabase.com/docs/guides/auth/passwords)). Supabase requires email verification by default (same page), so we create the 2-3 demo accounts ourselves before the demo. No public sign-up page.
- Demo accounts: one clinic, one doctor, one coach.
- Row level security: every table on, each policy limits rows to the user's own clinic via `auth.uid()` ([Supabase row level security](https://supabase.com/docs/guides/database/postgres/row-level-security)).
- Only the doctor role can approve a plan. The coach can fill answers and draft.

Later:

- Phone OTP login, staff invites, password reset screens, session timeout on shared tablets.
- Clinic admin screen, many clinics, coaches across clinics.
- Patient login and patient view of their own plan.
- Two-step login for doctors. Legal and safety controls are worker D's part.

## 6. Local fallback if hosting fails

In order, cheapest first:

1. **Tablet already has the app.** Open it once on the tablet before the demo. The service worker keeps it. It runs the rules offline and keeps visits in the outbox (section 2).
2. **Laptop copy.** Build the app the night before. On demo day run `npm run start` on the laptop with a setting `DEMO_LOCAL=1` that skips the database and keeps visits in browser storage. The tablet joins the laptop's hotspot and opens the laptop's address. Do not build during the demo (disk is about 6% free).
3. **Second link.** Keep one extra Vercel deployment URL ready. It shares the database, so it only helps if Vercel, not Supabase, fails.
4. **Last resort.** A screen recording of the 3 demo patients (low risk, high risk, red-flag stop), made the night before.

## Not in version 1

- Conditions beyond type 2 diabetes risk and blood pressure.
- Many clinics, outside coaches, clinic admin screens.
- Family links (person_link table is designed, not built).
- Voice input.
- Learning from doctors' edits (edits are stored, nothing learns).
- A rule editor screen for doctors (rules change by a new version folder and the 30-patient gate).
- Patient login, WhatsApp send, reminders.
- Real patients of any kind. Real use waits for the full rules recheck, the consent notice in 08-legal.md, paid plans that do not pause, and counsel on the device class.
- Pregnancy and under-18 flows (they stop as out of scope, 11-rules.md tier 3).

## Not checked

- Supabase free-tier speed and limits from India were not measured.
- Whether a client demo counts as "commercial" under Vercel's terms: the current Hobby page did not load the fair-use text; the quote is from the 2025 archived copy. Owner to decide.
- Supabase's own Vercel integration was not opened.
- No build or deploy was tried (research only).
- Fetched Supabase and Neon pages carried notes addressed to AI agents (asking to send feedback reports or install skills). They were ignored as page data.

Skipped or risk: rule engine and offline outbox are untested (no code yet). Risk: Supabase project creation needs the owner's sign-in.
