// evaluate(): one pure function. Same input, same output. No I/O, no clock, no random.
// Follows research/11-rules.md sections 0, A-D with Gate 4 picks G4-1 to G4-3.
// Draft, not medically reviewed. Numbers and shown text come from rules/dm-bp/2027-01-02.1/*.json.
import { rules, ruleRow } from './rules';
import type {
  Answer, Answers, BandHit, BpReading, CbacResult, EvalResult, FiredByTier, FlagHit,
  IdrsResult, Plan, PlanLine, RedFlagLevel, ReferralReadings, RuleHit, ScoreItem, Tier, Visit,
} from './types';

const RF = rules.redflags;
const SC = rules.scores;
const BD = rules.bands;
const PL = rules.plan;

// ---------------------------------------------------------------- small readers

function val<T>(a: Answer<T> | undefined): T | undefined {
  return a && a.status === 'answered' ? a.value : undefined;
}

/** Blank = shown and left empty. On a complete visit, not_asked also counts (it should not happen). */
function isBlank(a: Answer<unknown> | undefined, complete: boolean): boolean {
  if (!a) return complete;
  return a.status === 'skipped' || (complete && a.status === 'not_asked');
}

function tickList<T extends string>(t: 'none' | 'notsure' | T[] | undefined): T[] {
  return Array.isArray(t) ? t : [];
}

function hasAny(list: string[], wanted: string[] | undefined): boolean {
  return !!wanted && list.some((x) => wanted.includes(x));
}

interface Ctx {
  a: Answers;
  complete: boolean;
  s01: string[];
  s02: string[];
  s03: string[];
  readings: BpReading[];
  /** M01 not known yet (partial visit): never read as high or low. */
  bpUnknownYet: boolean;
  /** M01 blank or fewer than 2 readings. */
  bpMissing: boolean;
  highSys: number | null;
  highDia: number | null;
  glucose: number[]; // rpg and fpg given, mg/dL
  age: number | undefined;
  dm: string | null | undefined;
}

function buildCtx(v: Visit): Ctx {
  const a = v.answers;
  const s01 = tickList(val(a.S01)?.ticks);
  const s02 = tickList(val(a.S02)?.ticks);
  const s03 = tickList(val(a.S03));
  const m01 = val(a.M01);
  const readings = m01 ? m01.readings : [];
  const bpUnknownYet = !v.complete && a.M01?.status === 'not_asked';
  const bpMissing = !bpUnknownYet && readings.length < 2;
  const highSys = readings.length ? Math.max(...readings.map((r) => r.sys)) : null;
  const highDia = readings.length ? Math.max(...readings.map((r) => r.dia)) : null;
  const m04 = val(a.M04);
  const glucose: number[] = [];
  if (m04 && m04 !== 'none') {
    if (typeof m04.rpg === 'number') glucose.push(m04.rpg);
    if (typeof m04.fpg === 'number') glucose.push(m04.fpg);
  }
  const s04 = val(a.S04);
  return {
    a, complete: v.complete, s01, s02, s03, readings, bpUnknownYet, bpMissing, highSys, highDia, glucose,
    age: typeof s04 === 'number' ? s04 : undefined,
    dm: val(a.S08)?.dm,
  };
}

/** High BP reading for E4 and E5: any reading ≥140 or ≥90; a missing M01 counts as possibly high (07 S1). */
function highReading(c: Ctx): boolean {
  if (c.bpUnknownYet) return false;
  const t = RF.shared.high_reading;
  if (c.readings.length === 0) return true;
  return c.readings.some((r) => r.sys >= t.sys_min || r.dia >= t.dia_min);
}

function hit(list: { id: string; text: string; source: string }[], id: string, tier: Tier, reasons?: string[]): RuleHit {
  const row = ruleRow(list, id);
  return reasons ? { id, tier, text: row.text, source: row.source, reasons } : { id, tier, text: row.text, source: row.source };
}

// ---------------------------------------------------------------- tiers 1-3

function tier1(c: Ctx): RuleHit[] {
  const L = RF.tier1;
  const out: RuleHit[] = [];
  const s01Val = val(c.a.S01);
  const s02Val = val(c.a.S02);
  const r = (id: string) => ruleRow(L, id);
  const e2 = hasAny(c.s01, r('E2').s01_any);
  if (hasAny(c.s01, r('E1').s01_any)) out.push(hit(L, 'E1', 1));
  if (e2) out.push(hit(L, 'E2', 1));
  if (e2 && s01Val?.gone === r('E3').s01_gone) out.push(hit(L, 'E3', 1));
  if (hasAny(c.s01, r('E4').s01_any) && highReading(c)) out.push(hit(L, 'E4', 1));
  if (hasAny(c.s01, r('E5').s01_any) && highReading(c)) out.push(hit(L, 'E5', 1));
  const e6 = r('E6');
  if (hasAny(c.s01, e6.s01_any) && c.highSys !== null && c.highDia !== null &&
      (c.highSys > (e6.sys_over as number) || c.highDia > (e6.dia_over as number))) out.push(hit(L, 'E6', 1));
  if (hasAny(c.s02, r('E7').s02_any)) out.push(hit(L, 'E7', 1));
  if (hasAny(c.s02, r('E8').s02_any) || s02Val?.ketone === r('E8').ketone) out.push(hit(L, 'E8', 1));
  const e8a = r('E8a');
  if (c.s02.filter((x) => (e8a.s02_count_of as string[]).includes(x)).length >= (e8a.count_min as number)) out.push(hit(L, 'E8a', 1));
  if (hasAny(c.s03, r('E9').s03_any)) out.push(hit(L, 'E9', 1));
  if (c.glucose.some((g) => g < (r('E10').glucose_below as number))) out.push(hit(L, 'E10', 1));
  return out;
}

function tier2(c: Ctx): RuleHit[] {
  const L = RF.tier2;
  const out: RuleHit[] = [];
  const r = (id: string) => ruleRow(L, id);
  const s02Val = val(c.a.S02);
  const u1 = r('U1');
  if (c.highSys !== null && c.highDia !== null &&
      (c.highSys > (u1.sys_over as number) || c.highDia > (u1.dia_over as number))) out.push(hit(L, 'U1', 2));
  const u2 = r('U2');
  if (c.highSys === u2.sys_equals || c.highDia === u2.dia_equals) out.push(hit(L, 'U2', 2));
  const u5 = r('U5');
  const dmYesOrNotsure = c.dm === 'yes' || c.dm === 'notsure';
  const sick = s02Val?.sicknow === 'yes' || s02Val?.sicknow === 'notsure';
  if ((dmYesOrNotsure && c.glucose.some((g) => g >= (u5.glucose_min_dm as number))) ||
      (dmYesOrNotsure && sick) ||
      (c.dm === 'yes' && c.s02.length > 0) ||
      c.glucose.some((g) => g >= (u5.glucose_min_any as number))) out.push(hit(L, 'U5', 2));
  if (hasAny(c.s03, r('U6a').s03_any)) out.push(hit(L, 'U6a', 2));
  const u6 = r('U6');
  if (c.glucose.some((g) => g < (u6.glucose_below as number) && g >= (u6.glucose_min as number))) out.push(hit(L, 'U6', 2));
  // U7: reached only when tier 1 fired nothing, so E8a did not fire.
  const u7 = r('U7');
  if (hasAny(c.s02, u7.s02_any) &&
      (c.glucose.length === 0 || c.glucose.some((g) => g >= (u7.glucose_min as number)))) out.push(hit(L, 'U7', 2));
  return out;
}

function tier3(c: Ctx): RuleHit[] {
  const L = RF.tier3;
  const out: RuleHit[] = [];
  if (val(c.a.S06) === 'yes') out.push(hit(L, 'X1', 3));
  if (c.age !== undefined && c.age < (ruleRow(L, 'X2').age_below as number)) out.push(hit(L, 'X2', 3));
  return out;
}

// ---------------------------------------------------------------- tiers 4-5

function tier4(c: Ctx): RuleHit[] {
  const L = RF.tier4;
  const out: RuleHit[] = [];
  const s08 = val(c.a.S08);
  const s09 = val(c.a.S09);
  const s10 = val(c.a.S10);
  if (val(c.a.S07) === 'yes') out.push(hit(L, 'H1', 4));
  if (s08?.ins === 'yes') out.push(hit(L, 'H2', 4));
  if (s08?.med === 'yes') out.push(hit(L, 'H3', 4));
  if (s09 === 'now' || s09 === 'past') out.push(hit(L, 'H4', 4));
  if (s10 && typeof s10 === 'object' && s10.events.length > 0 && s10.cleared !== 'yes') out.push(hit(L, 'H5', 4));
  return out;
}

const SAFETY_QS = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'M01', 'M04'] as const;

function tier5(c: Ctx): RuleHit[] {
  const a = c.a;
  const reasons: string[] = [];
  const s1 = ruleRow(RF.tier5, 'S1');
  // Not sure on any of S01-S10 (U5 did not fire, or the flow would have ended at tier 2).
  const s02v = val(a.S02);
  const s08v = val(a.S08);
  const s10v = val(a.S10);
  const notsure: [string, boolean][] = [
    ['S01', val(a.S01)?.ticks === 'notsure'],
    ['S02', s02v?.ticks === 'notsure' || s02v?.sicknow === 'notsure'],
    ['S03', val(a.S03) === 'notsure'],
    ['S04', val(a.S04) === 'notsure'],
    ['S06', val(a.S06) === 'notsure'],
    ['S07', val(a.S07) === 'notsure'],
    ['S08', !!s08v && (s08v.dm === 'notsure' || s08v.ins === 'notsure' || s08v.med === 'notsure')],
    ['S09', val(a.S09) === 'notsure'],
    ['S10', s10v === 'notsure' || (typeof s10v === 'object' && s10v.cleared === 'notsure')],
  ];
  for (const [q, yes] of notsure) if (yes) reasons.push(`notsure:${q}`);
  // Blank (skipped) S01-S10, M01, M04. M04 "none" is an answer.
  for (const q of SAFETY_QS) if (isBlank(a[q], c.complete)) reasons.push(`blank:${q}`);
  if (s02v && (s02v.ketone === null || s02v.sicknow === null)) reasons.push('blank:S02');
  if (s08v && (s08v.dm === null || s08v.ins === null || s08v.med === null)) reasons.push('blank:S08');
  if (typeof s10v === 'object' && s10v.cleared === null) reasons.push('blank:S10');
  // Any S01 or S02 tick that reached tier 5 fired no tier 1 or 2 rule.
  if (c.s01.length > 0) reasons.push('s01_tick');
  if (c.s02.length > 0) reasons.push('s02_tick');
  // M01 missing (fewer than 2 readings). M04 unclear. P02 unclear or bptx notsure.
  if (c.bpMissing) reasons.push('m01_missing');
  const m04 = val(a.M04);
  if (m04 && m04 !== 'none' && m04.unclear) reasons.push('m04_unclear');
  const p02 = val(a.P02);
  if (p02 && (p02.unclear || p02.bptx === 'notsure')) reasons.push('p02_unclear');
  // P06 chest, breath or notsure.
  const p06 = val(a.P06);
  if (p06 === 'notsure' || hasAny(tickList(p06), s1.p06_any)) reasons.push('p06');
  // G4-1: glucose ≥200 with no symptom, any dm answer.
  if (c.glucose.some((g) => g >= (s1.glucose_min as number))) reasons.push('glucose200');
  const uniq = [...new Set(reasons)];
  return uniq.length ? [hit(RF.tier5, 'S1', 5, uniq)] : [];
}

// ---------------------------------------------------------------- scores (section B)

function bandPoints(bands: { min?: number; max?: number; points: number }[], n: number): number | null {
  for (const b of bands) {
    if ((b.min === undefined || n >= b.min) && (b.max === undefined || n <= b.max)) return b.points;
  }
  return null;
}

function cbac(c: Ctx): CbacResult {
  const C = SC.cbac;
  const it = C.items;
  if (c.age === undefined || c.age < C.eligible_age_min) {
    return { status: 'not_scored', reason: C.not_scored_text, items: [], total: null, priority: null };
  }
  const a = c.a;
  const sex = val(a.S05);
  const waist = val(a.M03);
  let cb4: number | null = null;
  if (typeof waist === 'number' && (sex === 'F' || sex === 'M')) {
    const w = it['CB-4'][sex];
    cb4 = waist < w.low_below ? it['CB-4'].points.low : waist <= w.mid_max ? it['CB-4'].points.mid : it['CB-4'].points.high;
  }
  const pick = (table: Record<string, number>, k: string | undefined) => (k !== undefined && k in table ? table[k] : null);
  const items: ScoreItem[] = [
    { id: 'CB-1', points: bandPoints(it['CB-1'].bands, c.age), max: it['CB-1'].max },
    { id: 'CB-2', points: pick(it['CB-2'].points, val(a.T01)), max: it['CB-2'].max },
    { id: 'CB-3', points: pick(it['CB-3'].points, val(a.T02)), max: it['CB-3'].max },
    { id: 'CB-4', points: cb4, max: it['CB-4'].max },
    { id: 'CB-5', points: pick(it['CB-5'].points, val(a.T03)), max: it['CB-5'].max },
    { id: 'CB-6', points: pick(it['CB-6'].points, val(a.T04)), max: it['CB-6'].max },
  ];
  const known = items.reduce((s, x) => s + (x.points ?? 0), 0);
  const missingMax = items.reduce((s, x) => s + (x.points === null ? x.max : 0), 0);
  const complete = missingMax === 0 && items.every((x) => x.points !== null);
  const above = C.priority_above;
  const priority = known > above ? 'yes' : known + missingMax <= above ? 'no' : 'undecided';
  return { status: complete ? 'scored' : 'incomplete', items, total: known, priority };
}

function idrs(c: Ctx, flags: Set<string>): IdrsResult {
  const D = SC.idrs;
  const it = D.items;
  if (c.dm !== 'no') return { status: 'skipped', reason: D.skipped_text, items: [], total: null, range: null, cut: null };
  if (c.age === undefined || c.age < D.eligible_age_min) {
    return { status: 'not_scored', reason: D.not_scored_text, items: [], total: null, range: null, cut: null };
  }
  const a = c.a;
  const t05 = val(a.T05);
  const id2 = t05 !== undefined && t05 in it['ID-2'].points ? it['ID-2'].points[t05 as 'none' | 'one' | 'both'] : null;
  const t06 = val(a.T06);
  const t07 = val(a.T07);
  let id3: number | null = null;
  if (t06 !== undefined && t07 !== undefined) {
    const active = (t06 === 'yes' ? 1 : 0) + (t07 === 'strenuous' ? 1 : 0);
    id3 = active === 2 ? it['ID-3'].points.both_active : active === 1 ? it['ID-3'].points.one_active : it['ID-3'].points.neither;
  }
  const sex = val(a.S05);
  const waist = val(a.M03);
  let id4: number | null = null;
  if (typeof waist === 'number' && (sex === 'F' || sex === 'M')) {
    const w = it['ID-4'][sex];
    if (waist < w.low_below) id4 = it['ID-4'].points.low;
    else if (waist <= w.mid_max) id4 = it['ID-4'].points.mid;
    else if (waist >= w.high_min) id4 = it['ID-4'].points.high;
    else flags.add('F-WGAP'); // in a gap: not scored, no rounding rule invented
  }
  const items: ScoreItem[] = [
    { id: 'ID-1', points: bandPoints(it['ID-1'].bands, c.age), max: it['ID-1'].max },
    { id: 'ID-2', points: id2, max: it['ID-2'].max },
    { id: 'ID-3', points: id3, max: it['ID-3'].max },
    { id: 'ID-4', points: id4, max: it['ID-4'].max },
  ];
  const known = items.reduce((s, x) => s + (x.points ?? 0), 0);
  const missingMax = items.reduce((s, x) => s + (x.points === null ? x.max : 0), 0);
  const cutAt = D.cut_point;
  const cut = known >= cutAt ? 'at_or_above' : known + missingMax < cutAt ? 'below' : 'undecided';
  return {
    status: missingMax === 0 ? 'scored' : 'incomplete',
    items, total: known, range: [known, known + missingMax], cut,
  };
}

// ---------------------------------------------------------------- bands (section C)

function fmt(n: number): string {
  return String(Math.round(n * 100) / 100);
}

function bandsAndFlags(c: Ctx, bmi: number | null, flags: Set<string>): { bands: BandHit[]; bp1: boolean } {
  const a = c.a;
  const out: BandHit[] = [];
  const dm = BD.dm;
  // DM-S (only when S08 dm = no).
  if (c.dm === 'no') {
    const f: { code: string; label: string; value: string }[] = [];
    const S = dm['DM-S'];
    const sex = val(a.S05);
    const waist = val(a.M03);
    if (bmi !== null && bmi >= S.bmi_min) f.push({ code: 'C04', label: S.factor_labels.C04, value: fmt(bmi) });
    if (typeof waist === 'number' && (sex === 'F' || sex === 'M') && waist >= S.waist_min[sex]) {
      f.push({ code: 'C05', label: S.factor_labels.C05, value: String(waist) });
    }
    if (c.highSys !== null && c.highDia !== null && (c.highSys >= S.sys_min || c.highDia >= S.dia_min)) {
      f.push({ code: 'C17', label: S.factor_labels.C17, value: `${c.highSys}/${c.highDia}` });
    }
    if (hasAny(tickList(val(a.P01)), S.p01_any)) f.push({ code: 'P01-htn', label: S.factor_labels['P01-htn'], value: 'yes' });
    if (val(a.P02)?.bptx === 'yes') f.push({ code: 'P02-bptx', label: S.factor_labels['P02-bptx'], value: 'yes' });
    if (f.length) out.push({ id: 'DM-S', text: S.text, factors: f });
  }
  const m04 = val(a.M04);
  if (m04 && m04 !== 'none') {
    if (typeof m04.fpg === 'number') {
      if (m04.fpg >= dm['DM-F2'].fpg_min) out.push({ id: 'DM-F2', text: dm['DM-F2'].text, value: String(m04.fpg) });
      else if (m04.fpg >= dm['DM-F1'].fpg_min && m04.fpg <= dm['DM-F1'].fpg_max) out.push({ id: 'DM-F1', text: dm['DM-F1'].text, value: String(m04.fpg) });
    }
    if (typeof m04.a1c === 'number') {
      // shortcut: a value between 6.4 and 6.5 (e.g. 6.45) gets no band; HbA1c is entered to one decimal.
      if (m04.a1c >= dm['DM-A2'].a1c_min) out.push({ id: 'DM-A2', text: dm['DM-A2'].text, value: String(m04.a1c) });
      else if (m04.a1c >= dm['DM-A1'].a1c_min && m04.a1c <= dm['DM-A1'].a1c_max) out.push({ id: 'DM-A1', text: dm['DM-A1'].text, value: String(m04.a1c) });
    }
  }
  // BP bands (C16). Readings ≥180 or ≥110 also carry the U1/U2 red flag (U6: flags no longer stop first).
  let bp1 = false;
  if (c.readings.length >= 2) {
    const B = BD.bp;
    const hi = (r: BpReading) => r.sys >= B.sys_min || r.dia >= B.dia_min;
    bp1 = c.readings.every((r) => r.sys >= B.sys_min) || c.readings.every((r) => r.dia >= B.dia_min);
    if (bp1) out.push({ id: 'BP-1', text: B['BP-1'].text });
    else if (c.readings.some(hi)) {
      const r = c.readings.find(hi)!;
      out.push({ id: 'BP-2', text: B['BP-2'].text, value: `${r.sys}/${r.dia}` });
    } else out.push({ id: 'BP-0', text: B['BP-0'].text });
  }
  // Flags.
  const F = BD.flags;
  if (c.age === F['F-AGE18'].age) flags.add('F-AGE18');
  if (bmi !== null && bmi === F['F-BMI23'].bmi) flags.add('F-BMI23');
  if (val(a.S05) === 'O') flags.add('F-SEXO');
  return { bands: out, bp1 };
}

// ---------------------------------------------------------------- plan (section D)

/** U6 (audit K10, finding 9): 05 REVIEW rows that speak about seeing a doctor are prompts for the doctor, never printed. */
const DOCTOR_PROMPT = new Set(['P4', 'P4-BP1', 'P4-LX', 'P7-EMPTY', 'P9', 'P11', 'P12', 'D3']);
/** 05 rows whose action column is DON'T (05-dos-donts-v1.csv). Every other plan row reads as a do. */
const DONT_ROWS = new Set(['05 D2', '05 D4', '05 B2', '05 B4', '05 S1', '05 S3', '05 S4', '05 S5', '05 T1', '05 T2', '05 T4', '05 T5', '05 A1', '05 A2']);
/** Hours from a 'hh:mm-hh:mm' answer, across midnight. null when it cannot be read. */
function hoursBetween(s: string | undefined): number | null {
  const m = /(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/.exec(s ?? '');
  if (!m) return null;
  const start = Number(m[1]) * 60 + Number(m[2]);
  const end = Number(m[3]) * 60 + Number(m[4]);
  return Math.round((((end - start) + 1440) % 1440) / 30) / 2;
}
const base_bmi = (c: Ctx) => { const b = computeBmi(c); return b === null ? '' : b.toFixed(1); };

function line(id: keyof typeof PL.lines, opts: { afterOk?: boolean; params?: Record<string, string>; text?: string; off?: PlanLine['off'] } = {}): PlanLine {
  const row = PL.lines[id] as { section: string; source_rows: string[]; text: string; audience?: string };
  const l: PlanLine = {
    id,
    source_rows: row.source_rows,
    section: row.section as PlanLine['section'],
    audience: row.audience === 'coach' || DOCTOR_PROMPT.has(id) ? 'coach' : 'person',
    text: opts.text ?? row.text,
  };
  if (opts.afterOk) l.after_doctor_ok = true;
  if (opts.params) l.params = opts.params;
  if (opts.off) l.off = opts.off;
  return l;
}

function buildPlan(c: Ctx, bp1: boolean): Plan {
  const a = c.a;
  const missing: string[] = [];
  const p01 = tickList(val(a.P01));
  const p06 = tickList(val(a.P06));
  const p04 = val(a.P04);
  const p05 = val(a.P05);
  const p07 = val(a.P07);
  const t03 = val(a.T03);
  const s10 = val(a.S10);
  const K = PL.codes;

  // food
  let food = '';
  if (p04) food = K.food[p04.food];
  else missing.push('P04');
  // activity
  let act = 'A0';
  if (t03 === 'ge150') act = 'A2';
  else {
    if (t03 === undefined) missing.push('T03');
    if (!p05) missing.push('P05'); // shortcut: no P05 is read as 0 days (the cautious A0)
    act = p05 && p05.days >= 1 ? 'A1' : 'A0';
  }
  // limit
  const joint = hasAny(p06, K.limit_p06_joint) || hasAny(p01, K.limit_p01_joint);
  const heart = hasAny(p01, K.limit_p01_heart) || c.dm === 'yes' ||
    (typeof s10 === 'object' && s10 !== null && s10.events.length > 0 && s10.cleared === 'yes') || bp1;
  const limit = p06.includes('docno') ? 'LX' : joint && heart ? 'LJH' : joint ? 'LJ' : heart ? 'LH' : 'L0';
  // timing, salt
  if (!p07) missing.push('P07');
  const timing = p07?.shift === 'yes' ? 'TS' : 'TD';
  const salt = p07?.heat === 'yes' ? 'SR' : 'S5';
  const pd = p01.includes('prediab');
  const dmx = c.dm === 'yes';

  const lines: PlanLine[] = [];
  // Diet
  lines.push(line('D1'));
  const local = p04?.local?.trim() ?? '';
  lines.push(local ? line('P7', { text: PL.lines.P7.text.replace('{local}', local), params: { local } }) : line('P7-EMPTY'));
  lines.push(line('D2'));
  lines.push(line('P6a'));
  if (food === 'E') lines.push(line('P6e'));
  if (food === 'N') lines.push(line('P6n'));
  // SR: the salt lines are kept but start off, so the doctor can bring them back (audit finding 8).
  if (salt === 'SR') lines.push(line('P11'));
  const so = salt === 'SR' ? { off: 'SR' as const } : {};
  lines.push(line('B1', so), line('B2', so), line('SALT', so));
  // Activity
  // LX: the activity lines are kept but start off, so the doctor can bring them back (audit finding 8).
  const lx = limit === 'LX';
  if (lx) lines.push(line('P4-LX'));
  {
    const ok = limit === 'LH' || limit === 'LJH';
    const o = lx ? { off: 'LX' as const } : { afterOk: ok };
    if (act === 'A2') lines.push(line('B3-KEEP', o));
    lines.push(line('D4', o));
    lines.push(line(limit === 'LJ' || limit === 'LJH' || (lx && joint) ? 'P5' : 'D5', o));
    if (act !== 'A2') lines.push(line('B3', o));
    lines.push(line(act === 'A2' ? 'TARGET' : 'TARGET-GRADUAL', o));
    if (act === 'A0') lines.push(line('P10', o), line('B4', o));
    if (act === 'A1') lines.push(line('P10', o));
    if (ok) {
      lines.push(line('P4'));
      if (bp1) lines.push(line('P4-BP1'));
    }
    const times = p07 ? { work: p07.work, sleep: p07.sleep } : undefined;
    lines.push(line(timing === 'TS' ? 'P8-TS' : 'P8-TD', { ...o, params: times }));
    if (dmx) lines.push(line('P12', lx ? o : {})); // starts off under LX: the doctor said not to exercise
  }
  // Other
  if (timing === 'TS' && (val(a.P02)?.meds ?? []).some((m) => m.withFood === 'yes')) lines.push(line('P9'));
  if (pd) lines.push(line('D3'));
  // U6: rows from research/05-dos-donts-add.csv, each picked by its own answer.
  // Tamul is a distinct self-report. Never infer tobacco exposure or change screening scores.
  // U7: the diet grid (P03) picks the sweets lines and puts the lines about this person's habits first.
  // "Often" = 3-5 days or daily, "rarely" = never or 1-2 days: the grid's own answer bands, no new number.
  const p03 = val(a.P03) ?? {};
  const often = (k: string) => p03[k] === '3-5' || p03[k] === 'daily';
  const rarely = (k: string) => p03[k] === 'never' || p03[k] === '1-2';
  const na = { off: 'NA' as const };
  const sw = p03.sweet === undefined ? na : often('sweet') ? {} : { off: 'RARE' as const };
  lines.push(line('S1', sw), line('S2', sw), line('S3', sw), line('S4', sw), line('S5', sw));
  if (!Object.keys(p03).some(k=>k!=='tamul')) missing.push('P03');
  const t01 = val(a.T01);
  const tobacco = t01 === 'sometimes' || t01 === 'daily';
  if (tobacco) lines.push(line('T1'), line('T4'), line('T2'), line('T3'));
  if (p03.tamul==='yes') lines.push(line('T5'));
  if (val(a.T02) === 'yes') {
    lines.push(line('A2'));
    if (c.dm === 'yes') lines.push(line('A1'));
    lines.push(line('A3', { off: 'PICK' })); // 05-add A2 and A3 differ (avoid vs cut down): doctor picks
  }
  const sleepH = hoursBetween(p07?.sleep); // the 6-8 hours are the row's own numbers (05-add SL1)
  const sleepOff = sleepH !== null && (sleepH < 6 || sleepH > 8);
  if (sleepOff) lines.push(line('SL1'), line('SL4'));
  if (p01.includes('apnoea')) lines.push(line('SL3'));
  // Coach only
  lines.push(line('P1'), line('P2'), line('P3'));
  // U6 (owner 19:35): each line says why, from this patient's answers. Plain words, no rule ids.
  // Readings are the patient's own numbers; no new cut point is used (bp1 and "high" reuse C16/E4 rows).
  const bp = c.readings.map((r) => `${r.sys}/${r.dia}`).join(' and ');
  const highBp = c.readings.some((r) => r.sys >= RF.shared.high_reading.sys_min || r.dia >= RF.shared.high_reading.dia_min);
  const FOOD_WORD: Record<string, string> = { V: 'vegetarian', E: 'vegetarian, eats eggs', N: 'eats fish, chicken or meat' };
  const actWord = act === 'A2' ? 'active 150 minutes a week or more' : act === 'A1' ? `active ${p05?.days} day${p05?.days === 1 ? '' : 's'} a week` : 'not active now';
  const heartWhy = [
    hasAny(p01, K.limit_p01_heart) ? 'heart or BP condition told by a doctor' : '',
    c.dm === 'yes' ? 'has diabetes' : '',
    typeof s10 === 'object' && s10 !== null && s10.events.length > 0 && s10.cleared === 'yes' ? 'past heart event, cleared to exercise' : '',
    bp1 ? `BP ${bp}` : '',
  ].filter(Boolean);
  const tobaccoWord = t01 === 'daily' ? 'uses tobacco daily' : 'uses tobacco sometimes';
  const sleepWord = `sleeps about ${sleepH} hours`;
  const because: Record<string, string[]> = {
    P7: [`can get ${local} nearby`],
    'P7-EMPTY': ['no nearby vegetables named'],
    P6a: food === 'V' || food === 'E' ? [FOOD_WORD[food]] : [],
    P6e: ['eats eggs'],
    P6n: ['eats fish, chicken or meat'],
    B1: highBp ? [`BP ${bp}`] : [], B2: highBp ? [`BP ${bp}`] : [], SALT: highBp ? [`BP ${bp}`] : [],
    P11: ['heavy work in heat'],
    'B3-KEEP': [actWord], B3: [actWord], TARGET: [actWord], 'TARGET-GRADUAL': [actWord], P10: [actWord], B4: [actWord],
    P5: ['joint, knee or back limits'],
    P4: heartWhy, 'P4-BP1': [`BP ${bp}`], 'P4-LX': ['a doctor said not to exercise'],
    'P8-TS': ['shift or night work'], 'P8-TD': p07?.work ? [`works ${p07.work}`] : ['day work'],
    P9: ['shift work', 'medicine taken with food'],
    D3: ['told they have prediabetes'],
    P12: ['has diabetes'],
    T5: ['reports chewing tamul'], T1: [tobaccoWord], T4: [tobaccoWord], T2: [tobaccoWord], T3: [tobaccoWord],
    A1: ['alcohol daily', 'has diabetes'], A2: ['alcohol daily'], A3: ['alcohol daily'],
    SL1: sleepH !== null ? [sleepWord] : [], SL4: sleepH !== null ? [sleepWord] : [],
    SL3: ['sleep apnoea told by a doctor'],
    P2: base_bmi(c) ? [`BMI ${base_bmi(c)}`] : [], P3: typeof val(a.M03) === 'number' ? [`waist ${val(a.M03)} cm`] : [],
  };
  const FREQ: Record<string, string> = { never: 'never', '1-2': '1-2 days a week', '3-5': '3-5 days a week', daily: 'daily' };
  const habit = (k: string, what: string) => (p03[k] ? [`${what} ${FREQ[p03[k]] ?? p03[k]}`] : []);
  const HABIT: Record<string, string[]> = {
    B1: often('salty') ? habit('salty', 'salty snacks') : [],
    B2: [...(often('salty') ? habit('salty', 'salty snacks') : []), ...(often('table') ? habit('table', 'adds salt at the table') : [])],
    SALT: often('table') ? habit('table', 'adds salt at the table') : [],
    D2: often('packaged') ? habit('packaged', 'packaged food') : [],
    D1: [...(rarely('fruit') ? habit('fruit', 'fruit') : []), ...(rarely('veg') ? habit('veg', 'vegetables') : [])],
    P7: rarely('veg') ? habit('veg', 'vegetables') : [],
    P6a: [...(rarely('grain') ? habit('grain', 'whole grains') : []), ...(rarely('dal') ? habit('dal', 'dal or pulses') : [])],
    S1: often('sweet') ? habit('sweet', 'sweets or sugary drinks') : [], S2: often('sweet') ? habit('sweet', 'sweets or sugary drinks') : [],
    S3: often('sweet') ? habit('sweet', 'sweets or sugary drinks') : [], S4: often('sweet') ? habit('sweet', 'sweets or sugary drinks') : [],
    S5: often('sweet') ? habit('sweet', 'sweets or sugary drinks') : [],
    'B3-KEEP': p05?.type ? [`does ${p05.type}`] : [], B3: p05 && p05.days > 0 && p05.type ? [`does ${p05.type} ${p05.days} days a week, ${p05.min} minutes`] : [],
  };
  for (const l of lines) {
    const b = [...(HABIT[l.id] ?? []), ...(because[l.id] ?? []), ...(l.after_doctor_ok ? heartWhy : [])];
    l.because = b.length ? [...new Set(b)] : ['in every plan'];
    l.kind = l.source_rows.some((s) => DONT_ROWS.has(s)) ? 'dont' : 'do';
  }
  // Lines about this person's own habits come first in their group (stable sort keeps the rest in order).
  const mine = (l: PlanLine) => ((HABIT[l.id] ?? []).length ? 0 : 1);
  lines.sort((x, y) => mine(x) - mine(y));
  const id = `PL-${food}-${act}-${limit}-${timing}-${salt}${pd ? '+PD' : ''}${dmx ? '+DM' : ''}`;
  const codes = [`PL-${food}`, `PL-${act}`, `PL-${limit}`, `PL-${timing}`, `PL-${salt}`];
  if (pd) codes.push('PL+PD');
  if (dmx) codes.push('PL+DM');
  return { id, codes, header: PL.header, lines, missing_inputs: missing };
}

// ---------------------------------------------------------------- evaluate

function emptyFired(): FiredByTier {
  return { 1: [], 2: [], 3: [], 4: [], 5: [] };
}

function referralReadings(c: Ctx): ReferralReadings {
  const m04 = val(c.a.M04);
  let sugar: ReferralReadings['sugar'] = null;
  if (m04 && m04 !== 'none') {
    sugar = {};
    if (typeof m04.rpg === 'number') sugar.rpg = m04.rpg;
    if (typeof m04.fpg === 'number') sugar.fpg = m04.fpg;
    if (typeof m04.a1c === 'number') sugar.a1c = m04.a1c;
  }
  return { bp: c.readings.map((r) => ({ sys: r.sys, dia: r.dia })), sugar };
}

function computeBmi(c: Ctx): number | null {
  const m02 = val(c.a.M02);
  if (!m02 || !(m02.heightCm > 0) || !(m02.weightKg > 0)) return null;
  const m = m02.heightCm / 100;
  return m02.weightKg / (m * m); // not rounded before comparing (11-rules.md M02)
}

function flagHits(ids: Set<string>): FlagHit[] {
  const F = BD.flags as Record<string, { text: string; source: string }>;
  const order = ['F-AGE18', 'F-AGE20', 'F-BMI23', 'F-SEXO', 'F-WGAP'];
  return order.filter((id) => ids.has(id)).map((id) => ({ id, text: F[id].text, source: F[id].source }));
}

/** Tier -> red flag level (the old stop outcomes, now only a label on the flag). */
const LEVEL: Record<Tier, RedFlagLevel> = { 1: 'emergency', 2: 'urgent', 3: 'out_of_scope', 4: 'hold', 5: 'stop_and_refer' };

/**
 * U6 (owner 2027-01-01 19:05, 19:16): a red flag flags, it never blocks. Every tier runs on every
 * complete visit and a plan is always drafted. Numbers, cut points and shown lines are unchanged.
 * What the old stop order implied is kept: U7 only when tier 1 fired nothing, E8a overrides U5 and U7,
 * and S1's "tick that fired no tier 1 or 2 rule" only when tiers 1 and 2 fired nothing.
 */
export function evaluate(visit: Visit): EvalResult {
  const c = buildCtx(visit);
  const meta = rules.meta;
  const fired = emptyFired();
  const flagsOf = () => ([1, 2, 3, 5, 4] as Tier[]).flatMap((t) => fired[t].map((h) => ({ ...h, level: LEVEL[t] })));
  const base = {
    condition_pack: 'dm-bp' as const,
    rule_version: meta.rule_version,
    engine_revision: ENGINE_REVISION,
    found_so_far: !visit.complete,
    readings: referralReadings(c),
    bmi: computeBmi(c),
    draft_label: meta.draft_label,
  };

  // Tier 1 runs on every call, partial or complete (G2). A partial visit runs tier 1 only (F3).
  fired[1] = tier1(c);
  if (!visit.complete) {
    return {
      ...base, disposition: 'in_progress', disposition_text: meta.dispositions.in_progress.text,
      fired, red_flags: flagsOf(), rule_ids_fired: fired[1].map((h) => h.id),
      cbac: null, idrs: null, bands: [], flags: [], plan: null,
    };
  }
  const t1 = new Set(fired[1].map((h) => h.id));
  fired[2] = tier2(c).filter((h) => !(h.id === 'U7' && t1.size) && !(t1.has('E8a') && (h.id === 'U5' || h.id === 'U7')));
  fired[3] = tier3(c);
  fired[4] = tier4(c);
  fired[5] = tier5(fired[1].length + fired[2].length ? { ...c, s01: [], s02: [] } : c);
  const red_flags = flagsOf();

  // Scores and bands for the clinician.
  const flagSet = new Set<string>();
  const cb = cbac(c);
  const id = idrs(c, flagSet);
  if ((id.status === 'scored' || id.status === 'incomplete') && c.age === BD.flags['F-AGE20'].age) flagSet.add('F-AGE20');
  const { bands, bp1 } = bandsAndFlags(c, base.bmi, flagSet);
  const flags = flagHits(flagSet);

  const ids = red_flags.map((h) => h.id);
  if (cb.status === 'scored' || cb.status === 'incomplete') {
    ids.push('CB-T');
    if (cb.priority !== 'no') ids.push('CB-P');
  }
  if (id.status === 'scored' || id.status === 'incomplete') ids.push('ID-T', 'ID-C');
  ids.push(...bands.map((b) => b.id), ...flags.map((f) => f.id));
  const plan = buildPlan(c, bp1);
  ids.push(...plan.codes);
  // K5 (audit smallest fix): pregnant or under 18 still gets a drafted plan, every line starting off.
  const x = fired[3][0]?.id as 'X1' | 'X2' | undefined;
  if (x) plan.lines = plan.lines.map((l) => (l.audience === 'person' ? { ...l, off: x } : l));
  return {
    ...base,
    disposition: 'plan',
    disposition_text: meta.dispositions.plan.text,
    fired,
    red_flags,
    rule_ids_fired: ids,
    cbac: cb, idrs: id, bands, flags, plan,
  };
}

export const ENGINE_REVISION='demo.2'
export const PLAN_VERSION=rules.meta.rule_version+'/'+ENGINE_REVISION
