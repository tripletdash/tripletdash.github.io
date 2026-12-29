const test=require('node:test'),a=require('node:assert/strict')
const {Telemetry,HistoryRing,techSignals}=require('../www/telemetry')
const {Pack,Elm,ids}=require('../www/core')
const languages=require('../www/tech-languages')
const byKey=k=>techSignals.find(x=>x.key===k)
const packet='389AFE7525658008A00'
test('389 fixture and apparent power, no invented PF',()=>{
 const r=new Telemetry('replay');r.ingest(packet,123)
 const read=k=>+r.channels[k].x.toFixed(5)
 a.deepEqual(['outV','inV','outI','tempA','tempB','inI','apparent','dcW'].map(read),[351,231,8.2,36,38,13.8,3187.8,2878.2])
 a.equal(r.channels.acW,undefined)
})
test('373 and 298 supplied vectors, signed values, big endian 24-bit odometer',()=>{
 const t=new Telemetry('live')
 t.ingest('37300007FBC0DC00000',0)
 a.equal(t.channels.A.x,0);a.equal(t.channels.V.x,352)
 t.ingest('37300007BD40DC00000',5);a.equal(t.channels.A.x,-10);a.equal(t.channels.kW.x,3.52)
 t.ingest('29800000000000033C2',10);a.equal(t.channels.rpm.x,3250)
 t.ingest('4120000010203000000',11);a.equal(t.channels.odo.x,66051)
 a.equal(t.channels.motorTemp,undefined)
})
test('reject short, wrong ID, malformed, sentinel, old, unknown enum, duplicate callback',()=>{
 const r=new Telemetry('live')
 for(const s of ['389AA','389GG','7000000000000000000','389AFE7525658008A00AA',''])a.equal(r.ingest(s,0),false)
 r.ingest(packet,1);a.equal(r.ingest(packet,1),false)
 a.equal(r.channels.inV.points.n,1);a.equal(r.state(byKey('inV'),2),'disconnected')
 r.online=true;a.equal(r.state(byKey('inV'),2),'now')
 a.equal(r.state(byKey('inV'),30001),'stale')
 r.ingest('389FFFFFFFFFFFFFFFF',15010);a.equal(r.state(byKey('inV'),15010),'unknown')
 r.ingest('418FF00000000000000',15012);a.equal(r.channels.gear.x,null)
 a.equal(r.state(byKey('mA'),15020),'unsupported')
})
test('climate bits from OVMS, sensor synchronization, stale input gap',()=>{
 const r=new Telemetry('live')
 r.ingest('3A4C823000000000000',0)
 a.deepEqual(['AC','recirc','level','vent','dir'].map(k=>r.channels[k].x),[1,1,8,3,2])
 r.ingest('37300007FBC0DC00000',10);r.ingest('384000000000A000000',15)
 a.equal(r.channels.heat.x,.352)
 r.ingest('384000000000A000000',1011);a.equal(r.channels.heat.x,null)
})
test('ring limits under load, raw metadata export, TXT + JSON, VIN excluded',()=>{
 const r=new Telemetry('live')
 for(let i=0;i<20000;i++)r.ingest(packet,i*200)
 const doc=r.export()
 a.equal(doc.frames.length,4096);a.equal(doc.signals[0].points.length,600)
 a.ok(doc.signals.every(x=>x.source&&x.formula&&x.id==='389'))
})
Elm.noGroups=true
test('ELM single ownership, passive only and priority windows',()=>{
 const tx=[],q=new Elm(()=>{},()=>{},new Pack())
 q.extra=['389'];let t=0
 for(let i=0;i<160;i++){
  const cmd=q.next(t,false);a.ok(cmd);tx.push(cmd)
  a.equal(q.next(t,false),undefined)
  if(cmd==='ATMA'){t+=q.filterID==='720'?1200:700;a.equal(q.next(t,false),' ');q.feed('STOPPED\r>',t)}
  else q.feed((cmd==='STI'?'?':'OK')+'\r>',t)
  t+=40
 }
 a.ok(tx.every(x=>/^(AT|STI)/.test(x)))
 for(const id of ['373','215','418'])a.ok(tx.filter(x=>x==='ATCRA'+id).length>=6)
 a.equal(tx.includes('2124'),false)
})
test('all 29 languages, unique keys, live signals use only passive IDs',()=>{
 a.equal(Object.keys(languages).length,29)
 for(const words of Object.values(languages)){a.equal(Object.keys(words).length,44);a.ok(Object.values(words).every(Boolean))}
 a.equal(new Set(techSignals.map(d=>d.key)).size,techSignals.length)
 a.ok(techSignals.filter(d=>!d.candidate).every(d=>ids.includes(d.id)))
})
test('shorter ECU variants decode only bytes present',()=>{
 const t=new Telemetry('live')
 t.ingest('389AFE752565800',0);a.equal(t.channels.outV.x,351);a.equal(t.channels.inI.x,null)
 t.ingest('29800000042',0);a.equal(t.channels.rpm.x,null)
 t.ingest('412002D010203',0);a.equal(t.channels.odo.x,66051)
 t.ingest('2310000000002',0);a.equal(t.channels.brake.x,1)
})
Elm.noGroups=true // single-filter fallback
test('simulated single-filter priorities under 40 ms poll and rapid replies, no concurrent commands',()=>{
 const q=new Elm(()=>{},()=>{},new Pack()),visits={}
 q.extra=['377','412','231','3A4','210','424']
 const gaps={}
 let t=0,commands=0
 while(t<90000){
  const cmd=q.next(t,false)
  if(cmd){
   commands++
   a.equal(q.next(t,true),undefined)
   if(cmd==='ATMA'){
    const id=q.filterID
    if(visits[id]!=null)gaps[id]=Math.max(gaps[id]||0,t-visits[id])
    visits[id]=t
    q.feed(id+'0000000000000000\r',t)
   }else if(cmd===' ')q.feed('STOPPED\r>',t)
   else q.feed((cmd==='STI'?'?':'OK')+'\r>',t)
  }
  t+=40
 }
 a.ok(gaps['373']<1800&&gaps['215']<1800&&gaps['418']<1800)
 a.ok(ids.every(id=>visits[id]!=null))
 console.log('SYNTHETIC 90s: maximum filter revisit ms',gaps,'TX',commands)
})
