'use strict'
// Real app code against a simulated Bluetooth bridge, ELM327 and car.
const {chromium}=require('playwright'),a=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const web=path.resolve(__dirname,'../www'),shots=process.env.SHOTS
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:390,height:844}}),errors=[]
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{
  let rx='',on=false,header='',filter='',mask=0x7ff
  const car=window.car={gear:'50',mods:{751:['752',['D113E0']],761:['762',['1AC620','D92620','1A5D60']],755:['756',[]],765:['766',['010160']],784:['785',['C13A60']]}}
  window.sent=[];window.saved=[]
  const pad=s=>s.padEnd(16,'F')
  const frames=(id,h)=>{
   const n=h.length/2,hx=x=>x.toString(16).padStart(2,'0').toUpperCase()
   if(n<8)return id+pad(hx(n)+h)
   let out=id+'10'+hx(n)+h.slice(0,12);for(let i=12,k=1;i<h.length;i+=14,k++)out+='\r'+id+pad('2'+k.toString(16)+h.slice(i,i+14))
   return out
  }
  const reply=c=>{
   if(c===' ')return 'STOPPED\r\r>'
   if(c==='ATMA'){const m={418:car.gear+'000000000000',215:'0000BFDFC0590000',286:'0000003800000000',373:'B6B67D510D780016',374:'B0B00000453DB400'};return Object.keys(m).filter(k=>(parseInt(k,16)&mask)===(parseInt(filter,16)&mask)).map(k=>k+m[k]+'\r').join('')}
   if(c.startsWith('ATCRA')){filter=c.slice(5);mask=0x7ff}
   if(c.startsWith('ATCM'))mask=parseInt(c.slice(4),16)
   if(c.startsWith('ATCF'))filter=c.slice(4)
   if(c.startsWith('ATSH'))header=c.slice(4)
   const m=car.mods[header]
   const r=c==='ATI'?'ELM327 V2.3':c==='STI'?'?':c==='ATRV'?'12.7V':/^AT/.test(c)?'OK':!m?'NO DATA':
    c==='1092'?frames(m[0],'5092'):c==='1081'?frames(m[0],'5081'):c==='1A87'?frames(m[0],'7F1A11'):
    c==='1800FF00'?frames(m[0],'58'+m[1].length.toString(16).padStart(2,'0')+m[1].join('')):
    c==='14FF00'?(m[1]=m[1].filter(x=>x==='D113E0'),frames(m[0],'54FF00')):'?'
   return r+'\r\r>'
  }
  window.Capacitor={Plugins:{Radio:{search:async()=>{},stop:async()=>{on=false;rx=''},open:async()=>{on=true},
   send:async x=>{window.sent.push(x);rx+=reply(x.cmd)},poll:async()=>{const data=rx;rx='';return {state:on?'ready':'select',devices:{d:'Vgate'},data,detail:'sim',busy:false}},
   exportLog:async({text})=>{if(window.noSave)throw Error('full');window.saved.push(text);return {name:'TripletDash-report.txt'}}}}}
 })
 await p.route('http://localhost/**',r=>r.fulfill({path:path.join(web,new URL(r.request().url()).pathname.split('/').pop())}))
 await p.goto('http://localhost/index.html');await p.waitForSelector('#liveDiag',{state:'attached'})
 await p.evaluate(()=>$('tab7').click())
 a.ok(await p.isDisabled('#liveScan'));a.match(await p.innerText('#liveStatus'),/verbinding met de dongle/)
 await p.evaluate(async()=>{await search(true);startRadio();openTab(7)})
 await p.waitForFunction(()=>!document.querySelector('#liveScan').disabled)
 await p.click('#liveScan');await p.waitForFunction(()=>/Scan voltooid/.test(document.querySelector('#liveStatus').textContent))
 a.match(await p.innerText('#liveStatus'),/5\/10 modules gelezen · 6 foutcode/)
 const text=await p.innerText('#liveModules')
 a.match(text,/U1113[\s\S]*nu aanwezig[\s\S]*waarschuwingslamp/);a.match(text,/P1A5D Celmodule \(CMU\) 12: celspanning te laag/);a.match(text,/MCU · ✓ geen foutcodes/);a.match(text,/EPS · geen antwoord – toestand onbekend/)
 a.equal(await p.locator('#liveModules button').count(),3)
 a.match(text,/U1113[\s\S]*Meestal normaal/);if(shots)await p.screenshot({path:shots+'/scan.png',fullPage:true})
 const bmu=p.locator('#liveModules button',{hasText:'BMU'})
 await p.evaluate(()=>{window.noSave=true});await bmu.click()
 a.match(await p.innerText('#liveConfirm'),/hoogspanning/);a.ok(await p.isDisabled('#liveConfirm button:has-text("Rapport opslaan en wissen")'))
 await p.check('#liveConfirm input')
 if(shots)await p.locator('#liveDiag').screenshot({path:shots+'/confirm.png'})
 await p.click('#liveConfirm button:has-text("Rapport opslaan en wissen")')
 await p.waitForFunction(()=>/Niet gewist/.test(document.querySelector('#liveStatus').textContent))
 a.ok(!await p.evaluate(()=>sent.some(x=>x.cmd==='14FF00')))
 // Out of P: nothing is sent to an ECU.
 await p.evaluate(()=>{window.noSave=false;car.gear='44'});await bmu.click();await p.check('#liveConfirm input');await p.click('#liveConfirm button:has-text("Rapport opslaan en wissen")')
 await p.waitForFunction(()=>/niets gewist.*zet de auto in P/.test(document.querySelector('#liveStatus').textContent));a.ok(!await p.evaluate(()=>sent.some(x=>x.cmd==='14FF00')))
 await p.evaluate(()=>{car.gear='50'});await bmu.click();await p.check('#liveConfirm input');await p.click('#liveConfirm button:has-text("Rapport opslaan en wissen")')
 await p.waitForFunction(()=>/^Gewist/.test(document.querySelector('#liveStatus').textContent))
 a.deepEqual(await p.evaluate(()=>sent.filter(x=>x.cmd==='14FF00')),[{cmd:'14FF00',clear:'761'}])
 if(shots)await p.screenshot({path:shots+'/cleared.png',fullPage:true})
 await p.locator('#liveModules button',{hasText:'EV-ECU'}).click();await p.check('#liveConfirm input');await p.click('#liveConfirm button:has-text("Rapport opslaan en wissen")')
 await p.waitForFunction(()=>/er staan nog foutcodes/.test(document.querySelector('#liveStatus').textContent))
 a.match(await p.evaluate(()=>saved.at(-1)),/BMU · .* · cleared[\s\S]*EV-ECU · .* · remaining/)
 // Battery size hint from the BMU: 90 Ah and 88 cells.
 await p.evaluate(()=>{$('tab3').click();$('capacity').value=16;$('capacity').onchange()});await p.waitForFunction(()=>!capacityHint.hidden,null,{timeout:8000});a.equal(await p.evaluate(()=>elm.grouped),true);a.match(await p.innerText('#capacityHint'),/90 Ah ≈ 29[.]3 kWh/);await p.click('#capacityHint');await p.waitForFunction(()=>capacityHint.hidden);a.equal(await p.inputValue('#capacity'),'29.3')
 // The phone slept for 17 minutes: the page clock is behind, live data must still count as live.
 await p.evaluate(()=>{Object.defineProperty(performance,'timeOrigin',{value:Date.now()-performance.now()-1041000});openTab(8)});await p.waitForFunction(()=>/\d+[.,]?\d* kW/.test($('reading').textContent),null,{timeout:9000});a.ok(await p.evaluate(()=>Math.abs(Date.now()-liveTech.channels.kW.t)<5000))
 // Dashboard data returns after diagnosis.
 await p.evaluate(()=>$('tab0').click());await p.waitForFunction(()=>document.querySelector('#gear').textContent==='P')
 await p.waitForFunction(()=>document.querySelector('#socVal').textContent==='83.0 %')
 await p.evaluate(()=>$('tab7').click())
 // Status texts of any length never move the page, and a silent car is reported once.
 const top=()=>p.evaluate(()=>Math.round(document.querySelector('main').getBoundingClientRect().top+scrollY))
 for(const width of [360,390,1024]){await p.setViewportSize({width,height:800});const y=await top()
  for(const x of ['Uit','BLE · luisteren · ELM','Error: Timeout ATCRA373 · opnieuw 12 en nog veel meer tekst op deze regel']){await p.evaluate(x=>{window.oldPhase??=phase;phase=x;render()},x);a.equal(await top(),y,width+x)}
  await p.evaluate(()=>{phase=oldPhase;render()})}
 a.ok(!/geen gegevens/.test(await p.innerText('#statusTxt')))
 await p.evaluate(()=>{lastFrame=-1e6;render()});a.match(await p.innerText('#statusTxt'),/^geen gegevens – contact aan/)
 for(const [width,height] of [[360,800],[1024,600],[1280,720]]){
  await p.setViewportSize({width,height})
  for(const l of ['nl','en','de','fr','pl']){await p.evaluate(v=>{$('lang').value=v;$('lang').dispatchEvent(new Event('change'))},l);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),l+width)}
 }
 await p.evaluate(v=>{$('lang').value=v;$('lang').dispatchEvent(new Event('change'))},'nl');await p.setViewportSize({width:1024,height:600});if(shots)await p.screenshot({path:shots+'/land.png'})
 await p.evaluate(()=>stopRadio());await p.waitForFunction(()=>document.querySelector('#liveScan').disabled)
 a.deepEqual(errors,[]);console.log('PASS live scan, safety stop, failed save, clear, returning fault, monitor resume, 5 languages × 3 sizes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
