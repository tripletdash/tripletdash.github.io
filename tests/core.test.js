const test=require('node:test'),a=require('node:assert/strict')
const {Pack,Elm,ids}=require('../www/core')
Elm.noGroups=true // these tests cover the single-filter fallback
test('SOC, pack, ontladen, RPM, snelheid, bereik, laadstatus',()=>{
 const p=new Pack()
 for(const f of ['374006E000000000000','37300007BD40C800000','2980000000000002AF8','2151900000000000000','346000000000000005A'])p.frame(f,1)
 a.deepEqual(['soc','V','A','kW','rpm','speed','range'].map(k=>p.get(k,1)),[50,320,-10,3.2,1000,50,90])
 p.integrate(1);p.integrate(501);a.equal(p.energy*100/p.km,6.4)
 p.frame('2860020',502);a.equal(p.mode(503),'Laden')
 p.frame('373000083A40C800000',504);p.integrate(1001);a.ok(p.charge>0)
 a.equal(p.get('soc',30001),undefined)
})
test('CMU, halve module, 80/88 begrenzing',()=>{
 for(const n of [80,88]){
  const p=new Pack(n)
  p.frame('6E10100464701400141',1)
  a.equal(p.get('c0',1),3.7);a.equal(p.get('t1',1),21)
  p.frame('6E30600464701400141',1);a.equal(p.get('c44',1),undefined)
  // Module 6 does not exist with 80 cells, module 12 neither; 7 to 11 have eight cells.
  p.frame('6E10600464701400141',1);a.equal(p.get('c40',1),n===88?3.7:undefined)
  p.frame('6E10700464701400141',1);a.equal(p.get(n===88?'c44':'c40',1),3.7)
  p.frame('6E20C00464701400141',1);a.equal(p.get('c86',1),n===88?3.7:undefined)
  p.frame('6E40B00464701400141',1);a.ok(Math.abs(p.get(n===80?'c79':'c83',1)-3.705)<1e-9);a.equal(p.get('c80',1),undefined)
 }
 const p=new Pack(80);for(let m=1;m<=12;m++)for(const k of [1,2,3,4])p.frame('6E'+k+m.toString(16).padStart(2,'0').toUpperCase()+(k===1?'003D3D':'3D3D01')+'01690169',1)
 a.equal(Object.keys(p.v).filter(k=>/^c\d/.test(k)).length,80);a.equal(Object.keys(p.v).filter(k=>/^t\d/.test(k)).length,60)
})
test('the number of cells follows from the pack voltage, also when modules 6 and 12 report values that are not there',()=>{
 // 88 cells give 361.6 V here, 80 give 328.8 V.
 const frame=(p,V,at,A=0)=>p.frame('373C8C8'+(32768-A*100).toString(16).padStart(4,'0').toUpperCase()+Math.round(V*10).toString(16).padStart(4,'0').toUpperCase()+'0006',at)
 const cells=(p,at)=>{for(let m=1;m<=12;m++)for(const k of [1,2,3,4])p.frame('6E'+k+m.toString(16).padStart(2,'0').toUpperCase()+'0046470146'+'0141',at)}
 for(const [n,real] of [[88,80],[80,88]]){
  const p=new Pack(n);cells(p,0);const cell=p.get('c0',1);a.ok(cell>3)
  // Switching on: the voltage is still rising. Driving hard: no conclusion either.
  for(let i=0;i<5;i++)frame(p,200.8,i*1100);a.equal(p.counted,0)
  for(let i=0;i<5;i++)frame(p,real*cell,6000+i*1100,60);a.equal(p.counted,0)
  frame(p,real*cell,12000);frame(p,real*cell,13100);a.equal(p.counted,0);frame(p,real*cell,14200);a.equal(p.counted,real)
  p.km=5;p.resize(real);a.equal(p.count,real);a.equal(p.km,5);a.equal(p.get('c0',14300),undefined);cells(p,14400);a.equal(Object.keys(p.v).filter(k=>/^c\d/.test(k)).length,real)
 }
})
test('READY, lights and dash speed',()=>{
 const p=new Pack();for(const [b,r] of [['00',false],['20',true],['30',true],['40',false]]){p.frame('3463A9757'+b+'00000095',1);a.equal(p.get('ready',1),r,b)}
 p.frame('4240040000000000000',2);a.deepEqual([p.get('side',2),p.get('low',2)],[true,false]);p.frame('4240060000000000000',3);a.deepEqual([p.get('side',3),p.get('low',3)],[true,true])
})
test('ontbrekend, corrupt, sentinel',()=>{
 const p=new Pack()
 for(const s of ['373','37400FF','3740GAB','373FFFFFFFFFFFFFFFF','6E10000000000000000','215FF','346FFFFFF'])p.frame(s,0)
 a.deepEqual(p.v,{})
})
function simulated(stn){
 const p=new Pack(),e=new Elm(()=>{},()=>{},p),tx=[]
 for(let i=0;i<40;i++){
  const c=e.next(0,false);tx.push(c);a.equal(e.next(1,false),undefined)
  if(['ATMA','STM'].includes(c))break
  const r=({ATI:'ELM327',ATRV:'13.1V',STI:stn?'STN1170':'?',ATZ:'ELM327'})[c]||'OK'
  for(const ch of r+'\r\n>')e.feed(ch,1)
 }
 return {p,e,tx}
}
test('STN passfilters, gefragmenteerde data',()=>{
 const {p,e,tx}=simulated(true)
 a.deepEqual(tx.slice(-ids.length-2),['STFCP',...ids.map(id=>'STFAP'+id+',7FF'),'STM'])
 for(const part of ['37','400','6E0000','00000000\r37','300007C180C800000\r'])e.feed(part,2)
 a.equal(p.get('soc',3),50);a.equal(p.get('aux',3),13.1);a.equal(p.get('V',3),320)
})
test('ELM rotatie wacht op prompt na STOPPED en NO DATA',()=>{
 const {e,tx}=simulated(false);a.deepEqual(tx.slice(-2),['ATCRA373','ATMA'])
 a.equal(e.next(350,false),' ');e.feed('STOPPED\r',351);a.equal(e.next(352,false),undefined)
 e.feed('>',353);a.equal(e.next(354,false),'ATCRA215');e.feed('OK\r>',355)
 a.equal(e.next(356,false),'ATMA');e.feed('NO DATA\r>',357);a.equal(e.next(358,false),'ATCRA418')
})
test('overflow, timeout, adapterfouten',()=>{
 for(const s of ['X'.repeat(513),'BUFFER FULL\r','CAN ERROR\r'.repeat(25),'STOPPED\r>'])a.throws(()=>simulated(true).e.feed(s,3))
 a.throws(()=>simulated(false).e.next(7000,false))
})
test('a reset that is skipped is asked again, and a sleeping car does not break an STN connection',()=>{
 const x=new Elm(()=>{},()=>{},new Pack());a.equal(x.next(0,false),'ATZ');x.feed('STOPPED\r>',1);a.equal(x.next(2,false),'ATZ');x.feed('ELM327 v1.5\r>',3);a.equal(x.next(4,false),'ATE0')
 for(let i=0,y=new Elm(()=>{},()=>{},new Pack());i<9;i++){const c=y.next(i,false);if(i>3)a.equal(c,['ATE0','ATL0','ATS0','ATH1','ATSP6'][i-4]);y.feed(c==='ATZ'?'STOPPED\r>':'OK\r>',i)}
 const {e}=simulated(true);a.equal(e.next(59000,false),undefined);a.equal(e.next(61000,false),' ');e.feed('STOPPED\r>',61100)
 a.equal(e.next(61200,false),'ATRV');e.feed('12.4V\r>',61300);a.equal(e.next(61400,false),'STM')
 // The bus goes quiet: a few errors, a short pause, and listening again.
 e.feed('CAN ERROR\r>',62000);a.equal(e.next(62100,false),undefined);a.equal(e.next(62600,false),'ATRV');e.feed('12.4V\r>',62700);a.equal(e.next(62800,false),'STM');e.feed('374006E000000000000\r',63000);a.equal(e.canRow,0)
})
test('after a diagnosis an STN adapter gets its whole setup back',()=>{
 const {e}=simulated(true);e.hold=true;e.pending='';e.release();const tx=[];for(let i=0;i<40;i++){const c=e.next(i,false);if(!c)break;tx.push(c);if(c==='STM')break;e.feed('OK\r>',i)}
 a.deepEqual(tx.slice(0,9),['ATZ','ATE0','ATL0','ATS0','ATH1','ATSP6','ATCAF0','ATCSM1','STFCP']);a.equal(tx.at(-1),'STM')
})
test('an adapter without silent mode still works, one without raw frames does not',()=>{
 // Measured on a Veepeak OBDCheck BLE: "ELM327 V1.5", everything OK except ATCSM1.
 const p=new Pack(),e=new Elm(()=>{},()=>{},p),tx=[]
 for(let i=0;i<40&&tx.at(-1)!=='ATMA';i++){const c=e.next(0,false);tx.push(c);if(c!=='ATMA')e.feed(({ATZ:'ELM327 V1.5',ATI:'ELM327 V1.5',ATRV:'13.1V',STI:'?',ATCSM1:'?'})[c]||'OK',1),e.feed('\r\r>',1)}
 a.equal(tx.at(-1),'ATMA');a.equal(e.loud,true);a.ok(e.ready)
 e.feed('373C8C87F910E180006\r',2);a.equal(p.get('V',3),360.8)
 const {e:other}=simulated(false);other.pending='ATCAF0';a.throws(()=>other.feed('?\r>',0));a.ok(!other.loud)
})
test('klimaat en bereik alleen bij voldoende data',()=>{
 const p=new Pack()
 p.frame('38403E8000014000000',1)
 a.ok(Number.isNaN(p.metrics(1,16).heat))
 for(const f of ['37300007BD40C800000','374006E','2151900'])p.frame(f,1)
 const m=p.metrics(2,16)
 a.equal(m.heat,.64);a.equal(m.cool,.32);a.equal(m.instant,6.4);a.equal(m.estimate,undefined)
 p.km=10;p.energy=1.6;a.equal(p.metrics(3,16).estimate,50)
 a.ok(Number.isNaN(p.metrics(31000,16).cool));a.equal(p.metrics(31000,16).estimate,undefined)
})
test('regeneratie gescheiden van laadenergie',()=>{
 const p=new Pack()
 p.frame('373000083A40C800000',1);p.frame('2151900',1);p.integrate(1);p.integrate(501)
 a.ok(p.regen>0);const regen=p.regen
 p.frame('69701',502);p.integrate(1001)
 a.equal(p.regen,regen);a.ok(p.charge>0)
})
test('418 rijstanden en onmiddellijk ongeldig of verlopen',()=>{
 const p=new Pack()
 for(const [hex,gear] of Object.entries({'50':'P','52':'R','4E':'N','44':'D','83':'B','32':'C'})){
  p.frame('418'+hex,20);a.equal(p.get('gear',21),gear)
 }
 a.equal(p.get('gear',3020),undefined)
 p.frame('41844',2000);p.frame('418FF',2001);a.equal(p.get('gear',2001),undefined)
})
test('odometer comes from the dash report',()=>{const {Pack}=require('../www/core'),p=new Pack(88);p.frame('412FE00012796002106',0);assertOdo(p.get('odo',10));p.frame('412FEFFFFFFFFFFFFF',0);assertOdo(p.get('odo',10))})
function assertOdo(x){require('node:assert/strict').equal(x,75670)}

test('range from a car with its dash in miles is kept in kilometres; speed and odometer are not touched',()=>{
 const {Telemetry}=require('../www/telemetry');Pack.milesDash=true
 try{const p=new Pack(88);for(const f of ['346393A57200000002F','412FE64012796002106','2153200000000'])p.frame(f,0);a.ok(Math.abs(p.get('range',0)-47*1.609344)<1e-9);a.equal(p.get('cluster',0),100);a.equal(p.get('odo',0),75670);a.equal(p.get('speed',0),100)}finally{Pack.milesDash=false}
 const p=new Pack(88);p.frame('346393A57200000002F',0);a.equal(p.get('range',0),47)
})

test('belt, doors, rear window, wipers, indicators: as tried one by one on the car',()=>{
 const see=f=>{const p=new Pack();p.frame(f,1);return ['belt','door','driverDoor','defog','wiperF','wiperR','left','right'].filter(k=>p.get(k,1)).join()}
 a.equal(see('42403000C005E7D03FF'),'');a.equal(see('42443000C005E7D03FF'),'belt');a.equal(see('42403000F005E7D03FF'),'door,driverDoor');a.equal(see('42403000D005E8F03FF'),'door')
 a.equal(see('42403000C005E7D0BFF'),'defog');a.equal(see('42403080C005E7E03FF'),'wiperF');a.equal(see('42403100C005E7E03FF'),'wiperR');a.equal(see('42443030C005E9903FF'),'belt,left,right')
 const p=new Pack();p.frame('4240400',1);a.equal(p.get('belt',1),undefined)
})
