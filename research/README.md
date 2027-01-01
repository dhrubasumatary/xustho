# Research

This folder is the source material the rules in `../rules/` were built from. It is a read-only copy of the research as it was signed off for the demo on 2027-01-01. Files here are not edited in this repo.

**Draft, not medically reviewed.** Gates 3 and 4 were approved for the demo only. Rows marked "pending doctor" are still pending: no doctor has reviewed them yet. All test patients are synthetic.

Two PDFs used in step 8 (the 2011 notifications and the DPDP Act 2023) are left out because they are third-party documents. `08-legal.md` links to the official sources.

## How the research was done

`runbook.md` is the method. Each step had its own worker, and a fresh checker reopened every source and ran the step's pass test. A step that failed was fixed and checked again. The owner approved at four gates. `status.md` is the board with every result; `reviews.md` is the review log.

Rules every step followed: every fact has a link, the exact line, the publisher and the year; a fact not found is written NOT FOUND; Indian sources come first, then WHO, then US sources.

Naming: `NN-*.csv` or `NN-*.md` is the result of step NN. `NN-check-*.md` is a checker's report on it. A file ending in `-v1` is an earlier version that failed a check; the file without `-v1` is the final one.

## Steps

| Step | Final file | What it holds |
| --- | --- | --- |
| 0 Brief | `00-brief.md` | What the tool is: it suggests, the doctor decides. Adults, not pregnant. |
| 1 Condition map | `01-conditions.csv` | Ten lifestyle conditions, each included or left out for version 1, with sources. |
| 2 Risk factors | `02-risk-diabetes.csv`, `02-risk-bp.csv`, `02-risk-cvd.csv`, `02-risk-obesity.csv` | Risk factors per condition, asked or measured. |
| 3 Screening tools | `03-tools.md` | CBAC, Indian Diabetes Risk Score, WHO heart risk charts: questions, scoring, validation. |
| 4 Cutoffs | `04-cutoffs.csv` | BMI, waist, blood pressure, sugar, cholesterol numbers, Indian and global. |
| 5 Diet and activity | `05-dos-donts.csv`, `05-dos-donts-add.csv` | Sourced do's and don'ts, and what makes a plan personal. |
| 6 Assam and Northeast | `06-region.md` | Regional food, tamul, tobacco, alcohol and disease-rate evidence. Not used by the demo. |
| 7 Red flags | `07-red-flags.csv` | Symptoms and readings that need a doctor now, and who should not get an automatic plan. |
| 8 Legal | `08-legal.md` | Medical device software guidance, data law dates, draft consent, questions for a lawyer. |
| 9 Merge and conflicts | `09-conflicts.csv`, `09-step7-added.md` | Where sources disagree, and the pick for each. |
| 10 Question set | `10-questions.csv` | The questions the app asks, mapped to conditions and plan inputs. |
| 11 Rules and test patients | `11-rules.md`, `11-test-patients.csv` | Plain if-then rules, plan templates and 30 synthetic patients with expected results. |

Gate records: `gate3-ready.md`, `gate3-decisions.md`, `gate4-ready.md`, `gate4-decisions.md`. Audits: `nf-audit.md` (NOT FOUND items), `demo-rechecks.md` (items that passed with a note and must be rechecked before real patients).

An owner ruling on 2027-01-01 19:05 IST sits at the top of several files. It replaces every "stop", "hold" and "out of scope" in them: red flags now show as flags only, and a plan is always drafted for the doctor.

## build/

Product research done after the runbook, before code: `A-journey.md` (the visit flow), `B-look.md` (screens), `C-architecture.md` (stack and hosting options), `D-data-safety.md` (patient data controls), `F-build-plan.md` (the demo build plan), with their checks (`check-*.md`) and `00-plan-review.md`.

## From research to code

| Research | Used in |
| --- | --- |
| `10-questions.csv` | `rules/dm-bp/<version>/questions.json` |
| `03-tools.md`, `04-cutoffs.csv`, `09-conflicts.csv` | `bands.json`, `scores.json` |
| `07-red-flags.csv` | `redflags.json` |
| `05-dos-donts.csv` | `plan.json` |
| `11-test-patients.csv` | `tests/fixtures/11-test-patients.csv` |

Each rule entry has a `source` or `source_rows` field, such as `"07 E1 (WHO 2025)"` or `"05 P6"`. It means row E1 of step 7 or row P6 of step 5.

The last line of `status.md` points to `../app/ROADMAP.md`, a path from the original folder layout. The roadmap in this repo is `../docs/ROADMAP.md`.
