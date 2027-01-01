import { patientSections } from './patientSections'
import { Art } from './Art'
import { useState } from 'react'
import type { PlanLine } from '../engine/types'


export function Mark(){
  return <svg aria-hidden="true" width="33" height="33" viewBox="0 0 36 36" fill="none">
    <path fill="#112d20" d="M1 1h8q6 0 10 8l16 26h-8q-6 0-10-8Z"/>
    <path fill="#2f5e45" d="M22 12Q23 1 35 1q-1 12-13 11ZM1 35q1-12 13-11Q13 35 1 35Z"/>
  </svg>
}

export function DemoPhone({value,set}:{value:string;set:(n:string)=>void}){
  return <label className="field"><span>WhatsApp number · optional</span>
    <input type="tel" autoComplete="off" placeholder="+91 · synthetic number only" maxLength={24} value={value}
      onChange={e=>set(e.target.value.replace(/[^+\d ()-]/g,''))}/>
  </label>
}

export function Delivery({lines,phone,setPhone,flagged}:{lines:PlanLine[];phone:string;setPhone:(n:string)=>void;flagged:boolean}){
  const [sent,send]=useState(false)
  const digits=phone.replace(/\D/g,'')
  const groups=patientSections(lines)
  const ready=digits.length>=7 && digits.length<=15 && groups.length>0
  return <section className="delivery">

    {flagged && <p className="reviewReminder">Safety findings need clinician review. This preview is for illustration only.</p>}
    <div className="sendBox">
      <DemoPhone value={phone} set={n=>{send(false);setPhone(n)}}/>
      <button className="primary" disabled={!ready} onClick={()=>send(true)}>Send via WhatsApp</button>
    </div>
    <p role="status">{sent?'Simulation complete. No message was sent.':'Simulation only. No message will be sent.'}</p>
    {groups.length ? groups.map(group=><article key={group.title}>
      <Art item={group.title==='Tobacco and tamul' && !group.lines.some(l=>l.id==='T5')?'T1':group.art}/>
      <div><h3>{group.title}</h3>
        {group.lines.some(l=>l.after_doctor_ok) && <strong>Only after doctor clearance</strong>}
        {group.lines.map(l=><p key={l.id}>{l.text}</p>)}
      </div>
    </article>) : <p>No active recommendations. Review exclusions with the clinician.</p>}
  </section>
}
