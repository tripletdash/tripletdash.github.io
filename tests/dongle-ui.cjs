'use strict'
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[];p.on('pageerror',e=>errors.push(String(e.stack)))
 await p.addInitScript(()=>{window.kind='good';window.sent=[];window.opens=0;window.lastOpen=null;window.reason='';let state='idle',data='',mon=false
  window.Capacitor={Plugins:{Radio:{stop:async()=>{state='idle';mon=false},search:async()=>{state='scan'},open:async x=>{opens++;lastOpen=x;state=kind==='refused'?'error':kind==='slow'?'connecting':'ready'},
   poll:async()=>{const d=data+(mon&&kind!=='silent'&&!data?'373B6B67D510D780016\r':'');data='';return {state,detail:kind==='refused'?'java.io.IOException: read failed, socket might closed or timeout, read ret: -1':reason,devices:{},data:d,busy:false}},
   send:async({cmd})=>{sent.push(cmd);if(cmd===' '){mon=false;data='STOPPED\r\r>';return}
    if(cmd==='ATMA'&&kind!=='copy'){mon=true;return}
    data=(cmd==='STI'||kind==='loud'&&cmd==='ATCSM1'||kind==='copy'&&/^AT(CM7|CRA|CF|MA|SH|FC)/.test(cmd)?'?':cmd==='ATRV'?'12.6V':cmd==='ATI'?'ELM327 V2.1':'OK')+'\r\r>'}},
   CarScreen:{music:async()=>({}),awake:async()=>{}},CarNav:{info:async()=>({installed:false}),disconnect:async()=>{},page:async()=>({page:'-1'}),barState:async()=>({allowed:false})}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 const go=async()=>{await p.goto('http://localhost/index.html');await p.waitForSelector('#modules button',{state:'attached'})}
 await go();await p.evaluate(()=>openTab(3));await p.click('#dongleTest');a.match(await p.innerText('#info'),/Kies adapter/)
 const test=async(kind,want)=>{await p.evaluate(k=>{window.kind=k;sent.length=0;$('devices').replaceChildren(new Option('Dongle · AA','AA'))},kind);await p.click('#dongleTest');a.match(await p.innerText('#dongleResult'),/Bezig met testen/);await p.waitForFunction(()=>dongleResult&&dongleResult.verdict!=='Busy',null,{timeout:9000});a.match(await p.innerText('#dongleResult'),want)}
 await test('copy',/Ongeschikt[^]*✗ Filteren[^]*✗ Meeluisteren[^]*OBDLink/);await p.waitForTimeout(700);a.equal(await p.evaluate(()=>target),null);a.equal(await p.evaluate(()=>localStorage.adapter),undefined)
 if(shots)await p.screenshot({path:shots+'/dongle-bad.png'})
 // Connecting to it anyway: one explanation and no retries.
 let n=await p.evaluate(()=>{startRadio();return opens});await p.waitForFunction(()=>!badAdapter.hidden,null,{timeout:6000});await p.waitForTimeout(1500);a.equal(await p.evaluate(()=>opens),n);a.match(await p.innerText('#badAdapter'),/OBDLink/)
 await test('silent',/stuurt niets[^]*✓ Filteren[^]*— Meeluisteren/);await p.waitForTimeout(500);a.equal(await p.evaluate(()=>target),null)
 // A good one carries on by connecting, and is then remembered.
 await test('good',/Geschikt[^]*✓ Filteren[^]*✓ Foutcodes/);a.ok(await p.evaluate(()=>!sent.some(c=>/^[0-9]/.test(c))));await p.waitForFunction(()=>localStorage.adapter,null,{timeout:6000});if(shots)await p.screenshot({path:shots+'/dongle-good.png'})
 // Without silent mode: a remark, and then simply connected.
 await p.evaluate(()=>{stopRadio()});await test('loud',/Geschikt[^]*✓ Foutcodes[^]*stille modus niet/);await p.waitForFunction(()=>elm?.ready&&elm.loud&&phase.includes("luisteren"),null,{timeout:6000});a.ok(await p.evaluate(()=>badAdapter.hidden));if(shots)await p.screenshot({path:shots+'/dongle-loud.png'})
 // Language switch keeps the result.
 await p.selectOption('#lang','de');a.match(await p.innerText('#dongleResult'),/Geeignet/);await p.selectOption('#lang','nl');await p.evaluate(()=>stopRadio())
 // A connection started during the test: the test ends and its button works again.
 await p.evaluate(()=>{stopRadio();window.kind='slow'});await p.click('#dongleTest');await p.waitForFunction(()=>dongleResult?.verdict==='Busy');await p.evaluate(()=>{startRadio()});await p.waitForTimeout(300);a.deepEqual(await p.evaluate(()=>[$('dongleResult').hidden,$('dongleTest').disabled,lastOpen.tidy]),[true,false,true])
 // Classic refused: what to do about it, and gone again once connected.
 await p.evaluate(()=>{stopRadio();window.kind='refused';ble=false;startRadio()});await p.waitForFunction(()=>!classicHelp.hidden);a.match(await p.innerText('#classicHelp'),/Lukt Classic niet/);a.doesNotMatch(await p.innerText('#info'),/java|socket/);if(shots)await p.screenshot({path:shots+'/classic.png'})
 await p.evaluate(()=>{stopRadio();window.kind='good';startRadio()});await p.waitForFunction(()=>elm?.ready);a.ok(await p.evaluate(()=>classicHelp.hidden))
 // The phone slept for a long time: let go, then look for the adapter again.
 n=await p.evaluate(()=>{homePrefs.auto=false;reason='SLEPT';return opens});await p.waitForFunction(()=>target===null);await p.evaluate(()=>{reason=''});a.match(await p.innerText('#info'),/slaapt/);a.equal(await p.evaluate(()=>opens),n)
 await p.evaluate(()=>{ble=true;startRadio()});await p.waitForFunction(()=>elm?.ready);
 // Capacity: from the car, unless filled in.
 const ah=x=>p.evaluate(x=>{liveTech.ingest('374B0B400000000'+x+'00',Date.now());render()},x)
 a.equal(await p.inputValue('#capacity'),'16');await ah('B4');a.equal(await p.inputValue('#capacity'),'29.3');a.match(await p.innerText('#capacityNote'),/Automatisch/);await go();a.equal(await p.inputValue('#capacity'),'29.3')
 await p.evaluate(()=>openTab(3));await p.fill('#capacity','20');await p.press('#capacity','Tab');await ah('B4');a.equal(await p.inputValue('#capacity'),'20');a.equal(await p.innerText('#capacityNote'),'');await go();await ah('B4');a.equal(await p.inputValue('#capacity'),'20')
 await p.evaluate(()=>openTab(3));await p.click('#capacityHint');a.equal(await p.inputValue('#capacity'),'29.3');await p.fill('#capacity','28');await p.press('#capacity','Tab');await ah('B4');a.equal(await p.inputValue('#capacity'),'28')
 await p.fill('#capacity','');await p.press('#capacity','Tab');a.equal(await p.inputValue('#capacity'),'29.3')
 // Battery module and a charge past full.
 await p.evaluate(()=>{openTab(1);drawBattery(true)});a.ok(await p.isHidden('#batModule'))
 await p.evaluate(()=>{for(const f of ['7200100000000000E10','374ECEC00000000B400','373B6B67FBA0D780016'])pack.frame(f,performance.now());record.health=[{m:'2026-12',Ah:90}];drawBattery(true)})
 a.match(await p.innerText('#batModule'),/Accumodule gevonden · versie 1\.0/);a.match(await p.innerText('#batSoc'),/^100 %/);a.match(await p.innerText('#batState'),/rust/i);a.match(await p.innerText('#batHealth'),/vaste waarde/)
 if(shots)await p.screenshot({path:shots+'/bat4.png',fullPage:true})
 a.deepEqual(errors,[]);console.log('dongle-ui ok')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
