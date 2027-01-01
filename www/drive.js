'use strict'
// Trips, charging sessions, monthly capacity, warnings, automatic connection and backup. Everything stays on this device.
const record={trips:[],charges:[],health:[],trip:null,charge:null,price:null,recent:[],goal:null}
const numeric=x=>typeof x==='number'&&Number.isFinite(x)
function cleanRecord(x){
 // The power curve: pairs of numbers only.
 const curve=r=>{if(r?.p)r.p=Array.isArray(r.p)?r.p.filter(q=>Array.isArray(q)&&q.length===2&&q.every(numeric)).slice(-700):[];return r}
 const row=(r,keys)=>r&&typeof r==='object'&&keys.every(k=>numeric(r[k]))
 return {trips:(Array.isArray(x?.trips)?x.trips:[]).filter(r=>row(r,['at','end','km','kWh','regen'])).slice(-500),charges:(Array.isArray(x?.charges)?x.charges:[]).filter(r=>row(r,['at','end','kWh'])).slice(-500).map(curve),
  health:(Array.isArray(x?.health)?x.health:[]).filter(r=>row(r,['Ah'])&&/^\d{4}-\d\d$/.test(r.m)).slice(-120),trip:row(x?.trip,['at','end','km','kWh','regen'])?x.trip:null,charge:row(x?.charge,['at','end','kWh'])?curve(x.charge):null,price:numeric(x?.price)&&x.price>=0?x.price:null,
  recent:(Array.isArray(x?.recent)?x.recent:[]).filter(r=>Array.isArray(r)&&r.length===2&&r.every(numeric)&&r[0]>=0).slice(-60),
  goal:row(x?.goal,['km','done','at'])&&x.goal.km>0&&x.goal.km<2000?{km:x.goal.km,done:Math.max(0,x.goal.done),at:x.goal.at,odo:numeric(x.goal.odo)?x.goal.odo:null}:null}
}
try{Object.assign(record,cleanRecord(JSON.parse(localStorage.record||'{}')))}catch{}
const saveRecord=()=>{try{localStorage.record=JSON.stringify(record)}catch{}}
const pauseTrip=15*60000,pauseCharge=15*60000
let seenPack=null,seen={km:0,energy:0,regen:0,charge:0},savedAt=0
/** Adds what the current connection measured since the previous call. Works across reconnects. */
function follow(p,now,soc,rec=record,cap=0){
 if(seenPack!==p){seenPack=p;seen={km:0,energy:0,regen:0,charge:0}}
 const d={};for(const k in seen){d[k]=Math.max(k==='energy'?-1e9:0,p[k]-seen[k]);seen[k]=p[k]}
 if(rec.trip&&now-rec.trip.end>pauseTrip){if(rec.trip.km>=.3)rec.trips.push(rec.trip);rec.trip=null;rec.trips.splice(0,rec.trips.length-500);rec.changed=true}
 // Charged while the app was closed or cut off: the rise of the battery level tells how much was missed. Marked as an estimate.
 const missed=x=>{const rise=soc-x.soc1;if(cap>0&&x.soc1!=null&&rise>=1&&now-x.end<14*3600000){x.kWh+=rise*cap/100;x.soc1=soc;x.est=true;rec.changed=true}}
 if(rec.charge&&now-rec.charge.end>pauseCharge&&(soc!=null||now-rec.charge.end>14*3600000||!(cap>0))){
  missed(rec.charge)
  delete rec.charges[rec.charges.length-1]?.p;if(rec.charge.kWh>=.1)rec.charges.push(rec.charge);rec.charge=null;rec.charges.splice(0,rec.charges.length-500);rec.changed=true}
 if(d.km>0){const x=rec.trip||(rec.trip={at:now,end:now,km:0,kWh:0,regen:0,soc0:soc??null,soc1:null});x.end=now;x.km+=d.km;x.kWh+=d.energy;x.regen+=d.regen;x.soc0??=soc??null;x.soc1=soc??x.soc1}
 else if(rec.trip&&d.energy)rec.trip.kWh+=d.energy
 if(d.km>0||d.energy)addRecent(rec,d.km,d.energy)
 if(rec.goal)rec.goal.done+=d.km
 if(d.charge>0&&rec.charge&&cap>0&&now-rec.charge.end>60000){if(soc==null){seen.charge-=d.charge;return}missed(rec.charge)}
 if(d.charge>0){const x=rec.charge||(rec.charge={at:now,end:now,kWh:0,soc0:soc??null,soc1:null});x.end=now;x.kWh+=d.charge;x.soc0??=soc??null;x.soc1=soc??x.soc1}
}
/** The last five kilometres in pieces of 100 metres, kept after the car is switched off. Heating at a standstill counts as well. */
function addRecent(rec,km,kWh){
 const l=rec.recent=Array.isArray(rec.recent)?rec.recent:[];let x=l[l.length-1]
 if(!x||x[0]>=.1)l.push(x=[0,0])
 x[0]+=km;x[1]+=kWh
 let sum=l.reduce((s,y)=>s+y[0],0);while(l.length>1&&sum-l[0][0]>=5)sum-=l.shift()[0]
}
/** Usage over those kilometres; nothing when there is too little to say something. */
function recentUsage(rec=record){
 let km=0,kWh=0;for(const x of rec.recent||[]){km+=x[0];kWh+=x[1]}
 return km>=.5?100*kWh/km:null
}
/** A distance somebody typed in: what is left of it. The odometer covers what was driven without a connection. */
function goalLeft(rec,odo,now){
 const g=rec.goal;if(!g)return 0
 if(odo>0){if(g.odo==null)g.odo=odo-Math.floor(g.done);else g.done=Math.max(g.done,odo-g.odo-1)}
 const left=g.km-g.done
 // Arrived, or from another day.
 if(left<=0||now-g.at>24*3600000){rec.goal=null;rec.changed=true;return 0}
 return left
}
/** Usage over the last 100 km of saved trips: a steadier basis than the current trip alone. */
function ownUsage(rec=record){
 let km=0,kWh=0
 for(const x of [...rec.trips,...(rec.trip?[rec.trip]:[])].reverse()){km+=x.km;kWh+=x.kWh;if(km>=100)break}
 return km>=10&&kWh>0?100*kWh/km:null
}
/** Hours to full at the present power, with a little extra for the slower end. */
const hoursToFull=(soc,cap,kW)=>kW>.3&&soc<100?(100-soc)/100*cap/kW+(soc<95?.25:.1):null
const clockAt=ms=>new Date(ms).toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit',hour12:false})
const money=kWh=>record.price==null?'':' · € '+(kWh*record.price).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2})
const noticeOff={};let auxLow=0
// One dismissable notice at a time. The parking brake always goes first and is handled elsewhere.
function notice(t,g){
 const aux=pack.v.aux,ts=[];for(let i=0;i<pack.count*.75;i++){const x=g('t'+i);if(x!=null)ts.push(x)}
 if(aux&&aux.x<11.9&&elm&&g('gear')){if(!auxLow)auxLow=aux.t}else if(aux&&aux.x>=12)auxLow=0
 const mid=ts.length>20?ts.sort((a,b)=>a-b)[Math.floor(ts.length/2)]:null
 const found=auxLow&&aux.t>auxLow&&aux.x<11.9?['auxLow','auxDo',' · '+techNumber(aux.x)+' V']:mid>=45?['hot','hotDo',' · '+Math.round(heat(mid))+' '+heatUnit()]:mid!=null&&mid<=0?['cold','coldDo',' · '+Math.round(heat(mid))+' '+heatUnit()]:null
 return found&&!noticeOff[found[0]]?found:null
}
let driveSecond=0
function trackDrive(t){
 const now=Date.now(),g=k=>pack.get(k,t)
 follow(pack,now,g('soc'),record,+$('capacity').value)
 if(t-driveSecond<1000)return
 driveSecond=t
 const ah=liveTech.channels.Ah?.x,m=new Date(now).toISOString().slice(0,7)
 if(numeric(ah)&&liveTech.online&&record.health[record.health.length-1]?.m!==m){record.health.push({m,Ah:ah});record.changed=true}
 if(record.changed||now-savedAt>10000){delete record.changed;savedAt=now;saveRecord()}
 const dim=homePrefs.night==='on'||(homePrefs.night==='auto'&&g('low'));document.body.classList.toggle('dim',!!dim);applySkin()
 sleepCheck(t)
 if(tab===4)drawTrips()
 if(tab===6)drawSpeedInfo(g)
}
let tripsShape=''
function drawTrips(){
 const u=x=>x.km>0?techNumber(+usage(100*x.kWh/x.km).toFixed(1)):'—',day=ms=>new Date(ms).toLocaleDateString(locale,{day:'numeric',month:'short'})
 const month=new Date();month.setDate(1);month.setHours(0,0,0,0)
 const all=[...record.trips,...(record.trip?[record.trip]:[])],mine=all.filter(x=>x.at>=+month),sum=(l,k)=>l.reduce((s,x)=>s+x[k],0),loads=[...record.charges,...(record.charge?[record.charge]:[])]
 const shape=JSON.stringify([homePrefs.distance,record.trip,record.charge,record.trips.length,record.charges.length,record.price,locale]);if(shape===tripsShape)return;tripsShape=shape
 const box=(root,title,big,small)=>{const e=element(root,'div');element(e,'small',title);element(e,'b',big);element(e,'span',small)}
 const top=$('tripTop');top.replaceChildren();const c=record.trip
 box(top,xt('current'),(c?techNumber(+dist(c.km).toFixed(1)):'—')+' '+distUnit(),c?u(c)+' '+usageUnit()+' · '+techNumber(+c.regen.toFixed(2))+' kWh '+xt('regained')+money(c.kWh):'')
 const km=sum(mine,'km'),kWh=sum(mine,'kWh');box(top,xt('month'),techNumber(+dist(km).toFixed(0))+' '+distUnit(),mine.length?u({km,kWh})+' '+usageUnit()+' · '+techNumber(+kWh.toFixed(1))+' kWh'+money(kWh):'')
 const list=(id,rows,empty,line)=>{const root=$(id);root.replaceChildren();if(!rows.length){element(root,'p',xt(empty));return}for(const x of rows.slice(-40).reverse()){const e=element(root,'div');element(e,'b',day(x.at)+' '+clockAt(x.at));const [a,b]=line(x);element(e,'span',a);element(e,'small',b)}}
 const socs=x=>x.soc0!=null&&x.soc1!=null?' · '+Math.round(x.soc0)+' → '+Math.round(x.soc1)+' %':''
 list('tripList',record.trips,'noTrips',x=>[techNumber(+dist(x.km).toFixed(1))+' '+distUnit()+' · '+u(x)+' '+usageUnit(),techNumber(+x.kWh.toFixed(2))+' kWh'+socs(x)+money(x.kWh)])
 list('chargeList',loads,'noCharges',x=>[techNumber(+x.kWh.toFixed(2))+' kWh'+(x.est?' ('+xt('estimate')+')':'')+money(x.kWh),clockAt(x.at)+' – '+clockAt(x.end)+socs(x)])
 // Usage of the last trips as bars.
 const bars=record.trips.filter(x=>x.km>=1).slice(-20),most=Math.max(...bars.map(x=>100*x.kWh/x.km),1);$('tripBars').innerHTML=bars.map(x=>'<i style="height:'+Math.max(4,70*Math.max(0,100*x.kWh/x.km)/most).toFixed(0)+'px" title="'+u(x)+'"></i>').join('')
}
function drawSpeedInfo(g){
 const dash=g('cluster'),wheel=g('speed');$('speedNow').textContent=xt('dashSignal')+': '+(dash==null?xt('notSeen'):Math.round(dist(dash))+' '+speedUnit())+' · '+xt('wheelSignal')+': '+(wheel==null?'—':dist(wheel).toFixed(1)+' '+speedUnit())
 $('speedFix').textContent=(homePrefs.speedFix>0?'+':'')+homePrefs.speedFix+' '+speedUnit()
}
// ---- Connecting by itself
let released=false,autoRun=0,lastData=0
let mine=null
try{const x=JSON.parse(localStorage.adapter||'null');if(x&&typeof x.id==='string')mine=x}catch{}
function rememberAdapter(){if(!target||mine?.id===target.id&&mine.ble===target.ble&&!mine.wifi===!wifi)return;const o=[...$('devices').options].find(x=>x.value===target.id);mine={id:target.id,ble:target.ble,wifi:!!wifi,name:o?.textContent||target.id};try{localStorage.adapter=JSON.stringify(mine)}catch{};translateDrive()}
async function autoConnect(){
 if(!mine||!haveRadio()||target||autoRun)return
 const n=++autoRun;released=false
 try{
  // A remembered WiFi adapter has a fixed address; there is nothing to scan for, so connect straight to it.
  if(mine.wifi){
   if(!wifiRadio){if(autoRun===n)autoRun=0;return}
   wifi=true;ble=false
   $('devices').replaceChildren(new Option(mine.name,mine.id));$('devices').value=mine.id;startRadio();return
  }
  for(let attempt=0;attempt<8&&!target&&!released;attempt++){
   status(xt('searchingMine'))
   try{
    await radio.search({ble:mine.ble})
    for(let i=0;i<30&&!target&&!released;i++){
     const o=await radio.poll()
     if(o.devices[mine.id]!=null){wifi=false;ble=mine.ble;$('devices').replaceChildren(new Option(mine.name,mine.id));$('devices').value=mine.id;startRadio();return}
     if(o.state!=='scan')break
     await delay(400)
    }
   }catch{}
   if(!target&&!released)await delay(15000)
  }
  if(!target&&!released)status(xt('notFound'))
 }finally{if(autoRun===n)autoRun=0}
}
// The phone froze the app for a long time while connected. Let the adapter go; with the screen on, look for it again.
async function wokeUp(){await stopRadio();status([chargeNews(performance.now()),xt('asleep')].filter(Boolean).join(' · '));comeBack()}
async function releaseRadio(){released=true;autoRun=0;await stopRadio();status(xt('released'))}
// A sleeping car: stop asking, so adapter, 12V battery and other devices are left alone.
function sleepCheck(t){
 if(!target){lastData=0;return}
 if(!lastData||lastFrame>lastData)lastData=Math.max(t-1,lastFrame)
 if(!elm?.hold&&t-lastData>600000){lastData=0;const news=chargeNews(t);stopRadio().then(()=>status([news,xt('asleep')].filter(Boolean).join(' · ')))}
}
async function drawAuto(set){
 const has=!!device?.autostart;$('autoRadio').hidden=!has
 if(has)try{const s=await device.autostart(set||{});$('autoBoot').checked=s.boot;$('autoWake').checked=s.wake;$('autoAllow').hidden=!(s.boot||s.wake)||s.allowed}catch{$('autoRadio').hidden=true}
}
let comeBack=()=>{}
function setupDrive(){
 setupUnits();$('matchIcon').checked=!!homePrefs.matchIcon;$('matchIcon').onchange=()=>{homePrefs.matchIcon=$('matchIcon').checked;saveHome()};$('iconCard').hidden=!device?.icon
 homePrefs.speedFix=Math.max(-10,Math.min(15,Math.round(+homePrefs.speedFix||0)));homePrefs.night=['on','auto'].includes(homePrefs.night)?homePrefs.night:'off'
 const step=d=>()=>{homePrefs.speedFix=Math.max(-10,Math.min(15,homePrefs.speedFix+d));saveHome();drawSpeedInfo(k=>pack.get(k,performance.now()))}
 $('speedLess').onclick=step(-1);$('speedMore').onclick=step(1)
 $('night').onchange=()=>{homePrefs.night=$('night').value;saveHome()}
 $('price').value=record.price??'';$('price').onchange=()=>{const x=parseFloat(String($('price').value).replace(',','.'));record.price=numeric(x)&&x>=0&&x<10?x:null;saveRecord();drawTrips()}
 let armed=0;$('clearHistory').onclick=()=>{if(Date.now()-armed>5000){armed=Date.now();$('clearHistory').textContent=xt('sure');setTimeout(translateDrive,5000);return}armed=0;Object.assign(record,{trips:[],charges:[],trip:null,charge:null});saveRecord();clearMinutes();translateDrive()}
 homePrefs.auto=homePrefs.auto!==false;$('autoConnect').checked=homePrefs.auto;$('autoConnect').onchange=()=>{homePrefs.auto=$('autoConnect').checked;saveHome()}
 $('autoBoot').onchange=()=>drawAuto({boot:$('autoBoot').checked});$('autoWake').onchange=()=>drawAuto({wake:$('autoWake').checked})
 for(const id of ['autoOverlay'])$(id).onclick=()=>{navDevice?.barAccess().catch(()=>{})}
 for(const id of ['autoAppInfo','barAppInfo'])$(id).onclick=()=>{device?.appInfo().catch(()=>{})}
 $('releaseBtn').onclick=releaseRadio;$('mineBtn').onclick=()=>{released=false;autoConnect()}
 // WiFi controls only appear when the WiFi transport is present; otherwise the row stays hidden.
 if(wifiRadio){$('wifiRow').hidden=false;const last=mine?.wifi?mine.id:localStorage.wifiHost;if(last)$('wifiHost').value=last;$('wifiHost').onchange=()=>{try{localStorage.wifiHost=$('wifiHost').value.trim()}catch{}}}
 $('backupSave').onclick=async()=>{try{await shareText('TripletDash-backup',JSON.stringify({app:'tripletdash',version:1,record,home:homePrefs,places,capacity:localStorage.capacity!=null?$('capacity').value:null,cells:String(cellCount())}))}catch{$('backupStatus').textContent=st('failed')}}
 $('backupLoad').onclick=()=>$('backupFile').click()
 $('backupFile').onchange=async()=>{try{restoreBackup(JSON.parse(await $('backupFile').files[0].text()));$('backupStatus').textContent=xt('backupDone')}catch{$('backupStatus').textContent=xt('backupBad')}$('backupFile').value=''}
 const chrome=+(navigator.userAgent.match(/Chrome\/(\d+)/)||[])[1];$('oldView').hidden=!(chrome<84)
 $('licenses').ontoggle=()=>{if($('licenses').open&&!$('licenseText').textContent)fetch('licenses.txt').then(r=>r.text()).then(x=>{$('licenseText').textContent=x})}
 // The icon changes when the app is left and no car is connected: Android may close the app while doing so.
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!target&&!autoRun&&device?.icon)device.icon({name:iconName()}).catch(()=>{})})
 // Back on screen, or the radio woke up.
 comeBack=()=>{if(!document.hidden&&homePrefs.auto&&!released&&!target)autoConnect();drawAuto()}
 document.addEventListener('visibilitychange',comeBack);drawAuto();if(homePrefs.auto)setTimeout(comeBack,800)
}
const iconName=()=>!homePrefs.matchIcon?'std':homePrefs.style==='modern'?homePrefs.skin:homePrefs.style
function restoreBackup(x){
 // Copies from before the new name stay valid.
 if(!['tripletdash','imiev-connect'].includes(x?.app)||x.version!==1)throw Error('INVALID')
 Object.assign(record,cleanRecord(x.record));saveRecord()
 // Only known settings with the right type are taken over.
 for(const k of Object.keys(homePrefs))if(k!=='show'&&typeof x.home?.[k]===typeof homePrefs[k])homePrefs[k]=x.home[k]
 for(const k of Object.keys(parts))if(typeof x.home?.show?.[k]==='boolean')homePrefs.show[k]=x.home.show[k]
 for(const k of ['home','work']){const q=x.places?.[k];if(q&&typeof q.name==='string'&&Math.abs(+q.lat)<=90&&Math.abs(+q.lon)<=180)places[k]={name:q.name.slice(0,200),lat:String(+q.lat),lon:String(+q.lon)}}
 savePlaces();saveHome();if(+x.capacity>=5&&+x.capacity<=100){$('capacity').value=+x.capacity;$('capacity').onchange()}
 for(const k of Object.keys(parts))$('show-'+k).checked=homePrefs.show[k]
 $('price').value=record.price??'';$('matchIcon').checked=homePrefs.matchIcon;drawPaint();applySkin();applyParts();refreshUnits();translateCharge()
}
// The app carries a copy of the version before this one. Switching needs no internet and keeps all data.
function drawVersion(){
 const v=window.versions,button=$('versionOld'),can=!!v?.before&&!v.old;$('versionCard').hidden=!can
 if(!can)return
 button.textContent=xt('versionUse')+' · '+v.before
 button.onclick=async()=>{
  try{localStorage.versionTexts=JSON.stringify({old:xt('versionOld'),back:xt('versionBack')})}catch{}
  button.disabled=true;saveRecord();await stopRadio().catch(()=>{});v.go(true)
 }
}
function translateDrive(){
 drawUnits()
 for(const e of document.querySelectorAll('[data-x]'))e.textContent=xt(e.dataset.x)
 $('night').replaceChildren(...[['off','nightOff'],['on','nightOn'],['auto','nightAuto']].map(([v,k])=>new Option(xt(k),v)));$('night').value=homePrefs.night
 drawDongle();translateCharge();$('firstHelp').hidden=!!mine;$('mineBtn').hidden=!mine;$('mineBtn').textContent=xt('connectNow')+(mine?' · '+mine.name.split(' · ')[0]:'')
 drawVersion();translateUpdates();drawPace();$('mailLog').hidden=!mailAddress;tripsShape='';drawTrips();drawBattery(true)
}
if(typeof module!=='undefined')module.exports={goalLeft,recentUsage,follow,ownUsage,hoursToFull,cleanRecord}
