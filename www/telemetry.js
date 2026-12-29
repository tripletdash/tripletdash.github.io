'use strict'
// Registry rows contain only decoder functions. Transport accepts no commands from metadata.
const techSignals=[]
const owners={O:'OVMS',Z:'OBDZero',F:'9499B115',D:'devclef',H:'Handoff'}
function signal(group,key,label,unit,id,formula,refs,read,kind='measured',candidate=false){
 techSignals.push({group,key,label,unit,id,formula,source:[...refs].map(x=>owners[x]).join(' + '),kind,candidate,read})
}
const be=(b,i)=>b[i]*256+b[i+1]
const zeroRaw=32700 // same as in core.js, a test compares them
function registerSignals(){
 const s=signal
 s(0,'V','pack voltage','V','373','U₄ / 10','OZ',b=>be(b,4)>0&&be(b,4)<5000?be(b,4)/10:null)
 s(0,'A','pack current','A','373','(U₂ − '+zeroRaw+') / 100 · + → HV','OZ',b=>Math.abs(be(b,2)-zeroRaw)<32000?(be(b,2)-zeroRaw)/100:null)
 s(0,'kW','pack power','kW','373','−V × A / 1000 · + HV →','OZ',(_,g)=>-g('V')*g('A')/1000,'derived')
 for(const i of [0,1])s(0,'soc'+i,'SOC '+(i+1),'%','374','(B'+i+' − 10) / 2',i?'OZ':'Z',b=>b[i]>10&&b[i]<255?Math.min(100,(b[i]-10)/2):null)
 s(0,'Ah','BMU capacity','Ah','374','B6 / 2','ZFD',b=>b[6]>0&&b[6]<255?b[6]/2:null,'estimated')
 s(0,'leftAh','BMU SOC × Ah','Ah','374','SOC₂ × Ah / 100','Z',(_,g)=>g('soc1')*g('Ah')/100,'estimated')
 s(0,'speed','speed','km/h','215','U₀ / 128','OZ',b=>be(b,0)<25600?be(b,0)/128:null)
 s(0,'cluster','speed (412)','km/h','412','B1 · EU (km)','ZD',b=>b[1]<255?b[1]:null)
 s(0,'odo','total km','km','412','B2 × 65536 + U₃ · EU (km)','OZ',b=>b[2]<255?b[2]*65536+be(b,3):null)
 s(0,'range','range','km','346','B7 · km / mi','OZ',b=>b[7]<255?b[7]*(typeof Pack!=='undefined'&&Pack.milesDash?1.609344:1):null,'estimated')
 s(0,'park','brake P','','346','(B4 & 32) / 32','O',b=>b[4]<255?(b[4]&32)/32:null)
 s(0,'gear','gear','','418','B0 · 50=P 52=R 4E=N 44=D 83=B 32=C (hex)','O',b=>({80:'P',82:'R',78:'N',68:'D',131:'B',50:'C'})[b[0]])
 for(const i of [0,1]){
  const h=i?'min':'max'
  s(1,'temp'+i,'BMU temp '+h,'°C','374','B'+(4+i)+' − 50','ZFD',b=>b[4+i]<255?b[4+i]-50:null)
  s(1,'cell'+i,'cells voltage '+h,'V','373','(B'+i+' + 210) / 100','Z',b=>b[i]>52&&b[i]<220?(b[i]+210)/100:null)
 }
 s(1,'spread','BMU temp Δ','°C','374','Tmax − Tmin','ZF',(_,g)=>g('temp0')>=g('temp1')?g('temp0')-g('temp1'):null,'derived')
 s(1,'vdelta','cells voltage Δ','mV','373','1000 × (Vmax − Vmin)','Z',(_,g)=>g('cell0')>=g('cell1')?1000*(g('cell0')-g('cell1')):null,'derived')
 s(1,'fan','BMU fan','','374','B7 & 1 · 9499B115','F',b=>b[7]<255?b[7]&1:null)
 s(2,'rpm','motor','rpm','298','U₆ − 10000','OZD',b=>be(b,6)<30000?be(b,6)-10000:null)
 s(2,'motorTemp','motor temp','°C','298','B3 − 40 · O/D ≠ Z (−50)','OD',b=>b[3]<255?b[3]-40:null,'measured',true)
 s(2,'mA','motor current','A','696','(U₂ − 500) / 20 · ≠ Iᵤ Iᵥ Iw','ZD',b=>b[2]>0&&b[2]<7?(be(b,2)-500)/20:null,'measured',true)
 s(2,'rA','regen current','A','696','(U₆ − 10000) / 5','Z',b=>[38,39].includes(b[6])?(be(b,6)-10000)/5:null,'measured',true)
 s(2,'steering','wheel angle','°','236','(U₀ − 4096) / 2 · O ≠ Z','OH',b=>be(b,0)<65535?(be(b,0)-4096)/2:null)
 s(2,'brake','brake','','231','B4 ∈ {0, 2} · ÷ 2','OZ',b=>[0,2].includes(b[4])?b[4]/2:null)
 s(2,'pedal','brake pedal','%','208','(U₂ − 24576) × 0.15625','O',b=>(be(b,2)-24576)*.15625,'measured',true)
 s(2,'throttle','motor pedal','%','210','B2 × 100 / 255','O',b=>b[2]*100/255)
 const obc=[['outV','DC voltage','V',0,2,1],['inV','AC voltage','V',1,1,0],['outI','DC current','A',2,.1,0],['tempA','temp T1','°C',3,1,-50],['tempB','temp T2','°C',4,1,-50],['inI','AC current','A',6,.1,0]]
 for(const [k,l,u,i,a,c] of obc)s(3,k,'OBC '+l,u,'389','B'+i+(a===1?'':' × '+a)+(c<0?' − 50':c?' + 1':''),[1,6].includes(i)?'OZ':'ZH',b=>b[i]<255?b[i]*a+c:null)
 s(3,'apparent','AC power S','VA','389','V AC × A AC · VA ≠ W · PF ?','OZ',(_,g)=>g('inV')*g('inI'),'derived')
 s(3,'dcW','OBC DC power','W','389','V DC × A DC','Z',(_,g)=>g('outV')*g('outI'),'derived')
 s(3,'ac','AC status','','286','(B1 & 32) / 32','O',b=>b[1]<255?(b[1]&32)/32:null)
 s(3,'dc','CHAdeMO status','','697','B0 ∈ {0,1}','OZ',b=>b[0]<2?b[0]:null)
 s(3,'dcSoc','CHAdeMO SOC','%','697','B1 · B0 = 1','ZD',b=>b[0]===1&&b[1]<=100?b[1]:null)
 s(3,'dcI','CHAdeMO current','A','697','B2 · B0 = 1','OZ',b=>b[0]===1&&b[2]<255?b[2]:null)
 s(3,'lv','DC-DC 12V current','A','377','U₂ / 10 · 12 V','O',b=>b[2]<255&&b[3]<255?be(b,2)/10:null)
 s(4,'heatA','heat current','A','384','B4 / 10','OZ',b=>b[4]<255?b[4]/10:null)
 s(4,'coolA','cool current','A','384','U₀ / 1000','OZ',b=>b[0]<255?be(b,0)/1000:null)
 for(const x of ['heat','cool'])s(4,x,x+' power','kW','384','373 V × 384 A / 1000 · Δt ≤ 1 s','OZ',(_,g)=>g(x+'A')*g('V')/1000,'derived')
 s(4,'auxA','HV → 12 V ?','A','384','B3 / 100 · ≠ DC-DC 12 V A','Z',b=>b[3]<255?b[3]/100:null,'measured',true)
 for(const [k,label,i,mask,shift] of [['AC','AC',0,128,7],['recirc','air ↻',0,64,6],['max','heat MAX',0,32,5],['level','heat',0,15,0],['vent','fan',1,15,0],['dir','air flow',1,240,4]]){
  s(4,k,'HVAC '+label,'','3A4','(B'+i+' & 0x'+mask.toString(16)+') >> '+shift,'OZ',b=>b[i]<255?(b[i]&mask)>>shift:null)
 }
 for(const [key,mask] of [['highBeam',4],['drivingLights',32],['drivingLights 2',64]])s(4,'lamp'+mask,key,'','424','(B1 & '+mask+') / '+mask,'OD',b=>b[1]<255?(b[1]&mask )/mask:null)
 for(const [key,mask] of [['front',8],['rear',16]])s(4,'fog'+mask,'fog '+key,'','424','(B0 & '+mask+') / '+mask,'OZ',b=>b[0]<255?(b[0]&mask)/mask:null)
 s(4,'lock','doors locked','','424','(B2 & 64) / 64','O',b=>b[2]<255?(b[2]&64)/64:null)
}
registerSignals()
const pointsOfMeasure={'373':'HV · BMU','374':'BMU','215':'ABS','412':'dash','418':'EV-ECU','346':'EV-ECU','384':'HVAC','389':'OBC','377':'DC-DC','697':'EV-ECU','3A4':'HVAC','298':'MCU','231':'ABS','210':'pedal','286':'EV-ECU','424':'ETACS'}
const increments={V:.1,A:.01,soc0:.5,soc1:.5,Ah:.5,speed:1/128,cluster:1,odo:1,range:1,temp0:1,temp1:1,cell0:.01,cell1:.01,rpm:1,outV:2,outI:.1,inV:1,inI:.1,tempA:1,tempB:1,dcSoc:1,dcI:1,lv:.1,heatA:.1,coolA:.001}
for(const d of techSignals){
 d.system=pointsOfMeasure[d.id]||'unknown'
 d.step=increments[d.key]||null
}
const byID=new Map()
for(const x of techSignals){
 if(!x.read)continue
 if(!byID.has(x.id))byID.set(x.id,[])
 byID.get(x.id).push(x)
}
class HistoryRing{
 constructor(limit){this.data=new Array(limit);this.n=0}
 push(v){this.data[this.n++%this.data.length]=v}
 values(){const size=Math.min(this.n,this.data.length);return Array.from({length:size},(_,i)=>this.data[(this.n-size+i)%this.data.length])}
}
class Telemetry{
 constructor(mode){
  this.mode=mode;this.frames=new HistoryRing(4096);this.channels={};this.last={};this.online=mode!=='live'
  this.received=0;this.invalid=0;this.retained=0
 }
 ingest(line,t){
  if(!Number.isFinite(t)||!/^([0-7][A-F0-9]{2})([A-F0-9]{2}){1,8}$/.test(line))return false
  const id=line.slice(0,3),defs=byID.get(id)
  if(!defs)return false
  const b=line.slice(3).match(/../g).map(x=>parseInt(x,16))
  const min=({'418':7,'389':6,'210':7,'412':5,'231':5,'3A4':4,'424':6,'298':4})[id]||8
  if(b.length<min){this.invalid++;return false}
  if(this.last[id]?.t>t||this.last[id]?.t===t&&this.last[id].raw===line)return false
  this.received++
  const prior=this.last[id],sample=!prior||t-prior.sample>=200
  this.last[id]={raw:line,t,sample:sample?t:prior.sample}
  if(sample){this.frames.push([t,line]);this.retained++}
  const get=key=>{
   const c=this.channels[key]
   return c&&c.x!=null&&Math.abs(t-c.t)<=1000?c.x:NaN
  }
  const invalid=b.every(x=>x===255)
  for(const d of defs){
   if(d.candidate&&this.mode==='live')continue
   const c=this.channels[d.key]||(this.channels[d.key]={points:new HistoryRing(600)})
   const raw=invalid?null:d.read(b,get)
   c.x=Number.isFinite(raw)||typeof raw==='string'?raw:null
   c.t=t;c.raw=line
   if(sample)c.points.push([t,c.x])
  }
  return true
 }
 samples(id,t){
  return (byID.get(id)||[]).filter(d=>!d.candidate&&this.channels[d.key]?.t===t).map(d=>{
   const value=this.channels[d.key].x
   return {name:d.key,label:d.label,value,unit:d.unit,quality:value===null?'INVALID':'OBSERVED',
    decoderId:d.key,decoderVersion:1,source:d.source,vehicle:'HA3W-EUR-2011',mode:this.mode}
  })
 }
 state(def,t){
  if(!def.read||def.candidate&&this.mode==='live')return 'unsupported'
  if(!this.online)return 'disconnected'
  const c=this.channels[def.key]
  if(c?.x==null)return 'unknown'
  if(t-c.t>=(({gear:3000,speed:5000,V:5000,A:5000,kW:5000})[def.key]||30000))return 'stale'
  return 'now'
 }
 export(){
  return {format:'tripletdash.technical.1',mode:this.mode,frames:this.frames.values(),signals:techSignals.filter(x=>this.channels[x.key]).map(({read,...x})=>({...x,points:this.channels[x.key].points.values()}))}
 }
}
if(typeof module!=='undefined')module.exports={techSignals,Telemetry,HistoryRing}
