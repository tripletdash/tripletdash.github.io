'use strict'
const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage();await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 const go=()=>p.goto('http://localhost/index.html');await go();a.equal(await p.innerText('#received'),'— kWh')
 const charge=kWh=>p.evaluate(k=>{pack=new Pack(88);pack.charged=true;pack.charge=k;render()},kWh)
 await charge(1.5);a.match(await p.textContent('#received'),/1\.50 kWh/)
 await charge(.25);a.match(await p.textContent('#received'),/1\.75 kWh/)
 await p.evaluate(()=>{chargeSaved=0;render()});await go();a.match(await p.textContent('#received'),/1\.75 kWh/)
 await p.evaluate(()=>{lastCharge.at-=3600000});await charge(.5);a.match(await p.textContent('#received'),/0\.50 kWh/)

 // Opens by itself: also after passing another page, but going back to the dashboard yourself is respected.
 await p.setViewportSize({width:412,height:892});await p.evaluate(()=>openTab(3));await p.selectOption('#lang','nl')
 const send=(...f)=>p.evaluate(f=>{for(const x of f){pack.frame(x,performance.now());liveTech.ingest(x,Date.now())}render()},f),tabNow=()=>p.evaluate(()=>tab)
 const on=['2860E74643500000000','6970000000172000100','3735C5C82780DA20016','374686800000403DB400'.slice(0,19),'34627105D4020000055','389B2E9473D3FCA7A02'],off=['2860000003500000000','6970000000172000100']
 await p.evaluate(()=>{pack=new Pack(88);record.charge=null;record.charges=[];record.trips=[];record.price=.3;localStorage.capacity='28';$('capacity').value=28;openTab(1)});await send(...on);a.equal(await tabNow(),1)
 await p.evaluate(()=>openTab(0));await send(...on);a.equal(await tabNow(),5);await p.evaluate(()=>openTab(0));await send(...on);a.equal(await tabNow(),0)
 await p.evaluate(()=>{previousPack=null;render()});a.equal(await tabNow(),0) // reconnecting does not push again
 await send(...off);await p.evaluate(()=>openTab(3));await send(...on);a.equal(await tabNow(),5);await send(...off);a.equal(await tabNow(),0);await send(...on);a.equal(await tabNow(),5)
 // Lost data is not the end of charging.
 await p.evaluate(()=>{pack.v={};render()});a.equal(await tabNow(),5);await send(...on)
 await p.evaluate(()=>{record.charge={at:Date.now()-7.2e6,end:Date.now(),kWh:4.86,soc0:28,soc1:46,p:Array.from({length:120},(_,i)=>[i,2.5-(i>90?(i-90)*.02:0)])};drawCharge(performance.now(),true)});await p.waitForTimeout(1200);await send(...on);await p.evaluate(()=>drawCharge(performance.now(),true))
 const text=await p.innerText('#p5');a.match(text,/Laden tot[^]*50 %[^]*60 %[^]*70 %[^]*80 %[^]*90 %[^]*100 %/);a.doesNotMatch(await p.innerText('#chargeEta'),/40 %/);a.match(text,/4,86 kWh/);a.match(text,/€ 1,46/);a.match(text,/\+\d+ km/);a.ok(await p.isVisible('#chargePlot svg'))
 await p.click('#chargeMore summary');a.match(await p.innerText('#chargerInfo'),/233 V · 12,2 A · 2,8 kW[^]*357 V · 7,1 A · 2,5 kW[^]*11 · 13 °C[^]*± 11 %/)
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/charge5.png',fullPage:true})
 // The alert: once, dismissable, kept after a restart.
 await p.selectOption('#chargeAlert','80');await p.evaluate(()=>{window.beeps=0;beep=()=>beeps++});await send(...on);await p.waitForTimeout(1300);await send('374AAAA00000403DB400'.slice(0,19));await p.waitForTimeout(1300);await send(...on.slice(0,3),'374AAAA00000403DB400'.slice(0,19));await p.waitForTimeout(1300)
 a.equal(await p.evaluate(()=>beeps),1);a.match(await p.innerText('#chargeNotice'),/80 % bereikt/);await p.click('#chargeNotice');a.ok(await p.isHidden('#chargeNotice'))
 await go();a.equal(await p.inputValue('#chargeAlert'),'80')
 console.log('PASS charged energy: reconnect adds, restart keeps, new session starts at zero')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
