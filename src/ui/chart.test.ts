import {expect,it} from 'vitest'
import {chartParts} from './chart'
import {evalFull,loadTestPatient,SCREENS} from './model'
import {reconcile} from './review'

it('keeps clinician edits, excludes private prompts and respects clearance across synthetic cases',()=>{
 for(let i=1;i<=30;i++){
   const u=loadTestPatient('TP'+String(i).padStart(2,'0'))
   u.done=['patient',...SCREENS.map(s=>s.id)]
   const plan=evalFull(u).plan!
   const active=reconcile(plan,{}).approved.lines
   const rows=chartParts(active).flatMap(p=>p.rows)
   expect(rows.length===0).toBe([6,17,18].includes(i))
   expect(rows.some(r=>r.clearance)).toBe(active.some(l=>l.audience==='person'&&l.after_doctor_ok))
   const edits=plan.lines.map(l=>({...l,text:'Synthetic revision '+l.id}))
   const output=chartParts(edits).flatMap(p=>p.rows.map(r=>r.text))
   expect(output.sort()).toEqual(edits.filter(l=>l.audience==='person'&&!l.off).map(l=>l.text).sort())
 }
})
