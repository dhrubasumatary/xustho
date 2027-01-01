// Screen state <-> engine Answers. The engine (src/engine, Builder E) is the only place rules live.
// Joins the S01/S02 group screens into one answer (F-build-plan 1b, HANDOFF-E "What U must know" 2).
import { evaluate, parseCsv, rowToAnswers, rules } from '../engine';
import type { Answer, Answers, EvalResult, QuestionId } from '../engine/types';
import csvText from '../../tests/fixtures/11-test-patients.csv?raw';

/* eslint-disable @typescript-eslint/no-explicit-any */
type QDef = any;
const QUESTIONS: QDef[] = rules.questions.questions as QDef[];
export const qdef = (id: string): QDef => QUESTIONS.find((x) => x.id === id);
export const COMMON = rules.questions.common;

export type TickState = 'none' | 'notsure' | string[];
export interface UiState {
  t: Record<string, TickState | undefined>; // tick screens
  v: Record<string, any>; // flat values, e.g. 'S05', 'S01.gone', 'M01.s1'
  done: string[]; // screens the person tapped Done / Next on
}
export const EMPTY_UI: UiState = { t: {}, v: {}, done: [] };

// Plain clinic words, shown in the top strip (owner 19:24).
export type Section = 'Symptoms and history' | 'Measurements' | 'Habits and family' | 'Food and daily life';
export interface ScreenDef { id: string; section: Section; when?: (u: UiState) => boolean }

const notMale = (u: UiState) => u.v.S05 !== 'M';
const noDm = (u: UiState) => u.v['S08.dm'] !== 'yes';

export const SCREENS: ScreenDef[] = [
  ...['S01a', 'S01b', 'S01c', 'S02a', 'S02b', 'S02c', 'S02d', 'S03'].map((id) => ({ id, section: 'Symptoms and history' as const })),
  { id: 'S06', section: 'Symptoms and history', when: notMale },
  ...['S07', 'S08', 'S09', 'S10'].map((id) => ({ id, section: 'Symptoms and history' as const })),
  ...['M01', 'M02', 'M03', 'M04'].map((id) => ({ id, section: 'Measurements' as const })),
  { id: 'T01', section: 'Habits and family' }, { id: 'T02', section: 'Habits and family' }, { id: 'T03', section: 'Habits and family' }, { id: 'T04', section: 'Habits and family' },
  { id: 'T05', section: 'Habits and family', when: noDm }, { id: 'T06', section: 'Habits and family' }, { id: 'T07', section: 'Habits and family', when: noDm },
  // U7: the P03 diet grid is back (audit finding 7).
  ...['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07'].map((id) => ({ id, section: 'Food and daily life' as const })),
];

/**
 * U7 visit order: a few topic pages, several questions each (owner 2027-01-01).
 * Each page lists screen ids from SCREENS; hidden ones (S06 for men, T05/T07 with known diabetes) drop out.
 */
export interface PageDef { id: string; title: string; screens: string[] }
export const PAGES: PageDef[] = [
  { id:'symptoms', title:'Chest and neurological signs', screens:['S01a','S01b'] },
  { id:'onset', title:'Other symptoms and onset', screens:['S01c'] },
  { id:'recent', title:'Recent symptoms', screens:['S02a','S02b'] },
  { id:'ketone', title:'Illness and ketones', screens:['S02c','S02d'] },
  { id:'now', title:'Symptoms right now', screens:['S03'] },
  { id:'measures', title:'Blood pressure', screens:['M01'] },
  { id:'body', title:'Body measurements', screens:['M02','M03'] },
  { id:'lab', title:'Lab results', screens:['M04'] },
  { id:'history', title:'Health history', screens:['S06','S07','S08','S09'] },
  { id:'events', title:'Heart and vascular history', screens:['S10'] },
  { id:'conditions', title:'Other conditions', screens:['P01'] },
  { id:'meds', title:'Medicines', screens:['P02'] },
  { id:'family', title:'Family history and habits', screens:['T04','T05','T01','T02'] },
  { id:'food', title:'Local foods', screens:['P04'] },
  { id:'week', title:'Weekly intake', screens:['P03'] },
  { id:'activity', title:'Activity', screens:['P05','T03','T06','T07'] },
  { id:'limits', title:'Movement limits', screens:['P06'] },
  { id:'hours', title:'Work and sleep', screens:['P07'] },
]
export const stages = [
  {title:'Symptoms',start:0},{title:'Readings',start:5},{title:'History',start:8},
  {title:'Food',start:13},{title:'Activity',start:15}
]
export const pageScreens = (p: PageDef, u: UiState) => { const vis = new Set(visibleScreens(u).map((s) => s.id)); return p.screens.filter((id) => vis.has(id)); };
/** Diet grid items and how-often answers (the CSV's own values). */
export const P03_ITEMS: { code: string; label: string }[] = [
  { code: 'salty', label: 'Salty snacks or salty packaged food' }, { code: 'table', label: 'Extra salt added at the table' },
  { code: 'fried', label: 'Fried or fatty food' }, { code: 'sweet', label: 'Sweets or sugary drinks' },
  { code: 'packaged', label: 'Packaged ready-to-eat food' }, { code: 'fruit', label: 'Fresh fruit' }, { code: 'veg', label: 'Vegetables' },
  { code: 'grain', label: 'Whole grains or millets' }, { code: 'dal', label: 'Dal, pulses or beans' },
];
const habitKeys=[...P03_ITEMS.map(i=>i.code),'tamul']
export const P03_FREQ: { code: string; label: string }[] = [
  { code: 'never', label: 'Never' }, { code: '1-2', label: '1-2 days' }, { code: '3-5', label: '3-5 days' }, { code: 'daily', label: 'Daily' },
];
export const visibleScreens = (u: UiState) => SCREENS.filter((s) => !s.when || s.when(u));

// The one S01c tick stands for six codes that route the same; the engine gets 'dizzy' (HANDOFF-E note 2).
const S01_COMBINED = 'dizzy+blurred+ears+nosebleed+anxious+uneven';
const S01_COMBINED_CODES = ['dizzy', 'blurred', 'ears', 'nosebleed', 'anxious', 'uneven'];

export function groupDef(screen: string): { q: QDef; heading?: string; ticks: string[]; fields: string[] } {
  const qid = screen.slice(0, 3);
  const q = qdef(qid);
  const g = q.groups?.find((x: QDef) => x.screen === screen);
  if (g) return { q, heading: g.heading, ticks: g.ticks, fields: g.fields ?? [] };
  return { q, ticks: (q.ticks ?? []).map((t: QDef) => t.code), fields: [] };
}
export const tickLabel = (q: QDef, code: string): string => q.ticks.find((t: QDef) => t.code === code)?.label ?? code;

const ok = <T,>(value: T): Answer<T> => ({ status: 'answered', value });
const num = (s: unknown): number | undefined => {
  if (s === undefined || s === null || s === '') return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
};
const hasTicks = (t: TickState | undefined): t is string[] | 'none' | 'notsure' => t !== undefined && !(Array.isArray(t) && t.length === 0);

/** Join tick group screens into one tick answer, or null when it is not answered. */
function joinGroups(u: UiState, screens: string[]): { ticks: TickState | null; allDone: boolean } {
  const states = screens.map((s) => u.t[s]);
  const allDone = screens.every((s) => u.done.includes(s));
  const picked = states.flatMap((s) => (Array.isArray(s) ? s : []));
  if (picked.length) return { ticks: [...new Set(picked.map((c) => (c === S01_COMBINED ? 'dizzy' : c)))], allDone };
  if (states.includes('notsure')) return { ticks: 'notsure', allDone };
  if (states.every((s) => s === 'none')) return { ticks: 'none', allDone };
  return { ticks: null, allDone };
}

export function toAnswers(u: UiState, complete: boolean): Answers {
  const v = u.v;
  const done = (...ids: string[]) => ids.every((id) => u.done.includes(id));
  const blank = <T,>(...ids: string[]): Answer<T> => (done(...ids) ? { status: 'skipped' } : { status: 'not_asked' });
  const na = <T,>(): Answer<T> => ({ status: 'not_applicable' });
  const single = <T,>(id: string): Answer<T> => (v[id] !== undefined ? ok(v[id] as T) : blank(id));
  const ticks = <T,>(id: string): Answer<T> => (hasTicks(u.t[id]) ? ok(u.t[id] as T) : blank(id));

  const s01 = joinGroups(u, ['S01a', 'S01b', 'S01c']);
  const s02 = joinGroups(u, ['S02a', 'S02b', 'S02c']);
  // On a complete visit a blank group makes the whole question blank (F 1b), unless a tick was found.
  const groupAnswer = <T,>(j: typeof s01, ids: string[], build: (t: TickState) => T): Answer<T> => {
    if (j.ticks && (Array.isArray(j.ticks) || j.allDone)) return ok(build(j.ticks));
    if (j.ticks === 'notsure') return ok(build('notsure'));
    return j.allDone || (complete && ids.some((id) => u.done.includes(id))) ? { status: 'skipped' } : { status: 'not_asked' };
  };

  const s10t = u.t.S10;
  const readings = [['M01.s1', 'M01.d1'], ['M01.s2', 'M01.d2']]
    .map(([s, d]) => ({ sys: num(v[s]), dia: num(v[d]) }))
    .filter((r): r is { sys: number; dia: number } => r.sys !== undefined && r.dia !== undefined);
  const m04 = { rpg: num(v['M04.rpg']), fpg: num(v['M04.fpg']), a1c: num(v['M04.a1c']) };
  const m04obj = Object.fromEntries(Object.entries(m04).filter(([, x]) => x !== undefined)) as { rpg?: number; fpg?: number; a1c?: number; unclear?: boolean };
  if (v['M04.unclear']) m04obj.unclear = true;
  const meds = (v['P02.meds'] as { name: string; withFood: 'yes' | 'no' | 'notsure' }[] | undefined)?.filter((m) => m.name.trim());
  const age = v.S04 === 'notsure' ? 'notsure' : num(v.S04);

  return {
    S01: groupAnswer(s01, ['S01a', 'S01b', 'S01c'], (t) => ({ ticks: t as never, gone: v['S01.gone'] ?? null })),
    S02: groupAnswer(s02, ['S02a', 'S02b', 'S02c', 'S02d'], (t) => ({ ticks: t as never, ketone: v['S02.ketone'] ?? null, sicknow: v['S02.sicknow'] ?? null })),
    S03: ticks('S03'),
    S04: age !== undefined ? ok(age) : blank('patient'),
    S05: single('S05'),
    S06: v.S05 === 'M' ? na() : single('S06'),
    S07: single('S07'),
    S08: v['S08.dm'] || v['S08.ins'] || v['S08.med'] || done('S08')
      ? ok({ dm: v['S08.dm'] ?? null, ins: v['S08.ins'] ?? null, med: v['S08.med'] ?? null, ...(v['S08.medName'] ? { medName: v['S08.medName'] } : {}) })
      : blank('S08'),
    S09: single('S09'),
    S10: s10t === 'none' || s10t === 'notsure' ? ok(s10t)
      : Array.isArray(s10t) && s10t.length ? ok({ events: s10t as never, date: v['S10.date'] || 'unknown', cleared: v['S10.cleared'] ?? null })
      : blank('S10'),
    M01: readings.length ? ok({ readings }) : blank('M01'),
    M02: num(v['M02.h']) && num(v['M02.w']) ? ok({ heightCm: num(v['M02.h'])!, weightKg: num(v['M02.w'])! }) : blank('M02'),
    M03: num(v.M03) !== undefined ? ok(num(v.M03)!) : blank('M03'),
    M04: v['M04.none'] ? ok('none' as const) : Object.keys(m04obj).length ? ok(m04obj) : blank('M04'),
    T01: single('T01'), T02: single('T02'), T03: single('T03'), T04: single('T04'),
    T05: noDm(u) ? single('T05') : na(),
    T06: single('T06'),
    T07: noDm(u) ? single('T07') : na(),
    P01: ticks('P01'),
    P02: meds !== undefined || v['P02.bptx'] || v['P02.unclear']
      ? ok({ meds: meds ?? [], bptx: v['P02.bptx'] ?? null, ...(v['P02.unclear'] ? { unclear: true } : {}) })
      : blank('P02'),
    P03: habitKeys.some(k=>v['P03.'+k]) ? ok(Object.fromEntries(habitKeys.filter(k=>v['P03.'+k]).map(k=>[k,v['P03.'+k]]))) : blank('P03'),
    P04: v['P04.food'] ? ok({ food: v['P04.food'], local: v['P04.local'] ?? '' }) : blank('P04'),
    P05: num(v['P05.days']) !== undefined ? ok({ type: v['P05.type'] ?? '', days: num(v['P05.days'])!, min: num(v['P05.min']) ?? 0 }) : blank('P05'),
    P06: ticks('P06'),
    P07: v['P07.shift'] && v['P07.heat'] ? ok({ work: v['P07.work'] ?? '', shift: v['P07.shift'], sleep: v['P07.sleep'] ?? '', heat: v['P07.heat'] }) : blank('P07'),
  };
}

const SPECIAL_KEY: Record<string, string> = { name: 'patient', S04: 'patient', S05: 'patient', 'S01.gone': 'S01c', 'S02.ketone': 'S02c', 'S02.sicknow': 'S02d' };
const keyScreen = (k: string) => SPECIAL_KEY[k] ?? k.split('.')[0];
/** Only what was on screens already done: a prefilled test patient must not fire rules from screens not reached yet. */
export function reachedOnly(u: UiState): UiState {
  const d = new Set(u.done);
  return {
    done: u.done,
    t: Object.fromEntries(Object.entries(u.t).filter(([k]) => d.has(k))),
    v: Object.fromEntries(Object.entries(u.v).filter(([k]) => d.has(keyScreen(k)))),
  };
}

/** Partial visit: tier 1 only, on what is answered so far (G2). */
export const evalPartial = (u: UiState): EvalResult => evaluate({ complete: false, answers: toAnswers(reachedOnly(u), false) });
/** All screens done: the whole engine on all answers (G1). */
export const evalFull = (u: UiState): EvalResult => evaluate({ complete: true, answers: toAnswers(u, true) });
/**
 * After M04: tiers 1-3 on the safety and measure answers, before the risk and plan questions.
 * shortcut: risk and plan questions are passed as not_applicable so they do not read as blank;
 * only a tier 1-3 stop is acted on here, the full run at the end decides everything else.
 */
export function evalAfterMeasures(u: UiState): EvalResult | null {
  const a = toAnswers(reachedOnly(u), true);
  for (const k of Object.keys(a) as QuestionId[]) if (/^[TP]/.test(k) && a[k].status === 'not_asked') (a as any)[k] = { status: 'not_applicable' };
  const r = evaluate({ complete: true, answers: a });
  return r.red_flags.some((h) => h.tier <= 3) ? r : null;
}

// ---------------------------------------------------------------- synthetic test patients

export const TEST_ROWS = parseCsv(csvText);

/** Engine Answers -> screen state, so a synthetic test patient can be tapped through with answers filled in. */
export function fromAnswers(a: Answers): UiState {
  const t: UiState['t'] = {};
  const v: UiState['v'] = {};
  const val = <T,>(x: Answer<T>): T | undefined => (x.status === 'answered' ? x.value : undefined);
  const split = (qid: 'S01' | 'S02', screens: string[], ticks: TickState | undefined) => {
    screens.forEach((s, i) => {
      if (ticks === undefined) return;
      if (ticks === 'none') t[s] = 'none';
      else if (ticks === 'notsure') t[s] = i === 0 ? 'notsure' : 'none';
      else {
        const codes = groupDef(s).ticks;
        const mine = codes.filter((c) => (c === S01_COMBINED ? ticks.some((x) => S01_COMBINED_CODES.includes(x)) : ticks.includes(c)));
        t[s] = mine.length ? mine : 'none';
      }
    });
    void qid;
  };
  const s01 = val(a.S01);
  split('S01', ['S01a', 'S01b', 'S01c'], s01?.ticks as TickState | undefined);
  if (s01?.gone) v['S01.gone'] = s01.gone;
  const s02 = val(a.S02);
  split('S02', ['S02a', 'S02b', 'S02c'], s02?.ticks as TickState | undefined);
  if (s02?.ketone) v['S02.ketone'] = s02.ketone;
  if (s02?.sicknow) v['S02.sicknow'] = s02.sicknow;
  for (const id of ['S03', 'P01', 'P06'] as const) { const x = val(a[id] as Answer<unknown>); if (x !== undefined) t[id] = x as TickState; }
  for (const id of ['S04', 'S05', 'S06', 'S07', 'S09', 'T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07'] as const) {
    const x = val(a[id] as Answer<unknown>); if (x !== undefined) v[id] = x;
  }
  const s08 = val(a.S08);
  if (s08) { v['S08.dm'] = s08.dm ?? undefined; v['S08.ins'] = s08.ins ?? undefined; v['S08.med'] = s08.med ?? undefined; if (s08.medName) v['S08.medName'] = s08.medName; }
  const s10 = val(a.S10);
  if (s10 === 'none' || s10 === 'notsure') t.S10 = s10;
  else if (s10) { t.S10 = s10.events; v['S10.date'] = s10.date; if (s10.cleared) v['S10.cleared'] = s10.cleared; }
  const m01 = val(a.M01);
  m01?.readings.slice(0, 2).forEach((r, i) => { v[`M01.s${i + 1}`] = String(r.sys); v[`M01.d${i + 1}`] = String(r.dia); });
  const m02 = val(a.M02);
  if (m02) { v['M02.h'] = String(m02.heightCm); v['M02.w'] = String(m02.weightKg); }
  const m03 = val(a.M03);
  if (m03 !== undefined) v.M03 = String(m03);
  const m04 = val(a.M04);
  if (m04 === 'none') v['M04.none'] = true;
  else if (m04) { for (const k of ['rpg', 'fpg', 'a1c'] as const) if (m04[k] !== undefined) v[`M04.${k}`] = String(m04[k]); if (m04.unclear) v['M04.unclear'] = true; }
  const p02 = val(a.P02);
  if (p02) { v['P02.meds'] = p02.meds; if (p02.bptx) v['P02.bptx'] = p02.bptx; if (p02.unclear) v['P02.unclear'] = true; }
  const p03 = val(a.P03);
  if (p03) for (const [k, x] of Object.entries(p03)) v[`P03.${k}`] = x;
  const p04 = val(a.P04);
  if (p04) { v['P04.food'] = p04.food; v['P04.local'] = p04.local; }
  const p05 = val(a.P05);
  if (p05) { v['P05.type'] = p05.type; v['P05.days'] = String(p05.days); v['P05.min'] = String(p05.min); }
  const p07 = val(a.P07);
  if (p07) { v['P07.work'] = p07.work; v['P07.shift'] = p07.shift; v['P07.sleep'] = p07.sleep; v['P07.heat'] = p07.heat; }
  return { t, v, done: [] };
}

export function loadTestPatient(pid: string): UiState {
  const row = TEST_ROWS.find((r) => r.pid === pid);
  if (!row) throw new Error(`no synthetic test patient ${pid}`);
  const u = fromAnswers(rowToAnswers(row));
  u.v.name = `${pid} (sample)`;
  return u;
}
