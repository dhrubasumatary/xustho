# Plan review: build research split (1 Jan 2027, 16:20 IST)

Reviewer read only file names and headers in `research\`, plus `status.md`.

## Wrong premises

1. Research is not signed off. `status.md` says "Waiting at Gate 4 for the user". The owner rule is no product code until research is signed off. Gate 4 must close first, or the plan must say it is waived for the demo.
2. D repeats done work. `08-legal.md` already covers the device class (likely Class B), the DPDP and 2011 rules, and a draft consent. D should only pick a host and login, and cite 08.
3. E repeats done work. `11-check-1.md` already shows 30 of 30 synthetic patients match by script. E should reuse that script as the rule test, not design a new one.
4. "Usability try with a doctor" cannot happen before tomorrow. Drop it from the build plan or schedule it after the demo.

## Time risk

5. The clock does not fit. Five workers, five checkers, Checkpoint A, integrator, checker, Checkpoint B. Each owner wait can take hours. Build may start near midnight.
6. No end time is set. Set one: build starts by 20:00 IST, or the plan is cut.
7. Checkpoint A and B each wait on the owner. Merge them into one checkpoint: flow, screens and build plan together.

## Lines that hand work to each other

8. A and B both design screens. A gives the journey, B gives the look; who draws the screen list is unclear. Give screens to A only.
9. C and D both pick the stack. Hosting region, login and database choose the stack. Put the stack pick in C only; D answers only safety.
10. C and E both touch the rule format. E tests what C defines. Run E after C, or fold E into F.
11. The integrator F rewrites A-E. F's job should be only the timed build plan and open questions.

## Missing

12. No demo script: which 2-3 synthetic patients the doctor taps through tomorrow, and what each should show (low, high, red flag stop).
13. No rule for red-flag stops on screen. `11-rules.md` tiers 1-5 stop the plan; the flow must show that.
14. No "draft, not medically reviewed" label on screen. `11-rules.md` title says so; the demo must say so too.
15. No print or share-to-patient choice for the demo (print, PDF or WhatsApp). Pick one.
16. No offline or bad-network plan for the demo room.
17. No fallback if hosting fails: a local copy on the tablet or laptop.

## What to cut

18. Cut B as a worker. Use a short look rule in A (big touch targets, plain type, one colour).
19. Cut D as research. One line in C: India region host, simple login, synthetic data only, cite `08-legal.md`.
20. Cut E as research. One test list in F: run the 30-patient script, one end-to-end tap-through.
21. Cut later items from C (multi-clinic, family links, voice, learning from edits) to one paragraph: "keep rules, questions and plans as versioned data; log each doctor edit". Nothing more before the demo.
22. Cut checkers to one fresh checker over A + C together.

## Leaner plan

23. Now: owner closes Gate 4 or waives it for the demo.
24. Round 1 (about 45 min): A (journey, screens, look) and C (data, stack, hosting line) in parallel.
25. One checker over both (about 20 min).
26. F (about 30 min): build plan, test list, demo script.
27. One owner checkpoint. Build starts by 20:00 IST.
