Owner ruling 2027-01-01 19:05 IST supersedes every 'stop', 'hold', 'no automatic plan' and 'out of scope' below: nothing blocks the visit, every question is asked, red flags show as flags only, and a plan is always drafted for the doctor to approve or change.

# A · Doctor journey, flow and screen list

Date: 2027-01-01. Research only. Draft, not medically reviewed. Demo: type 2 diabetes risk and high BP, adults, not pregnant, synthetic test patients only.
Inputs: `10-questions.csv` (28 questions: S01-S10 safety, M01-M04 measures, T01-T07 risk tools, P01-P07 plan), `11-rules.md` (5 tiers), `05-dos-donts.csv`, `00-brief.md`, `build/00-plan-review.md`.
Tags: **V** = verified at the URL, **P** = partly (snippet or news report only), **NF** = NOT FOUND. Lines marked *pick* are design choices, not claims.

## What the research says (short)

| # | finding | tag | src |
|---|---|---|---|
| F1 | Primary care visits in India average about 2 minutes (news reports of the 67-country review; the review's own India number not read). | P | [1][2] |
| F2 | The review covers 67 countries, 48 s (Bangladesh) to 22.5 min (Sweden). | V | [1] |
| F3 | Speed is what users value most; aim for sub-second screen changes. | V | [3] |
| F4 | If a guideline does not fit on one screen, clinicians will not like using it. | V | [3] |
| F5 | Success falls as the number of extra data items asked rises. | V | [3] |
| F6 | Doctors resist "stop" with no alternative; give a next action. | V | [3] |
| F7 | Accepted best when the computer suggests and acts only after the human approves ("level 5"). | V | [3] |
| F8 | Too many low-value prompts make clinicians miss important ones. | V | [3] |
| F9 | Hard stops often work, but can cause workaround and delay to care. | V | [4] |
| F10 | Alert overrides are common; alert fatigue is a known harm. | P | [5][6] |
| F11 | Patients stop talking when the doctor's gaze turns to the computer. | P | [7] |
| F12 | A large flat screen the patient can see helps eye contact. | P | [8] |
| F13 | Charting can take about 4000 clicks in a 10-hour ED shift. | P | [9] |
| F14 | Text messages on diet and activity cut diabetes onset in Indian men at high risk (RCT). | P | [10] |
| F15 | Some doctors already send prescriptions by WhatsApp, as a photo of the paper. | P | [11] |
| F16 | Who types in an Indian OPD (doctor, assistant, nurse), and which device. | NF | |
| F17 | How doctors tap one-handed while keeping eyes on the patient. | NF | |
| F18 | How long the 28 questions take in a real visit. | NF | |

So: F1 says time is very short. The flow must skip all it can, and stop fast when unsafe.

## 1. The doctor's goal in each moment

| step | moment | doctor's goal | tool does |
|---|---|---|---|
| 1 | Patient sits down | Start fast | One tap "New patient". Name and age only. |
| 2 | Safety (S01-S10) | "Is this person safe to plan for today?" | Reads each question aloud-ready. Checks tier 1 after each tap. |
| 3 | Measures (M01-M04) | Enter BP, height, weight, waist, sugar | Number pads. BMI worked out. Runs tiers 1-5. |
| 4 | Stop (any time a tier fires) | Act now, not read | Stop screen (section 3). |
| 5 | Risk (T01-T07) | Finish the scores | Only questions the rules need (T05, T07 skipped if S08 dm = yes). |
| 6 | Plan inputs (P01-P07) | Learn what fits this life | Food, work hours, limits. |
| 7 | Result | "What is the risk, and why?" | CBAC, IDRS totals, BP and sugar bands, flags, exactly as `11-rules.md`. |
| 8 | Plan | Check and own the plan | Draft lines from 05 rows; keep, remove, edit. |
| 9 | Approve | Sign it | One "Approve" tap. |
| 10 | Hand over | Patient leaves with it | Print one page. |

*Pick:* order is safety first, then measures, so an unsafe patient stops before any scoring (`11-rules.md` section 0). Tier 1 rules that need no BP (E1-E3, E7-E9) stop at once. E4-E6 and tiers 2-5 run after M01-M04.
*Pick:* the doctor asks in his own words. The screen shows the question text (so nothing is missed) and big answer buttons low on the screen. He looks up at the patient between taps (F11). Nothing needs typing except numbers and P04 local foods.

## 2. Screen list

Always on every screen: a thin strip with patient name, age, sex and step (e.g. "Safety 3 of 10"), plus "Back". Every tap saves at once (*pick*: nothing is lost on back, reload or a dropped network).

| # | screen | on it | one main action | must never lose |
|---|---|---|---|---|
| 0 | Start | "New patient" button. Demo only: list of synthetic test patients (tagged synthetic). | New patient | nothing yet |
| 1 | Patient | Name (or initials), age (S04), sex (S05) | Next | typed name and age |
| 2 | Safety | One question per screen, S01-S10. S01-S03 are tick lists with "None" and "Not sure". Skips by rule (S06 if male). | Tap an answer (auto next) | every tick; "Not sure" is an answer, not blank |
| 3 | Measures | M01 two BP readings, M02 height and weight (BMI shown), M03 waist, M04 sugar with type (random, fasting, HbA1c) or "None" | Next (runs checks) | both BP readings; units |
| 4 | Stop | See section 3. | Do the shown action | which rules fired, and the readings |
| 5 | Risk questions | T01-T07, one per screen, only those needed | Tap an answer | answers |
| 6 | Plan questions | P01-P07. P04 has a short free-text list for local foods. | Tap an answer | answers, local food list |
| 7 | Result | Disposition (plan or hold). CBAC total and "above 4" or not. IDRS total and cut point. BP band text. Sugar text. Flags. Each line has "why" (the rule id and answers behind it). | Go to plan (or Print referral if hold) | the numbers, shown as the tools print them |
| 8 | Plan draft | Header label. Lines grouped: Food, Move, Salt, Timing. Each line: Keep (default), Remove, Edit. "Add doctor's note". | Approve | every edit; removed lines can be brought back |
| 9 | Print | One-page patient copy preview | Print | approved plan text |

*Pick:* one question per screen with auto-advance keeps each screen to one look (F4) and fewest taps (F13). The tick-list questions (S01-S03, P01, P06) need a "Done" tap.
*Pick:* the result screen shows no colour scale words beyond the rule text ("Below 140/90 today"), no diagnosis words (`00-brief.md`).

## 3. Key screens in detail

### Red-flag stop screen

- Comes up the moment a tier fires. Full screen. No plan, no scores shown (tiers 1-3 and S1). Hold (tier 4) goes to Result with scores but no plan.
- Top line, one of: **Emergency: call emergency services now** (tier 1) · **Urgent: refer now** (tier 2) · **Out of scope: refer** (tier 3) · **Stop and refer** (S1). Wording from the `then` column of `11-rules.md`. A hold is not this screen: the Result screen shows "Hold: no plan, refer" with the hold rules and a Print referral button.
- Below: the reason in plain words, every rule in that tier that fired (e.g. "Chest pain ticked · E1"), and the BP and sugar readings as numbers.
- Actions (F6, give an alternative): **Print referral** (main), **Back to fix an answer** (for a wrong tap only). *Pick:* no "continue to plan anyway" in v1. It is a hard stop; F9 says keep it quick so it never delays care, so it is one screen and one tap.
- This is the only interrupting alert in the tool (F8, F10). Nothing else pops up.

### "Draft, not medically reviewed" label

- Exact text from `11-rules.md` section D: **"Draft, not medically reviewed. For your coach or doctor to check."**
- Shown at the top of the Plan screen and the top of the printed page. Never hidden, never scrolled away on the Plan screen.
- After approve, the print adds "Approved by Dr ____ on (date)". *Pick, pending owner:* the draft label stays on the print too, because the rules say every plan carries it.

### How the doctor edits and approves

- Every line starts as Keep. Tap a line to Remove or Edit. Removed lines go grey with "Undo", not deleted.
- Edit opens the line text to change. An edited line is marked "changed by doctor". *Pick:* the tool's own lines only ever come from 05 rows; the doctor's new words are his, labelled as his note.
- "Why" on a line shows its 05 row id and the answer that triggered it (doctor only, not printed).
- One **Approve** button at the bottom. Before approve, Print is off. This matches F7: the tool suggests, the doctor approves.

### How the plan reaches the patient: print (demo pick)

*Pick:* **one printed page** (browser print, which also gives "Save as PDF").
Reasons:
1. Works with no internet (plan review item 16).
2. Needs no phone number, so no extra personal data (see `08-legal.md`).
3. No WhatsApp Business setup or message approval before tomorrow.
4. The patient leaves holding it; the doctor can point at lines while talking.

WhatsApp is the best next step after the demo: messages on diet and activity have trial support in India (F14), and some doctors already share prescriptions that way (F15).

## 4. Leave out of version 1

| leave out | why |
|---|---|
| Login, many users, clinics | Demo is one doctor, one device. |
| Saved patient records and history | Synthetic only; less data to protect (`08-legal.md`). |
| WhatsApp or SMS send | Needs numbers and setup; print covers the demo. |
| Any pop-up other than the stop screen | Alert fatigue (F8, F10). |
| "Continue anyway" past a red flag | Rules say stop (`11-rules.md` 0). |
| Medicine advice of any kind | Tool never changes a medicine (`11-rules.md`). |
| Free-text AI plan writing | Plan lines only from 05 rows. |
| Other conditions (CVD, obesity charts) | Not in demo scope. |
| Languages other than English, voice input | Not researched here; adds build time. |
| Staff pre-filling measures on a second device | Good later (M01-M03 say "measured by staff"), but needs two roles. |
| P03 diet grid | *Pick, pending owner:* it feeds no score or rule (`11-rules.md` A codes, "history only"). Skipping it saves time (F1, F5). |
| Follow-up reminders, charts over time | Not needed to show risk and plan once. |

Not checked: F16-F18 (NF). No doctor tried this flow; the time per patient is unknown.

## 5. Sources

1. Irving G et al. BMJ Open 2017, 67-country review: https://bmjopen.bmj.com/content/7/10/e017902 and abstract https://pmc.ncbi.nlm.nih.gov/resources/citations/5695512/export/
2. News on the India 2-minute figure: https://medicaldialogues.in/doctors-in-india-see-patients-for-just-two-minutes-study · https://www.telegraphindia.com/india/time-a-patient-gets-from-govt-doctor-2-minutes/cid/1326671
3. Bates DW et al. Ten Commandments for Effective CDS, JAMIA 2003: https://pmc.ncbi.nlm.nih.gov/articles/PMC264429/
4. Powers EM et al. Hard-stop alerts, systematic review, JAMIA 2018: https://pmc.ncbi.nlm.nih.gov/articles/PMC6915824/
5. AHRQ Making Healthcare Safer IV, CDS rapid review: https://www.ncbi.nlm.nih.gov/books/NBK600580/pdf/Bookshelf_NBK600580.pdf (snippet only)
6. Poly TN et al. Overridden alerts review, JMIR Med Inform 2020: https://medinform.jmir.org/2020/7/e15653 (snippet only)
7. Desktop computer in rheumatology consults: https://pubmed.ncbi.nlm.nih.gov/23247554/ (abstract snippet)
8. Device design and patient-centred communication, HICSS 2018: https://www.academia.edu/72842708/The_Impact_of_Computing_Device_Design_on_Patient_Centered_Communication_An_Experimental_Study (snippet only)
9. Hill RG et al. 4000 clicks, Am J Emerg Med 2013: https://pubmed.ncbi.nlm.nih.gov/24060331/ · https://www.researchgate.net/publication/256983564_4000_Clicks_A_Productivity_Analysis_of_Electronic_Medical_Records_in_a_Community_Hospital_ED (snippet)
10. Ramachandran A et al. Lancet Diabetes Endocrinol 2013, SMS trial: https://www.thelancet.com/journals/landia/article/PIIS2213-8587(13)70067-6/abstract · https://www.medscape.com/viewarticle/817783 (snippets)
11. WhatsApp prescriptions (vendor blog): https://www.hextgen.com/blog/whatsapp-prescriptions-patient-communication (snippet only)
