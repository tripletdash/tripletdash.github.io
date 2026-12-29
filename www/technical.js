'use strict'
let liveTech=new Telemetry('live'),section=0,selected='kW',techViews=[],lastPaint=0
const extras=['377','412','231','3A4','210','424']
function techFilters(){
 if(tab!==8)return null
 const id=techSignals.find(d=>d.key===selected)?.id
 return extras.includes(id)?[id]:extras
}
function words(x){return x.split(' ').map(techText).join(' ')}
function labelOf(d){return words(d.label)}
const techFormats={}
function techNumber(x){
 if(x===0)x=0 // no “-0”
 if(x==null)return '—'
 if(typeof x==='string')return x
 if(!techFormats[locale])techFormats[locale]=new Intl.NumberFormat(locale,{maximumFractionDigits:4})
 return techFormats[locale].format(x)
}
function makeOptions(id,items,value){
 const e=$(id);e.replaceChildren()
 items.forEach(([k,label])=>e.add(new Option(label,k)))
 e.value=value
}
function translateTech(){
 const w=techText
 $('tab8').textContent=w('tech')
 makeOptions('techGroup',['overview','cooling','motor','OBC / DC-DC','aux','history'].map((k,i)=>[i,w(k)+(i===2?' / MCU':'')]),section)
 for(const [id,key] of [['techGroup','tech'],['spanTech','time'],['trendKey','history']])$(id).setAttribute('aria-label',w(key))
 makeCards();lastPaint=0
}
function makeCards(){
 const items=techSignals.filter(d=>!d.candidate&&(section===5||d.group===section))
 if(!items.some(x=>x.key===selected))selected=items[0].key
 makeOptions('trendKey',items.map(d=>[d.key,labelOf(d)+' · '+d.id]),selected)
 const root=$('techCards');root.replaceChildren()
 techViews=items.map(d=>{
  const card=techNode(root,'button');card.className='sensor'
  techNode(card,'span',labelOf(d))
  const value=techNode(card,'b'),status=techNode(card,'small')
  card.onclick=()=>{selected=d.key;$('trendKey').value=selected;renderTech(true)
   if(innerWidth<761)document.querySelector('.chartpanel').scrollIntoView({block:'start'})}
  return {d,card,value,status}
 })
}
function setupTech(){
 $('techGroup').onchange=()=>{section=+$('techGroup').value;makeCards();renderTech(true)}
 $('trendKey').onchange=()=>{selected=$('trendKey').value;renderTech(true)}
 translateTech()
}
function plot(c,t,d){
 const span=+$('spanTech').value*1000
 const points=(c?.points.values()||[]).filter(([time])=>time>=t-span&&time<=t).map(([time,v])=>[time,shownValue(d,v)])
 const vals=points.map(p=>p[1]).filter(Number.isFinite)
 const min=Math.min(...vals),max=Math.max(...vals),mean=vals.reduce((s,n)=>s+n,0)/vals.length
 const n=techNumber
 $('aggregate').textContent=vals.length?'MIN '+n(min)+'   ·   Ø '+n(mean)+'   ·   MAX '+n(max)+'   ·   n '+vals.length:'—'
 const svg=$('trend')
 svg.replaceChildren()
 function draw(tag,attrs,label){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
  if(label!=null)node.textContent=label
  svg.append(node)
 }
 for(let i=0;i<4;i++){
  const y=15+i*44
  draw('line',{x1:70,x2:472,y1:y,y2:y,stroke:'var(--edge)'})
  if(vals.length&&(max!==min||i===0))draw('text',{x:63,y:(max===min?81:y)+4,'text-anchor':'end',fill:'var(--mut1)','font-size':12},n(max-(max-min)*i/3))
 }
 const clock=x=>new Date(x).toLocaleTimeString(locale,{hour12:false})
 for(const i of [0,.5,1])draw('text',{x:70+402*i,y:170,'text-anchor':i===1?'end':i?'middle':'start',fill:'var(--mut3)','font-size':12},clock(t-span+i*span))
 let path='',last=null
 for(const [time,v] of points){
  if(!Number.isFinite(v)){last=null;continue}
  const x=70+402*(1-(t-time)/span),y=max===min?81:15+132*(max-v)/(max-min)
  if(last==null||time-last>2500){path+='M';draw('circle',{cx:x,cy:y,r:2.5,fill:'var(--acc)'})}else path+='L'
  path+=x.toFixed(1)+' '+y.toFixed(1)+' ';last=time
 }
 draw('path',{d:path,stroke:'var(--acc)','stroke-width':2.5,fill:'none','stroke-linejoin':'round'})
}
function renderTech(force=false){
 const now=performance.now()
 if(!force&&now-lastPaint<185)return
 lastPaint=now
 const t=Date.now(),src=liveTech,w=techText
 $('techBadge').textContent='● '+w('live')+(src.online?'':' · '+w('disconnected'))
 $('techStatus').textContent=src.online?w('history')+' '+Math.min(4096,src.retained):''
 for(const {d,card,value,status} of techViews){
  const c=src.channels[d.key],state=src.state(d,t),active=d.key===selected
  const txt=(state==='now'?techNumber(shownValue(d,c.x)):'—')+' '+shownUnit(d.unit)
  const meta=d.id+' · '+w(state)+(c?' · '+techNumber(Math.max(0,t-c.t)/1000)+' s':'')
  card.classList.toggle('selected',active)
  value.textContent=txt;status.textContent=(d.candidate?'⚠ '+w('candidate')+' · ':'')+meta
  if(!active)continue
  $('reading').textContent=txt;$('readingState').textContent=status.textContent
  const panel=$('techInfo');panel.replaceChildren()
  const line=(k,v)=>{const div=techNode(panel,'div');techNode(div,'b',w(k)+' · ');techNode(div,'span',v)}
  line('status',labelOf(d)+' · '+w(state==='unsupported'?'unknown':d.kind))
  line('source',d.source+' / '+d.id+' · '+words(d.system))
  line('location',w('unknown')+' · '+w('quality')+' '+w(state))
  if(d.key==='gear')line('gear','P / R / N / D / B / C')
  if(d.key==='kW'&&state==='now')line('flow',c.x>0?'HV → '+w('car'):c.x<0?w('car')+' → HV':'—')
  if(d.key==='apparent')line('power','W = VA × PF · PF '+w('unknown'))
  if(['outV','outI','inV','inI'].includes(d.key))line('flow','AC → OBC → DC')
  if(['brake','park','fan','AC','recirc','max','lamp4','lamp32','fog8','fog16','lock','ac','dc'].includes(d.key))line('status','0 = ○   /   1 = ●')
  if(d.key==='rpm')line('motor','P (kW) = Nm × rpm / 9549.3 · Nm '+w('unknown'))
  if(d.kind==='derived'&&['cool','heat'].includes(d.key))line('source','373 + 384 · Δt ≤ 1 s')
  if(d.step)line('step',(d.key==='speed'?'1/128':techNumber(d.step))+' '+d.unit)
  line('formula',d.formula+' '+d.unit)
  line('time',c?new Date(c.t).toLocaleString(locale)+' · '+w('elapsed')+' '+techNumber(Math.max(0,t-c.t)/1000)+' s':'—')
  if(c)line('CAN',c.raw.slice(0,3)+' · '+c.raw.slice(3).match(/../g).join(' '))
  techNode(panel,'div',w('g'+d.group)+' '+(d.read?w('encoding'):w('unsupported')))
  $('trend').setAttribute('aria-label',labelOf(d)+' · '+w('history'))
  plot(c,t,d)
 }
}
function techNode(parent,type,text){
 const node=document.createElement(type)
 if(text!=null)node.textContent=text
 parent.append(node);return node
}
