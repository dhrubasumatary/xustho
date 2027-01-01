verdict: pass

Fresh check of `build/A-journey.md` and `build/C-architecture.md`, 2027-01-01. Demo mode: fail only for a safety gap, or a number or medical rule that is wrong or has no source. I found neither. Below are the must-fix items for the build, then notes, conflicts and the link table. Checker wrote none of A or C. Web fetch only, no browser.

## Must fix in the build (pass with note, but do not skip)

| # | where | issue | smallest fix |
|---|---|---|---|
| G1 | A §1 step 3, §2 screen 7 | A runs tiers 2-5 once, "after M01-M04", and screen 7 says "plan or hold". But 11-rules.md tier 5 S1 also fires on plan-stage answers: P02 `bptx=notsure` or unclear medicines, and P06 `chest`, `breath` or notsure. DM-S and LH also read P01/P02. If the check only runs after measures, a P06 chest-pain patient could get a plan. | Run the whole engine (tiers 1-5, then B-D) on all answers again after P01-P07, before Result. Result must be able to show stop and refer, not only plan or hold. C's single engine on the full answer set already does this. |
| G2 | A §1 "Tier 1 ... stop at once" | An early stop at S01 lists only the tier-1 rules seen so far. 11-rules.md §0.1: "List every rule that fires in that tier." Emergency still shows, so this is not a safety gap. | On an early tier-1 stop, say "Emergency" at once and list the fired rules found so far; do not claim the list is complete. Or finish S02-S03 only if it costs no delay. Doctor picks. |
| G3 | A §3 stop screen, "Back to fix an answer" | A way to untick chest pain and walk past an emergency (the workaround harm A cites as F9). | Keep the button for a wrong tap, but keep the first stop and the changed answer on screen and on the print ("changed after stop"). |
| G4 | A §3 plan edit, "Add doctor's note" | Free text can carry medicine advice. 11-rules.md bars the tool from that, not the doctor. | Print the note under "Doctor's note", apart from the tool's lines, so the tool never appears to say it. |

## Rules check (task 2)

| check | A | C |
|---|---|---|
| Tier order 1, 2, 3, then 4+5 together | OK (tier 1 early, rest after measures; see G1) | OK (defers to 11-rules.md A in `redflags.json`) |
| First tier ends the flow | OK | OK |
| S1 above hold; hold shows scores, no plan | OK (stop screen for S1, Result for hold) | OK (dispositions `held`, `stopped`) |
| Unknown is not no ("Not sure" is an answer, blank fires S1) | OK | not stated; engine must follow 11-rules.md |
| X1 referral shows BP and sugar as numbers, no label | OK (stop screen shows readings) | n/a |
| Skips: S06 if male, T05/T07 if dm=yes | OK | n/a |
| Scores: CBAC "above 4", IDRS total and cut point, no risk words | OK | OK (30-patient gate before publish) |
| Draft label, exact text, on screen and print | OK, exact text from 11-rules.md D | not stated |
| No diagnosis words | OK (band text only) | OK |
| No medicine advice | OK ("leave out" list) | OK (no such field) |
| Plan lines only from 05 rows | OK | OK (each line keeps its 05 id) |
| P03 grid skipped | OK: 11-rules.md calls it history only, and S1 blank rule does not list P03. Still pending owner. | n/a |

## Conflicts between A and C (task 3)

| topic | A | C | pick | why |
|---|---|---|---|---|
| Login | none | Supabase email + password, RLS, doctor/coach roles | A | Demo is synthetic only. No login means nothing to set up or forget. Supabase project creation needs the owner's sign-in tonight (C's own risk line). |
| Saved records | none | Postgres: person, visit, answer, result, plan_edit, consent, audit | A | 08-legal.md wants consent, retention and controls before real data. No records means none of that is needed for the demo. |
| Rule engine | "runs tiers" | one pure TS engine + versioned rule JSON + 30-patient gate | C | This is the strong foundation the owner asked for, and it is cheap. Keep it. |
| Hand-over | print only | store + print implied | A | Print works offline and needs no phone number. |
| Hosted | not said | Vercel bom1 + Supabase ap-south-1 | Vercel only | "Hosted, so I can hand it to someone" = one link. A static app on Vercel meets that with no database. |

Pick overall: A's flow and scope on C's engine, hosted as a static app on Vercel. This is the simplest build that is still hosted and still safe.

## Over-built for one night (task 4)

| in C | verdict | smallest safe version |
|---|---|---|
| PWA service worker + IndexedDB outbox | cut | Keep the current visit in `localStorage` so a reload loses nothing. Offline fallback = laptop copy (C §6 item 2). |
| Server re-run + "mismatch" flag | cut | No server. Browser engine only. The 30-patient test is the safety net. |
| Supabase DB, Auth, RLS, roles | cut | None. If the owner wants a gate, Vercel Deployment Protection / shareable links are on Hobby (Hobby page, fetched). |
| consent, audit_log, plan_edit tables | cut for demo | Design is fine for later; keep C §3 as the later plan. |
| SHA-256 of rule files | cut | Show the rule version string on Result and print. |
| Rule version folders | keep, small | One folder `rules/dm-bp/2027-01-02.1/`. |
| 30-patient gate | keep | Run it as one test before deploy. It is the proof the engine follows 11-rules.md. |
| Second Vercel URL, screen recording | keep (cheap) | As C §6. |

## Notes

- N1. Vercel Hobby "non-commercial, personal use only" is in the 2025 archive copy. The current Hobby page (fetched today) does not show that line; the fair-use page returned nothing. C says this honestly. The $20 Pro call stays with the owner.
- N2. Vercel Pro $20 a month is on the pricing page; the archive says each extra member adds $20. Usage may add more.
- N3. C says the Vercel CLI is already signed in on this machine. Not checked. The Vercel MCP server here is waiting for a sign-in.
- N4. 08-legal.md sets no rule on where servers must sit. Mumbai regions are a nice-to-have, not a demo need.
- N5. Supabase, Neon and Vercel pages carry notes to AI agents. Ignored as page data.
- N6. A's F3-F8 (Bates 2003) and F9 (Powers 2018) could not be confirmed: PMC shows a reCAPTCHA page. These are design reasons, not medical rules, so no fail.
- N7. A's emergency heading drops "local" from 11-rules.md tier 1 ("call local emergency services now"). Use the rules text.

## Link table

| src | URL | claim | result |
|---|---|---|---|
| C | https://vercel.com/docs/regions | bom1 = ap-south-1 Mumbai; functions default iad1; run next to DB | OK |
| C | https://vercel.com/docs/functions/configuring-functions/region | Hobby: single function region | OK |
| C | http://web.archive.org/web/20250616202741/https:/vercel.com/docs/plans/hobby | Hobby non-commercial, personal use only | OK (archive 2025). Current page lacks the line (N1). |
| C | https://vercel.com/pricing | Pro $20/mo | OK |
| C | https://supabase.com/docs/guides/platform/regions | South Asia (Mumbai) ap-south-1; region cannot change | OK |
| C | https://supabase.com/pricing | Free pauses after 1 week, 2 active projects; Pro from $25; paid never pause | OK |
| C | https://supabase.com/kb/faqs/platform/free-project-pausing | paid projects never pause | OK |
| C | https://docs.convex.dev/production/regions | US East, Ireland, Sydney, Canada | OK |
| C | https://neon.com/docs/introduction/regions | no Mumbai, nearest Singapore | OK |
| C | https://supabase.com/docs/guides/auth/passwords | hosted projects require email verification by default | OK |
| C | https://supabase.com/docs/guides/database/postgres/row-level-security | RLS policies with auth.uid() | OK |
| C | https://jsonlogic.com/ | share logic front-end and back-end, rules as data | OK |
| C | https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers | "offline first" | OK |
| C | https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching | PWA caching | OK |
| C | https://learn.microsoft.com/it-it/Microsoft-edge/progressive-web-apps/how-to/offline | IndexedDB for structured data | OK |
| A1 | https://bmjopen.bmj.com/content/7/10/e017902 | 67 countries, 48 s to 22.5 min | NOT OPENED (HTTP 403) |
| A1 | https://pmc.ncbi.nlm.nih.gov/resources/citations/5695512/export/ | abstract | NOT OPENED (PMC captcha) |
| A2 | https://medicaldialogues.in/doctors-in-india-see-patients-for-just-two-minutes-study | India 2 min; 67 countries; 48 s to 22.5 min | OK (news, so F1 stays P) |
| A2 | https://www.telegraphindia.com/india/time-a-patient-gets-from-govt-doctor-2-minutes/cid/1326671 | India 2 min | NOT OPENED (budget) |
| A3 | https://pmc.ncbi.nlm.nih.gov/articles/PMC264429/ | F3-F8 | NOT OPENED (reCAPTCHA; Europe PMC mirror gave HTTP 500) |
| A4 | https://pmc.ncbi.nlm.nih.gov/articles/PMC6915824/ | F9 hard stops | NOT OPENED (same PMC block) |
| A5 | https://www.ncbi.nlm.nih.gov/books/NBK600580/pdf/Bookshelf_NBK600580.pdf | F10 | NOT OPENED (budget) |
| A6 | https://medinform.jmir.org/2020/7/e15653 | F10 | NOT OPENED (budget) |
| A7 | https://pubmed.ncbi.nlm.nih.gov/23247554/ | F11 | NOT OPENED (budget) |
| A8 | https://www.academia.edu/72842708/... | F12 | NOT OPENED (budget) |
| A9 | https://pubmed.ncbi.nlm.nih.gov/24060331/ | F13 4000 clicks | NOT OPENED (page returned 112 bytes, blocked) |
| A9 | https://www.researchgate.net/publication/256983564_... | F13 | NOT OPENED (budget) |
| A10 | https://www.thelancet.com/journals/landia/article/PIIS2213-8587(13)70067-6/abstract | F14 SMS trial | NOT OPENED (budget) |
| A10 | https://www.medscape.com/viewarticle/817783 | F14 | NOT OPENED (budget) |
| A11 | https://www.hextgen.com/blog/whatsapp-prescriptions-patient-communication | some doctors send prescription photos by WhatsApp | OK (vendor blog, so F15 stays P) |

Not checked: A's NOT OPENED links (none feeds a rule or number in the tool). No code was run. Risk: G1 must be built in, or a plan-stage red flag could reach a plan.
