# Roadmap

Xustho is a demo today. This page says what works, what must come before any real patient, and where the product is meant to go.

## 1. Now (demo)

- The doctor signs in with a username and password. Each account sees only its own saved visits.
- The doctor holds the tablet and taps the patient's answers.
- One condition pack: type 2 diabetes risk and high blood pressure, adults, not pregnant.
- Scores from the Indian Diabetes Risk Score and the CBAC checklist, and blood pressure and body-size bands.
- Red flags show to the doctor as flags. They never stop the visit.
- Every patient gets a draft diet plan and exercise plan. Each line has a plain reason and a named source.
- The doctor edits or removes lines, adds a note and approves. The patient chart groups approved guidance into diet, exercise and habits. Both new and saved visits support local PDF download and a device share sheet when file sharing is available. Otherwise attach the download manually in WhatsApp or email. The phone simulation sends nothing. A clinician review can be downloaded as text.
- Approved visits are saved online (Convex) and listed in Past visits.
- An offline copy runs from one HTML file with no network and no login.
- Tests run the engine on 30 synthetic patients with known expected results.

Everything is labelled draft, not medically reviewed. Only synthetic patients are used.

## 2. Next (before any real patient)

- **Login and roles:** sign-in works today; next come doctor and coach roles, clinic-level access, account recovery and checked medical credentials.
- **Data hosted in India:** patient data stored in an Indian region.
- **Server-side checks:** the server reruns the rules and checks each approval, so the browser is not trusted alone.
- **Doctor review of pending rows:** a doctor decides every row marked "pending doctor" in the research (see `research/gate3-decisions.md` and `research/gate4-decisions.md`).
- **Full research recheck:** every item that passed with a note in demo mode is rechecked under the full runbook (`research/demo-rechecks.md`).
- **Consent and privacy under India's data law:** consent notice, who may see what, how long data is kept and how it is deleted (starting points in `research/08-legal.md`).

## 3. Later (the product vision)

- **More lifestyle conditions:** obesity and heart risk were researched in steps 2 to 4; high cholesterol, fatty liver, PCOS, thyroid, sleep and stress were mapped in step 1 (`research/01-conditions.csv`). Each becomes its own rule pack next to `rules/dm-bp/`.
- **Other clinics and coaches:** one app serving many clinics, each with its own doctors, coaches and patients.
- **Family members:** link a family so family history carries across, with each adult's consent. Nobody sees another person's health details without permission.
- **Voice input:** the doctor speaks answers instead of tapping.
- **Assam and Northeast food layer:** local foods, salt habits, tamul, tobacco and alcohol, from `research/06-region.md`, so plans fit what people eat here.
- **Learning from doctors' edits:** each saved visit keeps the draft plan, the doctor's changes and the approved plan. Over time these show which lines doctors change, so the rules can be improved, with a doctor reviewing every change. Synthetic patients are never used as training data.

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the parts fit together.
