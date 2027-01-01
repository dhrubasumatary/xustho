import type {PlanLine} from '../engine/types'
import {rules} from '../engine/rules'
import {patientSections} from './patientSections'

const short:Record<string,string>={
 D1:'Choose fresh fruit and vegetables for fibre.',
 P6a:'Pair pulses with whole grains and millets.',
 P6e:'Eggs, if available and acceptable.',
 P6n:'Fish, eggs or chicken, if available and acceptable.',
 D2:'Eat fewer ultra-processed foods.',
 D4:'Break up long periods of sitting at home or work.',
 P5:'Joint-friendly options include walking, cycling and swimming.',
 P10:'Start slowly. Increase time and effort gradually.',
 B4:'After a long break, avoid starting with hard exercise.',
 'P8-TD':'Plan exercise outside work and sleep hours.',
 'P8-TS':'Fit activity around shifts and protect sleep between shifts.',
}
const labels:Record<string,string>={
 D1:'Fruit & veg',P7:'Local choices',P6a:'Pair with',P6e:'Optional',P6n:'Optional',
 D2:'Limit',B1:'Salt',B2:'Avoid',SALT:'Daily limit',D4:'At work or home',D5:'Activity',P5:'Activity',
 B3:'Activity','B3-KEEP':'Keep doing',TARGET:'Weekly goal','TARGET-GRADUAL':'Weekly goal',
 P10:'Pace',B4:'After a break','P8-TD':'Timing','P8-TS':'Timing',SL1:'Sleep',SL4:'Sleep',
 S1:'Avoid',S2:'Drinks',S3:'Fruit',S4:'Sugar limit',S5:'Added sugar',T1:'Tobacco',T5:'Tamul'
}
export type ChartRow={label:string;text:string;clearance:boolean}
export type ChartPart={title:string;rows:ChartRow[]}
export function chartParts(lines:PlanLine[]):ChartPart[]{
 const parts:ChartPart[]=[{title:'Diet',rows:[]},{title:'Exercise',rows:[]},{title:'Daily habits',rows:[]}]
 const active=lines.filter(l=>!l.off && l.audience==='person' && l.text.trim())
 const original=new Map(active.map(l=>[l.id,l]))
 for(const group of patientSections(active)){
  for(const l of group.lines){
   const rule=rules.plan.lines[l.id as keyof typeof rules.plan.lines]
   const fromRule=rule?.text.replace('{local}',l.params?.local??'{local}')===original.get(l.id)?.text
   const merged=original.get(l.id)?.text!==l.text
   let text=l.text
   if(fromRule && !merged)text=l.id==='P7'&&l.params?.local?l.params.local:short[l.id]??text
   if(merged && l.id==='D5')text='Choose a moderate activity you enjoy, such as brisk walking or gentle swimming.'
   if(merged && l.id==='B1')text='Choose foods without added salt. Skip salty snacks and extra table salt.'
   const index=l.section==='activity'||l.id.startsWith('P8-')?1:l.section==='diet'||/^S[1-5]$/.test(l.id)?0:2
   const rows=parts[index].rows
   const label=fromRule?labels[l.id]??group.title:'Clinician note'
   const last=rows.at(-1)
   if(last && last.label===label && last.clearance===!!l.after_doctor_ok && fromRule)last.text+=' '+text
   else rows.push({label,text,clearance:!!l.after_doctor_ok})
  }
 }
 for(const part of parts){
  const order=['Fruit & veg','Local choices','Pair with','Optional','Limit','Salt','Daily limit','Weekly goal','Activity','Pace','After a break','At work or home','Timing']
  const rank=(r:ChartRow)=>order.includes(r.label)?order.indexOf(r.label):99
  part.rows.sort((a,b)=>rank(a)-rank(b))
 }
 return parts.filter(p=>p.rows.length)
}
