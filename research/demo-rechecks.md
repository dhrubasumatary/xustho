# Demo rechecks · draft, not medically reviewed

**Real patient use is on hold.** This register tracks follow-up work and does not grant medical clearance. Keep the full [runbook](runbook.md) for real-world review. Demo exceptions expire before any real patient use.

## Required before real patient use

- [ ] Restore the full pass tests for every step. Reopen primary sources and recheck every demo PASS with a note, including linked report findings, against the full criteria. Record checker, version, evidence and outcome in [reviews](reviews.md).
- [ ] Obtain two independent passes on the complete final safety file and clinician review of escalation, exclusions and thresholds. Recheck all dependent work after changes.
- [ ] Resolve outstanding clinical choices, validation, permissions and legal questions with the appropriate reviewers. Record decisions and scope.
- [ ] Review the later question set, rules and expected results against the approved evidence. Only test patients may be invented. Tag every case **synthetic**. Never use cases as research evidence or training data.

## Earlier full checks with outstanding decisions

These are follow-ups from the [original review log](reviews.md), separate from demo exceptions.

| Area | Follow-up |
|---|---|
| [Tools](03-check-2.md) | Verify original wording, eligible populations, versions and reuse rights before use. |
| [Cutoffs](04-check-1.md) and [lifestyle](05-check-2.md) | Revisit competing definitions, boundaries and held guidance with a clinician. |
| [Region](06-check-1.md) | Resolve or retain explicit gaps and discordant survey estimates. |
| [Legal](08-check-2.md) | Have counsel review intended use, classification, consent and transition questions. |

## Demo review entries

Pending independent reviews. Each entry must link to its full findings.

### Recheck notes from Step 7 and Step 9 (before any real patient)

- [ ] E6 and U4: change the link to the moved AHA URL. ([07-check-2b.md](07-check-2b.md) note 1)
- [ ] E3: swap the excerpt to the stroke.org TIA line and link, or find the original line on the live page. ([07-check-2b.md](07-check-2b.md) note 2)
- [ ] E6, U4, H5: publisher years (2025, 2025, 2024) NOT FOUND in fetched text. ([07-check-2b.md](07-check-2b.md) note 3)
- [ ] heart.org and stroke.org were read from Internet Archive copies, not live pages. ([07-check-2b.md](07-check-2b.md) note 4)
- [ ] R05: add the NHM limit (children and pregnant women) to the reason. ([09-check-1.md](09-check-1.md) note 2)
- [ ] Adult age: name NIN ">19–60 years" as a third view; no activity target over 60. ([09-check-1.md](09-check-1.md) note 3)
- [ ] C27: say NFHS-5 obesity uses BMI ≥30 (WHO), not an Indian cutoff. ([09-check-1.md](09-check-1.md) note 4)
- [ ] C31: Gupta et al. 2017 cholesterol cutoffs not named; out of v1. ([09-check-1.md](09-check-1.md) note 5)
- [ ] R01 and R02 read as one rule only together; review side by side. ([09-check-1.md](09-check-1.md) note 6)
- [ ] Still NOT FOUND in [nf-audit.md](nf-audit.md): WHO South Asia chart year, NHM MPW module year, WHO copyright policy year, stroke.org page year, CBAC reuse permission. All demo picks in [gate3-decisions.md](gate3-decisions.md) need doctor review before real patients.

### Recheck notes from Step 10 and Step 11 (before any real patient)

- [ ] S01 "mostly on one side": safer "especially on one side", as 07 E2. ([10-check-2.md](10-check-2.md) N1)
- [ ] S01 "Loss of balance": add "or coordination" to match the WHO line. ([10-check-2.md](10-check-2.md) N2)
- [ ] S01-S03 time windows need doctor confirmation; same-day symptoms count. ([10-check-2.md](10-check-2.md) N3)
- [ ] S07 kidney disease is self-report only. ([10-check-2.md](10-check-2.md) N4)
- [ ] E8 "stays at" ≥300 duration NOT FOUND; single ≥300 goes to urgent, doctor to rule (R06). ([10-check-2.md](10-check-2.md) N5)
- [ ] T01 splits one CBAC row into two choices; score unchanged. ([10-check-2.md](10-check-2.md) N6)
- [ ] Blank S01-S10, M01, M04 answers go to S1. ([10-check-2.md](10-check-2.md) N7)
- [ ] S06 pregnancy skipped when S05 is Male. ([10-check-2.md](10-check-2.md) N8)
- [ ] IDRS links in 03-tools.md and 09-conflicts.csv still point to ResearchGate (403); use the archive JAPI PDF. ([10-check-2.md](10-check-2.md) N9, [10-check-1.md](10-check-1.md) notes)
- [ ] CBAC "score above 4" taken from p. 57. ([10-check-2.md](10-check-2.md) N10)
- [ ] ICMR, CDC, NIDDK, WHO, AHA, NICE pages not reopened in Step 10 checks. ([10-check-2.md](10-check-2.md) Not checked)
- [ ] Random glucose 200-249 with dm no and no symptoms is not shown; suggest showing it to the clinician. ([11-check-1.md](11-check-1.md) note 1)
- [ ] LH fires only for a diagnosed condition; suggest LH when BP-1 fires. ([11-check-1.md](11-check-1.md) note 2)
- [ ] P6e egg line: source figure is for sedentary men, applied to everyone. ([11-check-1.md](11-check-1.md) note 3)
- [ ] `sevhead` below 140/90 goes to S1, not E2; doctor to confirm the two ticks. ([11-check-1.md](11-check-1.md) note 4)
- [ ] X1 output should show BP readings for pregnant people. ([11-check-1.md](11-check-1.md) note 5)
- [ ] Conflicting S08 answers should go to S1 by name. ([11-check-1.md](11-check-1.md) note 6)
- [ ] Stroke cleared by a heart doctor goes to a plan; doctor to confirm who clears. ([11-check-1.md](11-check-1.md) note 7)
- [ ] P06 chest discomfort when active goes to S1, not E1; doctor to confirm. ([11-check-1.md](11-check-1.md) note 8)

### Gate 4 safer picks (before any real patient)

Owner took the safer option on three notes. Each is **pending doctor** ([gate4-decisions.md](gate4-decisions.md)).

- [ ] G4-1: glucose ≥200 with no symptom (any diabetes answer) now goes to S1, stop and refer, number shown. Doctor to confirm. ([11-check-1.md](11-check-1.md) note 1)
- [ ] G4-2: BP-1 (raised on both readings) now fires LH, "see a doctor before starting new exercise" (05 P4). TP25 changed. Doctor to confirm. ([11-check-1.md](11-check-1.md) note 2)
- [ ] G4-3: X1 pregnancy referral now shows the BP and sugar readings, no label. TP18 changed. Doctor to confirm. ([11-check-1.md](11-check-1.md) note 5)
