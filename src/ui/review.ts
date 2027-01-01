import type { EvalResult, Plan, PlanLine } from '../engine/types'
import { OFF_WHY } from './why'
export type LineState = {removed?:boolean;text?:string}
export type Change = {action:'added'|'removed'|'edited';lineId:string;before?:string;after?:string}
export function blocked(l:PlanLine,states:Record<string,LineState>){
  return ['X1','X2','LX','SR'].includes(l.off??'') || (l.id==='A3' && states.A2?.removed!==true)
}
export function excluded(l:PlanLine,states:Record<string,LineState>){
  return blocked(l,states) || (states[l.id]?.removed??!!l.off)
}
export function reconcile(plan:Plan,states:Record<string,LineState>){
  const edits:Change[]=[], lines:PlanLine[]=[]
  for(const l of plan.lines){
    const text=(states[l.id]?.text??l.text).trim()
    if(excluded(l,states)||!text){
      if(!l.off) edits.push({action:'removed',lineId:l.id,before:l.text})
      continue
    }
    if(l.off) edits.push({action:'added',lineId:l.id,after:text})
    else if(text!==l.text.trim()) edits.push({action:'edited',lineId:l.id,before:l.text,after:text})
    const {off:_,...line}=l
    lines.push({...line,text})
  }
  return {approved:{...plan,lines},edits}
}
export function reviewText(r:EvalResult,p:Plan,approved:boolean,reason?:string){
  const active=new Map(p.lines.map(l=>[l.id,l]))
  const s=r.readings.sugar
  return [
    'Xustho / Synthetic clinician review / '+(approved?'Reviewed':'Draft'),
    'Demo only. Free text is unverified. Do not use for care or training.',
    [r.condition_pack,r.rule_version,r.engine_revision??'legacy revision unknown',p.id].join(' / '),
    '', 'Safety findings in priority order',
    ...r.red_flags.map(h=>[h.level,h.id,h.text,h.source,...(h.reasons??[])].join(' | ')),
    ...(r.red_flags.length?[]:['No flags recorded']),
    '', 'Measurements',
    'BP (mmHg) '+(r.readings.bp.map(b=>b.sys+'/'+b.dia).join(', ')||'unavailable'),
    'RPG (mg/dL) '+(s?.rpg??'-')+' / FPG (mg/dL) '+(s?.fpg??'-')+' / HbA1c (%) '+(s?.a1c??'-'),
    'Missing inputs: '+(p.missing_inputs.join(', ')||'none recorded'),
    '', 'Recommendations and exclusions / Change reason: '+(reason||'unspecified'),
    ...(r.plan?.lines??[]).map(l=>{
      const a=active.get(l.id)
      const state=a?(l.off?'Restored':a.text!==l.text?'Edited':'Included'):l.off?'Excluded':'Removed'
      return [state+' / '+l.audience+' / '+l.id+' / '+(a?.text??l.text),
        ...(a && a.text!==l.text?['Original: '+l.text]:[]),
        ...(l.off?['Original exclusion: '+OFF_WHY[l.off]]:[]),
        'Original basis: '+(l.because?.join(', ')||'unspecified')+' / '+(l.source_rows.join(', ')||'no source recorded')
      ].join('\n  ')
    }),
    '', 'Rules fired',r.rule_ids_fired.join(', '),
    '', 'Xustho · Built by Namaskar AI · © 2027 Claviq Private Limited'
  ].join('\n')
}
export function downloadReview(text:string){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
  a.download='xustho-synthetic-review.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
