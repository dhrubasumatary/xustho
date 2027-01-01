verdict: pass

Fresh check of `build/F-build-plan.md`, 2027-01-01 about 16:55 IST. Checker wrote none of F. Read only: F, check-AC, check-D, check-B, A-journey (flow order), 11-rules.md, 11-test-patients.csv, 10-questions.csv (S01, S02), gate4-decisions.md, demo-rechecks.md. No code, no browser. Demo rules: fail only for a safety gap or a wrong or unsourced number or medical rule. None found.

## Must fix before freeze (pass with note, do not skip)

| # | issue | smallest fix |
|---|---|---|
| F1 | **TP03 demo line cannot happen in the app.** S01 comes before M01 (A §1 steps 2-3). With G2 the app stops at S01a on `chest` before any BP exists. So E4 and E6 (need a BP reading) cannot fire, and there are no readings to show. The CSV's `E1;E4;E6` is the full-answer engine result. The tablet tap-through pass line "Result matches the CSV" will fail for TP03. Not a safety gap: Emergency still shows (E1: "Do not wait for a score or BP"). | Demo script and tap-through test: TP03 in the app shows Emergency with E1 "found so far", no readings. Keep `E1;E4;E6` for the Vitest full-answer test only. |
| F2 | **G4-1 has no test.** No CSV patient has glucose 200-249 with no symptom (gate4-decisions.md says so). F's build step names G4-1 but section 3 never tests it. A miss sends such a person to a plan. | Add to `tests/extra-cases.csv`: TP33 = TP27 with a random glucose of 210, no symptom → stop and refer, S1, number shown, no plan. TP34 = same with S08 dm=yes → same. |
| F3 | **Engine runs after each group screen (1b).** Questions not reached yet must not count as "blank", or S1 fires at S01a for every patient. Fails safe, but breaks the demo. | `evaluate()` on a partial visit checks tier 1 only, or types.ts marks "not asked yet" apart from "skipped". The TP27 "groups join" test catches it. |
| F4 | **Test independence is thin.** `tests/engine.test.ts` and the fixture copy are owned by Builder E. T only runs them. | T reads the test before running: it loads the fixture, calls the real `evaluate()` with no mock or stub, and takes expected values from the CSV columns, not typed in. T checks the fixture is byte-equal to `research/11-test-patients.csv` (`Get-FileHash`). Report lists 30 named cases. Extra cases TP31-TP34 are T's own file, which is good. |

## Task checks

1. **Demo patients vs CSV.** TP27: CBAC 3 not above 4, IDRS 60 at or above 60, BP-0, `PL-V-A0-L0-TD-S5`. Match. TP26: CBAC 7, IDRS 80, DM-F2 (fasting 126, clinician to confirm), `PL-V-A1-L0-TD-S5+PD`. Match. TP03: emergency, `E1;E4;E6`, no scores, no plan. Match in the CSV; see F1 for the app.
2. **G1-G4 and check-D.** check-AC G1: engine on full answers (section 1) + TP31/TP32 (S1 rows for P06 `chest` and P02 `bptx=notsure` exist in 11-rules.md tier 5). G2: build 00:00 + test. G3, G4: build 00:30 + tests. N7 "local": in. check-D note 2 (banner): section 1, decision 4, test. Notes 3-9: section 8, before real patients. Note 10 needs no change. All in.
3. **Tester.** T did not build. The 30-patient test is a real Vitest run of the real engine. See F4.
4. **check-B G1 (re-read last).** Fixed. Section 1b splits S01 into 3 screens and S02 into 4, at most 6 ticks, "None of these" and "Not sure" on each. Build step 22:30-23:30 (U). Tests "groups fit" and "groups join". S02 ticks: 14 in 1b = 14 codes in 11-rules.md. Wording matches 10-questions.csv. S01c's last tick is one line in 10-questions.csv but six codes in 11-rules.md; all six route the same (E5 with high BP, else S1), so one tick is safe.

## Timeline (20:00 to 05:00)

Realistic only for fast agent builders, and tight. Split files are clean: no shared file except frozen `types.ts`.

- **Biggest risk:** Builder E reaching 30 of 30 by 00:30. Turning all of 11-rules.md into JSON plus an interpreter in 3.5 h is the largest single job. Tip: numbers and text in JSON, logic in plain TS.
- Second risk: Builder U's block now holds screens 0-9, print CSS, 7 group screens and the 1c look.
- **Cut first, in order:** 1c polish 1-5, phone-width test, optional TP31 demo, screen recording.
- **Never cut:** 30-patient test, TP31-TP34, G1-G4, group screens, banner, stop screens, draft label.

## How it grows

Nothing blocks later needs. One pure engine + versioned rule folders covers more conditions and a server recheck. `clinic_id`, `person_link` with consent, voice as an input layer, and doctor-reviewed `plan_edit` all sit outside the demo engine. Notes: put `condition_pack` and rule version in the `types.ts` output now. Keep shown text in rule files, so other languages can be added later.

## Owner decisions

Complete enough. Each default is safe for synthetic use. Notes:
- #10 default "Yes, tonight" overrides the owner's own rule (no product code before sign-off). Default should be "wait for the owner's yes".
- Add: what the early stop screen says when BP is not taken yet (F1). Default: "Emergency. Rules found so far: E1."
- #6 CLI sign-in was not checked by me.

## Risks

- A typed real person is still possible in "New patient" (banner only). Keep name optional.
- localStorage keeps the last visit. "New patient" must clear it, or the last patient's answers show.

Not checked: no build, no run, no device. 10-questions.csv read for S01 and S02 only.
