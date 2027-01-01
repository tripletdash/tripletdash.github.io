'use strict'
const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[];p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{window.calls=[];window.nav={installed:false};const c=n=>async x=>{calls.push(n+(x?':'+JSON.stringify(x):''))}
  window.open=u=>{calls.push('open:'+u)}
  window.Capacitor={Plugins:{Radio:{stop:async()=>{}},CarNav:{info:async()=>{calls.push('info');return {...nav}},access:c('access'),disconnect:c('disconnect'),go:c('go'),launch:c('launch'),control:c('control'),openMap:c('map'),barState:async()=>({allowed:!!window.barOk}),barAccess:c('barAccess'),page:async()=>{const page=window.nextPage??-1;window.nextPage=-1;return {page:String(page)}},search:async x=>{calls.push('search:'+x.radius);return {results:JSON.stringify(x.radius==='1'?[]:[{name:'<b>Straat 1</b>',type:'Adres',lat:'52.1',lon:'5.1'}])}}},
  CarScreen:{music:async()=>({}),awake:async()=>{}}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 await p.goto('http://localhost/index.html');await p.waitForSelector('#carArt')
 const state=async x=>{await p.evaluate(x=>{Object.assign(nav,x);return pollNavi()},x);await p.waitForTimeout(30)},text=()=>p.innerText('#navi'),had=x=>p.evaluate(x=>calls.some(c=>c.startsWith(x)),x)
 const feed=(...f)=>p.evaluate(f=>{for(const x of f)pack.frame(x,performance.now());render();drawNavi()},f)
 await state({});a.match(await text(),/Installeer eerst/)
 await state({installed:true,connected:false});a.match(await text(),/wordt gestart/);await p.evaluate(()=>{navi.since=-1e6;drawNavi()});a.match(await text(),/antwoordt niet/)
 await state({connected:true,allowed:false});a.match(await text(),/toestemming/);await p.click('#naviAllow');a.ok(await had('access'))
 await state({allowed:true,mapOpen:false});await p.fill('#naviTo','Straat 1');await p.click('#naviGo');a.match(await text(),/weet nog niet waar je bent/);a.ok(!await had('search'))
 await state({lat:'52',lon:'5'});await p.click('#naviGo');await p.waitForSelector('#naviList button');a.ok(await had('search:4'));a.match(await p.innerText('#naviList'),/<b>Straat 1<\/b>/)
 await p.click('#naviWork');a.match(await text(),/kies daarna Bewaar/);await p.click('text=Bewaar als thuis');a.ok(!await p.evaluate(()=>$('naviHome').classList.contains('empty')))
 // Map not open yet: OsmAnd's own screen starts the route. Otherwise in the background.
 await p.click('#naviHome');a.ok(await had('launch:'));a.ok(!await had('go:'));await state({mapOpen:true});await p.click('#naviHome');a.ok(await had('go:'))
 // Typing only at a standstill, home and work always.
 await feed('2151900000000');a.ok(await p.isHidden('#naviTo'));a.ok(await p.isVisible('#naviHome'));await feed('2150000000000');a.ok(await p.isVisible('#naviTo'))
 for(const type of ['C','TL','TSLL','TSHL','TR','TSLR','TSHR','KL','KR','TU','TRU','OFFR','RNDB3','RNLB2']){await state({hasDestination:true,leftDistance:34200,leftTime:4000,turnDistance:340,turnType:type,turnName:'Dorpsstraat'});a.ok(await p.isVisible('#naviArrow svg'));a.ok(!/NaN/.test(await p.innerHTML('#naviArrow')),type)}
 a.match(await text(),/350 m/);a.match(await text(),/afslag 2 · Dorpsstraat/);a.match(await text(),/1 u 07 · 34 km/);a.ok(await p.isHidden('#naviPick'))
 await feed('374B0A800004536B400','346393A5720000000BB');a.match(await p.innerText('#reachOut'),/^✓ 65 % bij aankomst$/);await p.click('#reach');a.match(await p.innerText('#reachOut'),/65 % · 153 km bij aankomst/)
 // Route drops out halfway: message and one tap to resume, also while driving.
 await feed('2151900000000');await p.evaluate(()=>{calls.length=0});for(let i=0;i<4;i++)await state({hasDestination:false,leftDistance:0,mapOpen:false});a.match(await text(),/weggevallen/);a.ok(await p.isVisible('#naviResume'));a.match(await p.innerText('#naviResume'),/Hervat route/)
 await p.click('#naviResume');a.ok(await had('launch:'));await state({hasDestination:true,leftDistance:34200});a.ok(!/weggevallen/.test(await text()));a.ok(await p.isHidden('#naviResume'))
 // Map thought open but OsmAnd does nothing: after a wait its own screen takes over.
 for(let i=0;i<4;i++)await state({hasDestination:false,leftDistance:0,mapOpen:true});await p.evaluate(()=>{calls.length=0;navi.patience=0});await p.click('#naviResume');await p.waitForTimeout(100);a.ok(await had('go:'));await state({});a.ok(await had('launch:'));await p.evaluate(()=>{navi.patience=12000})
 // OsmAnd gone completely: let go, reconnect, and starting still works.
 await p.evaluate(()=>{const c=Capacitor.Plugins.CarNav;window.keep=c.info;c.info=async()=>{throw Error('NAV_FAILED')};calls.length=0;return pollNavi()});a.ok(!await had('disconnect'));await p.evaluate(async()=>{for(let i=0;i<4;i++)await pollNavi()});a.ok(await had('disconnect'));a.ok(await p.isVisible('#naviResume'));await p.click('#naviResume');a.ok(await had('launch:'));await p.evaluate(()=>{Capacitor.Plugins.CarNav.info=keep})
 a.ok(await p.evaluate(()=>eventLog.some(x=>/route lost, 34 km/.test(x))&&!eventLog.some(x=>/52\.1|Straat/.test(x.slice(25)))))
 // The button in the header always does something: navigation to the top, or away. Without a route the map can be opened too.
 for(let i=0;i<4;i++)await state({hasDestination:false,leftDistance:0});await p.evaluate(()=>{navi.note='';rememberGoal(null);homePrefs.naviHidden=false;navi.front=false;drawNavi();scrollTo(0,0);calls.length=0})
 const place=()=>p.evaluate(()=>{const r=$('navi').getBoundingClientRect();return [r.height>0,r.height>0&&r.top>=0&&r.top<140]})
 a.deepEqual(await place(),[true,false]);await p.click('#naviShow');a.deepEqual(await place(),[true,true]);await p.click('#naviMap3');a.ok(await had('map:'));await p.click('#naviShow');a.deepEqual(await place(),[false,false]);await p.click('#naviShow');a.deepEqual(await place(),[true,true])
 await p.evaluate(()=>openTab(1));await p.click('#naviShow');a.deepEqual(await place(),[true,true]);a.equal(await p.evaluate(()=>tab),0);await p.evaluate(()=>{navi.front=false;calls.length=0;drawNavi()})
 // Close to the goal means arrived: nothing to resume.
 await state({hasDestination:true,leftDistance:120});for(let i=0;i<4;i++)await state({hasDestination:false,leftDistance:0});a.ok(await p.isHidden('#naviResume'))
 await feed('2150000000000');await state({hasDestination:true,leftDistance:34200,mapOpen:true})
 // Hide and show: only the block goes, the route is still followed.
 const hiddenNow=()=>p.evaluate(()=>[!$('navi').getClientRects().length,!!$('naviShow').getClientRects().length,routeActive()])
 const top=()=>p.evaluate(()=>$('dial').getBoundingClientRect().top+scrollY),before=await top();await p.click('#naviHide');a.deepEqual(await hiddenNow(),[true,true,true]);a.ok(await top()<before-150)
 await state({leftDistance:30000});await feed();a.match(await p.innerText('#reachOut'),/157 km/);a.deepEqual(await hiddenNow(),[true,true,true])
 for(const width of [320,412,800]){await p.setViewportSize({width,height:width===800?360:800});a.ok(await p.evaluate(()=>{const r=id=>$(id).getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&r('gears').right<=r('naviShow').left&&r('naviShow').right<=r('statusBox').left}),String(width))}
 await p.setViewportSize({width:412,height:892});await p.evaluate(()=>openTab(1));await p.click('#naviShow');a.ok(await p.isVisible('#naviArrow'));a.ok(await p.isVisible('#naviShow'))
 // Range check in the dial: three states, fixed place, nothing overlaps.
 const spot=()=>p.evaluate(()=>Math.round($('speed').getBoundingClientRect().top-$('dial').getBoundingClientRect().top)),pill=()=>p.evaluate(()=>[$('reach').dataset.state,$('reachOut').textContent])
 const with_=await spot();await state({leftDistance:0,hasDestination:false});a.equal(await spot(),with_);a.ok(await p.isHidden('#reach'))
 await state({hasDestination:true,leftDistance:172000});a.deepEqual(await pill(),['tight','! 6 % · 15 km bij aankomst']);await state({leftDistance:199000});a.deepEqual(await pill(),['no','✕ 12 km te kort']);await state({leftDistance:34200})
 for(const [width,height] of [[320,640],[412,892],[800,360],[1024,600]]){await p.setViewportSize({width,height});await p.waitForTimeout(60);a.ok(await p.evaluate(()=>{const r=id=>$(id).getBoundingClientRect(),q=r('reach');return q.left>=0&&q.right<=innerWidth&&q.top>=r('pwrVal').bottom-1&&q.bottom<=r('dial').bottom+3&&!!document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)?.closest('#reach')}),'pill '+width)
  if(process.env.SHOTS)for(const skin of ['dark','light','sport']){await p.evaluate(k=>{homePrefs.skin=k;applySkin();scrollTo(0,0)},skin);await p.waitForTimeout(80);await p.screenshot({path:process.env.SHOTS+'/skin-'+skin+'-'+width+'.png'})}
  await p.evaluate(()=>{homePrefs.skin='dark';applySkin()})}
 await p.setViewportSize({width:412,height:892});await p.click('#reach')
 // Menu bar over the map: asked once at a standstill, then the map opens with our menu.
 const back=()=>p.evaluate(()=>returned());await p.click('#naviMap');a.ok(await p.isVisible('#barAsk'));a.ok(!await had('map:'));await p.click('#barYes');a.ok(await had('barAccess'));a.ok(await p.isHidden('#barAsk'))
 await p.evaluate(()=>{window.barOk=true});await back();await p.click('#naviMap');a.ok(await had('map:{"bar":"Dashboard|Accu|Laden|Diagnose"'))
 await p.evaluate(()=>{window.nextPage=5});await back();a.ok(await p.isVisible('#p5'));await back();await p.evaluate(()=>openTab(0));await back();a.ok(await p.isVisible('#p0'))
 await p.evaluate(()=>{window.barOk=false;calls.length=0});await back();await feed('2151900000000');await p.click('#naviMap');a.ok(await p.isHidden('#barAsk'));a.ok(await had('map:'));await feed('2150000000000')
 await p.click('#naviMap');await p.click('#barNo');a.ok(await had('map:{"bar":""'));a.equal(await p.evaluate(()=>$('navBar').checked),false)
 await p.evaluate(()=>openTab(6));await p.click('#navBar');a.ok(await had('barAccess'));a.match(await p.innerText('#barHelp'),/Beperkte instellingen|toegang geweigerd/);await p.evaluate(()=>openTab(0))
 a.equal(await p.locator('#naviStop,#naviPause,#naviMute,#reachKm').count(),0)
 await state({hasDestination:false,leftDistance:0});a.ok(await p.isHidden('#reach'))
 for(const [width,height] of [[320,640],[412,892],[800,360],[1024,600]]){await p.setViewportSize({width,height})
  for(const r of [0,34200])for(const l of await p.evaluate(()=>Object.keys(languages))){await state({hasDestination:!!r,leftDistance:r,turnType:'TR',turnName:'Burgemeester-van-Voorbeeldlaan'});await p.evaluate(v=>{$('lang').value=v;$('lang').dispatchEvent(new Event('change'))},l);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#navi button')].every(e=>e.scrollWidth<=e.clientWidth+1)),width+l+r)}}
 await p.setViewportSize({width:412,height:892});await p.evaluate(()=>{$('lang').value='nl';$('lang').dispatchEvent(new Event('change'))})
 // Every part can go. Off means: not on screen, no OsmAnd traffic, still off after a restart.
 await state({hasDestination:false,leftDistance:0});await p.click('#naviHide2');a.ok(await p.isVisible('#naviShow'));await p.evaluate(()=>{for(const k of Object.keys(parts))$('show-'+k).click()})
 await p.waitForTimeout(100);const quiet=await p.evaluate(()=>{const n=calls.filter(c=>c==='info').length;return n});a.ok(await had('disconnect'))
 const gone=()=>p.evaluate(()=>['dial','charge','car','navi','naviShow','climate','music','minis','reach','cards','detailsHead','naviSettings','layout-cards'].filter(id=>$(id).offsetParent||$(id).getClientRects().length))
 a.deepEqual(await gone(),[]);await p.evaluate(()=>openTab(6));a.deepEqual(await gone(),[]);await p.waitForTimeout(6500);a.equal(await p.evaluate(()=>calls.filter(c=>c==='info').length),quiet)
 await p.reload();await p.waitForSelector('#partList input',{state:'attached'});await p.waitForTimeout(200);a.deepEqual(await gone(),[]);a.ok(!await had('info'))
 // The brake warning is safety, so it stays.
 await p.evaluate(()=>{elm={abort(){}};for(const f of ['2150700000000'])pack.frame(f,performance.now());render()});await p.waitForTimeout(30);await feed('346393A5720200000BB');a.ok(await p.isVisible('#alarm'))
 await p.evaluate(()=>{elm=null;for(const k of Object.keys(parts))$('show-'+k).click();homePrefs.naviHidden=false;openTab(0)});await feed('2150000000000')
 // Climate, brake light and dash speed.
 const cl=()=>p.innerText('#climate')
 await feed('373B6B6871C0D780016','3A48003','3840000000032');a.match(await cl(),/Warme lucht/);a.match(await cl(),/Stand 3/);await feed('3840BB8000000','3A4800A');a.match(await cl(),/Koude lucht/);a.match(await cl(),/MAX/)
 await feed('3840000000000');a.match(await cl(),/Alleen lucht/);await feed('3A48000');a.match(await cl(),/Ventilator uit/)
 await feed('2310000000002000000');a.ok(await p.evaluate(()=>$('carArt').classList.contains('is-stop')));await feed('2310000000000000000');a.ok(!await p.evaluate(()=>$('carArt').classList.contains('is-stop')))
 await p.evaluate(()=>{elm={grouped:true,abort(){}}});await feed('2151900000000','412FE35000000');a.equal(await p.innerText('#speed'),'53');await feed('412FE00000000');a.equal(await p.innerText('#speed'),'50')
 a.deepEqual(errors,[]);console.log('PASS navigation: setup, search, start, turns, control, reach, hide, menu bar, parts off, climate, brake light, dash speed')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
