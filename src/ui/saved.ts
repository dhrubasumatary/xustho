// Saved visits through Convex (Builder C, convex/visits.ts). Synthetic test patients only.
// Stop screens and risk never wait on this: saving runs after the screen is shown, and a failure only shows a note.
import { createElement as h } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import type { EvalResult, Plan } from '../engine/types';
import { reachedOnly, toAnswers, type UiState } from './model';
import { PastVisitsView, SavedVisitView, type Full } from './SavedViews';

/** A saved visit as read back from Convex. */
export type SavedRow = Full;

/** Offline backup copy (app\offline): built with VITE_OFFLINE=1 and no backend address. */
export const offline = import.meta.env.VITE_OFFLINE === '1';
export const convexOn = !offline && !!import.meta.env.VITE_CONVEX_URL;

export interface SaveInput {
  ui: UiState;
  result: EvalResult;
  approvedPlan: Plan | null;
  edits: import('./review').Change[];
  note: string;
  label?: string;
  stops: string[];
}

function useSaveOn() {
  const save = useMutation(api.visits.saveVisit);
  return async (x: SaveInput): Promise<string | null> => {
    try {
      const id = await save({
        synthetic: true,
        ...(x.label ? { patientLabel: x.label.slice(0, 40) } : {}),
        answers: toAnswers(x.result.found_so_far ? reachedOnly(x.ui) : x.ui, !x.result.found_so_far) as never,
        disposition: x.result.disposition,
        stops: x.stops,
        result: JSON.parse(JSON.stringify(x.result)),
        draftPlan: clean(x.result.plan),
        doctorEdits: x.edits,
        approvedPlan: clean(x.approvedPlan),
        ...(x.note ? { doctorNote: x.note.slice(0, 2000) } : {}),
        ruleVersion: x.result.rule_version,
      });
      return id as string;
    } catch (e) {
      console.warn('saveVisit failed', e);
      return null;
    }
  };
}
/**
 * Convex is kept exactly as it is (owner 19:20), and its plan validator knows only the old line fields.
 * The U6 line fields (off, because, kind) are dropped here; the full result, with them, is kept in `result`.
 */
function clean(p: Plan | null): Plan | null {
  return p && { ...p, lines: p.lines.map(({ off: _o, because: _b, kind: _k, ...l }) => l) };
}
const historyKey='xustho.synthetic.history'
function localRows():Full[]{
  try{return JSON.parse(localStorage.getItem(historyKey)??'[]')}catch{return []}
}
const useSaveOff = () => async (x:SaveInput): Promise<string | null> => {
  try{
    const row={_id:crypto.randomUUID().replaceAll('-',''),createdAt:Date.now(),patientLabel:x.label,
      synthetic:true,answers:toAnswers(x.ui,true),result:x.result,approvedPlan:x.approvedPlan,doctorNote:x.note,doctorEdits:x.edits}
    localStorage.setItem(historyKey,JSON.stringify([row,...localRows()].slice(0,30)))
    return row._id
  }catch{return null}
};
export const useSaveVisit = convexOn ? useSaveOn : useSaveOff;

export function PastVisits({ onOpen }: { onOpen: (id: string) => void }) {
  if (!convexOn) return h(PastVisitsView, { rows: localRows().map(r=>({...r,disposition:r.result.disposition,stops:r.result.red_flags.map(f=>f.id),planId:r.approvedPlan?.id??null})), off: false, onOpen });
  return h(PastVisitsOn, { onOpen });
}
function PastVisitsOn({ onOpen }: { onOpen: (id: string) => void }) {
  const rows = useQuery(api.visits.listVisits, { limit: 50 });
  return h(PastVisitsView, { rows: rows ?? null, off: false, onOpen });
}

export function VisitView({ id, onEdit }: { id: string; onEdit: (row: SavedRow) => void }) {
  if (!convexOn) return h(SavedVisitView, { row: localRows().find(r=>r._id===id)??null, off: false, id, onEdit });
  // shortcut: a malformed id would make getVisit throw, so it is refused here by shape only.
  if (!/^[a-z0-9]{20,40}$/.test(id)) return h(SavedVisitView, { row: null, off: false, id, onEdit });
  return h(VisitViewOn, { id, onEdit });
}
function VisitViewOn({ id, onEdit }: { id: string; onEdit: (row: SavedRow) => void }) {
  const row = useQuery(api.visits.getVisit, { id: id as Id<'visits'> });
  return h(SavedVisitView, { row: row as never, off: false, id, onEdit });
}
