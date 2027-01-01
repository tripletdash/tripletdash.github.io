'use strict'
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[];p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{window.calls=[];window.Capacitor={Plugins:{Radio:{stop:async()=>{},search:async()=>{}},CarScreen:{key:async x=>{calls.push(x.key)},openMusic:async()=>calls.push('open'),awake:async x=>calls.push('awake'+x.on),music:async()=>({track:'Voorbeeldnummer',artist:'Voorbeeldartiest',playing:true})}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 await p.goto('http://localhost/index.html');await p.waitForSelector('#carArt')
 const feed=(...f)=>p.evaluate(f=>{for(const x of f)pack.frame(x,performance.now());render()},f),cls=()=>p.evaluate(()=>[...$('carArt').classList].sort().join())
 const on=()=>p.evaluate(()=>[...document.querySelectorAll('.lamp.on')].map(e=>e.dataset.lamp).join())
 a.equal(await cls(),'');a.match(await p.innerText('#lampsRight'),/Handrem \?/)
 const drive=v=>'215'+Math.round(v*128).toString(16).padStart(4,'0').toUpperCase()+'0000'
 const base=['41844000000000000','373B6B6871C0D780016','374B0A800004536B400','346393A5720000000BB']
 await feed(...base,drive(68),'4240060000000','2361000')
 a.equal(await cls(),'is-low,is-tail');a.equal(await on(),'side,low');a.match(await p.innerText('#lampsRight'),/Handrem los/);a.equal(await p.innerText('#gear'),'D')
 a.match(await p.innerText('#speed'),/^68$/);a.ok(await p.isHidden('#alarm'))
 await feed('4241860000000');a.equal(await on(),'side,low,front,rear')
 if(shots)await p.waitForTimeout(1500),await p.screenshot({path:shots+'/home1.png'})
 await feed('4240066000000');a.match(await cls(),/is-high/);await feed('4240002000000');a.match(await cls(),/is-left/);await feed('4240003000000');a.match(await cls(),/is-left.*is-right/)
 // Steering: 150 degrees, both ways, and the setting that swaps them.
 const turn=()=>p.evaluate(()=>+$('carBody').style.transform.match(/-?[\d.]+/)[0])
 a.ok(await p.evaluate(()=>homePrefs.flip&&$('steerFlip').checked));await p.evaluate(()=>{$('steerFlip').click()})
 await feed('236112C');const full=await turn();a.ok(full>20&&full<26);await feed('2360ED4');a.equal(await turn(),-full);await p.evaluate(()=>{$('steerFlip').click()});a.equal(await turn(),full);await feed('2361000');a.equal(await turn(),0);a.equal(await p.evaluate(()=>$('steerLines').getAttribute('d')),'');await feed('236105A');a.ok(await turn()<-8);a.ok(await p.evaluate(()=>$('steerLines').getAttribute('d').length>20));await feed('2360ED4');await p.evaluate(()=>{$('steerFlip').click()})
 // Parking brake: parked with brake is silent; an old report does not alarm, a fresh one does.
 await feed(drive(0),'346393A5720200000BB');a.ok(await p.isHidden('#alarm'));a.match(await p.innerText('#lampsRight'),/Handrem aan/)
 await p.evaluate(()=>{elm={urgent:null,abort(){}}});await p.waitForTimeout(30);await feed(drive(7));a.ok(await p.isHidden('#alarm'));a.equal(await p.evaluate(()=>elm.urgent),'346')
 await feed('346393A5720200000BB');a.ok(await p.isVisible('#alarm'));a.match(await p.innerText('#alarm'),/Handrem staat nog aan/)
 if(shots)await p.waitForTimeout(1500),await p.screenshot({path:shots+'/home2.png'})
 await feed('346393A5720000000BB');a.ok(await p.isHidden('#alarm'));a.equal(await p.evaluate(()=>elm.urgent),null)
 // Lights left on in P.
 await feed('41850000000000000',drive(0),'4240060000000');await p.evaluate(()=>{parkedSince-=11000;render()});a.match(await p.innerText('#alarm'),/Verlichting staat nog aan/);await p.click('#alarm');a.ok(await p.isHidden('#alarm'))
 a.ok(await p.evaluate(()=>$('reach').hidden||$('reach').dataset.state==='add'))
 await p.waitForFunction(()=>musicTitle.textContent==='Voorbeeldnummer');await p.click('#musicNext');await p.click('#musicPlay');await p.click('#musicInfo');a.deepEqual(await p.evaluate(()=>calls.filter(c=>!c.startsWith('awake'))),['next','play','open']);a.ok(await p.evaluate(()=>calls.includes('awaketrue')))
 await p.evaluate(()=>{elm=null;render()});a.ok(await p.evaluate(()=>calls.includes('awakefalse')))
 await p.click('#moreTab');a.ok(await p.isVisible('#tab3'));await p.click('#tab6');a.ok(await p.isVisible('#paint'));a.ok(await p.isHidden('#more'));await p.selectOption('#paint','red')
 await p.reload();await p.waitForSelector('#carArt');a.equal(await p.evaluate(()=>$('carArt').style.getPropertyValue('--paintA')),'#c62f36');await p.evaluate(()=>{$('paint').value='white';$('paint').onchange();openTab(0)})
 for(const [width,height] of [[320,640],[360,800],[412,892],[800,360],[1024,600],[1280,720]]){await p.setViewportSize({width,height})
  for(const l of await p.evaluate(()=>Object.keys(languages))){await p.evaluate(v=>{$('lang').value=v;$('lang').dispatchEvent(new Event('change'))},l);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+l)
   const clash=await p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),c=r($('carBox'));return [...document.querySelectorAll('.lamp span')].filter(e=>r(e).width&&r(e).left<c.right-34&&r(e).right>c.left+34&&r(e).top<c.bottom&&r(e).bottom>c.top).map(e=>e.textContent)});a.deepEqual(clash,[],width+l)
   const cut=await p.evaluate(()=>{const c=$('car').getBoundingClientRect();return [...document.querySelectorAll('.lamp')].filter(e=>{const r=e.getBoundingClientRect(),s=e.querySelector('span');return r.left<c.left||r.right>c.right||s.scrollWidth>s.clientWidth+1}).map(e=>e.textContent)});a.deepEqual(cut,[],width+l)}}
 await p.evaluate(()=>{$('lang').value='nl';$('lang').dispatchEvent(new Event('change'))})
 await p.setViewportSize({width:1024,height:600});await feed(...base,drive(68),'4240862000000','236112C');if(shots)await p.waitForTimeout(1500),await p.screenshot({path:shots+'/home3.png'})
 await p.setViewportSize({width:800,height:360});if(shots)await p.screenshot({path:shots+'/home4.png'})
 await p.setViewportSize({width:412,height:892})
 // Looks: three, remembered, light turns dark at night.
 await p.evaluate(()=>openTab(6));for(const k of ['light','sport','dark','light']){await p.click('#skins .'+k);a.equal(await p.evaluate(()=>document.documentElement.dataset.skin),k)}
 await p.evaluate(()=>{document.body.classList.add('dim');applySkin()});a.equal(await p.evaluate(()=>document.documentElement.dataset.skin),'dark');await p.reload();await p.waitForSelector('#carArt');a.equal(await p.evaluate(()=>document.documentElement.dataset.skin),'light')
 a.deepEqual(errors,[]);console.log('PASS home: lights, steering, parking brake, reminder, range check, music, colour, 6 sizes × 29 languages')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
