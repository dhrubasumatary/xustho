import { useEffect, useState } from 'react'

// Slots follow the original 4 × 4 sheets, left to right. Never infer symptoms from display text.
const slots: Record<string,number> = {
  chest:4, armjaw:5, breath:6, headache2:7, sevhead:7, headache:7,
  sweat:32, sick:33, weak1side:34, confused:35, vision:36, balance:37, faint:38,
  'dizzy+blurred+ears+nosebleed+anxious+uneven':39,
  thirst:40, urine:41, dry:42, flush:43, muscle:44, tired:45, sickvomit:33,
  nokeep:33, stomach:46, fastbreath:6, fruity:84, wtloss:47,
  shaky:48,hungry:49,dizzy:39,heart:50,noself:51,faintfit:52,glucagon:53,
  knee:54, back:55, joint:73, docno:57, ins:58, med:61, dm:62,
  mi:64,hf:65,angio:66,surgery:67,stroke:63,htn:12,chol:68,prediab:13,
  pcos:69,acan:70,apnoea:71,hormone:72,arthritis:73,asthma:60,other:82,gdm:74,bigbaby:75,
  S06:74,S07:59,S08:62,S09:82,S10:64,M01:12,M02:47,M03:80,M04:13,
  T01:28,T02:29,T03:79,T04:81,T05:62,T06:77,T07:78,
  P02:61,P03:10,P04:9,P05:77,P07:14,
  salty:16,table:17,fried:18,sweet:19,packaged:20,fruit:8,veg:9,grain:21,dal:22,eggs:23,nonveg:24,
  D1:8,P7:9,D2:20,P6a:10,P6e:23,P6n:24,B1:17,B2:16,SALT:17,D4:78,D5:77,P5:76,B3:77,
  'B3-KEEP':11,TARGET:79,'TARGET-GRADUAL':79,P10:77,B4:11,'P8-TD':79,'P8-TS':14,
  S1:19,S2:27,S3:83,S4:25,S5:26,T1:28,T4:86,T5:85,A1:29,A2:29,A3:29,SL1:14,SL4:11,
}
export const produce:Record<string,number> = {
  'lai xaak':88, pumpkin:30, 'bottle gourd':31, tomato:89, carrot:90, brinjal:91,
  broccoli:92, 'green beans':93, 'bitter gourd':94, cauliflower:95
}
const aliases: Record<string,string> = {
  'lai xaak':'mustard greens', pumpkin:'ronga lau', 'bottle gourd':'lau', brinjal:'bengena'
}
function canonical(name:string){
  const key=name.toLowerCase().trim()
  return Object.keys(aliases).find(n=>aliases[n]===key)??key
}
export function Art({item}:{item:string|number}) {
  const i=typeof item==='number'?item:slots[item]
  if(typeof i!=='number')return null
  const cell=i%16
  return <span aria-hidden className={'art sheet'+Math.floor(i/16)} style={{backgroundPosition:(cell%4)*100/3+'% '+Math.floor(cell/4)*100/3+'%'}}/>
}
export function LocalArt({names}:{names:string}){
  const items=names.toLowerCase().split(',').map(n=>produce[canonical(n)]).filter(Number.isInteger)
  return <span className="local-art">{(items.length?items:[9]).map((id,i)=><Art item={id} key={i}/>)}</span>
}
export function LocalPicker({value='',onChange}:{value?:string;onChange:(s:string)=>void}){
  const selected=value.split(',').map(n=>n.trim()).filter(Boolean)
  return <div className="produce">{Object.entries(produce).map(([name,id])=>{
    const on=selected.some(n=>canonical(n)===name)
    return <button key={name} aria-pressed={on} onClick={()=>onChange((on?selected.filter(n=>canonical(n)!==name):[...selected,name]).join(', '))}>
      <Art item={id}/><span>{name}</span>{aliases[name] && <small>{aliases[name]}</small>}
    </button>
  })}</div>
}
export function Report({prescription=false}:{prescription?:boolean}) {
  const [url,set]=useState('')
  useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url])
  return <details className="report"><summary><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h5l2-3h4l2 3h5v15H3Z"/><circle cx="12" cy="13" r="4"/></svg> {prescription?'Prescription photo':'Lab report photo'}</summary>
    <p>Synthetic reports only. Preview stays on this page. Enter values manually.</p>
    {url ? <><img src={url} alt="Report preview"/><button className="small" onClick={()=>set('')}>Remove photo</button></> :
    <div className="choice-row">{[true,false].map(camera=><label className="answer" key={String(camera)}>
      {camera?'Camera':'Choose image'}
      <input type="file" accept="image/*" capture={camera?'environment':undefined} onChange={e=>{
        const f=e.target.files?.[0]
        if(f?.type.startsWith('image/'))set(URL.createObjectURL(f))
      }}/>
    </label>)}</div>}
  </details>
}

