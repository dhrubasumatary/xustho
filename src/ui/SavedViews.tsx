import { useState } from 'react'
import { Delivery } from './Consult'
import type { Answers, EvalResult, Plan } from '../engine/types';
import { ResultView, About, ReviewSwitch } from './App';
import { fromAnswers } from './model';

interface Row { _id: string; createdAt: number; patientLabel?: string; disposition: string; stops: string[]; planId: string | null }
import { reviewText,downloadReview } from './review'
export interface Full { _id: string; createdAt: number; patientLabel?: string; answers: Answers; result: EvalResult; approvedPlan: Plan | null; doctorNote?: string }

const SEX: Record<string, string> = { F: 'Female', M: 'Male', O: 'Other or prefer not to say' };
const when = (ms: number) => new Date(ms).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const OFF = 'Saving is off in this copy. Visits still run on this device.';

export function PastVisitsView({ rows, off, onOpen }: { rows: Row[] | null; off: boolean; onOpen: (id: string) => void }) {
  return (
    <section className="screen">
      <h1 className="q">Past visits</h1>
      {off ? <p className="body">{OFF}</p> : rows === null ? <p className="body">Loading…</p> : rows.length === 0 ? <p className="body">No saved visits yet.</p> : (
        <div className="ticks">
          {rows.map((r) => (
            <button key={r._id} className="answer past-row" onClick={() => onOpen(r._id)}>
              <b>{r.patientLabel || 'No name'}</b> · {when(r.createdAt)}
              <span className="body-2"> · {r.planId ? 'Plan' : 'No plan'} · {r.stops.length ? `⚑ ${r.stops.length} red flag${r.stops.length > 1 ? 's' : ''}` : 'No red flags'}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function SavedVisitView({ row, off, onEdit }: { row: Full | null | undefined; off: boolean; id: string; onEdit: (row: Full) => void }) {
  const [phone,setPhone]=useState('')
  if (off || !row) return <section className="screen"><p>{off ? OFF : row===undefined ? 'Loading…' : 'Visit not found.'}</p></section>
  const u=fromAnswers(row.answers)
  if(row.answers.M04?.status==='answered') u.done.push('M04')

  return <section className="screen archive">
    <div className="rowtitle"><h1 className="q">{row.patientLabel || 'Saved visit'}</h1>
      <button className="primary" onClick={()=>onEdit(row)}>Edit a copy</button>
    </div>
    <p className="body-2">{when(row.createdAt)} · {u.v.S04??'Unknown age'} · {SEX[u.v.S05]??'Unknown sex'}</p>
    <ReviewSwitch flagged={row.result.red_flags.length>0}/>
    <div className="plan-grid"><aside className="summary"><ResultView r={row.result} u={u}/><About r={row.result} u={u}/></aside>
    <div className="plan-col"><h2>Diet &amp; exercise chart</h2>
    <Delivery urgent={row.result.red_flags.some(h=>h.tier===1)} lines={(row.approvedPlan?.lines??[]).filter(l=>l.audience==='person')} flagged={row.result.red_flags.length>0} phone={phone} setPhone={setPhone}/>
    {row.approvedPlan && <button className="small-link" onClick={()=>downloadReview(reviewText(row.result,row.approvedPlan!,true,row.result.change_reason))}>Download clinician review (.txt)</button>}
    {row.doctorNote && <p>Private clinician note · {row.doctorNote}</p>}
    </div></div>
  </section>
}
