import type { PlanLine } from '../engine/types'
import { rules } from '../engine/rules'

export function patientSections(lines:PlanLine[]){
  const groups = [
    { title:'On your plate', art:'veg', ids:['D1','P7','P6a','P6e','P6n'] },
    { title:'Salt and packaged foods', art:'table', ids:['D2','B1','B2','SALT'] },
    { title:'Sweets and drinks', art:'fruit', ids:['S1','S2','S3','S4','S5'] },
    { title:'Movement', art:'P05', ids:['D4','D5','P5','B3','B3-KEEP','TARGET','TARGET-GRADUAL','P10','B4'] },
    { title:'Daily rhythm', art:'P07', ids:['P8-TD','P8-TS','SL1','SL4'] },
    { title:'Tobacco and tamul', art:'T5', ids:['T1','T4','T5'] },
    { title:'Alcohol', art:'T02', ids:['A1','A2','A3'] },
    { title:'Other guidance', art:'other', ids:[] },
  ]
  const byId = new Map(lines.filter(l=>l.audience==='person' && l.text.trim()).map(l=>[l.id,l]))
  // Combine overlapping originals only. Never overwrite a clinician edit.
  function merge(ids:string[],text:string){
    const first=byId.get(ids[0])
    if(!first || !ids.every(id=>{
      const l=byId.get(id)
      const rule=rules.plan.lines[id as keyof typeof rules.plan.lines]
      return l && l.text===rule.text && !!l.after_doctor_ok===!!first.after_doctor_ok
    }))return
    byId.set(first.id,{...first,text})
    ids.slice(1).forEach(id=>byId.delete(id))
  }
  merge(['D5','B3'],'Choose a moderate activity you enjoy and can keep doing, such as brisk walking or gentle swimming.')
  merge(['B1','B2'],'Choose foods processed without added salt. Skip salty snacks and extra table salt.')
  merge(['T1','T4'],'Stop smoking and chewing tobacco, including gutkha, khaini, zarda, pan masala with tobacco and bidis. No amount is safe.')
  return groups.map(group=>{
    const selected=[...byId.values()].filter(l=>!group.ids.length || group.ids.includes(l.id))
    selected.forEach(l=>byId.delete(l.id))
    return {...group,lines:selected}
  }).filter(group=>group.lines.length)
}
