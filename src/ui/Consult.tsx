import {chartParts} from './chart'

import { Art } from './Art'
import { useEffect,useState } from 'react'
import type { PlanLine } from '../engine/types'


export function Mark(){
  return <svg aria-hidden="true" width="36" height="36" viewBox="0 0 40 40" fill="none">
    <path fill="var(--stem, #10554b)" d="M2 4h6c5 0 8 2 11 7l19 25h-6c-5 0-8-2-11-7L2 4Z"/>
    <path fill="var(--leaf, #378066)" d="M22 17C22 7 28 3 38 3c0 8-4 14-12 15l7-10-11 9Z"/>
    <path fill="var(--stem, #10554b)" d="M2 36c0-8 5-14 14-14 0 9-6 14-14 14Z"/>
  </svg>
}

export function DemoPhone({value,set}:{value:string;set:(n:string)=>void}){
  return <label className="field"><span>WhatsApp number · optional</span>
    <input type="tel" autoComplete="off" placeholder="+91 · synthetic number only" maxLength={24} value={value}
      onChange={e=>set(e.target.value.replace(/[^+\d ()-]/g,''))}/>
  </label>
}

export function Delivery({lines,phone,setPhone,flagged,urgent=false}:{lines:PlanLine[];phone:string;setPhone:(n:string)=>void;flagged:boolean;urgent?:boolean}){
  const parts=chartParts(lines)
  const warning=urgent?'Emergency flag - immediate assessment required. This chart is not clearance.':flagged?'Clinical flags recorded. Review with the clinician before using this chart.':''
  const key=JSON.stringify({parts,warning})
  const [output,update]=useState<{key:string;file?:File}>()
  const [status,tell]=useState('')
  const file=output?.key===key?output.file:undefined
  useEffect(()=>{
    let current=true
    const data=JSON.parse(key)
    tell('')
    if(data.parts.length)import('./chartPdf').then(({chartFile})=>chartFile(data.parts,data.warning)).then(file=>{if(current)update({key,file})}).catch(()=>{if(current)update({key})})
    return ()=>{current=false}
  },[key])
  if(!parts.length)return <p className="emptyPlan">No active guidance to export. Review the exclusions with the clinician.</p>
  function download(){
    if(!file)return
    const url=URL.createObjectURL(file)
    const a=document.createElement('a')
    a.href=url;a.download=file.name;a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
    tell('Attach the downloaded PDF in WhatsApp or email.')
  }
  const canShare=file && navigator.share!==undefined && navigator.canShare?.({files:[file]})
  async function share(){
    if(!file)return
    if(!canShare){download();return}
    try{
      await navigator.share({files:[file],title:'Xustho · Synthetic chart'})
      tell('Check the receiving app for delivery status.')
    }catch(error){
      tell(error instanceof DOMException && error.name==='AbortError'?'Sharing cancelled.':'Could not share. Download the PDF and attach it manually.')
    }
  }
  return <section className="chartCopy">
    <div className="chartButtons">
      <button className="saveChart" disabled={!file} onClick={download}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>
        {file?'Download PDF':output?.key===key?'PDF unavailable':'Preparing PDF…'}
      </button>
      {canShare && <button onClick={share}>Share PDF</button>}
    </div>
    <p role="status">{status || (canShare?'Choose WhatsApp or email in the share sheet.':'For WhatsApp or email, attach the downloaded PDF.')}</p>
    {warning && <p className="alertCopy">{warning}</p>}
    {parts.map(part=><section className="chartPart" key={part.title}>
      <h3><Art item={part.title==='Diet'?'veg':part.title==='Exercise'?'P05':'P07'}/>{part.title}</h3>
      {part.rows.some(r=>r.clearance)&&<strong>Only after doctor clearance</strong>}
      <dl>{part.rows.map((r,i)=><div key={i}><dt>{r.label}</dt><dd>{r.text}</dd></div>)}</dl>
    </section>)}
    <details className="mock"><summary>WhatsApp number · demo only</summary>
      <DemoPhone value={phone} set={setPhone}/>
      <button className="small" disabled={!file||!/^\d{7,15}$/.test(phone.replace(/\D/g,''))} onClick={()=>tell('Simulation complete. No message was sent.')}>Simulate send</button>
      <p>Use a synthetic number. The share sheet uses its own recipient picker.</p>
    </details>
  </section>
}
