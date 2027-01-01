verdict: pass

Fresh check of D-data-safety.md against 08-legal.md and C-architecture.md. Date 2027-01-01. Web fetch only, one page at a time, no browser. Demo mode rules used.

## Gaps (fail items)

None. No legal date, number or duty in D is wrong. Each legal claim has a source. The demo list has no data-safety gap while only synthetic patients are used.

## Notes (pass, fix before real patients unless marked)

Demo list (part 1):
1. Enough for a synthetic-only demo, and not too much for one night. It has 7 light items and no heavy ones.
2. Demo fix: "Load only rows from 11-test-patients.csv" should also mean no add-person form. If one exists, put a fixed banner on it: "Test patients only. Do not enter a real person." The is_synthetic flag cannot stop someone typing a real person. If that happens, treat it as a safety gap.

Before-real list (part 3). These controls are named by the law or 08-legal.md and are missing or thin in D:
3. Rights to access, correct, erase and nominate (DPDP s.11, 12, 14). 08-legal.md source A lists §§11-14, and its notice draft promises them. D covers only withdrawal and grievance. Add an access/correct/erase/nominate route and a record of each request.
4. Notice and consent request readable in English or an Eighth Schedule language (DPDP s.5(3), s.6(3)). 08-legal.md Q4 raises languages. Not in D.
5. Keep data accurate and complete when it drives a decision about the person (DPDP s.8(3)). Risk scores do drive decisions. Not in D.
6. 2011 rule 6: share with a third party only with prior permission. Source S in 08-legal.md has "prior permission". D covers processor contracts but not this rule.
7. 2011 rule 8 needs a written security programme and policies first. ISO 27001 or an approved code, audited each year, only counts as proof of meeting it. D reads it as just "ISO or code". DPDP Rules r.6(1)(g) (technical and organisational measures) is also not listed. Add "written security policy".
8. CERT-In: clocks synced to NIC/NPL time and a CERT-In point of contact (Annexure II). D has the 6 h report and 180-day logs but not these. Whether CERT-In applies is already lawyer Q4.
9. 2011 rule 4 (publish a privacy policy) and the rule 5 grievance officer: 08-legal.md cites rules 3, 5 and 6 only. Rule 4 text was NOT OPENED in this check. Confirm it with counsel.
10. The CDSCO device class (08-legal.md) is a before-real gate too. D rightly leaves it to 08-legal.md, and C lists it under "Not in version 1". No change needed.

Wording and citations:
11. Withdrawal row: "as easy as agreeing" is DPDP s.6(4), and "stop use, tell processor" is s.6(6). s.8(7) covers erase only. Add s.6(4) and s.6(6).
12. C gap 6 (Supabase Free backups NOT FOUND) is now answered. Supabase backs up only Pro, Team and Enterprise plans. Free projects are told to export data themselves with the CLI. This does not matter for the demo.
13. Rule 8(3) on dpdpa.in points to the "Seventh Schedule", with an editor note saying it should be the Third. The official PDF was not read, so the meaning of the one-year keep is unchanged. It is already lawyer Q3.
14. The MCI 2002 r.1.3.1 3-year rule is for indoor patients, as D says. A newer NMC rule was not checked (same as D's own list).
15. D's "Where C falls short" items match C. C's audit_log has no read logging and is not marked append only. plan_edit is. person_link has one consent_id. Two-step login and timeout are "Later".
16. The Supabase backups page had a note addressed to AI agents. It was ignored as page data.

## Link table

Official means a government site. dpdpa.in and dpdpa.com are unofficial copies. The official MeitY Rules PDF could not be read (PDF type refused). So Rules wording was checked on dpdpa.in and on nexapp, which quotes the gazette.

| Claim in D | URL used | Official? | Result |
|---|---|---|---|
| Rule 6(1)(a)-(f) safeguards, 1-yr logs | [dpdpa.in Rule 6](https://www.dpdpa.in/dpdpa_rules_2025/Rule_6.htm) | no | OK |
| Rule 7: person without delay, Board 72 h | [dpdpa.in Rule 7](https://www.dpdpa.in/dpdpa_rules_2025/Rule_7.htm) | no | OK |
| Rule 8(3) keep 1 yr; Third Schedule not health | [dpdpa.in Rule 8](https://www.dpdpa.in/dpdpa_rules_2025/Rule_8.htm) | no | OK |
| Rule 10 parent consent, adult 18 | [dpdpa.in Rule 10](https://www.dpdpa.in/dpdpa_rules_2025/Rule_10.htm) | no | OK |
| Act s.8(2), 8(6), 8(7), 8(9), 8(10) | [dpdpa.in ch.2](https://dpdpa.in/chapter2.htm) | no | OK |
| Act s.6(4), 6(6) withdraw | [dpdpa.in ch.2](https://dpdpa.in/chapter2.htm) | no | OK (see note 11) |
| Fiduciary duties start 13 May 2027 | [PIB, MeitY](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2336151&lang=1&reg=3) | yes | OK |
| Rules 3, 5-16 start 18 months after 13 Nov 2025 | [nexapp](https://www.nexapp.co.in/blog/dpdp-rules-2025-network/) | no | OK (PARTLY) |
| Official DPDP Rules PDF | [MeitY PDF](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) | yes | NOT OPENED (PDF refused) |
| Act s.16 transfer restriction | [Indian Kanoon s.16](https://indiankanoon.org/doc/172647580/) | no | OK |
| Rule 15 transfer allowed | [dpdpa.com Rule 15](https://www.dpdpa.com/dpdparules/rule15.html) | no | OK (PARTLY) |
| SPDI 2011 r.8 ISO 27001, yearly audit | [Indian Kanoon r.8](https://indiankanoon.org/doc/8636884/) | no | OK (see note 7) |
| CERT-In 6 h, 180-day logs in India | [nhimg](https://nhimg.org/cert-in-directions-2022-guide) | no | OK (PARTLY) |
| CERT-In 6 h | [umaadi](https://umaadi.com/guides/cert-in-6-hour-reporting) | no | OK (PARTLY) |
| CERT-In official directions | [cert-in.org.in](https://www.cert-in.org.in/Directions70B.jsp) | yes | NOT OPENED (page empty to fetch) |
| ABDM voluntary, consent artefacts | [ABDM PDF](https://abdm.gov.in:8081/uploads/privacypolicy_178041845b.pdf) | yes | NOT OPENED (timeout) |
| ABDM sandbox consent detail | kiranma72.github.io | no | NOT OPENED (not legal) |
| MCI 2002 r.1.3.1 indoor 3 yr | [Indian Kanoon](https://indiankanoon.org/doc/39732567/) | no | OK |
| Supabase AES-256 rest, TLS transit | [Supabase security](https://supabase.com/security) | vendor | OK |
| Supabase Pro 7 days, PITR add-on | [Supabase backups](https://supabase.com/docs/guides/platform/backups) | vendor | OK |
| Vercel logs 1 h Hobby, 24 h Pro | [Vercel community](https://community.vercel.com/t/possible-to-get-older-logs-even-on-a-free-plan/3140) | vendor staff | OK (2024 post) |
| Supabase RLS | supabase.com docs | vendor | NOT OPENED (not legal) |

Not checked: the official Rules PDF, the official CERT-In text, the ABDM policy, SPDI rules 4 and 5 text.
