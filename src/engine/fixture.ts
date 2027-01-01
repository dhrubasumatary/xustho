// Turns one row of research/11-test-patients.csv (answer codes from 11-rules.md) into a Visit.
// Used by tests/engine.test.ts; the UI may use it to load a synthetic test patient.
// Synthetic test patients only: never a source, never training data.
import type { Answer, Answers, M04Value, P02Medicine, S10Value, Visit } from './types';

/** Minimal RFC 4180 CSV parser (quoted fields, "" escapes, commas and newlines inside quotes). */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((f) => f !== '')) rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const ok = <T,>(value: T): Answer<T> => ({ status: 'answered', value });
const skipped = { status: 'skipped' } as const;
const na = { status: 'not_applicable' } as const;

/** "a; k=v; k2=v2" -> { _: 'a', k: 'v', k2: 'v2' } */
function kv(cell: string): Record<string, string> {
  const out: Record<string, string> = {};
  cell.split(';').map((s) => s.trim()).filter(Boolean).forEach((part, i) => {
    const eq = part.indexOf('=');
    if (eq > 0 && /^[a-z0-9]+$/i.test(part.slice(0, eq).trim())) out[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
    else if (i === 0) out._ = part;
    else out[`_${i}`] = part;
  });
  return out;
}

function ticks<T extends string>(s: string): 'none' | 'notsure' | T[] {
  const t = s.trim();
  if (t === 'none' || t === 'notsure') return t;
  return t.split('+').map((x) => x.trim()).filter(Boolean) as T[];
}

function num(s: string): number {
  const n = Number(s.trim());
  if (!Number.isFinite(n)) throw new Error(`not a number: ${s}`);
  return n;
}

/** The fields of a cell before a space, e.g. "yes (sugar-med-A)" -> ['yes', 'sugar-med-A']. */
function withName(s: string): [string, string | undefined] {
  const m = /^(\w+)\s*(?:\((.*)\))?$/.exec(s.trim());
  return m ? [m[1], m[2]] : [s.trim(), undefined];
}

function parseMeds(s: string): P02Medicine[] {
  if (s.trim() === 'none') return [];
  return s.split(',').map((m) => {
    const f = /\bfood=(yes|no|notsure)\b/.exec(m);
    return { name: m.replace(/\bfood=\w+/, '').trim(), withFood: (f ? f[1] : 'notsure') as P02Medicine['withFood'] };
  });
}

type Cell<T> = (s: string) => Answer<T>;
const simple = <T,>(): Cell<T> => (s) => ok(s as unknown as T);
const skippable = <T,>(): Cell<T> => (s) => (s === 'skip' ? na : ok(s as unknown as T));

export function rowToAnswers(r: Record<string, string>): Answers {
  const cell = <T,>(k: string, f: Cell<T>): Answer<T> => {
    const s = (r[k] ?? '').trim();
    return s === '' ? skipped : f(s);
  };
  return {
    S01: cell('S01', (s) => { const k = kv(s); return ok({ ticks: ticks(k._), gone: (k.gone ?? null) as 'yes' | 'no' | null }); }),
    S02: cell('S02', (s) => {
      const k = kv(s);
      return ok({ ticks: ticks(k._), ketone: (k.ketone ?? null) as 'high' | 'nothigh' | 'nottested' | null, sicknow: (k.sicknow ?? null) as 'yes' | 'no' | 'notsure' | null });
    }),
    S03: cell('S03', (s) => ok(ticks(s))),
    S04: cell('S04', (s) => ok(s === 'notsure' ? 'notsure' : num(s))),
    S05: cell('S05', simple()),
    S06: cell('S06', skippable()),
    S07: cell('S07', simple()),
    S08: cell('S08', (s) => {
      const k = kv(s);
      const [med, medName] = withName(k.med ?? '');
      return ok({ dm: (k.dm ?? null) as never, ins: (k.ins ?? null) as never, med: (med || null) as never, ...(medName ? { medName } : {}) });
    }),
    S09: cell('S09', simple()),
    S10: cell<S10Value>('S10', (s) => {
      if (s === 'none' || s === 'notsure') return ok<S10Value>(s);
      const k = kv(s);
      return ok({ events: (k.event ?? '').split('+').filter(Boolean) as never, date: k.date ?? 'unknown', cleared: (k.cleared ?? null) as never });
    }),
    M01: cell('M01', (s) => {
      if (s === 'missing') return skipped;
      return ok({ readings: s.split(';').map((p) => { const [sys, dia] = p.split('/'); return { sys: num(sys), dia: num(dia) }; }) });
    }),
    M02: cell('M02', (s) => { const k = kv(s); return ok({ heightCm: num(k.h), weightKg: num(k.w) }); }),
    M03: cell('M03', (s) => ok(num(s))),
    M04: cell<M04Value>('M04', (s) => {
      if (s === 'none') return ok<M04Value>('none');
      const k = kv(s);
      const v: { rpg?: number; fpg?: number; a1c?: number } = {};
      if (k.rpg) v.rpg = num(k.rpg);
      if (k.fpg) v.fpg = num(k.fpg);
      if (k.a1c) v.a1c = num(k.a1c);
      return ok(v);
    }),
    T01: cell('T01', simple()),
    T02: cell('T02', simple()),
    T03: cell('T03', simple()),
    T04: cell('T04', simple()),
    T05: cell('T05', skippable()),
    T06: cell('T06', simple()),
    T07: cell('T07', skippable()),
    P01: cell('P01', (s) => ok(ticks(s))),
    P02: cell('P02', (s) => { const k = kv(s); return ok({ meds: parseMeds(k.meds ?? 'none'), bptx: (k.bptx ?? null) as never }); }),
    P03: cell('P03', (s) => ok(Object.fromEntries(s.split(';').map((p) => p.split('=').map((x) => x.trim()) as [string, string])))),
    P04: cell('P04', (s) => { const k = kv(s); return ok({ food: k._ as 'veg' | 'eggs' | 'nonveg', local: k.local ?? '' }); }),
    P05: cell('P05', (s) => { const k = kv(s); return ok({ type: k._ ?? '', days: num(k.days ?? '0'), min: num(k.min ?? '0') }); }),
    P06: cell('P06', (s) => ok(ticks(s))),
    P07: cell('P07', (s) => { const k = kv(s); return ok({ work: k.work ?? '', shift: k.shift as 'yes' | 'no', sleep: k.sleep ?? '', heat: k.heat as 'yes' | 'no' }); }),
  };
}

export function rowToVisit(r: Record<string, string>): Visit {
  return { complete: true, answers: rowToAnswers(r) };
}
