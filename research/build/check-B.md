verdict: fail

Fresh check of `B-look.md` against `A-journey.md`, 2027-01-01. Web fetch only, no browser. Demo rules applied.

## Gap (the one fail)

**G1. The red-flag tick lists do not fit, and B gives them no rule.** S01 has 13 symptom ticks plus None and Not sure, which makes 15 rows. S02 has 15 ticks plus 2 extra fields (`10-questions.csv`). B's sizes are 64 px rows with 8 px gaps, so 15 rows = 15×64 + 14×8 = 1072 px for the list alone. The iPad 10th gen is 1180×820 CSS px at 2x (264 ppi, [T5]). The list needs scrolling in both landscape and portrait. If some ticks sit below the fold and "None" is in view, a doctor can tap None and never see chest pain or fruity breath. That is a safety gap: an emergency sign that could be missed.
Fix (pick one, then recheck):
- (a) Split S01 and S02 into screens of at most 6 ticks each, grouped (heart, stroke, other). Put "None of these" on each screen. This needs A-journey's owner to agree.
- (b) Keep one screen, but use rows 56 px tall in 2 columns. Put None and Not sure **after** the last tick. Keep "Done" off until the list has been scrolled to the end.
(a) is simpler and fits B's own "one thing per page" rule [G2].

## Notes (pass with a note)

1. "Every pair passes AA; ... the stop colours pass AAA" mostly holds. Urgent `#d5281b` with white is 5.06. That passes AAA only for large text (4.5:1 at 24 px or more [N1]), so the "≥ 24 px bold" rule must stay attached to it.
2. Error `#d5281b` on bg `#f0f4f5` is 4.57. It passes AA, but only just. Keep error text on white cards.
3. `#801810` (emergency band) is not an NHS token. NHS says the emergency card is "red and dark grey" [N3]. The hex is a pick. Its contrast is correct.
4. The 6 px red bar on the dark `#212b32` band is 2.85:1. It is decoration only, and the words carry the meaning, so this is fine.
5. "Answer buttons in the lower half" cannot hold for 6 buttons (424 px, more than half of about 740 px). Say "anchored to the bottom" instead.
6. Body text at 22 px meets B's own 16-arcmin minimum (about 21 px) but not the 20-22 arcmin "preferred" size (about 29 px). That is fine for short lines, but say so. The B calculation checks out: 3.84 mm and 2.79 mm at 60 cm, and 0.192 mm per CSS px.
7. GOV.UK says research may show internal services, used again and again by staff, can merge pages [G2]. Doctors are such users. Fine for the demo.
8. A-journey says removed plan lines "go grey". B has no style for this. Use text-2, strike-through and the word "Removed" (not grey alone, per [W2]).
9. Sizes are set for an iPad only. Many Indian clinics use 10-inch Android tablets, which have other densities. Not checked.
10. The NN/g motion page does not mention confetti. B's "no confetti" rule is the owner's bar, not NN/g. The rule is still good.

## Fit check: one question plus up to 6 answers (iPad landscape, about 740 px usable after browser bars, not measured)

| part | px |
|---|---|
| strip | 56 |
| padding | 48 |
| question, 2 lines at 28 px × 1.4 | 79 |
| gap | 24 |
| 6 buttons × 64 + 5 gaps × 8 | 424 |
| total | 631 |

This fits, with about 110 px to spare. A 3-line question makes 670, which still fits. A tick list that needs a Done button comes to about 734, which is tight. Portrait (1180 px tall) fits easily. S01 and S02 do not fit; see G1.

## Stop screen and result: colour alone, patient alarm

- The level is in the heading words. The icon is the same on all levels and always has a word. The selected answer has a tick and a bold border. Result bands use a bar plus a word. None of these rely on colour: **OK** [W2][N3].
- Calm: no flash, sound or pulse, a 150 ms fade, numbers in text colour, and dark grey (not red) for out-of-scope and hold: **OK** [M2][N3]. A real emergency will still worry a patient who sees it. That is correct, since the words must be true.
- No gap found beyond G1.

## Polish: calm and modern, not plain or dated

The base is calm and clean. It looks like NHS / GOV.UK, which reads as trusted, not dated, if the spacing is exact. These 5 small changes add polish and nothing "for cool":
1. **Press state on every button** (a darker fill within 100 ms). Apple: always include a press state, or the button can feel unresponsive [S1].
2. **Fixed positions**: the question always starts at the same top line, and the buttons stay anchored to the same bottom edge. Taps land in the same place on every screen.
3. **A quiet "Saved" word in the strip** for 1 s after each tap. This gives feedback that nothing was lost (A-journey says every tap saves).
4. **Numbers a step bigger on Result** (28 px tabular figures, with the unit in text-2 at 20 px), so BP and sugar are read first.
5. **One corner radius (8 px) on cards, buttons and pads**, and 1 px borders everywhere.

## Contrast recomputed (WCAG relative luminance)

| pair | B says | computed | ok |
|---|---|---|---|
| `#212b32` / white | 14.4 | 14.42 | yes |
| `#212b32` / `#f0f4f5` | 13.0 | 13.02 | yes |
| `#4c6272` / white | 6.4 | 6.37 | yes |
| `#4c6272` / `#f0f4f5` | 5.8 | 5.75 | yes |
| white / `#005eb8` | 6.4 | 6.38 | yes |
| `#ffeb3b` / `#212b32` | 11.8 | 11.81 | yes |
| `#d5281b` / white | 5.1 | 5.06 | yes |
| `#fff9c4` / `#212b32` | 13.5 | 13.46 | yes |
| white / `#801810` | 10.2 | 10.21 | yes |
| `#d8dde0` / `#f0f4f5` | "low" | 1.24 | yes |

No wrong ratio.

## Link table

| id | claim checked | result |
|---|---|---|
| N1 | hexes, AA 4.5/3, aim AAA, grey-5 cuts glare, border low on bg | OK |
| N2 | Arial fallback, 19/16 body, 14 smallest, left align for magnifiers, no italics/underline, bold sparingly, Frutiger is brand | OK |
| N3 | 3 levels, emergency red + dark grey, heading tells action since colour may be missed, "not scare" | OK |
| W1 | 24×24 minimum, 2.5.5 uses 44×44 | OK |
| W2 | colour not the only means; monochrome; 3:1 lightness note | OK |
| M2 | 100 ms feedback, 200-300 ms big changes, 500 ms drag, ease-out, flashing/parallax warnings | OK (no confetti line) |
| M1 | reduce = device setting, vestibular triggers | OK |
| D1 | light better for normal vision, small text; dark helps cataract; frequent apps should offer switch | OK |
| I1 | labels always visible, no hover, home/print/search near-universal | OK |
| G2 | one thing per page, its benefits | OK |
| S1 (GitHub HIG copy) | 44×44 pt, press state | OK |
| S1 (Apple forum) | 44×44 | NOT OPENED (page gave no text) |
| S2 (Google support) | 48×48 dp, 8 dp apart | OK |
| S2 (Android compose) | same | NOT OPENED |
| T5 | iPad 10th gen 264 ppi, 2360×1640 | OK |
| T1, T2 | Atkinson Hyperlegible | NOT OPENED |
| T3, T4 | 16 / 20-22 arcmin | NOT OPENED |
| C1, C2 | colour-blind rates | NOT OPENED |
| G1, V1 | GOV.UK colours, VA.gov | NOT OPENED |
| P1, P2, P3 | print sizes, dark on light | NOT OPENED |

NOT OPENED means skipped for time and memory. These sources back only notes (font, print size, prevalence), not a safety rule or a number the tool uses.

Not checked: real device, real browser-bar height, Android tablets, print test, the Atkinson font's digit shapes.
