'use strict'
// Whole app: every screen in every language, search, technical values, sharing the log.
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[];p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{window.sent=0;window.shared=[];window.opened=[];window.open=u=>opened.push(u);window.Capacitor={Plugins:{Radio:{send(){sent++},stop:async()=>{},search:async()=>{},poll:async()=>({state:'select',devices:{},detail:''})},
  CarScreen:{share:async x=>{if(window.failShare)throw Error();shared.push(x);return {name:x.name}},key:async()=>{},awake:async()=>{},music:async()=>({}),openMusic:async()=>{}}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 await p.goto('http://localhost/index.html');await p.waitForSelector('#liveScan',{state:'attached'})
 a.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('nav button')].map(x=>x.id)),['tab0','tab1','tab5','tab7','moreTab','tab3','tab4','tab8','tab6'])
 a.equal(await p.locator('#p2,#p9,.checklink').count(),0)
 for(const [width,height] of [[360,800],[1024,600]]){await p.setViewportSize({width,height})
  const bad=await p.evaluate(()=>{const f=[];for(const l of Object.keys(languages)){$('lang').value=l;$('lang').dispatchEvent(new Event('change'));for(const t of [0,1,3,4,5,6,7,8]){openTab(t);if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test($('p'+t).innerText))f.push(l+t)}}return f});a.deepEqual(bad,[],String(width))}
 await p.setViewportSize({width:412,height:892});await p.evaluate(()=>{$('lang').value='nl';$('lang').dispatchEvent(new Event('change'));openTab(7)})
 a.match(await p.innerText('#p7'),/Foutcodes van de auto[\s\S]*Foutcode opzoeken/);await p.evaluate(()=>{$('lang').value='de';$('lang').dispatchEvent(new Event('change'))});a.match(await p.innerText('#p7'),/Fehlercodes des Fahrzeugs[\s\S]*Fehlercode nachschlagen/);await p.evaluate(()=>{$('lang').value='nl';$('lang').dispatchEvent(new Event('change'))})
 await p.fill('#query','P1A5D');a.match(await p.innerText('#searchResults'),/P1A5D Celmodule \(CMU\) 12: celspanning te laag/);a.equal(await p.locator('#searchResults a').count(),0);await p.click('#searchResults .faultHelp summary');a.match(await p.innerText('#searchResults'),/Rijden\?[\s\S]*Wat je kunt doen/)
 await p.fill('#query','U1116');a.match(await p.innerText('#searchResults'),/sleutelloze systeem[\s\S]*Meestal normaal/);await p.fill('#query','xyz');a.match(await p.innerText('#searchResults'),/Niet gevonden/);await p.fill('#query','koelwaterpomp')
 if(shots)await p.screenshot({path:shots+'/diag.png'})
 await p.evaluate(()=>{openTab(8);liveTech.online=true;liveTech.ingest('389AFE7525658008A00',Date.now());$('techGroup').value='3';$('techGroup').onchange();$('trendKey').value='inI';$('trendKey').onchange()})
 a.match(await p.innerText('#reading'),/13,8 A/);a.doesNotMatch(await p.innerText('#techCards'),/Onbevestigd/)
 await p.evaluate(()=>openTab(3));await p.fill('#supportNote','lampen doen niets');await p.evaluate(()=>{log('VIN: JMBXXXXX1XX123456');log('TX ATI');status('Uit')})
 if(shots)await p.screenshot({path:shots+'/conn.png'})
 await p.click('#shareLog');await p.waitForFunction(()=>/Downloads · TripletDash-log/.test(supportStatus.textContent));const x=await p.evaluate(()=>shared[0])
 a.match(x.name,/^TripletDash-[A-Za-z0-9-]{1,40}\.txt$/);a.match(x.text,/NOTE lampen doen niets[\s\S]*== EVENTS ==[\s\S]*== TRAFFIC ==[\s\S]*TX ATI/);a.doesNotMatch(x.text,/JMBXDGF2/)
 await p.click('#mailLog');await p.waitForFunction(()=>shared.length===2);const m=await p.evaluate(()=>shared[1]);a.equal(m.mail,'tripletdash@proton.me');a.match(m.subject,/^TripletDash 1\.0\.0/);a.doesNotMatch(m.text,/JMBXDGF2/)
 await p.evaluate(()=>{window.failShare=true});await p.click('#shareLog');await p.waitForFunction(()=>/niet gelukt/.test(supportStatus.textContent))
  a.equal(await p.locator('#githubBox,#githubIssue').count(),0);a.deepEqual(await p.evaluate(()=>opened),[])
 a.equal(await p.evaluate(()=>sent),0);a.deepEqual(errors,[]);console.log('PASS app: 8 screens × 29 languages × 2 sizes, search, technical, log sharing, nothing sent')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
