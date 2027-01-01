import { PDFDocument, StandardFonts, rgb, type PDFImage } from 'pdf-lib'
import type { ChartPart } from './chart'

const color=(hex:string)=>rgb(...[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255) as [number,number,number])
const ink=color('172f2a'), muted=color('455d55'), line=color('d7e2dc'), rust=color('8e3215')
const themes=[
  { ink:color('205438'), wash:color('e5efdf'), slot:9 },
  { ink:color('14516b'), wash:color('dff0f5'), slot:11 },
  { ink:color('704823'), wash:color('f7ebd6'), slot:79 },
]
const themeFor=(part:ChartPart)=>themes[part.title==='Diet'?0:part.title==='Exercise'?1:2]

// Read the same local sprite as the application. This works with both the inline
// offline stylesheet and hashed web assets, without shipping duplicate images.
async function illustration(doc:PDFDocument,slot:number):Promise<PDFImage|undefined>{
  if(typeof document==='undefined')return
  const probe=document.createElement('span')
  probe.className='art sheet'+Math.floor(slot/16)
  probe.hidden=true
  document.body.append(probe)
  const background=getComputedStyle(probe).backgroundImage
  probe.remove()
  if(!background.startsWith('url('))return
  try{
    const image=new Image()
    image.src=background.slice(4,-1).replace(/^["']|["']$/g,'')
    await image.decode()
    const cell=image.width/4
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=cell-8
    const ctx=canvas.getContext('2d')!
    ctx.drawImage(image,-(slot%4)*cell-4,-Math.floor(slot%16/4)*cell-4)
    return await doc.embedJpg(canvas.toDataURL('image/jpeg',.92))
  }catch{
    // Text remains usable if a decorative asset is unavailable.
    return
  }
}

function wrap(value:string,width:(s:string)=>number,limit:number){
  const lines:string[]=[]
  let line=''
  for(const word of value.trim().split(/\s+/)){
    if(line && width(line+' '+word)>limit){lines.push(line);line=''}
    if(width(word)<=limit){line+=(line?' ':'')+word;continue}
    for(const {segment} of new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word)){
      if(line && width(line+segment)>limit){lines.push(line);line=''}
      line+=segment
    }
  }
  if(line)lines.push(line)
  return lines
}

// Deliberately accept only the patient projection. No visit metadata enters this file.
export async function chartFile(parts:ChartPart[],warning:string){
  const sections=parts.filter(part=>part.rows.length)
  if(!sections.length)throw Error('No patient guidance')
  const doc=await PDFDocument.create()
  doc.setTitle('Diet & exercise chart')
  const body=await doc.embedFont(StandardFonts.Helvetica)
  const bold=await doc.embedFont(StandardFonts.HelveticaBold)
  const serif=await doc.embedFont(StandardFonts.TimesRomanBold)
  const images=await Promise.all(sections.map(part=>illustration(doc,themeFor(part).slot)))
  const left=34, right=561, col=177, limit=right-col-5, bottom=786
  const size=13, leading=17
  const alert=wrap(warning,t=>bold.widthOfTextAtSize(t,12),491)
  const top=91+(alert.length?20+16*alert.length:0)
  const room=bottom-top
  const styles=sections.map((part,index)=>{
    const rows=part.rows.map(row=>{
      // Canvas text shaping is needed only for scripts not supported by Helvetica.
      const canvas=/[^\x20-\x7e]/.test(row.text)?document.createElement('canvas'):null
      const ctx=canvas?.getContext('2d')
      if(ctx)ctx.font='39px sans-serif'
      const lines=wrap(row.text,t=>ctx?ctx.measureText(t).width/3:body.widthOfTextAtSize(t,size),limit)
      return {row,lines,canvas,ctx}
    })
    return {part,index,rows,theme:themeFor(part),clearance:part.rows.some(r=>r.clearance)}
  })
  // Give the handout breathing room. For denser charts reduce only row padding
  // before using a second sheet. Keep the entire exercise section together.
  const height=(section:typeof styles[number],pad:number)=>61+section.rows.reduce((sum,r)=>sum+leading*r.lines.length+pad,0)
  const total=(pad:number)=>styles.reduce((sum,section)=>sum+height(section,pad),0)
  const single=total(8)<=room
  const pad=single ? [20,16,12,10,8].find(n=>total(n)<=room)! : 16
  const split=!single && styles.length>1 && total(pad)-height(styles[0],pad)<=room
  let page=doc.addPage([595,842]),y=top
  function label(t:string,x:number,base:number,pt:number,fill=ink,font=body){
    page.drawText(t,{x,y:842-base,size:pt,color:fill,font})
  }
  function rule(at:number){
    page.drawLine({start:{x:left,y:842-at},end:{x:right,y:842-at},color:line,thickness:.65})
  }
  function box(x:number,at:number,w:number,h:number,fill:ReturnType<typeof rgb>){
    page.drawRectangle({x,y:842-at-h,width:w,height:h,color:fill})
  }
  function header(){
    box(0,0,595,6,themes[0].ink)
    label('XUSTHO',left,35,12,themes[0].ink,bold)
    label('Diet & exercise chart',left,73,33,ink,serif)
    if(alert.length){
      box(left,89,right-left,16+alert.length*16,color('fff0e6'))
      box(left,89,3,16+alert.length*16,rust)
      alert.forEach((t,i)=>label(t,left+13,109+i*16,12,rust,bold))
    }
    y=top
  }
  function nextPage(){page=doc.addPage([595,842]);header()}
  function heading(section:typeof styles[number]){
    const {index,part,theme,clearance}=section
    const image=images[index]
    box(left,y+9,right-left,44,theme.wash)
    box(left,y+9,4,44,theme.ink)
    if(image){
      box(left+4,y+9,52,44,rgb(1,1,1))
      page.drawImage(image,{x:left+11,y:842-y-50,width:38,height:38})
    }
    label(part.title,left+(image?65:17),y+38,20,theme.ink,bold)
    if(clearance){
      const text='Only after doctor clearance'
      const w=bold.widthOfTextAtSize(text,12)
      box(right-w-31,y+18,w+20,26,color('fff5eb'))
      label(text,right-w-21,y+35,12,rust,bold)
    }
    y+=61
  }
  header()
  for(const section of styles){
    if(y>top && ((split && section.index===1)||y+Math.min(height(section,pad),room)>bottom))nextPage()
    heading(section)
    for(const {row,lines,ctx,canvas} of section.rows){
      let offset=0
      while(offset<lines.length){
        const remaining=lines.length-offset
        if(y>top+61 && y+Math.min(room-61,remaining*leading+pad)>bottom){
          nextPage();heading(section)
        }
        const count=Math.min(remaining,Math.floor((bottom-y-pad)/leading))
        if(count<1)throw Error('Chart cannot fit an instruction')
        const base=y+pad/2+12
        const labelSize=Math.min(12,120/bold.widthOfTextAtSize(row.label,1))
        label(row.label,left+9,base,labelSize,section.theme.ink,bold)
        const priority=['Daily limit','Weekly goal','Sugar limit'].includes(row.label)
        if(priority)box(left,y+4,3,count*leading+pad-8,section.theme.ink)
        for(let k=0;k<count;k++){
          const t=lines[offset+k],at=base+k*leading
          if(!ctx||!canvas)label(t,col,at,size)
          else{
            canvas.width=limit*3+10;canvas.height=60
            ctx.font='39px sans-serif';ctx.fillStyle='#172f2a';ctx.fillText(t,2,43)
            const glyphs=await doc.embedPng(canvas.toDataURL())
            page.drawImage(glyphs,{x:col,y:842-at-5,width:canvas.width/3,height:20})
          }
        }
        y+=count*leading+pad
        rule(y)
        offset+=count
        if(offset<lines.length){nextPage();heading(section)}
      }
    }
  }
  doc.getPages().forEach((p,i)=>{
    page=p
    rule(801)
    label('Synthetic example  /  Not for clinical use',left,819,10,muted)
    const pageNo=(i+1)+' / '+doc.getPageCount()
    label(pageNo,right-bold.widthOfTextAtSize(pageNo,10),819,10,muted,bold)
  })
  const bytes=await doc.save()
  return new File([new Uint8Array(bytes)],'Xustho-diet-exercise.pdf',{type:'application/pdf'})
}
