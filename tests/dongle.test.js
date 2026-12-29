const test=require('node:test'),a=require('node:assert/strict')
const {examineDongle}=require('../www/dongle'),{Pack,Elm,zeroCurrent}=require('../www/core'),{Telemetry}=require('../www/telemetry')
const cell='373B6B67D510D780016',other='215000000000000'
const sim=(no,frames)=>{const sent=[];return {sent,ask:async c=>{sent.push(c);if(c==='ATMA')return no.test(c)?['?']:frames;if(c==='ATI')return ['ELM327 V2.1'];return [no.test(c)?'?':'OK']}}}
const verdict=async(no,frames)=>(await examineDongle(sim(no,frames).ask)).verdict
const nothing=/^$/
test('adapter test: verdicts',async()=>{
 a.equal(await verdict(nothing,[cell,cell,cell]),'Good')
 a.equal(await verdict(/^ATCRA/,[cell]),'Good')
 a.equal(await verdict(/^ATC(M7|F3)/,[cell]),'Good')
 a.equal(await verdict(/^ATFC/,[cell]),'NoCodes')
 a.equal(await verdict(nothing,['NO DATA']),'Silent')
 // Says OK to filters but lets everything through, and one without filters at all.
 a.equal(await verdict(nothing,[cell,other,other]),'Limited')
 a.equal(await verdict(/^ATC(RA|M7|F3)/,[cell,other,'BUFFER FULL']),'Limited')
})
test('Veepeak OBDCheck BLE, as measured by an owner: suitable, with a remark',async()=>{
 const r=await examineDongle(sim(/^ATCSM1/,['373C8C87F910E180006','STOPPED']).ask);a.equal(r.verdict,'Good');a.equal(r.quiet,false)
 a.equal((await examineDongle(sim(nothing,[cell]).ask)).quiet,true)
 // A setup command the app really needs: then the test may not say it is suitable.
 a.equal(await verdict(/^ATCAF0/,[cell]),'Bad')
})
test('the blue TDA81 copy, as measured on a car, is unsuitable',async()=>{
 const s=sim(/^AT(CM7|CRA|CF|MA|SH|FC)/,[]),r=await examineDongle(s.ask)
 a.equal(r.verdict,'Bad');a.deepEqual([r.filter,r.listen,r.codes,r.data],[false,false,false,false])
 // Setup commands only: no request to any computer in the car.
 a.ok(s.sent.every(c=>c.startsWith('AT')))
})
test('zero point: car switched off reads as no current, on both screens',()=>{
 const p=new Pack(),t=new Telemetry('live'),f='373B6B67FBA0D780016';p.frame(f,1);t.ingest(f,1)
 a.equal(zeroCurrent,32700);a.ok(Math.abs(p.get('A',1))<.03);a.equal(t.channels.A.x,p.get('A',1));a.ok(p.get('kW',1)<.01)
})
test('state of charge past full shows as 100 %, empty bytes do not',()=>{
 const p=new Pack(),t=new Telemetry('live'),f='374ECEC00000000B400';p.frame(f,1);t.ingest(f,1);a.equal(p.get('soc',1),100);a.equal(t.channels.soc1.x,100)
 const q=new Pack();q.frame('374FFFF00000000B400',1);a.equal(q.get('soc',1),undefined)
})
test('battery module: recognised by its heartbeat, looked for twice at most',()=>{
 const p=new Pack();p.frame('7200100000000000E10',1);a.equal(p.get('module',1e6),'1.0')
 const run=heard=>{const e=new Elm(()=>{},()=>{},new Pack());let n=0,t=0;for(let i=0;i<900;i++){const c=e.next(t,false);if(c==='ATMA'){if(e.filterID==='720'){n++;if(heard)e.feed('7200100000000000E10\r',t)}t+=1200;e.next(t,false);e.feed('STOPPED\r>',t)}else e.feed((c==='STI'?'?':'OK')+'\r>',t);t+=20}return n}
 a.equal(run(false),2);a.equal(run(true),1)
})
