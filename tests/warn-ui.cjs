'use strict'
// Belt, doors, hazard lights, rear window and wipers: when they show, when they stay quiet, and each one can be switched off.
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[];p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{window.Capacitor={Plugins:{Radio:{stop:async()=>{},search:async()=>{},poll:async()=>({devices:{}})},CarScreen:{music:async()=>({}),awake:async()=>{}}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 const start=async()=>{await p.goto('http://localhost/index.html');await p.waitForTimeout(300);await p.evaluate(()=>openTab(0))}
 await start()
 // One second per call on the app's own clock, without waiting.
 const feed=(light,kmh,gear='44',s=1)=>p.evaluate(([light,kmh,gear,s])=>{window.clock=window.clock||performance.now();performance.now=()=>window.clock;for(let i=0;i<s;i++){window.clock+=1000;for(const f of ['424'+light,'418'+gear+'000000000000','412FE'+kmh.toString(16).padStart(2,'0').toUpperCase()+'012796002106','215'+Math.round(kmh*128).toString(16).padStart(4,'0').toUpperCase()+'000000000000'])pack.frame(f,window.clock);updateHome()}return $('alarm').hidden?'':$('alarm').dataset.kind+': '+$('alarmTitle').textContent},[light,kmh,gear,s])
 const ok='03000C005E4301FF',belt='43000C005E4301FF',door='03000D005E4301FF',mine='03000F005E4301FF',hazard='03030C005E4301FF'
 a.equal(await feed(belt,0,'50',5),'');a.equal(await feed(belt,5,'44',5),'');await p.evaluate(()=>openTab(1));a.equal(await feed(belt,20),'');a.equal(await feed(belt,20),'belt: Gordel vergeten');a.ok(await p.evaluate(()=>$('p0').classList.contains('active')))
 if(shots)await p.screenshot({path:shots+'/belt.png'});a.equal(await feed(ok,20),'')
 // Closed by a tap: quiet for the rest of this drive, back after a stop in P.
 await feed(belt,20,'44',3);await p.click('#alarm');a.equal(await feed(belt,30,'44',10),'');await feed(belt,0,'50',2);a.match(await feed(belt,20,'44',3),/^belt/)
 a.equal(await feed(ok,20),'');a.equal(await feed(door,20,'44',3),'door: Er staat een deur of klep open');a.equal(await feed(mine,20,'44',2),'door: Bestuurdersdeur open');await feed(ok,20)
 a.equal(await feed(hazard,20,'44',3),'');a.equal(await feed(hazard,20,'44',4),'hazard: Gevarenlichten staan nog aan');a.equal(await feed(hazard,0,'44',2),'');await feed(ok,20,'44',2)
 // They blink in the message as well: every other look is dark. One lane change after the other is no hazard light.
 for(let i=0;i<3;i++)a.equal(await feed(i%2?ok:hazard,20),'');for(let i=0;i<4;i++)await feed(i%2?hazard:ok,20);a.equal(await feed(ok,20),'hazard: Gevarenlichten staan nog aan');a.ok(await p.evaluate(()=>eventLog.some(x=>/WARNING hazard · 20 km/.test(x))))
 a.equal(await feed(ok,20,'44',6),'');for(let i=0;i<12;i++)a.equal(await feed(['03020C005E4301FF',ok,'03010C005E4301FF'][i%3],20),'')
 // The parking brake goes before everything else.
 await feed('43000D005E4301FF',20,'44',3);await p.evaluate(()=>{window.clock+=100;pack.frame('346393A5720200000BB',window.clock);updateHome()});a.match(await p.evaluate(()=>$('alarm').dataset.kind),/brake/);await p.evaluate(()=>{pack.frame('346393A5720000000BB',window.clock);updateHome()});a.match(await p.evaluate(()=>$('alarm').dataset.kind),/door/);await feed(ok,20,'44',2)
 // Lamps and the car picture.
 const look=()=>p.evaluate(()=>[...document.querySelectorAll('.lamp.on:not([hidden])')].map(e=>e.dataset.lamp).join()+' '+[...$('carArt').classList].filter(x=>/wip|defog/.test(x)).join())
 await feed('03000C005E430BFF',0);a.equal(await look(),'defog is-defog');await feed('03080C005E4303FF',0);a.equal(await look(),'wipers is-wipef');if(shots){await feed('03180C005E430BFF',0);await p.screenshot({path:shots+'/wipe.png'})}await feed('03100C005E4303FF',0);a.equal(await look(),'wipers is-wiper')
 // Every one of them can be switched off, and that is remembered.
 a.deepEqual(await p.evaluate(()=>{openTab(6);return [...document.querySelectorAll('#warnList label')].map(x=>x.textContent.trim())}),['Handrem staat nog aan','Verlichting staat nog aan','Gordel vergeten','Er staat een deur of klep open','Gevarenlichten staan nog aan','Wissers','Achterruit'])
 if(shots)await p.locator('#warnCard').screenshot({path:shots+'/warnset.png'})
 await p.evaluate(()=>{for(const e of document.querySelectorAll('#warnList input'))e.click();performance.now=Performance.prototype.now.bind(performance)});await p.evaluate(()=>{window.clock=0});await start();await p.evaluate(()=>{window.clock=0})
 a.ok(await p.evaluate(()=>[...document.querySelectorAll('#warnList input')].every(x=>!x.checked)));a.equal(await feed('431B0F005E430BFF',20,'44',8),'');await p.evaluate(()=>{pack.frame('346393A5720200000BB',window.clock+1);updateHome()});a.ok(await p.isHidden('#alarm'));a.equal(await look(),'turn,brake ');a.equal(await p.locator('.lamp:visible').count(),8)
 a.deepEqual(errors,[]);console.log('PASS warnings: belt, doors, hazard lights, order, closing, lamps, wipers, each one can be switched off')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
