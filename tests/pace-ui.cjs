'use strict'
// Speed test with a simulated adapter: question for an unknown one, steps, report, memory, slowing down later, test again.
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS
const fake=()=>{
 // An ELM327 in the page. limit: overflows in the quick groups when commands follow faster than this (ms).
 const hz={373:10,215:20,418:20,374:100,384:100,412:100,286:100,298:100,346:20,697:100,231:20,'3A4':100,424:50,236:10},data={373:'B6B67D510D780016',215:'0000BFDFC0590000',418:'50000000000000',374:'B0B00000453DB400',286:'0000003800000000',298:'494F3D510000321A',236:'1000000000000000',231:'0000000002000000',346:'3A97572000000095',697:'0000000172000100',412:'FE00012796002106'}
 const f=window.fake={limit:0,narrow:false,drop:0,stn:false,sent:0,opens:0,devices:{'AA:BB:CC:00:00:01':'Dongle een','AA:BB:CC:00:00:02':'Dongle twee'}}
 let state='idle',out='',filter=0x7ff,mask=0x7ff,mon=0,prompt=0,fast=false,last={},scanning=0
 const say=(s,wait=8)=>setTimeout(()=>{out+=s;if(s.includes('>'))prompt=performance.now()},wait)
 setInterval(()=>{if(!mon)return;const t=performance.now();for(const id in hz)if((parseInt(id,16)&mask)===(filter&mask)&&t-(last[id]||0)>=hz[id]){last[id]=t;out+=id+data[id]+'\r'}},8)
 return {search:async()=>{state='select'},stop:async()=>{state='idle';mon=0;out=''},open:async()=>{f.opens++;state='ready';out='';mon=0;prompt=performance.now()},
  poll:async()=>{if(f.drop){f.drop=0;state='error';return {state:'error',detail:'EOF',devices:{},data:'',busy:false}}const data=out;out='';return {state,devices:f.devices,detail:'RFCOMM SPP',data,busy:false}},
  send:async({cmd:c})=>{f.sent++;fast=performance.now()-prompt<f.limit
   if(c===' '){mon=0;return say('STOPPED\r\r>')}
   if(c==='STM'){filter=mask=0;mon=1;return}
   if(c==='ATMA'){if(f.narrow&&mask===0x080){const at=mon=performance.now();return setTimeout(()=>{if(mon===at){mon=0;out+='BUFFER FULL\r\r>'}},700)}if(fast&&[0x012,0x200].includes(filter))return say('BUFFER FULL\r\r>');mon=1;return}
   if(c.startsWith('ATCRA')){filter=parseInt(c.slice(5),16);mask=0x7ff}if(c.startsWith('ATCM'))mask=parseInt(c.slice(4),16);if(c.startsWith('ATCF'))filter=parseInt(c.slice(4),16)
   say((c==='STI'?f.stn?'STN1155 v5':'?':c==='ATRV'?'12.6V':c==='ATZ'||c==='ATI'?'ELM327 v1.5':'OK')+'\r\r>')}}
}
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const c=await b.newContext({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[]
 await c.addInitScript('window.Capacitor={Plugins:{Radio:('+fake+')(),CarScreen:{music:async()=>({}),awake:async()=>{},share:async x=>({name:x.name})}}}')
 await c.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 const open=async(set={})=>{const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://localhost/index.html');await p.waitForSelector('#liveScan',{state:'attached'});await p.evaluate(x=>{Object.assign(fake,x);Object.assign(paceTimes,{step:1600,check:1800,most:9000,back:8000});homePrefs.auto=false},set);return p}
 const connect=(p,id)=>p.evaluate(async id=>{ble=false;$('devices').replaceChildren(new Option('Dongle '+id.slice(-1)+' · '+id,id));startRadio()},id)
 const A='AA:BB:CC:00:00:01',B='AA:BB:CC:00:00:02',entry=(p,id=A)=>p.evaluate(id=>JSON.parse(localStorage.adapterSpeeds||'{}')['spp:'+id],id),finish=p=>p.waitForSelector('#paceOk',{timeout:60000})
 // Unknown adapter: question, nothing starts by itself, “later” is respected for this session.
 let p=await open({limit:25});await connect(p,A);await p.waitForSelector('#paceGo',{timeout:20000});a.match(await p.innerText('#paceBox'),/Nieuwe dongle gevonden/);if(shots)await p.screenshot({path:shots+'/pace1.png'})
 await p.click('#paceLater');await p.waitForTimeout(4500);a.ok(await p.isHidden('#pacePop'));a.equal((await entry(p))?.tested,undefined)
 // Next start: asked again. This one overflows when hurried, so a step with rest in between has to win.
 await p.close();p=await open({limit:25});await connect(p,A);await p.click('#paceGo',{timeout:20000});await p.waitForFunction(()=>/Stap [23] van 7/.test($('paceBox').innerText),null,{timeout:20000});if(shots)await p.screenshot({path:shots+'/pace2.png'})
 a.ok(await p.evaluate(()=>$('liveScan').disabled));await finish(p);const one=await entry(p);a.equal(one.step,4,JSON.stringify(one));a.equal(one.list.at(-1).ok,false);a.match(await p.innerText('#paceBox'),/Snelheid 4 van 7[\s\S]*elke \d/);if(shots)await p.screenshot({path:shots+'/pace3.png'})
 await p.click('#paceOk');a.equal(await p.evaluate(()=>Elm.level),4);await p.evaluate(()=>openTab(3));a.match(await p.innerText('#paceCard'),/Snelheid 4 van 7/)
 const log=await p.evaluate(()=>supportLog());a.match(log,/step 4/);a.doesNotMatch(log,/AA:BB:CC/)
 // Known after a restart: no question, same speed.
 await p.close();p=await open({limit:25});await connect(p,A);await p.waitForFunction(()=>elm?.ready&&pack.v.cluster,null,{timeout:20000});await p.waitForTimeout(5000);a.ok(await p.isHidden('#pacePop'));a.equal(await p.evaluate(()=>Elm.level),4)
 // It gets worse later: one step back in the background, remembered, still no question.
 await p.evaluate(()=>{fake.limit=60});await p.waitForFunction(()=>Elm.level===3,null,{timeout:15000});await p.waitForTimeout(1500);a.equal(await p.evaluate(()=>Elm.level),3);a.equal((await entry(p)).step,3);a.equal((await entry(p)).from,4);await p.evaluate(()=>openTab(3));a.match(await p.innerText('#paceCard'),/teruggezet van 4 naar 3/);a.ok(await p.isHidden('#pacePop'))
 // Testing again without a question, through the button. The adapter is fine now.
 await p.evaluate(()=>{fake.limit=0;fake.narrow=true});await p.click('#dongleTest');await finish(p);const near=await entry(p);a.ok(await p.evaluate(()=>eventLog.some(x=>/SPEED ."step":7.*full/.test(x))&&!eventLog.some(x=>/SPEED check .*full/.test(x))));a.ok([5,6].includes(near.step)&&near.list.at(-1).step===7&&!near.list.at(-1).ok,JSON.stringify(near));await p.click('#paceOk')
 await p.evaluate(()=>{fake.narrow=false});await p.click('#dongleTest');await finish(p);const again=await entry(p);a.equal(again.step,7,JSON.stringify(again));if(shots)await p.screenshot({path:shots+'/pace7.png'});a.equal(again.from,undefined);await p.click('#paceOk')
 // Another adapter: its own question. Driving off ends the test, and a broken connection during it is survived.
 await connect(p,B);await p.waitForSelector('#paceGo',{timeout:20000});await p.click('#paceGo');await p.waitForFunction(()=>/Stap 2/.test($('paceBox').innerText),null,{timeout:20000});await p.evaluate(()=>{fake.drop=1});await finish(p);const two=await entry(p,B);a.equal(two.step,2,JSON.stringify(two));a.equal((await entry(p)).step,again.step);await p.click('#paceOk')
 await p.evaluate(()=>startPace());await p.waitForFunction(()=>paceTest.busy);await p.evaluate(()=>{const was=pack.get.bind(pack);pack.get=(k,t)=>k==='cluster'?20:was(k,t)});await p.waitForFunction(()=>!paceTest.busy&&$('pacePop').hidden,null,{timeout:5000});a.equal((await entry(p,B)).step,2);a.equal(await p.evaluate(()=>[Elm.level,Elm.testing].join()),'2,false')
 // An adapter that passes everything on by itself.
 await p.close();await (async()=>{const q=await open();await q.evaluate(()=>{delete localStorage.adapterSpeeds});await q.close()})();p=await open({stn:true});await connect(p,A);await p.click('#paceGo',{timeout:20000});await finish(p);a.equal((await entry(p)).stream,true);a.match(await p.innerText('#paceBox'),/berichten per seconde/)
 // Every language fits, also on a small and a wide screen.
 await p.evaluate(()=>{$('paceOk').click();paceStore[paceKey()]={step:5,from:6,speed:2,power:1.5,tested:Date.now(),name:'Dongle',list:[1,2,3,4,5,6,7].map(n=>({step:n,rate:n,ok:n<6}))}})
 for(const [w,h] of [[320,600],[800,480]]){await p.setViewportSize({width:w,height:h});const bad=await p.evaluate(()=>{const out=[];for(const l of Object.keys(languages)){$('lang').value=l;$('lang').dispatchEvent(new Event('change'));for(const s of [{ask:true},{at:2,of:7},{done:true},{failed:true}]){paceTest.state=s;drawPace();const x=$('paceBox');if(x.scrollWidth>x.clientWidth+1||x.getBoundingClientRect().bottom>innerHeight||/undefined|NaN|\{/.test(x.innerText))out.push(l+JSON.stringify(s))}}return out});a.deepEqual(bad,[],String(w))}
 a.deepEqual(errors,[]);console.log('PASS speed test: question once, steps, report, remembered, slows down by itself, again on request, other adapter, drives off')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
