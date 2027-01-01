'use strict';
// Live DTC reading and clearing over ISO-TP (KWP2000 services 18 and 14).
// Every request is described in docs/FAULT-CODES.md. No other service that
// changes ECU state exists here, and the native guard enforces the same list.
(function(root,factory){
 const api=factory()
 if(typeof module==='object')module.exports=api
 else root.liveDtc=api
})(globalThis,function(){
 const make=(name,tx,rx,clear,evidence)=>Object.freeze({name,tx,rx,clear,evidence})
 const ecus=Object.freeze([
  make('EV-ECU','751','752',true,'trace'),
  make('BMU','761','762',true,'trace'),
  make('MCU','755','756',true,'catalog'),
  make('OBC/DC-DC','765','766',true,'catalog'),
  make('COMP_HTR','771','772',true,'catalog'),
  make('ETACS','7A0','7A1',true,'catalog'),
  make('METER','782','783',true,'catalog'),
  make('ABS/ASC','784','785',false,'trace'),
  make('EPS','796','797',false,'catalog'),
  make('SAS','622','484',false,'catalog'),
  ...Array.from({length:12},(_,i)=>{
   const n=(0x61+i).toString(16).toUpperCase()
   return make('CMU-'+(i+1),n+'E',n+'F',false,'catalog')
  })
 ])
 // Present in the car, but on the K-line. Not reachable with these CAN requests.
 const kline=Object.freeze(['SRS','A/C-ECU'])
 const hex=b=>b.map(x=>x.toString(16).padStart(2,'0').toUpperCase()).join(' ')
 const negativeNames={0x10:'generalReject',0x11:'serviceNotSupported',0x12:'subFunctionNotSupported',0x21:'busyRepeatRequest',0x22:'conditionsNotCorrect',0x31:'requestOutOfRange',0x33:'securityAccessDenied',0x78:'responsePending',0x80:'serviceNotSupportedInActiveSession'}

 // Turns adapter lines into complete ISO-TP messages from one response address.
 function messages(lines,rx){
  const out=[];let open=null
  for(const line of lines){
   const raw=line.replace(/ /g,'')
   if(!/^[0-9A-F]+$/.test(raw)||!raw.startsWith(rx))continue
   if(!/^[0-7][A-F0-9]{2}(?:[A-F0-9]{2}){1,8}$/.test(raw))throw Error('INVALID')
   const b=raw.slice(3).match(/../g).map(x=>parseInt(x,16)),type=b[0]>>4,n=b[0]&15
   if(type===0){
    if(open||!n||n>7||b.length<n+1)throw Error('INVALID')
    out.push(b.slice(1,n+1))
   }else if(type===1){
    const size=n*256+b[1]
    if(open||b.length!==8||size<8)throw Error('INVALID')
    open={size,bytes:b.slice(2),next:1}
   }else if(type===2){
    if(!open||n!==open.next)throw Error('INVALID')
    const left=open.size-open.bytes.length
    if(b.length<Math.min(8,left+1))throw Error('INVALID')
    open.bytes.push(...b.slice(1,1+Math.min(7,left)));open.next=(open.next+1)&15
    if(open.bytes.length===open.size){out.push(open.bytes);open=null}
   }else throw Error('INVALID')
  }
  if(open)throw Error('INCOMPLETE')
  return out
 }
 // One verdict per request. Silence is never the same as "no faults".
 function interpret(lines,rx,sid){
  const text=lines.join(' ')
  const fault=/CAN ERROR|BUS ERROR|BUFFER FULL|RX ERROR|DATA ERROR|FB ERROR|UNABLE TO CONNECT|LV RESET|STOPPED|ACT ALERT|\?/.exec(text)
  if(fault)return {state:'adapterError',detail:fault[0]}
  let list
  try{list=messages(lines,rx)}catch(e){return {state:'invalid',detail:e.message}}
  const pending=list.filter(m=>m[0]===0x7f&&m.length===3&&m[1]===sid&&m[2]===0x78)
  const rest=list.filter(m=>!pending.includes(m))
  if(!rest.length)return pending.length?{state:'pending'}:{state:'noResponse'}
  if(rest.length!==1)return {state:'invalid',detail:'MULTIPLE'}
  const [m]=rest
  if(m[0]===0x7f)return m.length===3&&m[1]===sid?{state:'negative',nrc:m[2],detail:negativeNames[m[2]]||'0x'+hex([m[2]])}:{state:'invalid',detail:hex(m)}
  if(m[0]!==sid+0x40)return {state:'invalid',detail:hex(m)}
  return {state:'positive',payload:m}
 }
 function decodeStatus(raw){
  // ISO 14230-3 statusOfDTC: bits 6-5 storage state, bit 7 warning lamp request.
  return {raw,storage:['none','stored','intermittent','active'][raw>>5&3],lamp:!!(raw&128)}
 }
 function decodeDtcs(payload){
  if(payload[0]!==0x58||payload.length<2||payload.length!==2+3*payload[1])return null
  const codes=[]
  for(let i=2;i<payload.length;i+=3){
   const n=payload[i]*256+payload[i+1]
   codes.push({code:'PCBU'[n>>14]+(n&0x3fff).toString(16).padStart(4,'0').toUpperCase(),...decodeStatus(payload[i+2])})
  }
  return codes
 }
 // Full and present capacity in tenths of an Ah, next to each other. Only used when it agrees with what the car
 // reports all the time: the level, or the capacity in whole Ah. Otherwise it stays raw in the report.
 function batteryAh(text,soc,whole){
  const b=String(text).split(' ').map(x=>parseInt(x,16))
  if(b[0]!==0x61||b[1]!==1)return null
  for(const i of [29,27]){
   const full=(b[i]*256+b[i+1])/10,now=(b[i+2]*256+b[i+3])/10
   if(full>=10&&full<=250&&now>0&&now<=full*1.05&&(Math.abs(100*now/full-soc)<=6||Math.abs(full-whole)<=1))return full
  }
  return null
 }
 // Everything must be known and seen in the current check. Unknown blocks.
 function safety(v){
  const reasons=[]
  if(v.gear!=='P')reasons.push(v.gear===undefined?'gearUnknown':'notInP')
  if(!Number.isFinite(v.speed))reasons.push('speedUnknown')
  else if(v.speed>=0.5)reasons.push('moving')
  if(v.ac===undefined)reasons.push('chargeUnknown')
  else if(v.ac===true||v.dc===true)reasons.push('charging')
  return reasons
 }

 class Job{
  // elm: exclusive adapter owner. read(): values newer than the given time.
  constructor({elm,read,now=()=>performance.now(),wall=()=>Date.now(),wait=ms=>new Promise(r=>setTimeout(r,ms)),progress=()=>{},trace=()=>{}}){
   Object.assign(this,{elm,read,now,wall,wait,progress,trace});this.cancelled=false
  }
  cancel(){this.cancelled=true}
  async command(cmd){
   const lines=await this.elm.request(cmd)
   if(!/(^|\s)OK$/.test(lines.join(' ')))throw Error('ADAPTER '+cmd)
  }
  async check(){
   await this.command('ATCAF0')
   const start=this.now()
   let reasons=[]
   // Some signals repeat slowly. Look at most three times for missing values.
   for(let i=0;i<3;i++){
    for(const id of ['418','215','286']){
     await this.command('ATCRA'+id)
     await this.elm.request('ATMA')
    }
    reasons=safety(this.read(start))
    if(!reasons.some(r=>r.endsWith('Unknown')))break
   }
   await this.command('ATCAF1')
   return reasons
  }
  async address(ecu){
   await this.command('ATSH'+ecu.tx);await this.command('ATCRA'+ecu.rx)
   // Without its own flow control an adapter still handles short answers.
   // A long answer then ends as INCOMPLETE, never as an empty list.
   if(this.flow!==false)try{
    for(const c of ['ATFCSH'+ecu.tx,'ATFCSD300000','ATFCSM1'])await this.command(c)
    this.flow=true
   }catch(e){if(!/^ADAPTER/.test(e.message))throw e;this.flow=false}
  }
  async ask(ecu,cmd,options){
   const at=this.wall(),lines=await this.elm.request(cmd,options)
   const result=interpret(lines,ecu.rx,parseInt(cmd.slice(0,2),16))
   const entry={at,ecu:ecu.name,tx:ecu.tx,rx:ecu.rx,request:cmd,lines,state:result.state,detail:result.detail}
   this.log.push(entry);this.trace(entry)
   return result
  }
  // Diagnostic session 10 92, normal session 10 81.
  async openSession(ecu){
   const r=await this.ask(ecu,'1092')
   if(r.state!=='positive')return null
   this.session=ecu.name;return r
  }
  async closeSession(ecu){
   if(this.session!==ecu.name)return
   this.session=null
   await this.ask(ecu,'1081')
  }
  async readCodes(ecu){
   let r=await this.ask(ecu,'1800FF00')
   if(r.state==='negative'&&r.nrc!==0x11&&this.session!==ecu.name){
    if(await this.openSession(ecu))r=await this.ask(ecu,'1800FF00')
   }
   // Response pending: the ECU works on it. Reading again is harmless.
   for(let i=0;i<2&&(r.state==='pending'||r.state==='negative'&&r.nrc===0x21);i++){
    await this.wait(1000);r=await this.ask(ecu,'1800FF00')
   }
   if(r.state!=='positive')return {state:r.state,detail:r.detail}
   const codes=decodeDtcs(r.payload)
   return codes?{state:'ok',codes,raw:hex(r.payload)}:{state:'invalid',detail:hex(r.payload)}
  }
  async exclusive(work){
   this.log=[];this.session=null
   await this.elm.acquire()
   let restored=false
   try{
    // These adapters keep a list of what to let through, and that list also stops the answers. Start clean, as a plain ELM327.
    if(this.elm.stn){
     for(let i=0;i<3;i++)if(!/STOPPED/.test((await this.elm.request('ATZ')).join(' ')))break
     for(const c of ['ATE0','ATL0','ATS0','ATH1','ATSP6','ATCSM1'])if(c!=='ATCSM1'||!this.elm.loud)await this.command(c)
    }
    for(const c of ['ATCAF1','ATAT0','ATSTFF'])await this.command(c)
    return await work()
   }finally{
    try{
     for(const c of [...(this.flow?['ATFCSM0']:[]),'ATCAF0',...(this.elm.loud?[]:['ATCSM1'])])await this.command(c)
     restored=true
    }catch{}
    this.elm.release(restored)
   }
  }
  scan(list){
   const report={started:this.wall(),modules:list.map(e=>({name:e.name,tx:e.tx,rx:e.rx,state:'waiting'})),stopped:null}
   return this.exclusive(async()=>{
    for(const [i,ecu] of list.entries()){
     const row=report.modules[i]
     if(!this.cancelled&&!report.stopped){
      const reasons=await this.check()
      if(reasons.length)report.stopped=reasons
     }
     if(this.cancelled||report.stopped){row.state=this.cancelled?'cancelled':'blocked';this.progress(report);continue}
     row.state='scanning';this.progress(report)
     await this.address(ecu)
     Object.assign(row,await this.readCodes(ecu),{at:this.wall()})
     if(['ok','negative'].includes(row.state)&&!this.cancelled){
      const id=await this.ask(ecu,'1A87')
      if(id.state==='positive')row.identity=hex(id.payload)
      // The battery computer also knows its own measured capacity, in tenths.
      if(ecu.tx==='761'){const x=await this.ask(ecu,'2101');if(x.state==='positive')row.battery=hex(x.payload)}
     }
     await this.closeSession(ecu)
     this.progress(report)
    }
    return report
   }).finally(()=>{report.ended=this.wall();report.traffic=this.log;report.flowControl=this.flow??null})
  }
  // One ECU, one clear request, never repeated. The re-read decides the outcome.
  clear(ecu,expected){
   const report={started:this.wall(),name:ecu.name,tx:ecu.tx,rx:ecu.rx,before:expected,state:'notSent',sent:false}
   if(!ecu.clear)return Promise.reject(Error('CLEAR_NOT_ALLOWED'))
   return this.exclusive(async()=>{
    const reasons=await this.check()
    if(reasons.length){report.state='blocked';report.reasons=reasons;return report}
    await this.address(ecu)
    const before=await this.readCodes(ecu)
    if(before.state!=='ok'){report.state='readFailed';report.detail=before.detail||before.state;return report}
    const names=x=>x.map(c=>c.code).sort().join()
    if(names(before.codes)!==names(expected)){report.state='changed';report.found=before.codes;return report}
    if(this.session!==ecu.name&&!await this.openSession(ecu)){report.state='sessionFailed';report.detail=this.log.at(-1).detail||this.log.at(-1).state;return report}
    if(this.cancelled){await this.closeSession(ecu);report.state='cancelled';return report}
    report.sent=true;report.state='unknown';report.sentAt=this.wall()
    const answer=await this.ask(ecu,'14FF00',{clear:ecu.tx})
    report.answer=answer.state;report.detail=answer.detail
    await this.wait(1000)
    const after=await this.readCodes(ecu)
    if(after.state==='ok'){report.after=after.codes;report.afterRaw=after.raw}
    if(answer.state==='negative')report.state='rejected'
    else if(answer.state==='positive'&&after.state==='ok')report.state=after.codes.length?'remaining':'cleared'
    await this.closeSession(ecu)
    return report
   }).catch(error=>{
    if(!report.sent)throw error
    report.state='unknown';report.detail=String(error.message||error);return report
   }).then(r=>Object.assign(r,{ended:this.wall(),traffic:this.log}))
  }
 }
 return {ecus,kline,messages,interpret,decodeDtcs,decodeStatus,safety,batteryAh,Job}
})
