# Research status

**Current work** — Gate 4 approved for demo, 2027-01-01. Three safer picks applied, pending doctor ([decisions](gate4-decisions.md)). No product code yet.

**Scope** — diabetes and blood pressure only (demo).

[Runbook and agent instructions](runbook.md) · [Review log](reviews.md)

## To-do list

| Done | Step | Release condition | Status | Failed reviews |
| --- | --- | --- | --- | --- |
| [x] | 0 · [Brief](00-brief.md) | Start | PASS, approved | 0 |
| [x] | 1 · [Condition map](01-conditions.csv) | Gate 1 approved | [PASS](01-check-1.md) | 0 |
| [x] | 2 · Risk factors, one worker per selected condition | Gate 2 approved | PASS | 1 |
| [x] | 3 · Screening tools and validation | Gate 2 approved | PASS | 1 |
| [x] | 4 · Indian and global cutoffs | Gate 2 approved | PASS | 0 |
| [x] | 5 · Diet, activity and personalisation | Gate 2 approved | PASS | 1 |
| [x] | 6 · Assam and Northeast evidence | Parallel research group, optional for demo | PASS | 0 |
| [x] | 7 · [Red flags and exclusions](07-red-flags.csv) | One fresh blind demo check | PASS under demo rule: fresh blind check [07-check-2.md](07-check-2.md) pass; link check [07-check-2b.md](07-check-2b.md) pass, 10 of 11 rows confirmed, E3 quote NOT FOUND but rule backed | 2 |
| [x] | 8 · Legal review and draft consent | Parallel research group, full review optional for demo | PASS | 1 |
| [x] | 9 · [Merge and conflicts](09-conflicts.csv) | Integrate Step 7 only after PASS | PASS ([09-check-1.md](09-check-1.md)), 49 rows ([added rows](09-step7-added.md)), waiting for Gate 3 | 0 |
| [x] | 10 · [Question grid](10-questions.csv) | Gate 3 approved | PASS: [10-check-1.md](10-check-1.md) fail with 3 safety wording gaps, fixed; [10-check-2.md](10-check-2.md) pass | 1 |
| [x] | 11 · [Plain-language rules](11-rules.md) and [synthetic test patients](11-test-patients.csv) | Step 10 passes | PASS: [11-check-1.md](11-check-1.md), 30 of 30 synthetic patients match by script | 0 |

## Approval record

- [x] Gate 1 after Step 0 — User replied “approved” to the brief.
- [x] Gate 2 after Step 1 — User replied “approved”. Scope covers type 2 diabetes risk, blood pressure readings, cardiovascular risk subject to eligibility review, and obesity measurements only. Defer the other six standalone screens.
- [x] Gate 3 after Step 9 — User and doctor review conflicts, cutoffs and red flags. For a demo without a doctor, retain pending clinical decisions. Approved for demo, 2027-01-01, doctor rows pending ([decisions](gate3-decisions.md)).
- [x] Gate 4 after Step 11 — User signs off research. Approved for demo, 2027-01-01. Safer option taken on 11-check-1 notes 1, 2 and 5, each pending doctor; 30 of 30 synthetic patients match after rerun. Owner: "Do not write product code yet." ([decisions](gate4-decisions.md))

Pause at each gate until the user says “approved”. The user also authorized drafting Step 9 alongside Step 7. No product code or real patient data.

## Review protocol

Assign a separate worker per step and a fresh independent checker per submission. Each reads the full runbook and applies its agent rules. Reopen every source and test the deliverable. Log gaps and send only those back for correction. Mark a step BLOCKED on its second FAIL, notify the user and continue independent work where allowed.

At four hours, stop expanding scope. Limit any demo to passed diabetes and blood pressure work using synthetic patients, labelled **draft, not medically reviewed**.

## Assignment log

| Task | Worker | State | Failures |
|---|---|---|---|
| 2 diabetes | diabetes | PASS | 0 |
| 2 blood pressure | bp | PASS | 0 |
| 2 cardiovascular | cvd | PASS | 1 |
| 2 obesity | obesity | PASS | 0 |
| 3 tools | tools_worker | PASS | 1 |
| 4 cutoffs | cutoffs | PASS | 0 |
| 5 lifestyle | diet | PASS | 1 |
| 6 region | region | PASS | 0 |
| 7 safety | safety | PASS under demo rule (07-check-2.md pass; 07-check-2b.md pass, 10 of 11 confirmed, E3 quote NOT FOUND but rule backed) | 2 |
| 8 legal | legal | PASS | 1 |
| 9 merge | merge | PASS (09-check-1.md), 49 rows | 0 |
| 10 questions | questions | PASS (10-check-1.md fail with 3 safety wording gaps, fixed; 10-check-2.md pass) | 1 |
| 11 rules and test patients | rules | PASS (11-check-1.md, 30 of 30 synthetic patients match by script) | 0 |
| Gate 4 | user | Approved for demo, 3 safer picks pending doctor ([gate4-decisions.md](gate4-decisions.md)) | 0 |

## Demo override and rechecks

User authorized a retry after [A](07-check-1a.md) and [B](07-check-1b.md) failed the [original](07-red-flags-v1.csv). Both failures stay in the historical count. One fresh checker reviews the complete revision without prior reports. If it fails, stop immediately and present gaps. Step 9 may incorporate safety only after a pass.

For demo review, fail only on a safety gap or an incorrect or unsourced number or medical rule. Log everything else as a note. Label demo work **draft, not medically reviewed**. Only invented test patients are permitted, each tagged **synthetic**, never used as evidence or training data. Never invent medical facts.

Before any real patient use, restore the entire runbook, require both independent safety checks, recheck every item passed with a note and obtain clinical review. [Recheck register](demo-rechecks.md).


Synthetic demo revision demo.2 - 158 tests passed. See ../app/ROADMAP.md for remaining clinical review, ingestion, privacy and generation gates. No real patient clearance.
