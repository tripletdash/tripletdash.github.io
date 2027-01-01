'use strict'
// Finds the fastest reliable step for an adapter, remembers it on this device and goes back a step when problems show up later.
// The test only changes how fast the app asks the adapter. Nothing extra goes to the car.
const paceStore=(()=>{try{const x=JSON.parse(localStorage.adapterSpeeds||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return {}}})()
const savePaces=()=>{
 // Forty adapters is plenty; the oldest go first.
 const keys=Object.keys(paceStore);if(keys.length>40)for(const k of keys.sort((a,b)=>(paceStore[a].at||0)-(paceStore[b].at||0)).slice(0,keys.length-40))delete paceStore[k]
 try{localStorage.adapterSpeeds=JSON.stringify(paceStore)}catch{}
}
/** One measured step: fine as long as hardly anything is missed and the connection held. */
const stepFine=x=>!x.trouble&&x.all>=8&&x.lost<=Math.max(1,x.all*.08)
/** The fastest good step. When a slower one is practically as fast, that one: it leaves some room. */
function bestStep(list){
 const fine=list.filter(stepFine),top=Math.max(...fine.map(x=>x.rate))
 return fine.length?fine.find(x=>x.rate>=top*.97).step:null
}
// The same adapter is not equally fast with BLE and Classic, so each has its own entry.
const paceKey=()=>target?(target.ble?'ble:':'spp:')+target.id:null
const paceEntry=()=>paceStore[paceKey()]
const validStep=n=>Number.isInteger(n)&&n>=1&&n<paces.length
function loadPace(){
 const x=paceEntry();Elm.level=validStep(x?.step)?x.step:usualPace
 if(x?.stream===false)slow=true
}
if(typeof Elm!=='undefined')Elm.lowered=step=>{
 const k=paceKey();if(!k)return
 const x=paceStore[k]||(paceStore[k]={});x.from=x.from||step+1;x.step=step;x.at=Date.now();savePaces();drawPace()
}
/** An adapter that passes everything on by itself failed at that twice: read it in steps from now on. */
function streamFailed(){const k=paceKey();if(!k)return;const x=paceStore[k]||(paceStore[k]={});x.fails=(x.fails||0)+1;if(x.fails>=2)x.stream=false;savePaces()}
const paceTest={run:0,busy:false,wanted:0,later:new Set(),shape:'',state:null}
const paceNote=()=>{const x=paceEntry();return x?JSON.stringify({...x,name:undefined}):'not tested'}
// Ignition on and dash speed or wheel speed coming in. Charging alone does not say enough.
const paceReady=t=>!!elm&&elm.ready&&!elm.hold&&t-lastFrame<1500&&(pack.get('cluster',t)!=null||pack.get('speed',t)!=null)&&pack.get('V',t)!=null&&pack.mode(t)!=='Laden'
const standing=t=>!((pack.get('speed',t)??0)>=3||(pack.get('cluster',t)??0)>=3)
async function measureStep(step,ms,n){
 const mine=elm;Elm.level=step;mine.trouble=null;mine.testFrom=performance.now()
 const alive=()=>paceTest.run===n&&elm===mine&&!mine.failure
 for(const until=performance.now()+1500;performance.now()<until&&alive();)await delay(50)
 const from=performance.now();Object.assign(mine.looks,{power:0,speed:0,all:0,lost:0})
 // Slow steps need longer before they say anything.
 while((performance.now()-from<ms||mine.looks.all<12&&performance.now()-from<paceTimes.most)&&alive()&&!mine.trouble)await delay(50)
 const s=(performance.now()-from)/1000,l=mine.looks
 return {step,power:l.power/s,speed:l.speed/s,rate:(l.power+l.speed)/s,all:l.all,lost:l.lost,trouble:mine.trouble||(alive()?null:'connection')}
}
const paceTimes={step:7000,check:10000,most:25000,back:45000}
async function testPace(){
 if(paceTest.busy)return
 const n=++paceTest.run,key=paceKey(),list=[],name=mine?.id===target?.id?mine.name.split(' · ')[0]:''
 paceTest.busy=true;paceTest.wanted=0;Elm.testing=true
 const stop=()=>paceTest.run!==n||paceKey()!==key
 const show=x=>{if(!stop()){paceTest.state=x;drawPace()}}
 // After a broken connection the app connects again by itself. Wait for that.
 const back=async()=>{for(const until=performance.now()+paceTimes.back;performance.now()<until&&!stop();){if(paceReady(performance.now()))return true;await delay(200)}return false}
 const note=x=>{list.push(x);log('SPEED '+JSON.stringify({...x,rate:+x.rate.toFixed(2),power:+x.power.toFixed(2),speed:+x.speed.toFixed(2)}))}
 let done=null
 try{
  if(!await back())throw Error('silent')
  if(elm.stn){
   // Everything comes by itself. Only count how much, and whether it holds.
   show({at:1,of:1});const start={...counts},from=performance.now(),now=elm
   while(performance.now()-from<paceTimes.step&&!stop()&&elm===now)await delay(50)
   if(stop())return
   if(elm===now)done={stream:true,rate:Math.round(Object.keys(counts).reduce((s,k)=>s+counts[k]-(start[k]||0),0)/((performance.now()-from)/1000))}
   else if(!await back()||elm.stn)throw Error('connection')
  }
  if(!done){
   const top=paces.length-1
   // Slowly up. The very slowest step is only for adapters that already have trouble with the second.
   for(let step=2;step&&step<=top;step=stepFine(list[list.length-1])?step===1?0:step+1:list.length===1?1:0){
    show({at:Math.max(1,step-1),of:top,list});const x=await measureStep(step,paceTimes.step,n);if(stop())return
    note(x)
    if(x.trouble==='connection')Elm.level=Math.max(1,step-1)
    if(x.trouble==='connection'&&!await back())throw Error('connection')
   }
   // The choice has to hold a bit longer. If not: a step down and again.
   for(let step=bestStep(list);step;step--){
    show({at:top,of:top,list});const x=await measureStep(step,paceTimes.check,n);if(stop())return
    log('SPEED check '+JSON.stringify({step,lost:x.lost,all:x.all,trouble:x.trouble}))
    if(stepFine(x)){done={step,power:x.power,speed:x.speed,list:list.map(y=>({step:y.step,rate:+y.rate.toFixed(2),ok:stepFine(y)}))};break}
    Elm.level=Math.max(1,step-1);if(x.trouble==='connection'&&!await back())throw Error('connection')
   }
   if(!done)throw Error('unreliable')
  }
  paceStore[key]={...done,...(slow?{stream:false}:{}),name,tested:Date.now(),at:Date.now()};savePaces()
  if(done.step)Elm.level=done.step
  show({done:true})
 }catch(e){log('SPEED stopped '+(e?.message||e));show({failed:true})}
 finally{if(paceTest.run===n){Elm.testing=false;paceTest.busy=false;if(!done&&paceKey()===key)loadPaceStep();drawPace()}}
}
function stopPace(){if(!paceTest.busy)return;paceTest.run++;paceTest.busy=false;Elm.testing=false;paceTest.state=null;loadPaceStep();drawPace()}
const loadPaceStep=()=>{const x=paceEntry();Elm.level=validStep(x?.step)?x.step:usualPace}
// Looks a few times a second: is this an adapter we do not know yet, or was a test asked for?
function watchPace(t){
 if(paceTest.busy){
  if(!target||paceTest.key!==paceKey())return stopPace()
  // Driving off ends the test; attention belongs on the road.
  if(!standing(t)){paceTest.later.add(paceKey());stopPace()}
  return
 }
 if(paceTest.wanted&&t>paceTest.wanted)paceTest.wanted=0
 const key=paceKey();if(!key||!paceReady(t)||!standing(t)){paceTest.since=0;if(paceTest.state?.ask&&(!key||!standing(t))){paceTest.state=null;drawPace()}return}
 paceTest.since=paceTest.since||t
 if(t-paceTest.since<3000)return
 if(paceTest.wanted){paceTest.key=key;testPace();return}
 if(!paceStore[key]?.tested&&!paceTest.later.has(key)&&!paceTest.state&&!document.hidden){paceTest.state={ask:true};drawPace()}
}
function startPace(){paceTest.key=paceKey();paceTest.state={at:0,of:1};drawPace();testPace()}
function paceReport(root,x){
 const line=(tag,text,kind)=>{const e=element(root,tag,text);if(kind)e.className=kind;return e}
 const every=r=>xt('spEvery').replace('{n}',techNumber(+(1/r).toFixed(1)))
 if(x.stream)return line('p',xt('spStream').replace('{n}',x.rate))
 line('b',xt('spDone').replace('{n}',x.step).replace('{m}',paces.length-1),'Good')
 if(x.speed>0)line('div',tr('speed')+' · '+every(x.speed));if(x.power>0)line('div',tr('power')+' · '+every(x.power))
 if(x.list?.length){const top=Math.max(...x.list.filter(y=>y.ok).map(y=>y.rate)),bars=line('div','','paceBars');for(const y of x.list){const b=element(bars,'span');const i=element(b,'i');i.style.height=Math.max(4,Math.min(44,44*y.rate/top)).toFixed(0)+'px';b.className=(y.ok?'':'bad ')+(y.step===x.step?'on':'');element(b,'small',(y.ok?'':'✕ ')+y.step)}}
 if(x.from)line('small',xt('spLowered').replace('{n}',x.from).replace('{m}',x.step))
}
function drawPace(){
 const s=paceTest.state,pop=$('pacePop'),x=paceEntry()||paceStore[(mine?.ble?'ble:':'spp:')+mine?.id];if(!pop)return
 // On the connection page the last result stays readable.
 const card=$('paceCard');card.replaceChildren();card.hidden=!x?.tested&&!x?.from
 if(!card.hidden){if(x.step||x.stream)paceReport(card,x);if(x.tested)element(card,'small',(x.name?x.name+' · ':'')+new Date(x.tested).toLocaleDateString(locale,{day:'numeric',month:'short',year:'numeric'}))}
 const was=!pop.hidden;pop.hidden=!s;if(!s)return
 const box=$('paceBox');box.replaceChildren();const text=(tag,t)=>element(box,tag,t),row=()=>{const r=element(box,'div');r.className='navrow';return r}
 const button=(r,t,go,main)=>{const b=element(r,'button',t);if(main)b.className='primary';b.onclick=go;return b}
 if(s.ask){
  text('h3',xt('spNew'));text('p',xt('spAsk'));const r=row();button(r,xt('dongleTest'),startPace,true).id='paceGo';button(r,xt('spLater'),()=>{paceTest.later.add(paceKey());paceTest.state=null;drawPace()}).id='paceLater'
 }else if(s.done){
  text('h3',xt('dongleTest'));paceReport(box,x);if(!x.stream)text('small',xt('spFollow'));button(row(),'OK',()=>{paceTest.state=null;drawPace()},true).id='paceOk'
 }else if(s.failed){
  text('h3',xt('dongleTest'));text('p',xt('spStopped'));button(row(),'OK',()=>{paceTest.later.add(paceKey());paceTest.state=null;drawPace()},true).id='paceOk'
 }else{
  text('h3',xt('dongleTest'));text('p',xt('spBusy').replace('{n}',Math.max(1,s.at)).replace('{m}',Math.max(s.of,1)));const m=element(box,'progress');m.max=s.of;m.value=Math.max(0,s.at-.5)
  button(row(),tr('cancel'),()=>{paceTest.later.add(paceKey());stopPace()}).id='paceStop'
 }
 if(!was)box.querySelector('button')?.focus()
}
if(typeof module!=='undefined')module.exports={stepFine,bestStep}
