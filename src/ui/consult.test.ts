import { describe, expect, it } from 'vitest'
import { evalFull, loadTestPatient, SCREENS, fromAnswers, toAnswers } from './model'
import { patientSections } from './patientSections'

function synthetic(pid='TP27'){
  const u=loadTestPatient(pid)
  u.done=['patient',...SCREENS.map(s=>s.id)]
  return u
}
describe('Clinician workflow with synthetic cases',()=>{
  it('keeps tamul distinct from tobacco and risk scores',()=>{
    const u=synthetic()
    const base=evalFull(u)
    for (const answer of ['no','notsure','yes']){
      u.v['P03.tamul']=answer
      const r=evalFull(u)
      expect(r.plan!.lines.some(l=>l.id==='T5'&&!l.off)).toBe(answer==='yes')
      expect(r.cbac).toEqual(base.cbac)
      expect(r.idrs).toEqual(base.idrs)
      expect(fromAnswers(toAnswers(u,true)).v['P03.tamul']).toBe(answer)
    }
  })
  it('does not count a tamul response as a food diary',()=>{
    const u=synthetic()
    for (const k in u.v) if(k.startsWith('P03.'))delete u.v[k]
    u.v['P03.tamul']='yes'
    expect(evalFull(u).plan!.missing_inputs).toContain('P03')
  })
  it('preserves changed wording and leaves omitted advice out',()=>{
    const active=evalFull(synthetic()).plan!.lines.filter(l=>!l.off)
    const project=(rows:typeof active)=>patientSections(rows).flatMap(g=>g.lines)
    expect(project(active).some(l=>l.id==='B2')).toBe(false)
    const edited=project(active.map(l=>l.id==='B2'?{...l,text:'Synthetic clinician edit'}:l))
    expect(edited.find(l=>l.id==='B2')?.text).toBe('Synthetic clinician edit')
    expect(edited.every(l=>l.audience==='person')).toBe(true)
    expect(project(active.filter(l=>l.id!=='B1')).some(l=>l.id==='B2')).toBe(true)
  })
  it.each(['TP06','TP17','TP18'])('does not enable excluded advice in %s',pid=>{
    expect(patientSections(evalFull(synthetic(pid)).plan!.lines.filter(l=>!l.off))).toEqual([])
  })
})
