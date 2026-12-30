'use strict'
// The copy of the previous version: switching there and back, data kept, and the rescue screen. Needs dist/ (npm run build).
const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),shots=process.env.SHOTS
const dist=path.join(__dirname,'../dist'),{version,previousVersion}=require('../package.json')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const context=async(change=()=>{},locale='nl-NL')=>{const c=await b.newContext({locale,viewport:{width:412,height:892}});await c.addInitScript(()=>{window.Capacitor={Plugins:{Radio:{stop:async()=>{},search:async()=>{},poll:async()=>({state:'select',devices:{},detail:''})},CarScreen:{awake:async()=>{},music:async()=>({}),share:async x=>{window.shared=x;return {name:x.name}}}}}})
  await c.route('http://localhost/**',r=>{let u=new URL(r.request().url()).pathname;if(u==='/')u='/index.html';let body=fs.readFileSync(dist+u);const other=change(u,body);if(other!=null)body=other;r.fulfill({body,contentType:u.endsWith('.html')?'text/html':u.endsWith('.js')?'text/javascript':u.endsWith('.css')?'text/css':'application/octet-stream'})});return c}
 let c=await context(),p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)))
 await p.goto('http://localhost/');await p.waitForFunction(()=>typeof bootDone==='function'&&document.querySelector('#lang option'))
 a.equal(await p.evaluate(()=>localStorage.startsFailed),undefined)
 await p.evaluate(()=>{const now=Date.now();record.trips.push({at:now-9e5,end:now-1e5,km:12,kWh:1.5,regen:.3,soc0:80,soc1:70});saveRecord();homePrefs.style='eighties';saveHome();openTab(3)})
 a.match(await p.innerText('#versionCard'),new RegExp('Vorige versie gebruiken · '+previousVersion));if(shots)await (await p.$('#versionCard')).screenshot({path:shots+'/version.png'})
 // There...
 await p.click('#versionOld');await p.waitForURL('**/previous/index.html');await p.waitForSelector('#versionBack',{state:'attached'})
 a.equal(await p.evaluate(()=>appVersion),previousVersion);a.deepEqual(await p.evaluate(()=>[record.trips.length,homePrefs.style]),[1,'eighties'])
 await p.evaluate(()=>openTab(3));a.match(await p.innerText('#versionBack'),new RegExp('Je gebruikt nu de vorige versie[^]*Terug naar de nieuwe versie · '+version));if(shots)await p.screenshot({path:shots+'/previous.png'})
 for(const t of [0,1,3,4,5,6,7,8])await p.evaluate(t=>openTab(t),t)
 // ...it stays that way after closing the app...
 const p2=await c.newPage();await p2.goto('http://localhost/');await p2.waitForURL('**/previous/index.html');await p2.close()
 // ...and back.
 await p.evaluate(()=>openTab(3));await p.click('#versionBack button');await p.waitForURL('http://localhost/index.html');await p.waitForFunction(()=>document.querySelector('#lang option'))
 a.equal(await p.evaluate(()=>appVersion),version);a.deepEqual(await p.evaluate(()=>[record.trips.length,homePrefs.style,localStorage.versionChoice]),[1,'eighties',undefined])
 // An update starts with the new version, whatever was chosen before.
 await p.evaluate(()=>{localStorage.versionChoice='0.9>0.8'});await p.goto('http://localhost/');await p.waitForFunction(()=>document.querySelector('#lang option'));a.ok(!p.url().includes('previous'))
 a.deepEqual(errors,[]);await c.close()
 // A version that breaks while starting: an explanation with a way out, also when nothing else works.
 c=await context(u=>u==='/cockpit.js'?'throw Error("broken")':null,'en-US');p=await c.newPage();await p.goto('http://localhost/');await p.waitForSelector('#rescue');a.match(await p.innerText('#rescue'),/did not start properly[^]*Try again[^]*Previous version/);if(shots)await p.screenshot({path:shots+'/rescue.png'})
 await p.click('#rescue button:last-child');await p.waitForURL('**/previous/index.html');await p.waitForSelector('#versionBack',{state:'attached'});a.equal(await p.locator('#rescue').count(),0);await c.close()
 // Three starts that never finish: the fourth goes to the previous version by itself and says why.
 c=await context(u=>u==='/start.js'?'':null);p=await c.newPage();for(let i=0;i<3;i++){await p.goto('http://localhost/');a.ok(!p.url().includes('previous'),String(i))}
 await p.goto('http://localhost/');await p.waitForURL('**/previous/index.html');await p.waitForSelector('#versionBack',{state:'attached'});await p.evaluate(()=>openTab(3));a.match(await p.innerText('#versionBack'),/drie keer niet goed/);await c.close()
 console.log('PASS versions: '+version+' ↔ '+previousVersion+', data kept, rescue screen, three failed starts')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
