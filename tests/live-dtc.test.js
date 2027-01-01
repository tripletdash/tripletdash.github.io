const test=require('node:test'),a=require('node:assert/strict')
const {Pack,Elm}=require('../www/core'),live=require('../www/live-dtc')
const fixture=require('./bmu-fixtures.json')
const by=name=>live.ecus.find(e=>e.name===name)
const raw=(id,list)=>list.map(x=>id+x.replace(/ /g,''))

test('Recorded BMU list and recorded EV-ECU answer decode to the reported codes',()=>{
 const bmu=live.interpret(raw('762',fixture.dtcs),'762',0x18)
 a.deepEqual(live.decodeDtcs(bmu.payload).map(c=>[c.code,c.storage]),[['P1AC6','stored'],['U1926','stored'],['U1073','stored'],['P1AA7','stored']])
 // OVMS developer list, 21 Jun 2021: 751/752, one active code
 const ev=live.interpret(['7520558 01D113E0008E'.replace(' ','')],'752',0x18)
 const [code]=live.decodeDtcs(ev.payload)
 a.deepEqual([code.code,code.storage,code.lamp],['U1113','active',true])
 a.equal(live.interpret(['7520354FF0013E0008E'],'752',0x14).state,'positive')
})
test('silence, pending, negative, bus errors and damaged frames never read as fault-free',()=>{
 const f=(lines,sid=0x18)=>live.interpret(lines,'762',sid).state
 a.equal(f(['NO DATA']),'noResponse')
 a.equal(f(['762037F1878FFFFFFFF']),'pending')
 a.equal(f(['762037F1880FFFFFFFF']),'negative')
 a.equal(f(['762037F1878FFFFFFFF','7620258000000000000']),'positive')
 a.equal(f(['CAN ERROR']),'adapterError')
 a.equal(f(['7620258000000000000','BUFFER FULL']),'adapterError')
 a.equal(f(['762100E58041AC620D9']),'invalid')
 a.equal(f(['762100E58041AC620D9','76222204A01015E015D']),'invalid')
 a.equal(f(['7620261010000000000']),'invalid')
 a.equal(f(['7520258000000000000']),'noResponse')
 a.equal(live.decodeDtcs([0x58,2,1,2,3]),null)
 a.deepEqual(live.decodeDtcs([0x58,0]),[])
})
test('safety blocks unknown and unsafe states',()=>{
 a.deepEqual(live.safety({gear:'P',speed:0,ac:false,dc:false}),[])
 a.deepEqual(live.safety({}),['gearUnknown','speedUnknown','chargeUnknown'])
 a.deepEqual(live.safety({gear:'D',speed:3,ac:true}),['notInP','moving','charging'])
 a.deepEqual(live.safety({gear:'P',speed:0,ac:false,dc:true}),['charging'])
})
test('clearing is offered only for the listed ECUs, never for brakes, steering, SRS or CMU',()=>{
 a.deepEqual(live.ecus.filter(e=>e.clear).map(e=>e.name),['EV-ECU','BMU','MCU','OBC/DC-DC','COMP_HTR','ETACS','METER'])
 a.ok(!live.ecus.some(e=>live.kline.includes(e.name)))
})

// Simulated ELM327 with a car behind it. Virtual clock, 40 ms poll like the app.
function bench({stn=false,no=null,car={},ecu={},mute=()=>false}={}){
 const state={gear:'50',speed:'0000',charge:'00',...car}
 const modules={751:{rx:'752',codes:[0xd113],status:0xe0},761:{rx:'762',codes:[0x1ac6,0xd926,0xd073,0x1aa7],status:0x20},...ecu}
 let t=0,rx='',header='',filter='',monitoring='',caf=false,mask='7FF'
 let allow=[],skip=stn?1:0
 const sent=[],pack=new Pack(),log=[]
 const elm=new Elm(x=>log.push(x),()=>{},pack,false,'')
 const frames=(id,payload)=>{
  const h=b=>b.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
  if(payload.length<8)return [id+h([payload.length,...payload,...Array(7-payload.length).fill(255)])]
  const out=[id+h([0x10|payload.length>>8,payload.length&255,...payload.slice(0,6)])]
  for(let i=6,n=1;i<payload.length;i+=7,n++){const part=payload.slice(i,i+7);out.push(id+h([0x20|n&15,...part,...Array(7-part.length).fill(255)]))}
  return out
 }
 const answer=c=>{
  const m=modules[header]
  if(!m||m.rx!==filter||m.off)return ['NO DATA']
  // An OBDLink LX keeps its list of allowed messages for the answers too, until a reset.
  if(stn&&allow.length&&!allow.includes(m.rx))return ['NO DATA']
  a.ok(caf,'request without CAN auto format')
  if(m.before)m.before(c)
  if(c==='1092'){m.session=true;return frames(m.rx,[0x50,0x92])}
  if(c==='1081'){m.session=false;return frames(m.rx,[0x50,0x81])}
  if(c==='2101'){a.equal(header,'761');return m.battery?frames(m.rx,m.battery):frames(m.rx,[0x7f,0x21,0x11])}
  if(c==='1A87')return m.id?frames(m.rx,[0x5a,0x87,...m.id]):frames(m.rx,[0x7f,0x1a,0x11])
  if(c==='1800FF00'){
   if(m.needsSession&&!m.session)return frames(m.rx,[0x7f,0x18,0x80])
   if(m.pending){m.pending--;return frames(m.rx,[0x7f,0x18,0x78])}
   return frames(m.rx,[0x58,m.codes.length,...m.codes.flatMap(n=>[n>>8,n&255,m.status])])
  }
  if(c==='14FF00'){
   if(m.refuse)return frames(m.rx,[0x7f,0x14,0x22])
   if(!m.sticky)m.codes=m.codes.filter(n=>(m.permanent||[]).includes(n))
   return m.silentClear?['NO DATA']:frames(m.rx,[0x54,0xff,0])
  }
  throw Error('unexpected '+c)
 }
 const send=c=>{
  sent.push({c,clear:elm.clearTarget,header})
  if(mute(c))return
  if(c===' '){monitoring='';rx+='STOPPED\r\r>';return}
  if(c==='ATMA'||c==='STM'){
   monitoring=c;a.ok(!caf,'monitor with auto format')
   const all={418:state.gear+'000000000000',215:state.speed+'00',286:'00'+state.charge+'003800000000',373:'B6B67D510D780016'}
   for(const [id,p] of Object.entries(all))if((c==='STM'||(parseInt(id,16)&parseInt(mask,16))===(parseInt(filter,16)&parseInt(mask,16)))&&p.length)rx+=id+p+'\r'
   return
  }
  if(c==='STFCP')allow=[]
  if(c.startsWith('STFAP'))allow.push(c.slice(5,8))
  if(c==='ATZ'){if(sent.length>5&&skip-->0){rx+='STOPPED\r\r>';return}allow=[];caf=true;rx+='ELM327 V2.3\r\r>';return}
  if(c.startsWith('ATCRA')){filter=c.slice(5);mask='7FF'}
  if(c.startsWith('ATCM'))mask=c.slice(4)
  if(c.startsWith('ATCF'))filter=c.slice(4)
  if(c.startsWith('ATSH'))header=c.slice(4)
  if(c==='ATCAF1')caf=true
  if(c==='ATCAF0')caf=false
  if(c==='STI'){rx+=stn?'STN1110\r>':'?\r>';return}
  if(c==='ATRV'){rx+='12.6V\r>';return}
  if(c==='ATI'){rx+='ELM327 V2.3\r>';return}
  rx+=(/^(AT|ST)/.test(c)?[no?.test(c)?'?':'OK']:answer(c)).join('\r')+'\r\r>'
 }
 const timers=[]
 const tick=()=>{
  t+=40
  for(const x of timers.splice(0)){if(t>=x.at)x.go();else timers.push(x)}
  const data=rx;rx='';elm.feed(data,t)
  const c=elm.next(t,false);if(c)send(c)
 }
 async function drive(promise,limit=20000){
  let done=false;const p=promise.finally(()=>{done=true});p.catch(()=>{})
  for(let i=0;i<limit&&!done;i++){
   try{tick()}catch(e){elm.abort(e)}
   await new Promise(r=>setImmediate(r))
  }
  a.ok(done,'did not finish');return p
 }
 const run=n=>{for(let i=0;i<n;i++)tick()}
 const job=extra=>new live.Job({elm,now:()=>t,wall:()=>t,wait:ms=>new Promise(go=>timers.push({at:t+ms,go})),
  read:since=>Object.fromEntries(['gear','speed','ac','dc'].map(k=>{const m=pack.v[k];return [k,m&&m.t>=since?m.x:undefined]})),...extra})
 return {elm,pack,sent,modules,state,drive,run,job,log,now:()=>t}
}
for(const stn of [false,true])test('full scan and return to monitoring '+(stn?'STN':'ELM'),async()=>{
 const b=bench({stn,ecu:{755:{rx:'756',codes:[],status:0},765:{rx:'766',codes:[0x1231],status:0x60,needsSession:true},771:{rx:'772',codes:[],status:0,pending:2,id:[65,66]}}})
 b.run(60);a.ok(b.sent.some(x=>x.c===(stn?'STM':'ATMA')))
 const report=await b.drive(b.job().scan(live.ecus.slice(0,10)))
 const row=n=>report.modules.find(m=>m.name===n)
 a.deepEqual(row('BMU').codes.map(c=>c.code),['P1AC6','U1926','U1073','P1AA7'])
 a.deepEqual(row('MCU').codes,[])
 a.equal(row('OBC/DC-DC').codes[0].code,'P1231')
 a.equal(row('COMP_HTR').state,'ok');a.equal(row('COMP_HTR').identity,'5A 87 41 42')
 a.equal(row('EPS').state,'noResponse');a.equal(row('EPS').codes,undefined)
 a.ok(!b.sent.some(x=>x.c==='14FF00'))
 a.equal(b.modules[765].session,false)
 const mark=b.sent.length;b.run(100)
 const later=b.sent.slice(mark).map(x=>x.c)
 a.ok(later.includes(stn?'STM':'ATMA'));a.ok(later.every(c=>/^(AT|ST)| /.test(c)))
 a.equal(b.pack.get('V',b.now()),344.8)
})
test('the battery computer tells its measured capacity in tenths, and a doubtful answer is not used',async()=>{
 const p=Array(40).fill(1);p[0]=0x61;p[1]=1;p[29]=1;p[30]=0xb3;p[31]=0;p[32]=0xda
 const b=bench({ecu:{761:{rx:'762',codes:[],status:0,battery:p}}});b.run(60);const r=await b.drive(b.job().scan([by('EV-ECU'),by('BMU')]))
 const text=r.modules.find(m=>m.name==='BMU').battery;a.equal(live.batteryAh(text,50,43),43.5);a.equal(live.batteryAh(text,50,90),43.5);a.equal(live.batteryAh(text,95,90),null)
 a.equal(b.sent.filter(x=>x.c==='2101').length,1);for(const bad of ['7F 21 11','','61 01 00'])a.equal(live.batteryAh(bad,50,43),null)
})
test('clear: one request, session first, re-read decides, monitoring resumes',async()=>{
 const b=bench();b.run(60)
 const codes=(await b.drive(b.job().scan([by('BMU')]))).modules[0].codes
 const r=await b.drive(b.job().clear(by('BMU'),codes))
 a.equal(r.state,'cleared');a.deepEqual(r.after,[])
 const req=b.sent.filter(x=>/^1/.test(x.c)).map(x=>x.c).slice(-5)
 a.deepEqual(req,['1800FF00','1092','14FF00','1800FF00','1081'])
 const clear=b.sent.filter(x=>x.c==='14FF00');a.equal(clear.length,1);a.deepEqual([clear[0].clear,clear[0].header],['761','761'])
 b.run(20);a.ok(b.sent.at(-1).c.startsWith('AT')||b.sent.at(-1).c===' ');a.equal(b.elm.clearTarget,null)
})
test('clear outcomes: returning fault, refusal, silence, changed list, forbidden ECU',async()=>{
 const go=async(ecu,expected=[{code:'U1113'}])=>{const b=bench({ecu});b.run(60);return {b,r:await b.drive(b.job().clear(by('EV-ECU'),expected))}}
 const ev=x=>({751:{rx:'752',codes:[0xd113],status:0xe0,...x}})
 a.equal((await go(ev({permanent:[0xd113]}))).r.state,'remaining')
 a.equal((await go(ev({refuse:true}))).r.state,'rejected')
 const silent=await go(ev({silentClear:true}));a.equal(silent.r.state,'unknown');a.deepEqual(silent.r.after,[])
 a.equal(silent.b.sent.filter(x=>x.c==='14FF00').length,1)
 const changed=await go(ev({}),[{code:'P0001'}]);a.equal(changed.r.state,'changed');a.ok(!changed.b.sent.some(x=>x.c==='14FF00'))
 const b=bench();b.run(60);await a.rejects(b.job().clear(by('ABS/ASC'),[]),/CLEAR_NOT_ALLOWED/)
})
test('unsafe or unknown vehicle state sends no diagnostic request at all',async()=>{
 for(const car of [{gear:'44'},{speed:'0200'},{charge:'20'},{gear:''.padEnd(0)+'FF'},{speed:'FFFF'}]){
  const b=bench({car});b.run(60)
  const r=await b.drive(b.job().scan([by('BMU')]))
  a.equal(r.modules[0].state,'blocked',JSON.stringify(car))
  const c=await b.drive(b.job().clear(by('BMU'),[{code:'P1AC6'}]));a.equal(c.state,'blocked')
  a.ok(b.sent.every(x=>/^(AT|ST)| /.test(x.c)))
 }
})
test('state is checked again before every ECU',async()=>{
 const b=bench();b.modules[751].before=()=>{b.state.gear='44'};b.run(60)
 const r=await b.drive(b.job().scan([by('EV-ECU'),by('BMU')]))
 a.deepEqual(r.modules.map(m=>m.state),['ok','blocked']);a.deepEqual(r.stopped,['notInP'])
})
test('adapter loss after the clear request reports unknown, never success',async()=>{
 const b=bench({mute:c=>c==='14FF00'});b.run(60)
 const r=await b.drive(b.job().clear(by('EV-ECU'),[{code:'U1113'}]))
 a.equal(r.state,'unknown');a.equal(b.sent.filter(x=>x.c==='14FF00').length,1)
})
test('cancel stops the next ECU, and one job at a time owns the adapter',async()=>{
 const b=bench();b.run(60)
 const job=b.job({progress:r=>{if(r.modules[0].state==='ok')job.cancel()}})
 const first=job.scan([by('EV-ECU'),by('BMU')])
 await a.rejects(b.job().scan([by('BMU')]),/BUSY/)
 a.deepEqual((await b.drive(first)).modules.map(m=>m.state),['ok','cancelled'])
})
test('12 V reading repeats every 30 s without disturbing the rotation',()=>{
 const b=bench();b.run(60);const n=b.sent.filter(x=>x.c==='ATRV').length
 b.run(2300);const more=b.sent.filter(x=>x.c==='ATRV').length-n
 a.ok(more>=2&&more<=4,String(more));a.equal(b.pack.get('aux',b.now()),12.6)
})
test('an adapter without silent mode reads fault codes and then listens again without a reset',async()=>{
 const b=bench({no:/^ATCSM1$/});b.run(60);a.ok(b.elm.loud)
 const r=await b.drive(b.job().scan([by('BMU')]));a.equal(r.modules[0].codes.length,4)
 const from=b.sent.length;b.run(60);a.equal(b.elm.failure,null)
 a.equal(b.sent.filter(x=>x.c==='ATCSM1').length,1);a.ok(b.sent.slice(from).some(x=>x.c==='ATMA'));a.ok(!b.sent.slice(from).some(x=>x.c==='ATZ'))
})
