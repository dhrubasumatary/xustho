Owner ruling 2027-01-01 19:05 IST supersedes every 'stop', 'hold', 'no automatic plan' and 'out of scope' below: nothing blocks the visit, every question is asked, red flags show as flags only, and a plan is always drafted for the doctor to approve or change.

# B · Look and feel rules

Date: 2027-01-01. Research only, no product code. Fits the screens in `A-journey.md` (not changed).
Method: web search and web fetch only. Tags: **V** = read on the page at the URL, **P** = search snippet only, *pick* = my design choice built on the sources, not a claim.
Owner bar: "a pleasure to use ... The simplest design that works. Nothing added just because it is cool."

## 1. Type

| rule | why | src | tag |
|---|---|---|---|
| Font: **Atkinson Hyperlegible Next**, fallback Arial, sans-serif. | Made by Braille Institute so letters and numbers are hard to confuse (1/l/I, 0/O) — this matters for BP and sugar numbers. Free on Google Fonts. NHS falls back to Arial too. | [T1][T2][N2] | P, P, V |
| Self-host the font file (*pick*). | Works with no internet (A-journey plan item 16). | — | pick |
| Tablet sizes in CSS px: question **28**, answer button text **24**, body and result lines **22**, strip and "why" text **20**. Nothing under 20 on tablet. | ISO 9241-303 / HFES 100 ask for 16 arcmin minimum, 20-22 arcmin preferred character height. At 60 cm (arm's length) 22 arcmin = 3.8 mm, 16 arcmin = 2.8 mm. On an iPad (264 ppi) at an assumed 2x scale, 1 CSS px ≈ 0.19 mm; with caps ≈ 0.7 of font size, that gives about 29 px and 21 px. | [T3][T4][T5] | P, P, V (ppi); calc is pick |
| Phone sizes (held closer, *pick*): question 24, buttons 20, body 18, small 16. | NHS body is 19 px on large screens, 16 px on small; smallest 14. | [N2] | V |
| Numbers use tabular (same-width) figures (*pick*). | BP "142/88" lines up and does not jump while typing. | — | pick |
| Left align. Bold only for the answer and the stop heading. No italics, no underline except links. | NHS: left edge helps magnifier users; no italics or underline; bold sparingly. | [N2] | V |
| Line height 1.4, line length up to ~60 characters (*pick*). | — | — | pick |

## 2. Spacing and layout

| rule | why | src | tag |
|---|---|---|---|
| 8 px grid: 8, 16, 24, 32, 48 (*pick*). Space between buttons at least 8. | Material / Android: 48 dp targets, 8 dp apart. | [S2] | P |
| One question per screen; answer buttons full width, stacked, in the lower half. | GOV.UK "one thing per page" helps focus, mobile use, error recovery and auto-save (same as A-journey). | [G2] | V |
| Strip on top (name, age, sex, "Safety 3 of 10", Back): 56 px tall, grey-5 background (*pick*). | Always visible, quiet. | — | pick |
| Tablet landscape: content column max ~720 px, centred block, text left aligned inside (*pick*). | Keeps line length readable. | [N2] | V (align) |

## 3. Colour tokens (light, one theme)

Base palette taken from the NHS design system; ratios computed here with the WCAG formula.

| token | hex | use | contrast |
|---|---|---|---|
| text | `#212b32` | all text | 14.4 on white, 13.0 on bg |
| text-2 | `#4c6272` | "why", strip, hints | 6.4 on white, 5.8 on bg |
| bg | `#f0f4f5` | page | — |
| surface | `#ffffff` | cards, buttons | — |
| border | `#d8dde0` | card lines only (not for inputs) | low on bg, by NHS note |
| input-border | `#4c6272` | number boxes | 5.8 on bg |
| action | `#005eb8` | main button fill, white text | 6.4 |
| action-selected | `#005eb8` border 3 px + tick + bold | chosen answer | — |
| focus | `#ffeb3b` with `#212b32` | keyboard focus only | 11.8 |
| error | `#d5281b` | field error text + "Error:" word | 5.1 on white |
| callout | `#fff9c4` with `#212b32` | the Draft label band | 13.5 |

Why: NHS picks these so text meets WCAG 2.2 AA (4.5:1 small, 3:1 large and controls) and aims for AAA (7:1) [N1]. Grey-5 background cuts glare [N1]. Every pair above passes AA; text, text-2 on white, and the stop colours pass AAA.
*Pick:* main buttons are blue, not green, so green never means "good result" and red/green never sit side by side.

## 4. Stop screen and risk text

| rule | why | src | tag |
|---|---|---|---|
| The **heading words** carry the level: "Emergency: call emergency services now" / "Urgent: refer now" / "Out of scope: refer" / "Stop and refer". Colour only backs it up. | WCAG 1.4.1: colour is never the only signal. NHS: people may not see the card colour, so the heading says what to do. | [W2][N3] | V, V |
| Emergency: band `#801810` (dark red) with white text (10.2:1), body on white. | NHS emergency card is red with dark grey; dark red keeps AAA for white text. | [N3][N1] | V |
| Urgent: band `#d5281b` with white bold text ≥ 24 px (5.1:1, passes AA large). | NHS urgent card is red. | [N3] | V |
| Out of scope / Stop and refer: band `#212b32` with white text (14.4:1), plus a 6 px left bar `#d5281b` (*pick*). | Serious but not an emergency; less alarm. | [N3] | V (levels) |
| One icon only: a plain "!" in a circle beside the heading, same on all levels, never alone. | Icons need a visible text label. | [I1] | V |
| No flashing, shaking, sound or pulsing on the stop screen. Appears with a plain 150 ms fade. | Flashing can trigger seizures; restraint; a patient may see the screen. NHS aims to "not scare" people. | [M2][N3] | V, V |
| Fired rules listed as plain text lines ("Chest pain ticked · E1"), numbers in text colour, not red. | Keeps it calm and readable for the patient in view. | [N3] | V (tone) |
| Result screen: no red/amber/green. Each line is text + value ("IDRS 60 · at or above 60"). A band above a cut point gets a 4 px `#212b32` left bar and the word, not a colour. | Red-green colour blindness hits about 8% of men and 0.5% of women (Northern European data; Asian men 4-6.5%). Lightness alone also passes only at 3:1. | [C1][C2][W2] | P, P, V |
| Hold line on Result uses the Out-of-scope style, not red. | Same meaning, same look (*pick*). | — | pick |

## 5. Touch sizes

| rule | why | src | tag |
|---|---|---|---|
| Every target at least **48 × 48 CSS px**; answer buttons **64 px tall**, full width; main action 56 px tall. Gap ≥ 8 px. | Apple: at least 44 × 44 pt. Material/Android: 48 × 48 dp, 8 dp apart. WCAG 2.2 AA 2.5.8: 24 × 24 minimum; 2.5.5 AAA: 44 × 44. | [S1][S2][W1] | P, P, V |
| Number pads: keys 64 px (*pick*). | Used for every BP and weight entry. | — | pick |
| Selected answer shows a tick and bold border, not only a fill change. | WCAG 1.4.1. | [W2] | V |

## 6. Motion

| rule | why | src | tag |
|---|---|---|---|
| Tap feedback 100 ms; screen change 200 ms slide-fade, ease-out. Nothing over 300 ms. | NN/g: simple feedback ~100 ms, bigger screen changes 200-300 ms; 500 ms feels like a drag. | [M2] | V |
| Under `prefers-reduced-motion: reduce`, no slide, only instant change or fade. | Device setting for people with motion sickness triggers. | [M1][M2] | V |
| No parallax, no looping animation, no confetti on "Approve". | Owner bar; NN/g warns these annoy and can make people dizzy. | [M2] | V |

## 7. Icons with words

- Every icon has a visible word next to it, always. Use only icons people already know: Back arrow, Print, tick, "!". [I1] V (print and home are among the few universal icons).
- No icon-only buttons, no hover text. [I1] V

## 8. Light vs dark

- **Light theme only in v1.** People with normal vision read better in light mode, most of all with small text and in office light. [D1] V
- NN/g also says frequent-use apps should let users switch to dark, mainly for some low-vision users (cataract). *Pick:* leave dark out of v1 (simplest), note it for later. The printed page is light anyway. [D1] V

## 9. Printed page (A4, black and white safe)

| rule | why | src | tag |
|---|---|---|---|
| Black text on white. No colour carries meaning; every label is a word. Prints the same on a mono printer. | WCAG 1.4.1 names monochrome output; Mass. DPH: dark on light, matte paper. | [W2][P3] | V, P |
| Body 12-14 pt (*pick*: 13 pt), headings 16-18 pt bold. | Patient material: ≥ 12 pt general, ≥ 14 pt seniors or poor sight; lots of white space. | [P1][P2] | P, P |
| Top: Draft label in a 1 pt black box (no yellow on print). Then plan groups Food, Move, Salt, Timing as short bullet lists. Bottom: "Approved by Dr ____ on (date)". | Same text as A-journey; box replaces the colour. | — | pick |
| No "why" ids, no scores beyond what A-journey prints, no logo art (*pick*). | One page, nothing extra. | — | pick |
| Print CSS: hide strip and buttons; `@page { size: A4; margin: 15mm }` (*pick*). | — | — | pick |

## 10. One calm style

Plain, NHS-like: white cards on a pale grey page, one blue for actions, red only on the stop screen, one font, big type, lots of space. Flat cards with a 1 px border, 8 px corner radius, no shadows except 1 soft shadow on the main button (*pick*). Polish comes from exact spacing and type, not effects.

## 11. Reference products

1. **NHS digital service manual / design system** — palette, type, care cards for urgent and emergency: https://service-manual.nhs.uk/design-system [N1][N2][N3]
2. **GOV.UK Design System** — one thing per page, calm forms, same colour logic (text `#0b0c0c`, focus `#ffdd00`, error `#ca3535`): https://design-system.service.gov.uk/styles/colour/ [G1][G2] V
3. **VA.gov Design System** — US veterans' health and benefits site and app, same public-service style: https://design.va.gov/ [V1] V (home page only; its colours were not read)

## 12. Do not

- Do not use red/amber/green scales or traffic lights for risk.
- Do not use colour alone for any meaning, on screen or print.
- Do not flash, pulse, shake or beep on the stop screen.
- Do not use icon-only buttons or hover-only text.
- Do not use text under 20 px on tablet or 16 px on phone.
- Do not use targets under 48 px, or put buttons closer than 8 px.
- Do not add gradients, glass, glow, shadows on cards, illustrations, mascots or dark mode in v1.
- Do not use more than one font or italics.
- Do not animate over 300 ms, or at all under reduced motion.
- Do not use the NHS logo or Frutiger (brand items, not ours). [N2]
- Do not put yellow, grey tints or red on the print; it must read the same in black and white.

## Sources

- [N1] NHS colour: https://service-manual.nhs.uk/design-system/styles/colour
- [N2] NHS typography: https://service-manual.nhs.uk/design-system/styles/typography
- [N3] NHS care cards: https://service-manual.nhs.uk/design-system/components/care-cards
- [G1] GOV.UK colour: https://design-system.service.gov.uk/styles/colour/
- [G2] GOV.UK form structure: https://www.gov.uk/service-manual/design/form-structure
- [W1] WCAG 2.2 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- [W2] WCAG 2.2 Use of Color: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html
- [S1] Apple 44 × 44 pt (Apple forum quote of HIG; HIG page itself did not load): https://developer.apple.com/forums/thread/687200 · https://github.com/dickwu/apple-design-skill/blob/main/references/hig/buttons.md
- [S2] Android / Material 48 dp, 8 dp apart: https://support.google.com/accessibility/android/answer/7101858 · https://developer.android.com/develop/ui/compose/accessibility/api-defaults
- [T1] Atkinson Hyperlegible: https://www.brailleinstitute.org/freefont/
- [T2] Atkinson Hyperlegible Next on Google Fonts: https://www.prnewswire.com/news-releases/braille-institute-launches-enhanced-atkinson-hyperlegible-font-to-make-reading-easier-302371657.html
- [T3] HFES 100 16 / 20-22 arcmin: https://booksite.elsevier.com/9780123740175/casestudies/Case_Study_10.pdf
- [T4] ISO 9241-303 same numbers (secondary): https://cubix.design/resources/the-science-behind-why-zoomed-recordings-retain-more-viewers
- [T5] iPad 10th gen 264 ppi: https://support.apple.com/en-in/111840
- [C1] Colour vision 8% men / 0.5% women: https://pmc.ncbi.nlm.nih.gov/articles/PMC2965974/
- [C2] Worldwide red-green prevalence: https://pubmed.ncbi.nlm.nih.gov/22472762/
- [I1] NN/g icon usability: https://www.nngroup.com/articles/icon-usability/
- [M1] MDN prefers-reduced-motion: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- [M2] NN/g animation duration: https://www.nngroup.com/articles/animation-duration/
- [D1] NN/g dark mode: https://www.nngroup.com/articles/dark-mode/
- [P1] CA DHCS readability checklist (≥12 / ≥14 pt): https://www.dhcs.ca.gov/file/apl18-016b-pdf/
- [P2] Purdue OWL patient materials: https://owl.purdue.edu/owl/subject_specific_writing/healthcare_writing/patient_education_materials/design_and_distribution.html
- [P3] Mass. DPH accessible print: https://www.mass.gov/files/documents/2016/07/qi/accessible-print-materials.pdf
- [V1] VA.gov Design System: https://design.va.gov/

Not checked: Apple HIG page itself (JS page, did not load); ISO 9241-303 and HFES 100 texts (snippets only); the 2x iPad scale and 0.7 cap-height ratio are assumptions; colour-blind prevalence in India not found; Atkinson Hyperlegible Next Indic glyphs not checked (v1 is English only); no device or print test; no doctor or patient saw any of this.
