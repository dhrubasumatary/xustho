// Plain words for why a rule fired: what was ticked or read (check-app.md nice-to-fix 1, 3).
// Reads the tick lists and numbers from the rule file rows; adds no rule, number or plan text.
import { rules } from '../engine';
import type { EvalResult, RuleHit } from '../engine/types';
import { groupDef, qdef, tickLabel, type UiState } from './model';

/* eslint-disable @typescript-eslint/no-explicit-any */
const RF = rules.redflags as any;
const ROWS: any[] = [...RF.tier1, ...RF.tier2, ...RF.tier3, ...RF.tier4, ...RF.tier5];
const S1_TEXT: Record<string, string> = RF.s1_reason_text;

/** Short names for questions, used in "Answered Not sure: Pregnancy". UI words only. */
export const SHORT: Record<string, string> = {
  S01: 'symptoms in the last few hours', S02: 'symptoms in the last day or two', S03: 'low sugar signs', S04: 'age', S05: 'sex',
  S06: 'pregnancy', S07: 'kidney disease', S08: 'diabetes and sugar medicine', S09: 'eating disorder', S10: 'heart attack, heart failure or stroke',
  M01: 'blood pressure', M02: 'height and weight', M03: 'waist', M04: 'sugar result',
  T01: 'tobacco', T02: 'alcohol', T03: 'activity per week', T04: 'family history', T05: 'parents with diabetes', T06: 'regular exercise', T07: 'work',
  P01: 'conditions told by a doctor', P02: 'medicines', P04: 'food', P05: 'activity now', P06: 'limits on walking or exercise', P07: 'work and sleep hours',
};

const COMBINED = 'dizzy+blurred+ears+nosebleed+anxious+uneven';
const SIX = COMBINED.split('+');
const OPT: Record<string, string> = { yes: 'Yes', no: 'No', notsure: 'Not sure' };

function ticked(u: UiState, screens: string[]): string[] {
  return screens.flatMap((s) => (Array.isArray(u.t[s]) ? (u.t[s] as string[]) : [])).flatMap((c) => (c === COMBINED ? SIX : [c]));
}
function labels(qid: string, codes: string[]): string[] {
  const q = qdef(qid);
  const out = codes.map((c) => (SIX.includes(c) && qid === 'S01' ? tickLabel(q, COMBINED) : tickLabel(q, c)));
  return [...new Set(out)].map((l) => `${l} ticked`);
}

export function sugarLines(r: EvalResult, u?: UiState): string[] {
  const s = r.readings.sugar;
  const out: string[] = [];
  if (s?.rpg !== undefined) out.push(`Random sugar ${s.rpg} mg/dL`);
  if (s?.fpg !== undefined) out.push(`Fasting sugar ${s.fpg} mg/dL`);
  if (s?.a1c !== undefined) out.push(`HbA1c ${s.a1c} %`);
  if (!out.length && u?.v['M04.none'] && u.done.includes('M04')) out.push('Sugar: no recent result');
  return out;
}
const bpLines = (r: EvalResult) => r.readings.bp.map((b, i) => `BP reading ${i + 1}: ${b.sys}/${b.dia} mmHg`);

/** What was ticked or read that made this rule fire, in plain words. Falls back to the rule text. */
export function triggers(h: RuleHit, u: UiState, r: EvalResult): string[] {
  const row = ROWS.find((x) => x.id === h.id) ?? {};
  const v = u.v;
  const lines: string[] = [];
  const s01 = ticked(u, ['S01a', 'S01b', 'S01c']);
  const s02 = ticked(u, ['S02a', 'S02b', 'S02c']);
  const s03 = ticked(u, ['S03']);
  if (row.s01_any) lines.push(...labels('S01', s01.filter((c) => row.s01_any.includes(c))));
  if (row.s01_gone) lines.push('Symptoms started and then went away');
  if (row.s02_any) lines.push(...labels('S02', s02.filter((c) => row.s02_any.includes(c))));
  if (row.s02_count_of) lines.push(...labels('S02', s02.filter((c) => row.s02_count_of.includes(c))));
  if (row.ketone && v['S02.ketone'] === 'high') lines.push('Ketone test shown high');
  if (row.s03_any) lines.push(...labels('S03', s03.filter((c) => row.s03_any.includes(c))));
  if (row.needs_high_reading || row.sys_over !== undefined || row.sys_equals !== undefined) lines.push(...(bpLines(r).length ? bpLines(r) : ['Blood pressure not taken yet']));
  if (row.glucose_below !== undefined || row.glucose_min !== undefined || row.glucose_min_dm !== undefined) {
    if (h.id !== 'S1' || h.reasons?.includes('glucose200')) lines.push(...sugarLines(r));
  }
  if (h.id === 'U5' && (v['S02.sicknow'] === 'yes' || v['S02.sicknow'] === 'notsure')) {
    lines.push(`Sick now: ${OPT[v['S02.sicknow']]}`, `Told they have diabetes: ${OPT[v['S08.dm']] ?? '?'}`);
  }
  const ans = (k: string) => OPT[v[k]] ?? v[k] ?? '?';
  if (h.id === 'X1') lines.push(`Pregnant now or could be: ${ans('S06')}`);
  if (h.id === 'X2') lines.push(`Age ${v.S04}`);
  if (h.id === 'H1') lines.push(`Kidney disease or problem: ${ans('S07')}`);
  if (h.id === 'H2') lines.push(`Takes insulin: ${ans('S08.ins')}`);
  if (h.id === 'H3') lines.push(`Takes other sugar medicine: ${ans('S08.med')}${v['S08.medName'] ? ` (${v['S08.medName']})` : ''}`);
  if (h.id === 'H4') lines.push(`Eating disorder: ${qdef('S09').labels?.[v.S09] ?? '?'}`);
  if (h.id === 'H5') {
    const ev = Array.isArray(u.t.S10) ? (u.t.S10 as string[]).map((c) => tickLabel(qdef('S10'), c)).join(', ') : '?';
    lines.push(`${ev}${v['S10.date'] ? `, ${v['S10.date']}` : ''}. Cleared by heart doctor: ${ans('S10.cleared')}`);
  }
  if (h.id === 'S1') {
    for (const reason of h.reasons ?? []) {
      const [key, qid] = reason.split(':');
      if (qid) lines.push(`${S1_TEXT[key] ?? key}: ${SHORT[qid] ?? qid}`);
      else if (key === 'p06') {
        const p = u.t.P06;
        const g = groupDef('P06');
        lines.push(p === 'notsure' ? `${S1_TEXT.p06}: Not sure` : `${(Array.isArray(p) ? p.filter((c) => ['chest', 'breath'].includes(c)).map((c) => tickLabel(g.q, c)) : []).join(', ')} (limits on activity)`);
      } else if (key === 's01_tick') lines.push(...labels('S01', s01));
      else if (key === 's02_tick') lines.push(...labels('S02', s02));
      else if (key === 'glucose200') lines.unshift(S1_TEXT[key]); // "Sugar 200 mg/dL or more", then the number
      else lines.push(S1_TEXT[key] ?? key);
    }
  }
  return lines.length ? [...new Set(lines)] : [h.text];
}

/** Every red flag, most urgent tier first. Visits saved before U6 have no red_flags, so read fired. */
export function allHits(r: EvalResult): RuleHit[] {
  return r.red_flags ?? [1, 2, 3, 5, 4].flatMap((t) => r.fired?.[t as 1] ?? []);
}

/** "Check before using: <flag>" for the top of the plan, or null when no red flag applies. */
export function checkLine(r: EvalResult, u: UiState): string | null {
  const hits = allHits(r);
  if (!hits.length) return null;
  return `Check before using: ${[...new Set(hits.flatMap((h) => triggers(h, u, r)))].join(' · ')}`;
}

// ---------------------------------------------------------------- U6: plain words only (owner 19:24)
// No rule ids, screen ids, tool short names or builder words on any screen or print.
// The names below are the publishers in 05-dos-donts-v1.csv and 07-red-flags-v1.csv, written plainly.

const NIN = 'ICMR-NIN Dietary Guidelines for Indians 2024';
const MOH = 'Health Ministry of India 2016';
const ROW_SOURCE: Record<string, string> = {
  D1: NIN, D2: NIN, D3: 'ICMR type 2 diabetes guideline 2018', D4: NIN, D5: NIN,
  B1: MOH, B2: MOH, B3: MOH, B4: MOH,
  P1: NIN, P2: NIN, P3: NIN, P4: NIN, P5: 'Mayo Clinic 2026', P6: NIN, P7: NIN, P8: 'US CDC 2024', P9: 'US CDC 2024',
  P10: MOH, P11: MOH, P12: 'Mayo Clinic 2026',
  H1: NIN, H2: MOH, H3: NIN, H4: NIN, H5: MOH,
  // research/05-dos-donts-add.csv
  S1: NIN, S2: NIN, S3: 'ICMR type 2 diabetes guideline 2018', S4: NIN, S5: NIN,
  T1: 'ICMR type 2 diabetes guideline 2018', T2: MOH, T3: MOH, T4: 'Health Ministry of India, tobacco control guide 2010', T5: 'WHO cancer agency (IARC) 2003',
  A1: 'ICMR type 2 diabetes guideline 2018', A2: NIN, A3: MOH, SL1: NIN, SL3: MOH, SL4: 'ICMR type 2 diabetes guideline 2018',
};
/** Plain source names for plan line rows like '05 D1'. */
export const lineSource = (rows: string[]) => [...new Set(rows.map((r) => ROW_SOURCE[r.replace(/^05 /, '')] ?? ''))].filter(Boolean).join(', ');

const FLAG_SOURCE: Record<string, string> = {
  E1: 'WHO 2025', E2: 'WHO 2025', E3: 'American Stroke Association', E4: MOH, E5: 'WHO 2025', E6: 'American Heart Association 2025',
  E7: 'ICMR 2022', E8: 'US CDC 2024', E8a: 'US CDC 2024', E9: 'NIDDK 2021', E10: 'US CDC 2024',
  U1: 'Health Ministry of India', U2: 'Health Ministry of India', U5: 'US CDC 2024', U6a: 'NIDDK 2021', U6: 'US CDC 2024', U7: 'ICMR 2022',
  X1: 'no outside source yet, doctor to decide', X2: 'no outside source yet, doctor to decide',
  H1: 'NIDDK', H2: 'NIDDK', H3: 'NIDDK', H4: 'NICE 2025', H5: 'American Heart Association 2024',
  S1: 'no outside source yet, doctor to decide',
};
export const flagSource = (id: string) => FLAG_SOURCE[id] ?? '';

/** Small level word shown beside a flag. */
export const LEVEL_WORD: Record<string, string> = {
  emergency: 'emergency', urgent: 'urgent', out_of_scope: 'outside this tool', stop_and_refer: 'not known', hold: 'doctor to review',
};

/** Why a plan line starts off (Removed, with Undo). */
export const OFF_WHY: Record<string, string> = {
  NA: 'not asked yet, add it if it fits', RARE: 'sweets 1-2 days a week or less, add it if it fits', PICK: 'remove the avoid recommendation before choosing cut down',
  LX: 'a doctor said not to exercise', SR: 'heavy work in heat', X1: 'pregnant: plan lines are for non-pregnant adults', X2: 'under 18: plan lines are for adults',
};

const CODE = /\b(E\d+a?|U\d+a?|X\d|H\d|S1|C\d\d|DM-[A-Z0-9]+|BP-\d|F-[A-Z0-9]+|PL[-+][A-Z0-9-]+)\b/;
/** Engine text made plain: short tool names spelled out, builder words and code-bearing sentences dropped. */
export function plain(s: string): string {
  return s
    .split(/(?<=\.)\s+/)
    .filter((sent) => !CODE.test(sent) && !/coach|referral/i.test(sent))
    .join(' ')
    .replace(/, no C05/g, '')
    .replace(/\s*\(study cut point\)/g, '')
    .replace(/\bIDRS\b/g, 'Indian Diabetes Risk Score')
    .replace(/\bCBAC\b/g, 'community screening checklist')
    .replace(/\bclinician\b/gi, (m) => (m[0] === 'C' ? 'Doctor' : 'doctor'))
    .trim();
}
