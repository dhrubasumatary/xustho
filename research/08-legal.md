# India legal review for the adult lifestyle tool

**Research only. Use fictional cases.** The [approved brief](00-brief.md) says “The doctor or coach decides which suggestions to use. The tool never diagnoses a condition.” It specifies “Version 1 covers adults only and excludes pregnancy.” The [condition map](01-conditions.csv) marks “Type 2 diabetes”, “High blood pressure”, “Heart disease” and “Obesity” for inclusion. Both are project inputs, publisher and year NOT FOUND. The analysis assumes standalone software, manually supplied readings, future cardiovascular risk only, and human review of draft plans.

## Medical device assessment

**Likely medical device software. Plan for Class B with clinician support and investigate Class C before allowing independent coach use or urgent triage.** This is a working estimate. A CDSCO ruling specific to this product was NOT FOUND.

The final circular date is confirmed. The [runbook](runbook.md) overstates the certainty of prediction. Prevention is listed, while prediction can qualify depending on intended use. Estimating disease risk and selecting who needs assessment make a general fitness interpretation doubtful even with a human decision-maker. [M]

| Intended use to test with counsel | Application of CDSCO §7.1, Table 2 [M] |
|---|---|
| Review diabetes and cardiovascular risk, raised pressure, BMI and waist to guide further assessment | Assume a serious situation with time for professional review. Predicting risk to guide next steps can drive clinical management. Serious × drive gives B. |
| Coach acting without specialist support, or time-critical referral alerts | CDSCO allows a serious situation to be treated as critical for unsupported non-clinical users. Critical × drive gives C. Determine separately whether urgent alerts actually direct triage. |
| Immediate disease screening as a stated purpose | Reassess under treatment or diagnosis. Serious × diagnosis gives C and critical × diagnosis gives D. Avoid promising detection. |

## Privacy transition

- **Before 13 May 2027** apply the 2011 safeguards as a planning baseline for covered organisations. They specifically cover health conditions and medical histories. For direct collection plan for written or electronic consent, named recipients, retention limits and controls on disclosure. The ministry distinguishes direct service from handling data under contract for another legal entity. Rules 5 and 6 may differ by role. [S, P]
- **From 13 May 2027 as scheduled** the main Digital Personal Data Protection Act duties and rights phase in. The Gazette specifies an 18-month interval and MeitY confirms the calendar date. Section 44(2) also removes IT Act §43A, a basis for the 2011 rules. An express blanket expiry of every 2011 obligation on that date was NOT FOUND. Confirm savings and continuing duties before changing controls. [N, T, A, S]
- A separate sensitive health category was NOT FOUND in the DPDP Act definitions. Identifiable health information still fits the general definition. The Act mentions health in specific emergency and public health contexts. Do not assume routine coaching qualifies. Prepare a standalone itemised notice, affirmative choice and easy withdrawal under the phased rules. [A, R]

## Proposed consent notice for review

Draft only. Replace brackets, verify promises and remove unused fields before considering real use. Operator details, retention period and live contact routes are NOT FOUND in the brief. [S, P, A, R]

> **Your choice about using your information**
>
> [Collector name and address] asks to collect your age, sex, pregnancy eligibility answer, family history without relatives’ names, smoking status, height, weight, waist, blood pressure, activity, health conditions and medicines to check whether this review is suitable, estimate diabetes and heart risk, and flag readings for review. We use your food preferences, work and sleep schedule and physical limits to tailor draft food and activity suggestions.
>
> [Named doctor or coach and role] will review the results and decide what to suggest. The tool cannot diagnose you. [Storage provider and address] will keep your answers and results for [period and reason], then delete them unless the law requires longer storage. [List other recipients, what they receive and why.] We will not link family accounts or use your answers for marketing or model training.
>
> You can decline. We then cannot prepare this personalised review. You can withdraw as easily as you agree at [withdrawal link] or by writing to [email]. Withdrawal stops future consent-based use and does not undo past lawful use. To access, correct or request deletion of your information, nominate someone to act if you die or become incapacitated or raise a grievance, use [rights link] or contact [name, email and phone]. If unresolved after using this process, you can complain to the Data Protection Board of India at [complaint route when applicable].
>
> ☐ I agree to the collection and use described above for this review.  
> ☐ I decline.

**Later only.** The [runbook](runbook.md) requires “Each adult must consent, and nobody sees another person’s health details without permission.” Publisher and year NOT FOUND. Keep linkage off by default. Obtain separate permission from each adult for each direction of sharing, identify the fields and recipient, allow unlinking and stop future sharing on withdrawal. Do not infer permission from a reported family history.

## Questions for Indian counsel

1. How do the MDR First Schedule and CDSCO Table 2 apply to each function and the combined product? What supervision may a coach provide and what claims or alerts alter the class?
2. Which test or demonstration permissions, licences, clinical evaluation, quality controls and adverse event arrangements are needed before a demo, pilot and launch?
3. Which party contracts with the individual, acts as fiduciary or processor, and handles grievances? Which 2011 duties survive the transition and how should existing permissions be renewed or notified?
4. What records must be retained, where can vendors host them and what security, incident reporting and deletion terms apply? Which languages, accessibility measures and complaint routes should the notice provide?
5. What proof of each adult’s permission is needed for later family links and what must happen to previously shared records after revocation?

## Official evidence

Short exact excerpts follow. Separate quoted fragments identify distinct passages or table cells. Class estimates and draft wording above are proposals.

- **M** · [Central Drugs Standard Control Organisation, 2026, final software guidance](https://www.cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Guidance-document-on-Medical-Device-Software-under-MDR-2017.pdf) · Circular “21 JUL 2026”, “final Guidance”. §§4.9–4.11 “prevention”, “prediction”, “may also be considered”. §7.1 Table 2, pp. 17–19, drive column “Serious” → “B”, “Critical” → “C”, diagnosis column “C”, “D” respectively. Note “without the support”. Drive example “predict risk”.
- **S** · [Ministry of Communications and Information Technology, 2011, G.S.R. 313(E)](https://shillongpolice.gov.in/Indian_Penal_Law_Acts/26_The_%20I.T.Electronic_Service%20_Delivery_Rules.pdf#page=7) · [Shillong Police compilation, PDF pp. 7–10](08-2011-notifications.pdf) · Preamble “section 43A”. Rules 3, 5 and 6 “mental health condition”, “medical records and history”, “obtain consent in writing”, “intended recipients”, “shall not retain”, “prior permission”.
- **P** · [Ministry of Communications via PIB, 2011, clarification](https://www.pib.gov.in/newsite/erelcontent.aspx?lang=2&reg=48&relid=74990) · Contract distinction “under contractual obligation with any legal entity”, “is not subject”, “directly with them”, “is subject to Rules 5 & 6”. Consent “electronic communication”.
- **N** · [MeitY, 2025, G.S.R. 843(E)](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf) · p. 2(c) “eighteen months from the date of publication”, “sections 3 to 5”, “sections 7 to 10”, “sub-section (2) of section 44”.
- **T** · [MeitY via PIB, 2026, implementation schedule](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2336151&lang=1&reg=3) · Closing paragraph “the obligations of Data Fiduciaries”, “scheduled to come into effect on 13 May 2027”.
- **A** · [Government of India, MeitY copy, DPDP Act, 2023](https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf) · [Gazette copy, PDF pp. 2–3, 5–7, 9–10 and 20](08-dpdp-act-2023.pdf) · §§2(t), 6, 7(f–g), 44(2) “individual who is identifiable”, “affirmative action”, “withdraw her consent”, “medical emergency”, “public health”, “section 43A shall be omitted”. §§11–14 “access”, “correction”, “erasure”, “exhaust”, “nominate”.
- **R** · [MeitY, 2025, DPDP Rules](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf?v=20261116134407#page=24) · Rules 1(4), 3 “eighteen months”, “independently of any other information”, “an itemised description”, “specified purpose”, “particular communication link”, “comparable”, “make a complaint to the Board”.

