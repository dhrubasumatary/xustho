# D. Patient data safety controls

Date: 2027-01-01. Research only, no code. Not legal advice. Legal picture (device class, 2011 rules, DPDP dates, consent draft) is in [08-legal.md](../08-legal.md) and is not redone here. Stack is from [C-architecture.md](C-architecture.md): Vercel bom1 + Supabase ap-south-1, email login, row rules per clinic, audit_log, consent table.

Tags: VERIFIED = read on the linked page. PARTLY = only a secondary site or search snippet seen. NOT FOUND = looked, no source.

Source note: DPDP Rules text below was read on dpdpa.in, an unofficial copy. The official MeitY PDF is source R in 08-legal.md; the fetch tool cannot read PDFs, so wording was not re-matched to it.

## 1. Must-haves for the demo (2 Jan 2027, synthetic only)

| Control | What to do | Source / tag |
|---|---|---|
| Synthetic only | Load only rows from 11-test-patients.csv. `is_synthetic = true` on every person row. Block save if false. | Owner demo rule; 08-legal.md "Use fictional cases" |
| Draft label | Every score and plan screen says "Draft for doctor review. Not a diagnosis." | 08-legal.md brief quote "The tool never diagnoses" |
| HTTPS | Vercel serves HTTPS; Supabase encrypts in transit with TLS. Never open the app over plain http (the laptop fallback in C section 6 is http on the hotspot: synthetic data only). | [Supabase security](https://supabase.com/security) VERIFIED (snippet) |
| Login | No public sign-up. 2-3 demo accounts made by hand. Row rules on every table. | C section 5; [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) (cited by C) |
| Demo accounts | Names like `demo-doctor@...`. Strong unique passwords, not in slides. Delete or reset after the demo. | Good practice, no law source |
| No patient data in logs | Server code logs ids and error codes only, never answers, names or scores. | DPDP Rules 6(c) wants access logs, not data in logs ([Rule 6](https://www.dpdpa.in/dpdpa_rules_2025/Rule_6.htm)) VERIFIED; the "no data in logs" rule itself is good practice |
| No analytics | Do not turn on Vercel Web Analytics, Speed Insights or any third-party script. | Good practice, no law source |

Passes in demo mode because data is synthetic. None of this is enough for a real patient.

## 2. Must-haves before any real patient

Timing: 2011 rules are the baseline now; DPDP Act duties and Rules 6-8 start 13 May 2027 (08-legal.md sources N, T; [nexapp, Rule 6 and 7 start](https://www.nexapp.co.in/blog/dpdp-rules-2025-network/) PARTLY). Build to DPDP now so nothing changes in May.

| Control | What it means for the app | Law tie | Tag |
|---|---|---|---|
| Consent | Standalone itemised notice (draft in 08-legal.md), a tick box, store `notice_version`, time, who recorded it. No answers saved before consent. | DPDP Act s.6, Rules r.3 (08-legal.md A, R); 2011 r.5 written or electronic consent (08-legal.md S, P) | VERIFIED via 08-legal.md |
| Withdrawal | One button, as easy as agreeing. On withdraw: stop use, then erase, unless a law says keep. Tell any processor to erase too. | [DPDP Act s.8(7)](https://dpdpa.in/chapter2.htm) | VERIFIED |
| Encryption in transit | TLS everywhere. | DPDP Rules r.6(1)(a) "encryption, obfuscation, masking" ([Rule 6](https://www.dpdpa.in/dpdpa_rules_2025/Rule_6.htm)) | VERIFIED |
| Encryption at rest | Supabase says AES-256 at rest. This only guards the disks; anyone who can query still sees data. | r.6(1)(a); [Supabase security](https://supabase.com/security) | VERIFIED (snippet) |
| Access per clinic and doctor | Row rules per clinic (C has this). Add per-role rules: coach cannot approve or export. Two-step login for doctors and admins. Session timeout on shared tablets. | r.6(1)(b) control access | VERIFIED (rule); per-doctor detail is design |
| Audit log | Log every read, export and change, with who and when. Keep 1 year. Staff cannot edit or delete log rows. | r.6(1)(c) logs and review; r.6(1)(e) keep logs 1 year; [r.8(3)](https://www.dpdpa.in/dpdpa_rules_2025/Rule_8.htm) keep data and logs at least 1 year | VERIFIED |
| India data location | Keep bom1 + ap-south-1. Note: DPDP does not force data to stay in India; government may block named countries. | [DPDP Act s.16](https://indiankanoon.org/doc/172647580/) VERIFIED (snippet); Rule 15 ([dpdpa.com](https://www.dpdpa.com/dpdparules/rule15.html)) PARTLY. CERT-In wants ICT logs kept 180 days in India ([nhimg summary](https://nhimg.org/cert-in-directions-2022-guide)) PARTLY | mixed |
| Retention and delete | Set a period in the notice. Delete on withdraw or when purpose ends. Rule 8 Third Schedule lists only e-commerce, gaming, social media, not health. | [Rule 8](https://www.dpdpa.in/dpdpa_rules_2025/Rule_8.htm) VERIFIED. Outpatient record keep period: NOT FOUND (the 3-year rule in [MCI 2002 r.1.3.1](https://indiankanoon.org/doc/39732567/) is for indoor patients) | mixed |
| Breach steps | Written plan: tell each affected person without delay; tell the Board at once, then a full report within 72 hours. CERT-In: report listed incidents within 6 hours. Name one contact person. | [Rule 7](https://www.dpdpa.in/dpdpa_rules_2025/Rule_7.htm) VERIFIED; DPDP s.8(6), s.8(9) ([chapter 2](https://dpdpa.in/chapter2.htm)) VERIFIED; CERT-In 6 h ([umaadi](https://umaadi.com/guides/cert-in-6-hour-reporting)) PARTLY | mixed |
| Backups | Paid plan. Supabase Pro keeps 7 days of daily backups; PITR is an add-on. Test a restore once. | r.6(1)(d) backups; [Supabase backups](https://supabase.com/docs/guides/platform/backups) | VERIFIED (snippet) |
| Processor contracts | Signed terms with Supabase and Vercel that cover security. | r.6(1)(f); DPDP s.8(2) valid contract | VERIFIED |
| Security audit | 2011 r.8: ISO 27001 or approved code, audited at least once a year. | [SPDI r.8](https://indiankanoon.org/doc/8636884/) | VERIFIED (snippet) |
| Grievance route | Contact and complaint route in the notice. | DPDP s.8(10); 08-legal.md consent draft | VERIFIED |
| ABDM | Not needed unless the app links to ABHA or pulls records. ABDM joining is voluntary. If joined later, follow its consent artefacts (per purpose, expiry, revoke). | [ABDM privacy policy](https://abdm.gov.in:8081/uploads/privacypolicy_178041845b.pdf) VERIFIED (snippet); artefact detail from [unofficial sandbox docs](https://kiranma72.github.io/abdm-docs/3-milestone2/understanding-consents/) PARTLY | mixed |

### Where C falls short

1. audit_log has `action` but does not say it logs reads or exports. Rule 6(c) needs visibility on access. Add reads.
2. No 1-year keep for logs. Supabase Free keeps platform logs 1 day; Vercel runtime logs are kept 1 hour (Hobby) or 1 day (Pro) ([Vercel community](https://community.vercel.com/t/possible-to-get-older-logs-even-on-a-free-plan/3140), PARTLY). So the app must keep its own audit_log 1 year.
3. audit_log is not marked append only. plan_edit is; audit_log should be too.
4. Row rules are per clinic only. Nothing stops a coach in the same clinic reading every patient. Decide if doctor-level limits are needed.
5. No two-step login, session timeout or password reset in version 1 (C lists them as "later"). All are needed before real patients.
6. Free plans: no downloadable backups on Supabase Free is assumed, not checked (NOT FOUND); Pro gives 7 days.
7. Consent table has no "delete done" record and no erase job. Withdrawal must trigger erase and record it.
8. Laptop fallback (C section 6) keeps visits in browser storage on plain http. Fine for synthetic, never for real data.
9. No breach plan, contact person or processor contracts in C.

## 3. Family links: what consent means for data

From 08-legal.md (do not re-argue): off by default, each adult agrees, each direction separately, named fields and recipient, can unlink, withdraw stops future sharing. Design meaning:

- One consent row per direction (A to B and B to A are two rows). C's `person_link.consent_id` holds one id; it needs two.
- Consent names the fields shared (for example "plan only", not "answers").
- Read check runs on every read, not only at link time. Revoked link = no read at once.
- Audit every cross-person read.
- Family history answers never create a link.
- Under-18: DPDP Rules r.10 needs checked consent of a parent who is an adult ([Rule 10](https://www.dpdpa.in/dpdpa_rules_2025/Rule_10.htm)) VERIFIED. Version 1 is adults only, so block any person under 18 in a link.
- What happens to data already shared after revoke: NOT FOUND (08-legal.md Q5).

## 4. Questions for the lawyer

1. Who is the fiduciary: each clinic, us, or both? Are we a processor for clinics? This sets who signs what and who reports a breach.
2. How long must outpatient screening records be kept? Does any rule beat DPDP erase-on-withdraw?
3. Does the 1-year log and data keep in Rule 8(3) apply even after a person withdraws?
4. Do CERT-In directions (6-hour report, 180-day logs in India) apply to us and to each clinic?
5. Is Supabase's and Vercel's standard terms enough as a processor contract under r.6(1)(f)? Is any sub-processor outside India a problem?
6. Do we need ISO 27001 or a yearly audit under 2011 r.8 before the pilot?
7. For family links, what proof of each adult's consent is enough, and what happens to records already shared after unlink?
8. Should we join ABDM, and would that change consent design?

## Not checked

- Official MeitY PDF of the DPDP Rules (fetch tool cannot read PDFs); dpdpa.in copy used.
- CERT-In directions official text; only secondary summaries.
- Supabase Free backup terms; Vercel log limits on the official page.
- Outpatient record retention under current NMC rules.

Skipped or risk: no code or config was tested. Risk: rules text from an unofficial copy.
