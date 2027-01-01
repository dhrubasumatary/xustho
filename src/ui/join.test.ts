// Checks the screen join (S01/S02 groups, flat fields) gives the engine the same answers as the CSV.
// Synthetic test patients only.
import { describe, expect, it } from 'vitest';
import { evaluate, rowToVisit } from '../engine';
import { EMPTY_UI, SCREENS, TEST_ROWS, evalFull, evalPartial, fromAnswers, type UiState } from './model';
import { allHits, checkLine, flagSource, lineSource, plain, sugarLines, triggers } from './why';

const allDone = (u: UiState): UiState => ({ ...u, done: ['patient', ...SCREENS.map((s) => s.id)] });

describe('screen join matches the engine on all 30 synthetic rows', () => {
  for (const row of TEST_ROWS) {
    it(`${row.pid}`, () => {
      const want = evaluate(rowToVisit(row));
      const got = evalFull(allDone(fromAnswers(rowToVisit(row).answers)));
      expect(got.disposition).toBe(want.disposition);
      expect(new Set(got.rule_ids_fired)).toEqual(new Set(want.rule_ids_fired));
      expect(got.plan?.id ?? null).toBe(want.plan?.id ?? null);
    });
  }
});

describe('group screens', () => {
  it('chest pain on S01a flags at once, found so far, never stops (TP03, G2)', () => {
    const r = evalPartial({ ...EMPTY_UI, t: { S01a: ['chest'] }, v: { S04: '58', S05: 'M' }, done: ['patient', 'S01a'] });
    expect(r.disposition).toBe('in_progress');
    expect(r.red_flags.map((h) => h.id)).toEqual(['E1']);
    expect(r.found_so_far).toBe(true);
    expect(r.fired[1].map((h) => h.id)).toContain('E1');
  });
  it('prefilled TP03 flags E1 only at S01a, no readings (F1)', () => {
    const u = fromAnswers(rowToVisit(TEST_ROWS.find((r) => r.pid === 'TP03')!).answers);
    const r = evalPartial({ ...u, done: ['patient', 'S01a'] });
    expect(r.disposition).toBe('in_progress');
    expect(r.fired[1].map((h) => h.id)).toEqual(['E1']);
    expect(r.readings.bp).toEqual([]);
  });
  it('None on S01a only is not yet an answer', () => {
    const r = evalPartial({ ...EMPTY_UI, t: { S01a: 'none' }, v: { S04: '42', S05: 'F' }, done: ['patient', 'S01a'] });
    expect(r.red_flags).toEqual([]);
  });
  it('Not sure on S01b only flags S1 and still drafts a plan', () => {
    const u = fromAnswers(rowToVisit(TEST_ROWS.find((r) => r.pid === 'TP27')!).answers);
    u.t.S01b = 'notsure';
    const r = evalFull(allDone(u));
    expect(r.red_flags.map((h) => h.id)).toEqual(['S1']);
    expect(r.plan).not.toBeNull();
  });
  it('a blank group on a complete visit is blank (S1 flag)', () => {
    const u = fromAnswers(rowToVisit(TEST_ROWS.find((r) => r.pid === 'TP27')!).answers);
    u.t.S02b = undefined;
    expect(evalFull(allDone(u)).red_flags.map((h) => h.id)).toEqual(['S1']);
  });
});

describe('plain words on stop screens (check-app 1, 2, 3)', () => {
  const tp = (pid: string) => fromAnswers(rowToVisit(TEST_ROWS.find((r) => r.pid === pid)!).answers);
  it('TP03 at S01a names the ticks', () => {
    const u = { ...tp('TP03'), done: ['patient', 'S01a'] };
    const r = evalPartial(u);
    const lines = triggers(r.fired[1][0], u, r);
    expect(lines).toContain('Pain, pressure or discomfort in the centre of the chest ticked');
    expect(lines).toContain('Hard to breathe or short of breath ticked');
  });
  it('TP33 (TP27 + random 210) names the sugar', () => {
    const u = tp('TP27');
    delete u.v['M04.none'];
    u.v['M04.rpg'] = '210';
    const r = evalFull(allDone(u));
    expect(r.red_flags.map((h) => h.id)).toEqual(['S1']);
    expect(triggers(r.fired[5][0], u, r)).toContain('Random sugar 210 mg/dL');
  });
  it('TP18 pregnancy: answer named, no sugar said plainly', () => {
    const u = allDone(tp('TP18'));
    const r = evalFull(u);
    expect(triggers(r.fired[3][0], u, r)).toEqual(['Pregnant now or could be: Yes']);
    expect(sugarLines(r, u)).toEqual(['Sugar: no recent result']);
  });
});


// U6: the screens follow the engine. Flags on top, one check line on the plan, never a stop.
describe('check line on the plan (U6)', () => {
  const full = (pid: string) => {
    const u = allDone(fromAnswers(rowToVisit(TEST_ROWS.find((r) => r.pid === pid)!).answers));
    return { u, r: evalFull(u) };
  };
  for (const row of TEST_ROWS) {
    it(`${row.pid}: check line only when a red flag applies`, () => {
      const { u, r } = full(row.pid);
      const flagged = allHits(r).length > 0;
      expect(flagged).toBe(row.expected_disposition !== 'plan');
      if (flagged) expect(checkLine(r, u)).toMatch(/^Check before using: /);
      else expect(checkLine(r, u)).toBeNull();
    });
  }
  it('TP03 chest pain: check line names the ticks, plan drafted', () => {
    const { u, r } = full('TP03');
    expect(r.plan!.lines.length).toBeGreaterThan(0);
    expect(checkLine(r, u)).toContain('Pain, pressure or discomfort in the centre of the chest ticked');
  });
  it('TP18 pregnancy: check line names the answer', () => {
    const { u, r } = full('TP18');
    expect(checkLine(r, u)).toBe('Check before using: Pregnant now or could be: Yes');
  });
});

// Owner 19:24: no code names where a doctor can see. Checks every engine-made word the screens show.
describe('no codes in what the doctor sees (U6)', () => {
  const CODE = /\b(E\d+a?|U\d+a?|X\d|H\d|S1|C\d\d|DM-[A-Z0-9]+|BP-\d|F-[A-Z0-9]+|PL[-+]|IDRS|CBAC|S0\d|M0\d|P0\d|T0\d|tier|disposition|rule version|study cut point)\b/;
  for (const row of TEST_ROWS) {
    it(`${row.pid}`, () => {
      const u = allDone(fromAnswers(rowToVisit(row).answers));
      const r = evalFull(u);
      const shown = [
        ...allHits(r).flatMap((h) => [...triggers(h, u, r).map(plain), plain(h.text), flagSource(h.id)]),
        checkLine(r, u) ? plain(checkLine(r, u)!) : '',
        ...r.bands.map((b) => plain(b.text)), ...r.flags.map((f) => plain(f.text)),
        ...r.plan!.lines.flatMap((l) => [l.text, ...(l.because ?? []), lineSource(l.source_rows)]),
      ];
      for (const s of shown) expect(s, s).not.toMatch(CODE);
    });
  }
});

// U7: the topic pages hold every question once, and the diet grid round-trips.
describe('visit pages (U7)', () => {
  it('every question screen is on exactly one page', async () => {
    const { PAGES } = await import('./model');
    const onPages = PAGES.flatMap((p) => p.screens);
    expect(new Set(onPages).size).toBe(onPages.length);
    expect([...onPages].sort()).toEqual(SCREENS.map((s) => s.id).sort());
  });
  it('diet grid answers go in and come back the same', () => {
    const a = rowToVisit(TEST_ROWS.find((r) => r.pid === 'TP03')!).answers;
    const u = fromAnswers(a);
    expect(u.v['P03.salty']).toBe('daily');
    const r = evalFull(allDone(u));
    expect(r.plan!.missing_inputs).not.toContain('P03');
  });
});
