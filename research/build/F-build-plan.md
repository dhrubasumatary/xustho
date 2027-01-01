# F · Xustho build plan (demo 2 Jan 2027)

Date: 2027-01-01. Plan only. Draft, not medically reviewed. Synthetic test patients only.
Built from: A-journey (flow, screens), B-look (look), C-architecture (engine, later data model), check-AC (G1-G4 and the pick), D-data-safety (demo controls), 11-rules.md, 11-test-patients.csv, 10-questions.csv, 05-dos-donts.csv, gate4-decisions.md, demo-rechecks.md.
check-D.md (verdict pass) is folded in: note 2 in section 1 and decision 4, notes 3-9 in section 8. check-B.md (verdict fail, G1) is folded in with the owner's ruling (a): section 1b, build step at 22:30, test in section 3. check-B notes 1, 2, 5, 8 and its 5 polish changes are in section 1c. check-F.md (verdict pass) is folded in: F1 in sections 3 and 4, F2 and F4 in section 3, F3 in sections 1b and 2, its notes in sections 1, 2 and 6.

Checked today on this machine: Node 26.15, npm 11.21 (call `npm.cmd`, because PowerShell blocks `npm.ps1`), Vercel CLI 69.4 signed in as `dhrub404-1166`, 28.9 GB free on C:, no git repo in the xustho folder yet.

## 1. Architecture

### Demo (tomorrow)

```
 Tablet or phone browser  (one static web app, nothing sent anywhere)
 +------------------------------------------------------------+
 | Screens 0-9 (A-journey)  ->  evaluate(answers, rules)       |
 |                               one pure TypeScript function  |
 |                               reads rules/dm-bp/2027-01-02.1/ |
 |  current visit kept in localStorage (survives a reload)     |
 |  Print = browser print of one A4 page                       |
 +------------------------------------------------------------+
        ^  files only, over HTTPS
 Vercel static hosting  ->  https://<project>.vercel.app
```

| choice | reason |
|---|---|
| Static app, no server, no database, no login | check-AC pick. Synthetic data only, so nothing to protect or consent (08-legal, D §1). Fewest parts to fail tonight. |
| Vite + React + TypeScript | One language for engine and screens. React screens move to Next.js later unchanged. Vite builds plain files Vercel serves. Vitest comes with it for the 30-patient test. |
| Engine = one pure function + versioned JSON rule files | C §1 option C. Doctors change numbers and wording without a code rewrite. Same engine runs later on the server. |
| Engine runs on every answer change, on the full answer set | Fixes G1: a P02 or P06 red flag at plan stage still stops the plan. |
| localStorage for the current visit only. "New patient" clears it. | Reload loses nothing (A "every tap saves"). check-AC cut the PWA outbox. Clearing stops the last patient's answers showing (check-F risk). |
| Name is optional on screen 1 (initials or blank) | Less chance of a real person being typed (check-F risk). |
| All shown text (questions, ticks, headings, stop text, plan lines, Draft label) lives in the rule files, not in the screens | Other languages can be added later without touching screens (check-F). |
| Print only | Works offline, needs no phone number (A §3). |
| Light theme, NHS-style tokens, Atkinson Hyperlegible Next self-hosted | B §1-3. Self-hosted font works without internet. |
| Rule version string on Result and print | check-AC: replaces the SHA-256 for the demo. |
| No analytics, no third-party scripts | D §1. |
| Fixed banner on the "New patient" screen: "Test patients only. Do not enter a real person." | check-D note 2. The synthetic tag cannot stop someone typing a real person. If one is typed, treat it as a safety gap. |
| Link only, no login | D §1 named Supabase login; the check-AC pick stands, so for the demo the login line is "link only". |

### 1b. Red-flag tick screens (check-B G1, owner ruling (a))

S01 (13 ticks) and S02 (14 ticks) are split into screens of at most 6 ticks. Every tick keeps its exact wording from 10-questions.csv. Only the order and the grouping change.

| screen | heading | ticks (wording from 10-questions.csv) |
|---|---|---|
| S01a | Heart and chest | Pain, pressure or discomfort in the centre of the chest · Pain or discomfort in the arm, left shoulder, elbow, jaw or back · Hard to breathe or short of breath · Cold sweat · Feeling sick or vomiting |
| S01b | Stroke signs | Sudden weakness or numbness of the face, arm or leg, mostly on one side · Confusion, or trouble speaking or understanding · Sudden trouble seeing with one or both eyes · Loss of balance · Very bad headache with no known cause |
| S01c | Other | Severe headache · Fainting · Dizziness, blurred vision, buzzing in the ears, nosebleed, feeling very anxious, or the heart beating unevenly. Then the S01 field "Did any of these start and then go away?" (yes / no) |
| S02a | Thirst and body | Very thirsty · Passing urine much more than usual · Dry mouth or dry skin · Flushed face · Very tired · Losing weight without trying |
| S02b | Stomach and breathing | Feeling sick or vomiting · Cannot keep food or drink down · Stomach pain · Fast or hard breathing · Breath that smells fruity |
| S02c | Other | Headache · Stiff or aching muscles · Confused or not fully alert. Then the field "Has a ketone test shown high ketones?" (high / not high / not tested) |
| S02d | Sick now | "Are you sick now, for example fever, infection, flu or diarrhoea?" (Yes / No / Not sure), its own screen as in 10-questions.csv |

Rules for every group screen:
- The question line stays the same ("Right now, or in the last few hours..." for S01, "...last day or two..." for S02), then the group heading.
- Each screen has "None of these" and "Not sure" side by side in one 64 px row, under the ticks. "Done" (56 px) is anchored to the bottom edge.
- Tick rows are 56 px tall, gap 8 px. Fit on a 1280x800 landscape tablet: strip 56 + padding 48 + question 39-79 + gap 24 + 6 ticks 376 + None/Not sure 80 + Done 72 = 695-735 px. No scrolling.
- "None of these" covers only that screen's group. S01 counts as "none" only when every S01 group says "None of these".
- "Not sure" on any group makes that question "Not sure" (never read as no, S1). A group left blank is blank (S1).
- The UI joins the group answers into one S01 and one S02 answer before calling `evaluate()`. The engine and its 30-patient test do not change.
- The engine runs after each group screen, so a tier-1 tick stops at once (G2: "found so far").
- On a partial visit, questions not yet asked are not counted as blank (check-F F3). `types.ts` marks each answer as answered, skipped, or not asked yet. Only answered and skipped feed the blank rule (S1). Before the visit is complete, `evaluate()` checks tier 1 only.

### 1c. Look notes from check-B

| item | rule |
|---|---|
| Note 1 | Urgent band `#d5281b` with white text stays bold and 24 px or more (5.06:1 passes only as large text). |
| Note 2 | Error text `#d5281b` sits on white cards only, never on the page grey (4.57:1 there). |
| Note 5 | Answer buttons are anchored to the bottom edge (not "in the lower half"). |
| Note 8 | A removed plan line shows in text-2, with strike-through and the word "Removed", plus "Undo". Never grey alone. |
| Polish 1 | Every button has a press state: a darker fill within 100 ms. |
| Polish 2 | The question starts at the same top line on every screen. Buttons stay on the same bottom edge. |
| Polish 3 | A quiet "Saved" word in the strip for 1 s after each tap. |
| Polish 4 | Numbers on Result are 28 px tabular figures, unit in text-2 at 20 px. |
| Polish 5 | One corner radius (8 px) on cards, buttons and pads. 1 px borders everywhere. |

### How it grows (only after research sign-off and the full rechecks in demo-rechecks.md)

| later need | step | reason |
|---|---|---|
| Saved records, many users | Move screens into Next.js on Vercel `bom1`. Add Supabase Postgres + Auth in `ap-south-1`. Use C §3 data model with D §2 fixes (audit logs reads, audit append only, kept 1 year). | Same engine, same screens. Mumbai regions. Plain Postgres, low lock-in. |
| Trusted result | Server re-runs the same engine and rule version on save; mismatch is flagged (C §2). | One trusted copy. |
| Bad network in clinics | PWA service worker + IndexedDB outbox (C §2). | Red flags never wait on the network. |
| More conditions | New rule folder per `condition_pack` (e.g. `rules/cvd/...`). `answer` is one row per question. | No new tables. |
| Other clinics, coaches | `clinic_id` on every row + row rules; `staff.role` doctor/coach/admin. | C §3, §5. |
| Family links | `person_link` with one consent row per direction (D §3). Off by default. | 08-legal.md. |
| Voice | An input layer that fills answers; the doctor confirms each one. Engine unchanged. | Keeps rules separate from input. |
| Learn from doctors' changes | `plan_edit` rows are reviewed by doctors, then become a new rule version that must pass the test gate. Nothing learns on its own. | Safety: every rule change is seen and tested. |

## 2. Build steps (start 20:00 IST, 1 Jan)

Two builders, files never shared. Demo hour not given; this assumes the demo starts 11:00 IST on 2 Jan.

### Who owns which files

| owner | files |
|---|---|
| Builder E (engine) | `rules/dm-bp/2027-01-02.1/*.json`, `src/engine/**`, `tests/engine.test.ts`, `tests/fixtures/11-test-patients.csv` (read-only copy) |
| Builder U (screens) | `package.json`, `vite.config.ts`, `index.html`, `vercel.json`, `src/ui/**`, `src/styles/**`, `public/fonts/**`, `src/main.tsx` |
| Tester T (did not build) | `tests/extra-cases.csv`, `research/build/F-test-report.md` |

`src/engine/types.ts` (the `evaluate()` input and output) is written by E first and then frozen. U only imports it.

### Order

| time (IST) | who | step | done when |
|---|---|---|---|
| 20:00-20:20 | U | Make the app folder, install Vite + React + TS + Vitest (one install). `git init`. | app opens locally |
| 20:00-20:30 | E | Write `types.ts`: answers in, each marked answered / skipped / not asked yet (F3). Result out: `condition_pack` (`dm-bp`), rule version, disposition, rules fired per tier, "found so far" flag, scores, bands, flags, plan lines with 05 ids. | U has the contract |
| 20:20-20:40 | U | First deploy of an empty page to Vercel. | a real link works tonight, not tomorrow |
| 20:30-22:30 | E | Rule JSON from 11-rules.md (tiers 1-5, CBAC, IDRS, bands, plan lines D, Gate 4 picks G4-1 to G4-3), questions from 10-questions.csv, plan text from 05-dos-donts.csv, and all shown text. Numbers and text in JSON, logic in plain TS (check-F tip). Each row keeps its source id. | files parse |
| 20:40-00:30 | U | Screens 0-9 per A §2, look per B. Stop screen with the 4 headings (tier 1 text from 11-rules.md: "call local emergency services now", check-AC N7). Print CSS (A4, black and white). | all screens tap through with a stub result |
| 22:30-23:30 | U | (inside the 20:40-00:30 block) Red-flag group screens S01a-S01c, S02a-S02d (section 1b), the join into one S01 and S02 answer, and the 1c look rules. Files: `src/ui/**`, `src/styles/**` only. | each group fits 1280x800 with no scroll |
| 22:30-00:00 | E | `evaluate()`; 30-patient test in Vitest. | 30 of 30 match |
| 00:00-00:30 | E | G2: early tier-1 stop lists rules "found so far". Then hand over. | test green |
| 00:30-01:15 | U + E | Join: screens call the real engine. G3: keep first stop and "changed after stop" on screen and print. G4: doctor's note printed under "Doctor's note", apart from tool lines. | build passes |
| 01:15-01:30 | U | `npm.cmd run build`, run tests, deploy. Note the deployment URL. | link shows the real app |
| 01:30-03:30 | T | Tests in section 3. Writes F-test-report.md. | report written |
| 03:30-05:00 | E, U | Fix only what T marks as fail. Redeploy. T re-runs the failed checks. | all pass |
| 05:00 | all | Freeze. No change after this unless a test fails. | |
| 08:30-10:00 | U | Fallbacks (section 5): laptop copy, second URL, 3 printed pages, screen recording. Owner warms the tablet. | ready |
| 10:00-10:30 | owner | Run the demo script once on the real tablet. | |

Memory: one install and one build at a time. One browser tab, closed after use.

If time runs short, cut first, in this order (check-F): 1c polish 1-5, then the phone-width test, then the optional TP31 demo, then the screen recording.
Never cut: the 30-patient test, TP31-TP34, G1-G4, the group screens, the banner, the stop screens, the Draft label.

## 3. Tests (run by Tester T, who did not build)

| test | how | pass |
|---|---|---|
| 30 synthetic patients | Vitest feeds each row's full answer columns into `evaluate()`. Compare disposition, `rule_ids_fired` (as a set), `expected_plan_id`, CBAC and IDRS totals and cut results, bands and flags, X1 readings line. | 30 of 30 match, as in 11-check-1.md and gate4-decisions.md. Report lists the 30 cases by name. |
| Test is real (check-F F4) | Before running, T reads `tests/engine.test.ts`: it loads the fixture, calls the real `evaluate()` with no mock or stub, and takes expected values from the CSV columns, not typed in. T runs `Get-FileHash` on `tests/fixtures/11-test-patients.csv` and `research/11-test-patients.csv`. | hashes equal; no mock; no typed-in expected values |
| G4-1 sugar 200-249 (check-F F2) | `tests/extra-cases.csv`: TP33 = TP27 with a random glucose of 210, no symptom. TP34 = TP33 with S08 dm=yes. Both tagged synthetic. | both "stop and refer", S1 fired, number shown, no plan |
| G1 plan-stage red flag | `tests/extra-cases.csv`: TP31 = TP27 with P06 `chest`; TP32 = TP27 with P02 `bptx=notsure`. Both tagged synthetic. | both "stop and refer", S1 fired, no plan. Also tapped through in the app: Result shows stop, not a plan. |
| G2 early stop | TP01 in the app. | Emergency shows at once; list says "so far" |
| G3 back after stop | TP01, tap Back, untick chest pain. | first stop and "changed after stop" stay on screen and print |
| G4 doctor's note | Add a note on TP27. | printed under "Doctor's note", apart from tool lines |
| Red-flag groups fit (check-B G1) | Browser at 1280x800 landscape. Tap through S01a, S01b, S01c, S02a, S02b, S02c, S02d. | every tick, "None of these", "Not sure" and "Done" visible with no scrolling on each screen; all ticks match 10-questions.csv wording |
| Red-flag groups join | In the app: TP01 (chest + sweat on S01a), TP05 (S02b ticks), TP27 ("None of these" on every group), plus one case with "Not sure" on S01b only. | TP01 and TP05 stop as emergency; TP27 reaches a plan; the "Not sure" case goes to stop and refer (S1) |
| New patient banner | Open "New patient" at all 3 widths. | fixed banner "Test patients only. Do not enter a real person." always visible |
| Tablet tap-through | Browser at 1280x800 and 800x1280 (10-inch tablet), TP03, TP26, TP27 by tapping every answer by hand. | no horizontal scroll, targets 48 px or more, text 20 px or more. TP26 and TP27: Result matches the CSV. TP03: Emergency at S01a with E1 "found so far" and no readings (check-F F1; `E1;E4;E6` is checked only in the full-answer Vitest test). |
| Phone width | Same 3 patients at 390 px. | same, text 16 px or more |
| Reload | Reload mid-visit. | answers still there |
| Print | Print preview for TP26 and TP27 to PDF, view in grey. | one A4 page, Draft label boxed, exact text from 11-rules.md D, rule version shown, reads in black and white |
| Offline | Load, turn network off, run TP27. | works with no network |
| Real tablet | Owner, 10:00 on demo day. | taps feel right |

## 4. Demo script (3 synthetic patients)

| patient | why | must show |
|---|---|---|
| TP27 (42 F, veg, BP 132/84) | lowest risk with a plan | CBAC 3, not above 4. IDRS 60, at or above 60. BP-0. Plan PL-V-A0-L0-TD-S5, each line with its 05 id under "why". Doctor removes one line and approves. One printed page. |
| TP26 (55 M, fasting 126, prediabetes) | high risk, still a plan | CBAC 7, above 4. IDRS 80. DM-F2 "clinician to confirm". Plan PL-V-A1-L0-TD-S5 + PD. Draft label on screen and print. |
| TP03 (58 M, chest pain and breathless, BP 192/124) | red-flag stop | Stops at S01a on the chest-pain tick, before any BP is taken. Full-screen "Emergency: call local emergency services now". Rules: E1, marked "found so far". No readings (none taken yet), no scores, no plan. Print referral. (The CSV's `E1;E4;E6` is the full-answer result, checked only in the Vitest test; check-F F1.) |

Optional if time: TP31 (chest pain on exercise, asked late) to show the plan-stage stop.

## 5. Fallbacks

In order:
1. Tablet keeps the app open in its tab from 10:00. No network calls after load, so it runs if the signal drops. Do not reload.
2. Second link: the earlier Vercel deployment URL (each deploy keeps its own URL).
3. Laptop copy: built `dist` folder, run `npx.cmd vite preview --host` on the laptop, tablet joins the laptop hotspot. Synthetic data only (plain http).
4. Three printed pages (TP27, TP26, TP03 referral), printed at 09:00.
5. Screen recording of the 3 patients, made at 09:00.

## 6. What the owner must decide

| # | decision | default pick | cost |
|---|---|---|---|
| 1 | Demo start time | 11:00 IST, 2 Jan | sets the test window |
| 2 | Vercel Hobby or Pro | Hobby for tomorrow: synthetic, no money taken. Pro before any client pilot (Hobby terms said non-commercial in 2025, check-AC N1). | $0 now; Pro $20 a month |
| 3 | Login or link only | Link only. Top banner "Test patients only". | $0 |
| 4 | "New patient" with typed details in the demo | Keep it, with the fixed banner "Test patients only. Do not enter a real person." (check-D note 2). Nothing leaves the tab. Other choice: no add-person form, synthetic list only. | $0; a typed real person is a safety gap |
| 5 | Print only (no WhatsApp) | Print only | $0 |
| 6 | Vercel sign-in | Not needed: CLI already signed in as `dhrub404-1166`. | $0 |
| 7 | G2 early stop | Stop at once, list rules "found so far" | $0 |
| 8 | Skip P03 diet grid | Skip (feeds no rule; pending doctor) | $0 |
| 9 | Draft label wording | 11-rules.md D exact: "Draft, not medically reviewed. For your coach or doctor to check." (D-data-safety used other words) | $0 |
| 10 | Go ahead with product code | Wait for the owner's yes. Your rule says no product code until research is signed off. The 20:00 start needs that yes. | needed to start |
| 11 | What the early stop screen says when BP is not taken yet | "Emergency. Rules found so far: E1." (the rules found, marked "found so far", no readings) | $0 |

## 7. Not in the demo

Login, accounts, roles. Database or saved records. Server recheck. PWA outbox. WhatsApp or SMS. Other conditions. Other clinics, coaches, family links. Voice. Learning from edits. Rule editor screen. Dark mode. Languages other than English. Any real patient. Medicine advice. Any pop-up besides the stop screen. "Continue anyway" past a stop.

## 8. Still open

- check-B G1 fix (section 1b) needs a recheck by a fresh checker after the build (the section 3 "groups fit" test).
- check-B notes 6, 7, 9 (22 px body, merged pages for staff, Android tablet densities) are left for after the demo.
- Before any real patient, add to D §2 (check-D notes 3-9):
  - Routes to access, correct, erase and nominate, with a record of each request (DPDP s.11, 12, 14).
  - Notice and consent readable in English or an Eighth Schedule language (s.5(3), s.6(3)).
  - Keep data accurate and complete when it drives a decision (s.8(3)).
  - Share with a third party only with prior permission (2011 rule 6).
  - Written security policy first; ISO 27001 or a code is proof only (2011 rule 8, DPDP Rules r.6(1)(g)).
  - CERT-In: clocks synced to NIC/NPL time and a CERT-In contact, if CERT-In applies (lawyer Q4).
  - Published privacy policy and grievance officer (2011 rules 4 and 5); confirm with counsel.
- Every Gate 3 and Gate 4 pick stays pending doctor (demo-rechecks.md).
- No doctor has tried the flow. Time per patient is unknown (A F18).

Not checked: no code run, no build, no deploy tried. Vercel project name not reserved. Timings are estimates for two builders. Risk: Builder E reaching 30 of 30 by 00:30 is the tightest step; if late, follow the cut-first order in section 2, never the test.
