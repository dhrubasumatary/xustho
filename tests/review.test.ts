import {it,expect} from 'vitest'
import {reconcile,reviewText} from '../src/ui/review'
import {evaluate} from '../src/engine/evaluate'
import {parseCsv,rowToVisit} from '../src/engine/fixture'
import {readFileSync} from 'node:fs'
const cases=parseCsv(readFileSync(new URL('./fixtures/11-test-patients.csv',import.meta.url),'utf8')).map(row=>evaluate(rowToVisit(row)))
it('keeps engine exclusions separate from physician changes',()=>{
  expect(cases).toHaveLength(30)
  for(const r of cases){
    const p=r.plan!
    const {approved,edits}=reconcile(p,{})
    expect(edits).toEqual([])
    expect(approved.lines).toEqual(p.lines.filter(l=>!l.off))
    const report=reviewText(r,approved,true)
    expect(report).toContain('2027-01-02.1 / demo.2')
    for(const flag of r.red_flags) expect(report).toContain(flag.id+' | '+flag.text)
    const forced=reconcile(p,Object.fromEntries(p.lines.map(l=>[l.id,{removed:false}])))
    if(r.red_flags.some(h=>['X1','X2'].includes(h.id))) expect(forced.approved.lines.filter(l=>l.audience==='person')).toEqual([])
    for(const l of p.lines.filter(l=>l.off==='LX'||l.off==='SR')) expect(forced.approved.lines.some(a=>a.id===l.id)).toBe(false)
  }
})
it('records clinician changes and keeps conflicting options exclusive',()=>{
  const p=cases.find(r=>r.plan?.lines.some(l=>l.off==='PICK'))!.plan!
  expect(reconcile(p,{A3:{removed:false}}).edits).toEqual([])
  const swapped=reconcile(p,{A2:{removed:true},A3:{removed:false}})
  expect(swapped.edits.map(x=>x.action)).toEqual(['removed','added'])
  expect(reconcile(p,{A2:{text:'Synthetic edit'}}).edits[0].action).toBe('edited')
  expect(reconcile(p,{A2:{text:'  '}}).edits[0].action).toBe('removed')
})
