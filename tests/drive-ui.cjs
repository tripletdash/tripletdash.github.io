'use strict'
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[];p.on('pageerror',e=>errors.push(String(e.stack)))
 await p.addInitScript(()=>{window.calls=[];const auto={boot:false,wake:false,allowed:false};let state='idle',cmd='';window.found=true
  window.Capacitor={Plugins:{Radio:{stop:async()=>{calls.push('stop');state='idle'},search:async x=>{calls.push('search'+x.ble);state='scan'},open:async x=>{calls.push('open:'+x.id);state='ready'},poll:async()=>{const data=cmd;cmd='';return {state,detail:'',devices:window.found&&state==='scan'?{AA:'Vgate'}:{},data,busy:false}},
   send:async x=>{cmd=x.cmd===' '?'STOPPED\r>':x.cmd==='ATMA'?(window.carData?'4180000000000000000\r':''):x.cmd==='STI'||(window.poor&&/^ATC(RA|F|M)/.test(x.cmd)&&x.cmd!=='ATCAF0')?'?\r>':x.cmd==='ATRV'?'12.5V\r>':'OK\r>'}},
   CarScreen:{music:async()=>({}),awake:async()=>{},autostart:async x=>{Object.assign(auto,x);return {...auto}},appInfo:async()=>calls.push('appInfo'),share:async x=>{window.shared=x;return {name:x.name}}},
   CarNav:{info:async()=>({installed:false}),disconnect:async()=>{},page:async()=>({page:'-1'}),barState:async()=>({allowed:false}),barAccess:async()=>calls.push('overlay')}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 const go=async()=>{await p.goto('http://localhost/index.html');await p.waitForSelector('#modules button',{state:'attached'})}
 await go();await p.waitForTimeout(1200);a.ok(!await p.evaluate(()=>calls.includes('searchtrue')))
 await p.evaluate(()=>openTab(3));a.match(await p.innerText('#firstHelp'),/Steek de dongle/);a.ok(await p.isHidden('#mineBtn'));a.match(await p.innerText('#about'),/Onofficiële app/);await p.click('#licenses summary');await p.waitForFunction(()=>/Apache License/.test(licenseText.textContent)&&/Drifty/.test(licenseText.textContent))
 // First connection by hand is remembered; a restart connects by itself; release keeps it free.
 await p.evaluate(()=>{$('devices').add(new Option('Vgate · AA','AA'));ble=true;startRadio()});await p.waitForTimeout(2500);a.equal(await p.evaluate(()=>localStorage.adapter),undefined);await p.evaluate(()=>{window.carData=true});await p.waitForFunction(()=>localStorage.adapter);a.ok(await p.isHidden('#firstHelp'))
 await go();await p.waitForFunction(()=>calls.includes('open:AA'),null,{timeout:6000});await p.evaluate(()=>openTab(3));await p.click('#releaseBtn');a.match(await p.innerText('#info'),/Vrijgegeven/)
 await p.evaluate(()=>{calls.length=0;document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(900);a.ok(!await p.evaluate(()=>calls.some(c=>/open|search/.test(c))));await p.click('#mineBtn');await p.waitForFunction(()=>calls.includes('open:AA'))
 // A sleeping car is left alone after ten quiet minutes.
 await p.evaluate(()=>{lastFrame=performance.now()-700000;lastData=lastFrame});await p.waitForFunction(()=>/Auto slaapt/.test($('info').textContent),null,{timeout:4000});a.equal(await p.evaluate(()=>target),null)
 // An adapter without filters: one clear explanation, no endless retries.
 await p.evaluate(()=>{window.poor=true;$('devices').replaceChildren(new Option('Kopie','AA'));$('devices').value='AA';startRadio()});await p.waitForFunction(()=>!badAdapter.hidden,null,{timeout:6000});await p.waitForTimeout(1500);a.equal(await p.evaluate(()=>target),null);a.match(await p.innerText('#p3'),/mist functies/)
 // Another dongle starts with a clean slate; a dongle that gave no car data is not remembered.
 a.equal(await p.evaluate(()=>{Elm.noGroups=true;$('devices').add(new Option('Goede','BB'));$('devices').value='BB';startRadio();const x=Elm.noGroups;stopRadio();return x}),false);a.equal(await p.evaluate(()=>JSON.parse(localStorage.adapter).id),'AA')
 // Car radio settings.
 await p.evaluate(()=>{window.poor=false;openTab(6)});a.equal(await p.isChecked('#autoBoot'),false);await p.check('#autoBoot');await p.waitForFunction(()=>!autoAllow.hidden);await p.click('#autoOverlay');await p.click('#autoAppInfo');a.ok(await p.evaluate(()=>calls.includes('overlay')&&calls.includes('appInfo')));await p.uncheck('#autoConnect')
 // Speed correction: never while standing still.
 const feed=(...f)=>p.evaluate(f=>{for(const x of f)pack.frame(x,performance.now());render()},f)
 await p.click('#speedMore');await p.click('#speedMore');await p.click('#speedMore');a.match(await p.innerText('#speedFix'),/\+3 km/);await feed('2151900000000');a.equal(await p.textContent('#speed'),'53');await feed('2150000000000');a.equal(await p.textContent('#speed'),'0')
 // Battery page with one different sensor and one low cell.
 await p.evaluate(()=>{openTab(1);for(let i=0;i<88;i++)pack.put('c'+i,i===40?3.86:3.9+(i%5)*.002,performance.now());for(let i=0;i<66;i++)pack.put('t'+i,i===63?19:13+i%4,performance.now());for(const f of ['373B6B68000D780016','374B0B400000000B400','346393A5720000000BB'])pack.frame(f,performance.now());liveTech.ingest('374B0B400000000B400',Date.now());drawBattery(true)})
 a.match(await p.innerText('#batOdd'),/Module 12: 19 °C.*cel 41/);a.match(await p.innerText('#batVerdict'),/Let op/);a.match(await p.innerText('#batFacts'),/90 Ah/);a.match(await p.innerText('#sensorCount'),/66 van 66/);a.equal(await p.locator('#modules i').count(),66);a.equal(await p.locator('#modules i.odd').count(),1);await p.click('#allTemps');a.equal(await p.locator('#tempList span').count(),66);if(process.env.SHOTS)await p.locator('#p1').screenshot({path:process.env.SHOTS+'/bat.png'});await p.click('#allTemps');await p.click('#modules [data-m="12"]');a.match(await p.innerText('#moduleInfo'),/Module 12[\s\S]*19°/)
 if(shots)await p.screenshot({path:shots+'/bat.png',fullPage:true})
 // Trips, price, charging time, warnings.
 await p.evaluate(()=>{const d=Date.now();record.trips=Array.from({length:6},(_,i)=>({at:d-86400000*(6-i)*.3,end:d,km:8+i*3,kWh:1.1+i*.35,regen:.3,soc0:80,soc1:70}));record.charges=[{at:d-9e6,end:d-3e6,kWh:6.4,soc0:42,soc1:81}];openTab(4);$('price').value='0,30';$('price').onchange()})
 a.match(await p.innerText('#tripList'),/23 km · 12,4 kWh\/100 km/);a.match(await p.innerText('#chargeList'),/6,4 kWh · € 1,92/);if(shots)await p.screenshot({path:shots+'/trips.png',fullPage:true})
 await p.click('#clearHistory');a.equal(await p.evaluate(()=>record.trips.length),6);a.match(await p.innerText('#clearHistory'),/nog een keer/);
 await p.evaluate(()=>{openTab(5)});await feed('69700','2860020','373B6B684E20D780016','374B08200000000B400');await p.waitForTimeout(1300);await feed('2860020','373B6B684E20D780016');await p.waitForTimeout(1100);a.match(await p.textContent('#chargeEta'),/70 %\d+ min\d\d:\d\d80 %1 u \d\d\d\d:\d\d.*100 %.*\d\d:\d\d.*Schatting/)
 await p.evaluate(()=>{openTab(0);elm={urgent:null,abort(){}};for(const v of [11.7,11.6]){pack.put('aux',v,performance.now()+v);pack.frame('4185000',performance.now());updateHome()}});a.match(await p.innerText('#alarm'),/12V-accu is laag · 11,6/);await p.click('#alarm');a.ok(await p.isHidden('#alarm'))
 // Backup round trip.
 await p.evaluate(()=>{elm=null;openTab(6);places.home={name:'Straat 1',lat:'52',lon:'5'}});await p.click('#backupSave');await p.waitForFunction(()=>window.shared);const text=await p.evaluate(()=>shared.text)
 await p.evaluate(()=>{places={};Object.assign(record,{trips:[],price:null})});await p.setInputFiles('#backupFile',{name:'k.txt',mimeType:'text/plain',buffer:Buffer.from(text)});await p.waitForFunction(()=>/Teruggezet/.test(backupStatus.textContent));a.deepEqual(await p.evaluate(()=>[record.trips.length,record.price,places.home.name]),[6,.3,'Straat 1'])
 await p.setInputFiles('#backupFile',{name:'k.txt',mimeType:'text/plain',buffer:Buffer.from('{"a":1}')});await p.waitForFunction(()=>/geen geldige/.test(backupStatus.textContent))
 if(shots)await p.screenshot({path:shots+'/set.png',fullPage:true})
 for(const [width,height] of [[320,640],[412,892],[800,360],[1024,600]]){await p.setViewportSize({width,height});for(const l of ['nl','en','de','fr','hu'])for(const i of [1,3,4,6]){await p.evaluate(([l,i])=>{$('lang').value=l;$('lang').onchange();openTab(i)},[l,i]);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+l+i)}}
 a.deepEqual(errors,[]);console.log('PASS trips, battery, automatic connection, sleep, poor adapter, car radio, speed correction, warnings, backup')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
