'use strict'
// Music card with volume, own music app, updates, number of cells, end of charging, adapter messages.
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[],net=[];p.on('pageerror',e=>errors.push(String(e)))
 p.on('request',r=>{if(!r.url().startsWith('http://localhost/'))net.push(r.url())})
 await p.addInitScript(()=>{
  window.calls=[];window.vol={volume:12,max:40,fixed:false};window.songs={track:'',artist:'',app:'',titles:false,playing:true};window.upd={check:{version:'1.0.0-beta.9',size:6400000},allow:true,fail:''}
  let before=0
  window.Capacitor={Plugins:{Radio:{send(){},stop:async()=>{},search:async()=>{},poll:async()=>({state:'select',devices:{},detail:''})},
   CarScreen:{share:async x=>({name:x.name}),key:async()=>{},awake:async()=>{},music:async()=>({...songs,...vol}),openMusic:async x=>{calls.push('open '+x.app)},titleAccess:async()=>{calls.push('access');songs.titles=true},
    volume:async x=>{calls.push(x.to);if(x.to==='mute'){if(vol.volume){before=vol.volume;vol.volume=0}else vol.volume=before}else vol.volume+=x.to==='up'?1:-1;return {...vol}},
    musicApps:async()=>({apps:[{id:'a.radio',name:'FM Radio',player:false},{id:'b.vlc',name:'VLC',player:true},{id:'c.calc',name:'Agenda',player:false}]})},
   Updates:{check:async()=>{calls.push('check');if(upd.fail)throw Error(upd.fail);return upd.check},progress:async()=>({percent:40}),download:async()=>{calls.push('download');await new Promise(r=>setTimeout(r,700));if(upd.bad)throw Error('BAD')},install:async()=>{calls.push('install');if(!upd.allow)throw Error('ALLOW')}}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 await p.goto('http://localhost/index.html');await p.waitForSelector('#liveScan',{state:'attached'});await p.waitForTimeout(300);await p.evaluate(()=>openTab(0))
 const calls=()=>p.evaluate(()=>calls.splice(0)),bar=()=>p.evaluate(()=>$('volBar').firstChild.style.width),poll=()=>p.evaluate(()=>pollMusic())
 // Volume: level, louder, softer, silence and back, and the knob of the car itself.
 a.equal(await bar(),'30%');await p.click('#volUp');a.equal(await bar(),'33%');await p.click('#volDown');await p.click('#volMute');a.equal(await bar(),'0%');a.equal(await p.getAttribute('#volMute','data-off'),'true');await p.click('#volMute');a.equal(await bar(),'30%')
 a.deepEqual(await calls(),['up','down','mute','mute']);await p.evaluate(()=>{vol.volume=20});await poll();a.equal(await bar(),'50%');a.equal(await p.getAttribute('#volUp','aria-label'),'Harder')
 a.match(await p.innerText('#musicInfo'),/Muziek\s+Tik om Spotify te openen/);await p.click('#musicInfo');a.deepEqual(await calls(),['open '])
 // Own app. Without access its name is shown, never an old Spotify title.
 await p.evaluate(()=>openTab(6));a.deepEqual(await p.evaluate(()=>[...$('musicApp').options].map(o=>o.text)),['Spotify','♪ VLC','Agenda','FM Radio'])
 await p.selectOption('#musicApp','a.radio');await p.evaluate(()=>{songs.track='Oud nummer';openTab(0)});await poll();a.match(await p.innerText('#musicInfo'),/^FM Radio\s+Tik om FM Radio te openen$/);await p.click('#musicInfo');a.deepEqual(await calls(),['open a.radio'])
 await p.evaluate(()=>{openTab(6);$('musicTitles').click()});a.deepEqual(await calls(),['access']);await p.evaluate(()=>{Object.assign(songs,{track:'NPO Radio 2',artist:'',app:'FM Radio'});openTab(0)});await poll();a.match(await p.innerText('#musicInfo'),/^NPO Radio 2\s+FM Radio$/)
 if(shots)for(const [w,h] of [[412,892],[1024,600],[800,480]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(200);await p.screenshot({path:shots+'/music'+w+'.png'})}
 // Every look and size: all buttons inside the card and large enough.
 for(const [w,h] of [[320,640],[412,892],[800,480],[1024,600],[1280,720]]){await p.setViewportSize({width:w,height:h})
  for(const s of ['modern','eighties','future','classic']){const bad=await p.evaluate(s=>{homePrefs.style=s;applySkin();const c=$('music').getBoundingClientRect();return [...document.querySelectorAll('#music button')].filter(e=>{const r=e.getBoundingClientRect();return r.left<c.left-1||r.right>c.right+1||r.top<c.top-1||r.bottom>c.bottom+1||r.height<31||r.width<36}).map(e=>e.id).concat(document.documentElement.scrollWidth>innerWidth?'wide':[])},s);a.deepEqual(bad,[],s+w)}}
 await p.evaluate(()=>{homePrefs.style='modern';applySkin()});await p.setViewportSize({width:412,height:892})
 await p.evaluate(()=>{vol.fixed=true});await poll();a.ok(await p.isHidden('#volume'));await p.evaluate(()=>{vol.fixed=false;openTab(6);$('volShow').click();openTab(0)});await poll();a.ok(await p.isHidden('#volume'))
 // Updates: nothing happens before the explanation is confirmed.
 await p.evaluate(()=>openTab(3));await calls();await p.click('#updateFind');a.match(await p.innerText('#updateCard'),/één keer online naar GitHub/);a.deepEqual(await calls(),[]);if(shots)await p.locator('#updateCard').screenshot({path:shots+'/update.png'})
 await p.click('#updateNo');a.ok(await p.isHidden('#updateText'));a.deepEqual(await calls(),[])
 await p.click('#updateFind');await p.click('#updateYes');await p.waitForFunction(()=>/Versie 1\.0\.0-beta\.9 is er \(6 MB\)/.test($('updateText').textContent));a.deepEqual(await calls(),['check'])
 await p.evaluate(()=>{upd.allow=false});await p.click('#updateYes');await p.waitForFunction(()=>/40 %/.test($('updateText').textContent));await p.waitForFunction(()=>/Sta in Android/.test($('updateText').textContent));a.deepEqual(await calls(),['download','install'])
 // Allowed after all: no second download.
 await p.evaluate(()=>{upd.allow=true});await p.click('#updateYes');await p.waitForFunction(()=>/Versie/.test($('updateText').textContent));a.deepEqual(await calls(),['install'])
 for(const [set,text] of [[{check:{}},/nieuwste versie/],[{fail:'OFFLINE'},/lukte niet/]]){await p.evaluate(()=>{if(!$('updateNo').hidden)$('updateNo').click()});await p.evaluate(x=>Object.assign(upd,x),set);await p.click('#updateFind');await p.click('#updateYes');await p.waitForFunction(r=>new RegExp(r).test($('updateText').textContent),text.source)}
 await p.evaluate(()=>{Object.assign(upd,{fail:'',bad:true,check:{version:'1.0.0-beta.9',size:6e6}});$('updateFind').click();$('updateYes').click()});await p.waitForFunction(()=>/Versie/.test($('updateText').textContent));await p.click('#updateYes');await p.waitForFunction(()=>/klopt niet/.test($('updateText').textContent));a.ok(!(await calls()).includes('install'))
 // Cells: measured by itself, and a wrong own choice gets a hint.
 a.match(await p.evaluate(()=>$('cells').selectedOptions[0].text),/Automatisch · 88/);await p.evaluate(()=>{pack.counted=80;render()});a.match(await p.evaluate(()=>$('cells').selectedOptions[0].text),/Automatisch · 80/);a.equal(await p.evaluate(()=>pack.count),80)
 a.deepEqual(await p.evaluate(()=>[localStorage.cells,localStorage.cellsAuto]),[null,'80'].map(x=>x??undefined))
 await p.selectOption('#cells','88');await p.evaluate(()=>{pack.counted=80;render()});a.match(await p.innerText('#cellsHint'),/80/);await p.click('#cellsHint');a.equal(await p.evaluate(()=>pack.count),80);a.ok(await p.isHidden('#cellsHint'))
 await p.evaluate(()=>{openTab(1);const t=performance.now();for(let m=1;m<=12;m++)for(const k of [1,2,3,4])pack.frame('6E'+k+m.toString(16).padStart(2,'0').toUpperCase()+(k===1?'003D3D':'3D3D01')+(m===11&&k===3?'0150':'0169')+'0169',t);drawBattery(true)})
 a.equal(await p.evaluate(()=>[...$('modules').children].filter(x=>!x.hidden).length),10);a.match(await p.innerText('#batCells'),/77 \(11-E\)/);a.equal(await p.innerText('#sensorCount'),'60 van 60 sensoren gelezen')
 if(shots)await p.screenshot({path:shots+'/cells80.png',fullPage:true})
 // End of charging, then silence.
 const news=await p.evaluate(()=>{const t=performance.now();pack.put('soc',99.5,t);pack.put('ac',true,t);lastFrame=t;const a=chargeNews(t);const keep=[a];chargedAt.soc=60;keep.push(chargeNews(t));pack.put('gear','D',t);pack.put('ac',false,t);keep.push(chargeNews(t));return keep})
 a.match(news[0],/^Laden klaar om \d\d:\d\d$/);a.match(news[1]??'',/^Laden (klaar|gestopt) om/);a.equal(news[2],null)
 a.deepEqual(errors,[]);a.deepEqual(net,[]);console.log('PASS music, volume, own app, updates only after confirmation, cells, end of charging')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
