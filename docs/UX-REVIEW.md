# Consultation UX review

The clinician operates the tablet. The patient receives a separate chart after review. Use synthetic cases only.

## Checked locally

- Chrome walkthrough at 390 and 1280 pixels. The section picker groups visit topics, the weekly grid uses direct selection, and the activity choices now line up.
- All 30 synthetic visits reached approval. 27 had exportable patient guidance. TP06, TP17 and TP18 had no active guidance. No patient PDF was offered for those cases.
- Long charts separate diet from exercise and daily habits. The file contains the chart, demo label and applicable warning. Free text is not redacted. Never enter real identifiers.
- A saved consultation can be reopened after reload. File sharing uses the device picker when supported. Otherwise attach the PDF manually. No external message was sent or delivery tested.

## Blank consultation

A scripted Chrome run at 390 × 820 started with New visit, entered an invented adult profile and completed all 18 sections. It then approved the plan, downloaded the PDF, finished the visit and reopened the saved chart after reload. Run `npm run test:offline` after building the offline file.

| Before review | Initial | Revised |
| --- | ---: | ---: |
| Button activations | 68 | 64 |
| Direct field entries | 13 | 9 |
| Sections taller than the viewport at entry | 7 | 2 |

The revised run selected work and sleep presets and answered the regular exercise question affirmatively. These are interaction counts for two similar synthetic scenarios, not a timed study with a human counsellor. Negative-list shortcuts advance only when explicitly selected. Two long symptom panels still scroll. Selecting none in the first group folds it, with a control to change the response.

## Outstanding checks

1. Watch a counsellor enter a new case without pre-filled responses. Count repeated questions, wrong turns, taps and scrolling. Validate the distinction between unanswered and negative responses.
2. Check the history and activity screens on small phones with the keyboard open. Keep critical safety findings visible when switching panels.
3. Ask a reader to identify their next food choice, exercise restrictions and weekly goal from the chart. Any further changes to medical meaning need source and clinician review.
4. Verify the native file picker and attachment flow on physical Android and iOS devices. Check that a clinician can cancel and retry safely.
