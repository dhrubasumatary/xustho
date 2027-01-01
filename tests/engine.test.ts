// 30 synthetic patients through the REAL evaluate(). No mocks, no stubs.
// Every expected value is read from the CSV columns of tests/fixtures/11-test-patients.csv
// (a byte copy of research/11-test-patients.csv; check with Get-FileHash).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { evaluate } from '../src/engine/evaluate';
import { parseCsv, rowToAnswers, rowToVisit } from '../src/engine/fixture';
import type { Answers, EvalResult } from '../src/engine/types';

const csv = readFileSync(fileURLToPath(new URL('./fixtures/11-test-patients.csv', import.meta.url)), 'utf8');
const rows = parseCsv(csv);

/** Split on ';' outside parentheses. */
function topSplit(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function checkCbac(exp: string, r: EvalResult) {
  if (exp === 'not run') return expect(r.cbac).toBeNull();
  if (exp.startsWith('not scored')) return expect(r.cbac?.status).toBe('not_scored');
  const full = /CB-T=(\d+)/.exec(exp);
  const part = /CB-T incomplete: known (\d+)/.exec(exp);
  expect(full || part, `cannot read expected_cbac: ${exp}`).toBeTruthy();
  expect(r.cbac?.status).toBe(full ? 'scored' : 'incomplete');
  expect(r.cbac?.total).toBe(Number((full ?? part)![1]));
  const p = /CB-P (yes|no|undecided)/.exec(exp);
  expect(p, `cannot read CB-P: ${exp}`).toBeTruthy();
  expect(r.cbac?.priority).toBe(p![1]);
}

function checkIdrs(exp: string, r: EvalResult) {
  if (exp === 'not run') return expect(r.idrs).toBeNull();
  if (exp.startsWith('skipped')) return expect(r.idrs?.status).toBe('skipped');
  if (exp.startsWith('not scored')) return expect(r.idrs?.status).toBe('not_scored');
  const full = /ID-T=(\d+)/.exec(exp);
  const part = /ID-T incomplete: known (\d+)/.exec(exp);
  expect(full || part, `cannot read expected_idrs: ${exp}`).toBeTruthy();
  expect(r.idrs?.status).toBe(full ? 'scored' : 'incomplete');
  expect(r.idrs?.total).toBe(Number((full ?? part)![1]));
  const range = /range (\d+)-(\d+)/.exec(exp);
  if (range) expect(r.idrs?.range).toEqual([Number(range[1]), Number(range[2])]);
  const cut = /ID-C (at or above 60|below 60|undecided)/.exec(exp);
  expect(cut, `cannot read ID-C: ${exp}`).toBeTruthy();
  expect(r.idrs?.cut).toBe({ 'at or above 60': 'at_or_above', 'below 60': 'below', undecided: 'undecided' }[cut![1]]);
}

function checkBandsFlags(exp: string, r: EvalResult) {
  const got = new Set([...r.bands.map((b) => b.id), ...r.flags.map((f) => f.id)]);
  if (exp === 'not run') return expect([...got]).toEqual([]);
  if (exp.startsWith('X1 referral shows readings:')) {
    const bp = [...exp.matchAll(/(\d+)\/(\d+)/g)].map((m) => ({ sys: Number(m[1]), dia: Number(m[2]) }));
    expect(r.readings.bp).toEqual(bp);
    if (/sugar none/.test(exp)) expect(r.readings.sugar).toBeNull();
    return expect([...got]).toEqual([]);
  }
  const want = new Set<string>();
  for (const tok of topSplit(exp)) {
    const id = /^(DM-S|DM-F1|DM-F2|DM-A1|DM-A2|BP-0|BP-1|BP-2|F-[A-Z0-9]+)\b/.exec(tok)?.[1];
    expect(id, `cannot read band token: ${tok}`).toBeTruthy();
    const paren = /\((.*)\)/.exec(tok)?.[1] ?? '';
    if (id === 'DM-S') {
      const state = /^DM-S (yes|no|skipped)/.exec(tok)?.[1];
      expect(state, `cannot read DM-S: ${tok}`).toBeTruthy();
      if (state !== 'yes') continue; // DM-S no / skipped: must not be in the bands
      want.add('DM-S');
      const band = r.bands.find((b) => b.id === 'DM-S');
      const expFactors = [...paren.matchAll(/(C\d\d)(?: [A-Za-z]+)? (\d+(?:\.\d+)?)/g)];
      expect(band?.factors?.map((f) => f.code).sort()).toEqual(expFactors.map((m) => m[1]).sort());
      for (const m of expFactors) {
        const f = band!.factors!.find((x) => x.code === m[1])!;
        // C04 compares the unrounded BMI (the CSV prints it to 1 or 2 decimals).
        const got = m[1] === 'C04' ? r.bmi! : parseFloat(f.value);
        expect(Math.abs(got - Number(m[2]))).toBeLessThan(0.05);
      }
      continue;
    }
    want.add(id!);
    const n = /(?:^|\s)(\d+(?:\.\d+)?)/.exec(paren)?.[1]; // first stand-alone number, e.g. "HbA1c 7.2" -> 7.2
    if (n && (id === 'DM-F2' || id === 'DM-A2' || id === 'BP-2' || id === 'DM-F1' || id === 'DM-A1')) {
      expect(parseFloat(r.bands.find((b) => b.id === id)!.value!)).toBe(Number(n));
    }
  }
  expect([...got].sort()).toEqual([...want].sort());
}

// Partial visits (check-F F3, check-AC G2) and the F section 3 extra cases, built from CSV rows.
const byId = (pid: string) => rows.find((r) => r.pid === pid)!;
const FIRST_SCREEN = new Set(['S01']);
function partial(pid: string, asked: Set<string>): Answers {
  const a = rowToAnswers(byId(pid));
  for (const k of Object.keys(a) as (keyof Answers)[]) if (!asked.has(k)) (a as Record<string, unknown>)[k] = { status: 'not_asked' };
  return a;
}

// U6 (owner 2027-01-01 19:16): a red flag flags, it never blocks. Every row gets a plan.
// CSV columns that no longer fit for red-flag rows (see HANDOFF-U6.md): expected_disposition is now
// the level of the most urgent flag; expected_plan_id "none" and the "not run" scores and bands are
// now drafted and scored. The research CSV itself is not edited.
const RED = /^(E\d+a?|U\d+a?|X\d|H\d|S1)$/;
const LEVEL_OF: Record<string, string> = { emergency: 'emergency', urgent: 'urgent', 'out of scope': 'out_of_scope', 'stop and refer': 'stop_and_refer', hold: 'hold' };
/** Red flags the old stop order hid (a later tier the flow never reached). Found by running every tier. */
const EXTRA: Record<string, string[]> = {
  TP03: ['U1'], // BP over the U1 level, hidden behind E1 before
  TP06: ['X1'], // pregnant, hidden behind E8a before
  TP07: ['U6a', 'H2'], // low sugar signs and insulin, hidden behind E9 before
  TP08: ['H3'], // sugar medicine, hidden behind E10 before
  TP12: ['H3'],
  TP13: ['S1'], TP14: ['S1'], TP15: ['S1'], TP16: ['S1'], // S1 notes, hidden behind U5 / U7 before
};

describe('11-test-patients.csv through the real evaluate()', () => {
  it('fixture has 30 synthetic rows', () => {
    expect(rows.length).toBe(30);
    for (const r of rows) expect(r.tag).toBe('synthetic');
  });

  for (const row of rows) {
    it(`${row.pid}: ${row.expected_disposition}, ${row.rule_ids_fired}`, () => {
      const r = evaluate(rowToVisit(row));
      const csvIds = row.rule_ids_fired.split(';').map((s) => s.trim());
      const csvRed = csvIds.filter((id) => RED.test(id));
      expect(r.condition_pack).toBe('dm-bp');
      expect(r.rule_version).toBe('2027-01-02.1');
      expect(r.found_so_far).toBe(false);
      expect(r.disposition).toBe('plan'); // every patient gets a plan
      expect(r.plan).not.toBeNull();
      // Flags match the CSV's red flag rule ids (plus any a later tier now shows).
      expect(r.red_flags.map((h) => h.id).sort()).toEqual([...csvRed, ...(EXTRA[row.pid] ?? [])].sort());
      for (const h of r.red_flags) expect(h.text.length).toBeGreaterThan(0); // the rule's own action line
      expect(r.plan!.header).toBe('Draft, not medically reviewed. For your coach or doctor to check.');
      for (const l of r.plan!.lines) expect(l.source_rows.every((s) => /^05 [A-Z]+\d+$/.test(s))).toBe(true);
      expect(r.plan!.missing_inputs).toEqual([]);
      if (row.expected_disposition === 'plan') {
        expect(r.red_flags).toEqual([]);
        expect([...r.rule_ids_fired].sort()).toEqual([...csvIds].sort());
        expect(r.plan!.id).toBe(row.expected_plan_id);
      } else {
        expect(r.red_flags[0].level).toBe(LEVEL_OF[row.expected_disposition]);
        for (const id of csvIds) expect(r.rule_ids_fired).toContain(id);
        expect(r.cbac).not.toBeNull();
        expect(r.idrs).not.toBeNull();
      }
      if (row.expected_cbac !== 'not run') checkCbac(row.expected_cbac, r);
      if (row.expected_idrs !== 'not run') checkIdrs(row.expected_idrs, r);
      if (row.expected_disposition === 'plan' || row.expected_disposition === 'hold') checkBandsFlags(row.expected_bands_flags, r);
      if (row.expected_bands_flags.startsWith('X1 referral shows readings:')) {
        const bp = [...row.expected_bands_flags.matchAll(/(\d+)\/(\d+)/g)].map((m) => ({ sys: Number(m[1]), dia: Number(m[2]) }));
        expect(r.readings.bp).toEqual(bp);
        if (/sugar none/.test(row.expected_bands_flags)) expect(r.readings.sugar).toBeNull();
      }
    });
  }
});

describe('partial visit: tier 1 only, not asked is not blank', () => {
  it('TP03 after S01 only: E1 flagged so far, no readings, no plan yet', () => {
    const r = evaluate({ complete: false, answers: partial('TP03', FIRST_SCREEN) });
    expect(r.disposition).toBe('in_progress');
    expect(r.found_so_far).toBe(true);
    expect(r.red_flags.map((h) => h.id)).toEqual(['E1']);
    expect(r.red_flags[0].level).toBe('emergency');
    expect(r.rule_ids_fired).toEqual(['E1']);
    expect(r.readings.bp).toEqual([]);
    expect(r.cbac).toBeNull();
    expect(r.plan).toBeNull();
  });
  it('TP27 after S01 only: in progress, nothing fired (no S1 from unasked questions)', () => {
    const r = evaluate({ complete: false, answers: partial('TP27', FIRST_SCREEN) });
    expect(r.disposition).toBe('in_progress');
    expect(r.rule_ids_fired).toEqual([]);
  });
  it('TP27 complete but M01 never asked: S1 flag (blank), plan still drafted', () => {
    const a = rowToAnswers(byId('TP27'));
    a.M01 = { status: 'not_asked' };
    const r = evaluate({ complete: true, answers: a });
    expect(r.red_flags.map((h) => h.id)).toEqual(['S1']);
    expect(r.fired[5][0].reasons).toContain('blank:M01');
    expect(r.plan).not.toBeNull();
  });
});

describe('extra cases from F section 3 (derived from TP27): S1 flags, plan kept', () => {
  const base = () => rowToAnswers(byId('TP27'));
  const flagsAndPlan = (a: Answers) => {
    const r = evaluate({ complete: true, answers: a });
    expect(r.disposition).toBe('plan');
    expect(r.red_flags.map((h) => h.id)).toEqual(['S1']);
    expect(r.plan).not.toBeNull();
    return r;
  };
  it('TP31 = TP27 with P06 chest', () => {
    const a = base();
    a.P06 = { status: 'answered', value: ['chest'] };
    expect(flagsAndPlan(a).fired[5][0].reasons).toContain('p06');
  });
  it('TP32 = TP27 with P02 bptx=notsure', () => {
    const a = base();
    a.P02 = { status: 'answered', value: { meds: [], bptx: 'notsure' } };
    expect(flagsAndPlan(a).fired[5][0].reasons).toContain('p02_unclear');
  });
  it('TP33 = TP27 with random glucose 210: number shown (G4-1)', () => {
    const a = base();
    a.M04 = { status: 'answered', value: { rpg: 210 } };
    const r = flagsAndPlan(a);
    expect(r.readings.sugar).toEqual({ rpg: 210 });
    expect(r.fired[5][0].reasons).toContain('glucose200');
  });
  it('TP34 = TP33 with S08 dm=yes: number shown (G4-1)', () => {
    const a = base();
    a.M04 = { status: 'answered', value: { rpg: 210 } };
    a.S08 = { status: 'answered', value: { dm: 'yes', ins: 'no', med: 'no' } };
    expect(flagsAndPlan(a).readings.sugar).toEqual({ rpg: 210 });
  });
});

describe('U6 plan shape: lines start off, because words, do or don\'t', () => {
  it('TP30 heavy work in heat: salt lines kept but start off, heat prompt for the doctor', () => {
    const r = evaluate(rowToVisit(byId('TP30')));
    const by = (id: string) => r.plan!.lines.find((l) => l.id === id);
    for (const id of ['B1', 'B2', 'SALT']) expect(by(id)?.off).toBe('SR');
    expect(by('P11')?.audience).toBe('coach'); // a prompt for the doctor, not printed
    expect(by('P11')?.because).toEqual(['heavy work in heat']);
  });
  it('TP18 pregnant: every patient line starts off (K5)', () => {
    const r = evaluate(rowToVisit(byId('TP18')));
    const person = r.plan!.lines.filter((l) => l.audience === 'person');
    expect(person.length).toBeGreaterThan(0);
    for (const l of person) expect(['X1', 'NA', 'RARE']).toContain(l.off); // NA / RARE lines were off anyway
  });
  it('05-add rows follow their own answers: tobacco, alcohol, sleep; sweets start off', () => {
    const r3 = evaluate(rowToVisit(byId('TP03'))); // daily tobacco, alcohol yes
    const ids3 = r3.plan!.lines.map((l) => l.id);
    for (const id of ['T1', 'T4', 'A2']) expect(ids3).toContain(id);
    expect(r3.plan!.lines.find((l) => l.id === 'A3')?.off).toBe('PICK');
    const r27 = evaluate(rowToVisit(byId('TP27'))); // never, no alcohol, sleeps 8 hours
    const ids27 = r27.plan!.lines.map((l) => l.id);
    for (const id of ['T1', 'T4', 'A2', 'SL1']) expect(ids27).not.toContain(id);
    expect(r27.plan!.lines.find((l) => l.id === 'S1')?.off).toBe('RARE'); // diet grid: sweets 1-2 days a week
    const a = rowToAnswers(byId('TP27'));
    a.P07 = { status: 'answered', value: { work: '09:00-17:00', shift: 'no', sleep: '01:00-06:00', heat: 'no' } };
    const rs = evaluate({ complete: true, answers: a });
    expect(rs.plan!.lines.find((l) => l.id === 'SL1')?.because).toEqual(['sleeps about 5 hours']);
  });
  it('a doctor said not to exercise: activity lines kept but start off (LX)', () => {
    const a = rowToAnswers(byId('TP27'));
    a.P06 = { status: 'answered', value: ['docno'] };
    const r = evaluate({ complete: true, answers: a });
    expect(r.plan!.id).toContain('-LX-');
    expect(r.plan!.lines.find((l) => l.id === 'P4-LX')?.audience).toBe('coach');
    for (const id of ['D4', 'D5', 'B3', 'TARGET-GRADUAL']) expect(r.plan!.lines.find((l) => l.id === id)?.off).toBe('LX');
  });
  it('TP27 vegetarian: because words from the answers, don\'ts marked', () => {
    const r = evaluate(rowToVisit(byId('TP27')));
    const by = (id: string) => r.plan!.lines.find((l) => l.id === id)!;
    expect(by('P6a').because).toContain('vegetarian');
    expect(by('D2').kind).toBe('dont');
    expect(by('D1').kind).toBe('do');
    for (const l of r.plan!.lines) expect(l.because!.length).toBeGreaterThan(0);
  });
  it('no printed line tells the patient to see a doctor or coach (audit finding 9)', () => {
    for (const row of rows) {
      const r = evaluate(rowToVisit(row));
      // 05-add S4 and A3 end with "The doctor confirms ..." (sourced text, kept word for word; both start off).
      for (const l of r.plan!.lines.filter((x) => x.audience === 'person' && !['S4', 'A3'].includes(x.id))) expect(l.text).not.toMatch(/doctor|coach/i);
    }
  });
});

describe('U7: the diet grid shapes the plan, and two patients get clearly different plans', () => {
  it('TP13 sweets 3-5 days a week: sweets lines on, with the habit as the reason, first in their group', () => {
    const r = evaluate(rowToVisit(byId('TP13')));
    const s1 = r.plan!.lines.find((l) => l.id === 'S1')!;
    expect(s1.off).toBeUndefined();
    expect(s1.because).toContain('sweets or sugary drinks 3-5 days a week');
    const dietDonts = r.plan!.lines.filter((l) => l.section === 'diet' && l.kind === 'dont' && l.audience === 'person');
    expect(dietDonts.slice(0, 2).map((l) => l.id)).toContain('S1'); // habit lines lead (B2 too: salty 3-5)
  });
  it('TP30 salty snacks daily: B2 says so and leads the food don\'ts', () => {
    const r = evaluate(rowToVisit(byId('TP30')));
    expect(r.plan!.lines.find((l) => l.id === 'B2')!.because).toContain('salty snacks daily');
  });
  it('diet grid not asked: listed as missing, sweets lines off as not asked', () => {
    const a = rowToAnswers(byId('TP27'));
    a.P03 = { status: 'skipped' };
    const r = evaluate({ complete: true, answers: a });
    expect(r.plan!.missing_inputs).toContain('P03');
    expect(r.plan!.lines.find((l) => l.id === 'S1')!.off).toBe('NA');
  });
  it('TP27 and TP03 plans differ in lines and in reasons', () => {
    const on = (pid: string) => evaluate(rowToVisit(byId(pid))).plan!.lines.filter((l) => l.audience === 'person' && !l.off);
    const a = on('TP27'), b = on('TP03');
    const ia = new Set(a.map((l) => l.id)), ib = new Set(b.map((l) => l.id));
    const onlyOne = [...ia].filter((x) => !ib.has(x)).length + [...ib].filter((x) => !ia.has(x)).length;
    expect(onlyOne).toBeGreaterThanOrEqual(4);
    const why = (ls: typeof a) => new Set(ls.flatMap((l) => l.because ?? []));
    expect([...why(b)].filter((x) => !why(a).has(x)).length).toBeGreaterThanOrEqual(5);
  });
});