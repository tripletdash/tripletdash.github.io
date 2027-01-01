const test=require('node:test'),a=require('node:assert/strict')
const {Pack,Elm,ids,planFor}=require('../www/core')
// Car with realistic repeat times, and an ELM327 behind a slow Bluetooth link.
const hz={373:10,215:20,418:20,374:100,377:100,384:100,389:100,412:100,286:100,298:100,346:20,697:100,231:20,'3A4':100,424:50,210:10,285:10,288:10,'38A':100,236:10,408:100,423:50,212:20,208:20}
const data={412:'FE32012796002106',373:'B6B67D510D780016',215:'0000BFDFC0590000',418:'50000000000000',374:'B0B00000453DB400',286:'0000003800000000',298:'494F3D510000321A',236:'1000000000000000',231:'0000000002000000',346:'3A97572000000095',697:'0000000172000100'}
function drive({glitch=0,mode='ok',ms=120000,extra=null,link=28,view={},late=0}={}){
 let t=0,out=[],filter=0x7ff,mask=0x7ff,mon=0,last={},cell=0
 const errors=[],sent=[],p=new Pack(88),age={},e=new Elm(()=>{},()=>{},p,false,'');e.extra=extra;e.view=view
 const say=(s,at)=>out.push({s,at}),hit=id=>(parseInt(id,16)&mask)===(filter&mask)
 let frames=0
 for(;t<ms;t+=20){
  if(mon&&t>=mon){
   for(const [id,every] of Object.entries(hz))if(hit(id)&&t-(last[id]??-1e9)>=every){last[id]=t;frames++;if(!(mode==='lossy'&&filter===0x012&&id==='412'&&t>20000&&t%3000>500))say(id+(data[id]||'0000000000000000')+'\r',t+link)}
   // Four cell frames of one module every 40 ms.
   if(t%40===0){cell=cell%12+1;for(const id of ['6E1','6E2','6E3','6E4'])if(hit(id)){frames++;say(id+cell.toString(16).padStart(2,'0').toUpperCase()+'403F3F016F016F'+'\r',t+link)}}
   if(mode==='choke'&&([0x012,0x200].includes(filter)&&frames>1||mask===0x080&&frames>20)){mon=0;out=out.filter(x=>x.at<=t);say('BUFFER FULL\r\r>',t+link)}
   if(mode==='full'&&filter===0x6e0&&frames>20){mon=0;say('BUFFER FULL\r\r>',t+link)}
  }
  if(glitch&&t===glitch)out.push({s:'7EA0011223344556677\r',at:t})
  const now=out.filter(x=>x.at<=t).map(x=>x.s).join('');out=out.filter(x=>x.at>t)
  try{e.feed(now,t)
   const c=e.next(t,false)
   if(c){sent.push(c)
    if(c===' '){if(mon){mon=0;say('STOPPED\r\r>',t+2*link+(mask===0x080?late:0))}}
    else if(c==='ATMA'){mon=t+link;frames=0}
    else{let r='OK'
     if(c.startsWith('ATCRA')&&['norcra','nofilter'].includes(mode))r='?';else if(c.startsWith('ATCRA')){filter=parseInt(c.slice(5),16);if(mode!=='sticky')mask=0x7ff}
     if(c.startsWith('ATCM')){if(mode==='refuse'||mode==='nofilter')r='?';else if(mode!=='ignore')mask=parseInt(c.slice(4),16)}
     if(c.startsWith('ATCF')){if(mode!=='ignore')filter=parseInt(c.slice(4),16)}
     if(c==='STI')r='?';if(c==='ATRV')r='12.6V'
     say(r+'\r\r>',t+2*link)}}
  }catch(x){errors.push(x.message);break}
  if(t>30000)for(const k in p.v)age[k]=Math.max(age[k]||0,t-p.v[k].t)
 }
 return {errors,sent,age,p,e,t}
}
const worst=(r,skip=/^aux$/)=>Math.max(...Object.entries(r.age).filter(([k])=>!skip.test(k)).map(x=>x[1])),slowCells=/^(aux|[ct]\d+)$/
const full=r=>{a.deepEqual(r.errors,[]);a.equal(Object.keys(r.p.v).filter(k=>/^c\d/.test(k)).length,88);a.equal(Object.keys(r.p.v).filter(k=>/^t\d/.test(k)).length,66)}
test('main screen: driving values fast, the rest within its limit',()=>{
 Elm.noGroups=false;const r=drive();full(r)
 for(const k of ['kW','V','steer','brake'])a.ok(r.age[k]<2600,k+r.age[k])
 for(const k of ['gear','left','cluster'])a.ok(r.age[k]<1900,k+r.age[k])
 for(const k of ['speed','fan','heatA'])a.ok(r.age[k]<7000,k+r.age[k])
 a.ok(worst(r,slowCells)<25000,String(worst(r,slowCells)));a.ok(worst(r)<60000,String(worst(r)))
 const bare=drive({view:{page:'dashboard',off:['car','climate','minis','details','reach','charge','navi','music']}});a.deepEqual(bare.errors,[])
 for(const id of ['ATCF384','ATCF6E0','ATCRA389'])a.ok(!bare.sent.includes(id),id)
 a.ok(bare.age.speed<=r.age.speed+300&&bare.age.park<10000,bare.age.speed+' '+bare.age.park)
 console.log('SLOWEST ms: dash speed',r.age.cluster,'fan',r.age.fan,'heater',r.age.heatA,'power',r.age.kW,'brake',r.age.brake,'wheels',r.age.speed,'gear/lights',r.age.gear,'others',worst(r,slowCells),'cells',worst(r),'| little on screen: speed',bare.age.speed,'gear',bare.age.gear)
})
test('car without dash speed: wheel speed stays fast and climate still comes',()=>{
 Elm.noGroups=false;const old=hz[412];delete hz[412];const r=drive();hz[412]=old;full(r);a.ok(r.age.speed<2400,String(r.age.speed));a.ok(r.age.fan<20000)
})
test('each page reads its own values quickly, trip and warnings keep going',()=>{
 Elm.noGroups=false
 for(const [page,limit] of [['battery',/^[ct]\d|^V$/],['charge',/^(V|kW|heatA)$/],['tech',/^(V|speed)$/],['away',/^(V|speed|gear)$/]]){
  const r=drive({view:{page},extra:page==='tech'?['377','412','231','3A4','210','424']:null});a.deepEqual(r.errors,[],page);if(page!=='away')full(r)
  for(const k in r.age)if(limit.test(k))a.ok(r.age[k]<(page==='battery'?6000:3000),page+k+r.age[k])
  for(const k of ['speed','kW','gear','park','ac','dc','soc'])a.ok(r.age[k]<20000,page+k+r.age[k])
 }
 const single=(Elm.noGroups=true,drive());Elm.noGroups=false;full(single);a.ok(worst(single)<30000,String(worst(single)))
 for(const k of ['speed','kW'])a.ok(single.age[k]<2600,k+single.age[k]);for(const k of ['gear','left','brake','steer'])a.ok(single.age[k]<5000,k+single.age[k])
})
test('adapter without ATCRA uses mask filters; without any filter it stops with a clear reason',()=>{
 Elm.noGroups=false;let r=drive({mode:'norcra'});full(r);a.ok(r.sent.includes('ATCF697')&&r.sent.includes('ATCM7FF'));a.ok(r.age.cluster<2500&&r.age.fan<8000,r.age.cluster+' '+r.age.fan)
 Elm.noGroups=true;r=drive({mode:'norcra'});full(r)
 Elm.noGroups=false;r=drive({mode:'nofilter'});a.deepEqual(r.errors,['ADAPTER_FILTER']);Elm.noGroups=false
})
test('speed steps: faster step by step, and an adapter that cannot follow goes back by itself',()=>{
 const {paces}=require('../www/core'),start=n=>{Elm.noGroups=false;Elm.level=n;Elm.brokeAt=-1e9;Elm.testing=false}
 const rate=[];for(let n=1;n<paces.length;n++){start(n);const r=drive({ms:60000,view:{plain:true}});full(r);a.equal(Elm.level,n);a.equal(r.e.looks.lost,0);rate.push(r.e.looks.power+r.e.looks.speed)}
 console.log('LOOKS PER MINUTE for each step',rate.join(' '));for(let i=1;i<rate.length;i++)a.ok(rate[i]>=rate[i-1],rate.join())
 for(const [mode,from] of [['choke',6],['lossy',6],['choke',7]]){start(from);const r=drive({mode});a.deepEqual(r.errors,[],mode);a.equal(Elm.level,3,mode);a.equal(r.e.grouped,true,mode);full(r)}
 // While testing nothing changes by itself; the problem is noted.
 start(5);Elm.testing=true;const r=drive({mode:'choke'});a.equal(Elm.level,5);a.equal(r.e.trouble,'full')
 // Two broken connections within ten minutes, but not one. Never below the first step.
 start(5);const e=new Elm(()=>{},()=>{},new Pack());e.broke(1000);e.broke(900000);a.equal(Elm.level,5);e.broke(950000);a.equal(Elm.level,4)
 start(1);e.lower('x');a.equal(Elm.level,1);start(5)
})
for(const left of [[],['373','374','389','697','346']])test('a car that is switched off does not make the adapter slower: '+(left.length?'battery still talks':'silent'),()=>{
 Elm.noGroups=false;Elm.level=5;const keep={...hz};let n=0
 const was=Elm.prototype.next;Elm.prototype.next=function(t,b){if(t>50000&&!n++)for(const k in hz)if(!left.includes(k))delete hz[k];return was.call(this,t,b)}
 const r=drive({ms:90000});Elm.prototype.next=was;Object.assign(hz,keep);a.deepEqual(r.errors,[]);a.equal(Elm.level,5)
})
for(const mode of ['refuse','ignore','sticky'])test('adapter without working masks falls back without reconnecting: '+mode,()=>{
 Elm.noGroups=false;const r=drive({mode});a.deepEqual(r.errors,[]);a.equal(r.e.grouped,false);a.equal(Elm.noGroups,true)
 a.ok(!r.sent.slice(-200).some(c=>c.startsWith('ATCF')));a.ok(r.p.get('c5',r.t)&&r.p.get('V',r.t)&&r.p.get('soc',r.t));Elm.noGroups=false
})
test('one strange answer slows a good dongle only for a moment',()=>{
 Elm.noGroups=false;const r=drive({glitch:41000});a.deepEqual(r.errors,[]);a.equal(r.e.grouped,true);a.equal(Elm.noGroups,false);a.ok(r.e.drops<=1)
 const e=new Elm(()=>{},()=>{},new Pack(88));e.moduleLooks=2;e.rounds=100;e.dropGroups(1000);a.equal(e.grouped,false);a.equal(Elm.noGroups,false);e.rotate(20000);a.equal(e.grouped,false);e.rotate(31001);a.equal(e.grouped,true)
 for(let i=0;i<3;i++){e.rounds=100;e.dropGroups(1e6)}a.equal(Elm.noGroups,true);Elm.noGroups=false
})
test('full buffer only splits the busy group',()=>{
 Elm.noGroups=false;const r=drive({mode:'full'});a.deepEqual(r.errors,[]);a.equal(r.e.grouped,true);a.deepEqual([...r.e.badGroups],['6E0'])
 a.ok(r.sent.includes('ATCRA6E3'));a.ok(r.sent.includes('ATCF370'));a.equal(Object.keys(r.p.v).filter(k=>/^c\d/.test(k)).length,88)
})

test('charging with the ignition off: silent signals are skipped, charger data comes quickly, and driving comes back',()=>{
 Elm.noGroups=false;const keep={...hz},old=data[286];for(const id of [215,231,236,384,'3A4',210])delete hz[id];data[286]='0E74643500000000';data[389]='B2E9473D3FCA7A02'
 for(const page of ['charge','dashboard'])for(const single of [false,true]){
  Elm.noGroups=single;const r=drive({view:{page}});a.deepEqual(r.errors,[]);const tail=r.sent.slice(-300)
  a.ok(!tail.some(c=>/^AT(CF230|CF384|CRA384|CRA3A4|CRA236)$/.test(c)),page);a.ok(tail.includes('ATCRA389')&&tail.includes('ATCRA215'),page)
  const turns=tail.filter(c=>c==='ATMA').length,charger=tail.filter(c=>c==='ATCRA389').length;a.ok(charger/turns>(page==='charge'?.12:.01),page+single+charger+'/'+turns);a.equal(r.p.mode(r.t),'Laden')
 }
 Object.assign(hz,keep);Elm.noGroups=false;const on=drive({view:{page:'charge'}});a.ok(on.sent.slice(-200).includes('ATCF380')||on.sent.slice(-200).includes('ATCRA215'));data[286]=old;delete data[389]
})

test('every screen: what matters there comes first, and nothing gets too old',()=>{
 const worst60={dashboard:{kW:3500,cluster:2500,left:3500},battery:{c5:6000,A:3500},charge:{kW:3500},tech:{kW:3500},away:{kW:4000}}
 for(const page in worst60)for(const link of [28,60]){Elm.noGroups=false;Elm.level=6;const r=drive({link,view:{page,pick:page==='tech'?'373':null}});a.deepEqual(r.errors,[],page)
  for(const k in worst60[page])a.ok(r.age[k]<worst60[page][k],page+link+k+r.age[k]);for(const k of ['soc','ac','park','gear','speed'])a.ok(r.age[k]<29000,page+link+k+r.age[k])}
 Elm.level=5
})
test('without stopping: speed and power many times a second, the rest still on time, and only where somebody watches',()=>{
 const run=(level,o={})=>{Elm.noGroups=false;Elm.testing=false;Elm.level=level;return drive({ms:90000,...o})},six=run(6),seven=run(7);full(seven);a.equal(Elm.level,7);a.equal(seven.e.looks.lost,0)
 a.ok(seven.e.looks.power>six.e.looks.power*2,six.e.looks.power+' '+seven.e.looks.power)
 for(const k in six.age)if(!/^(aux|[ct]\d+)$/.test(k))a.ok(seven.age[k]<Math.max(six.age[k]*1.5,3000),k+six.age[k]+' '+seven.age[k])
 // Other pages and a hidden app read as before.
 a.equal(run(7,{view:{page:'away'}}).sent.length,run(6,{view:{page:'away'}}).sent.length)
 // An adapter that runs behind is noticed: what it sends after the stop takes too long.
 const late=run(7,{late:900});a.deepEqual(late.errors,[]);a.ok(Elm.level<7);Elm.level=5
 // A silent car does not keep it waiting.
 const keep={...hz};for(const k in hz)delete hz[k];for(const k in keep)if(k!=='373'&&k!=='412')hz[k]=keep[k];const none=run(7);Object.assign(hz,keep);a.deepEqual(none.errors,[]);a.equal(Elm.level,7);Elm.level=5
})
test('the log keeps room: repeated messages are written down less often',()=>{
 Elm.level=7;const lines=[];let t=0;const e=new Elm(x=>lines.push(x),()=>{},new Pack());e.group='000';e.pending='ATMA';e.streaming=true;e.until=e.limit=1e9
 for(;t<2000;t+=10)e.feed('373B6B67D510D780016\r21200000000693B0000\r',t);a.equal(lines.filter(x=>/373/.test(x)).length,4);a.equal(lines.filter(x=>/RX 212/.test(x)).length,1);Elm.level=5
})
test('indicators and brake get their turn sooner when it matters',()=>{
 const {nextLook}=require('../www/core'),count=(now,view={})=>{const last={},n={};for(let t=0;t<60000;t+=250){const s=nextLook(view,last,t,now);last[s]=t;if(s==='G200')last['231']=t;n[s]=(n[s]||0)+1}return n}
 const plain=count({}),turn=count({turn:true}),brake=count({slowing:true}),still=count({still:true})
 a.ok(turn.G400>plain.G400*1.3);a.ok(turn.G012<plain.G012);a.ok(brake['231']>40&&!plain['231']);a.ok(still['231']>20&&still.G400>plain.G400)
 a.ok(!count({turn:true,still:true},{plain:true})['231'])
 // Scrolled out of sight: less often, never gone. Switched off: gone, but the trip and the warnings keep their data.
 const far=count({},{far:['climate','details']}),off=count({},{off:['climate','details','minis','car','charge','reach']});a.ok(far.G384>0&&far.G384<plain.G384/1.8);a.ok(!off.G384&&!off.G6E0&&off.G400&&off.G200&&off[346]&&off.G012)
})
test('problems while nobody reads, or after walking away, do not make the adapter slower',()=>{
 Elm.noGroups=false;Elm.level=6;Elm.brokeAt=-1e9;const was=Elm.trusted;Elm.trusted=()=>false;const r=drive({mode:'choke'});a.equal(Elm.level,6);a.deepEqual(r.errors,[])
 r.e.broke(1,true);r.e.broke(2,true);a.equal(Elm.level,6);Elm.trusted=was;r.e.broke(1,false);r.e.broke(2,false);a.equal(Elm.level,6)
 // One full buffer is bad luck.
 const e=new Elm(()=>{},()=>{},new Pack());e.group='012';for(const t of [1000,70000,140000]){e.pending='ATMA';e.feed('BUFFER FULL\r',t)}a.equal(Elm.level,6);for(const t of [141000,142000]){e.pending='ATMA';e.feed('BUFFER FULL\r',t)}a.equal(Elm.level,5)
})
test('the native safety list lets through everything the app asks for, at every step and on every page',()=>{
 const fs=require('node:fs'),java=fs.readFileSync(require('node:path').join(__dirname,'../android/app/src/main/java/nl/tripletdash/app/Guard.java'),'utf8'),list=new RegExp('^(?:'+java.match(/x\.matches\("(ST\(I.*?)"\);/)[1]+')$')
 const {paces}=require('../www/core'),seen=new Set()
 for(let level=1;level<paces.length;level++)for(const page of ['dashboard','battery','charge','tech','away'])for(const mode of ['ok','norcra']){Elm.noGroups=false;Elm.level=level;for(const c of drive({ms:30000,mode,view:{page}}).sent)seen.add(c)}
 Elm.level=5;a.ok(seen.has('ATCM080')&&seen.has('ATCM7FF')&&seen.size>25);a.deepEqual([...seen].filter(c=>!list.test(c)),[]);a.ok(!list.test('ATCM000')&&!list.test('ATSH751'))
})
