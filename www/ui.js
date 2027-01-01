'use strict'
const $=id=>document.getElementById(id),show=(id,s)=>$(id).textContent=local(s)
// Two transports with the same five methods: Bluetooth (Radio) and WiFi over TCP (WifiRadio).
const plugins=window.Capacitor?.Plugins||{}
const wifiRadio=plugins.WifiRadio
// radio points at whichever transport the user chose; wifi=true means WifiRadio.
let wifi=false
function radioFor(){return wifi?wifiRadio:plugins.Radio}
const haveRadio=()=>!!radioFor()
// A missing method is a no-op, so a build without a transport fails softly instead of crashing.
const radio=new Proxy({},{get:(_,m)=>{const t=radioFor();const fn=t?.[m];return fn?fn.bind(t):()=>{}}})
let dongleResult=null
let tab=0,ble=true,run=0,target=null,elm,pack,tries=0,slow=false,phase='Uit',detail='',batch=0,high=0
let counts={},rates={},previous={},tick=0,errors=0
const logs=new Array(12000)
let seq=0
function log(s){minuteNote(minute,s);logs[seq++%logs.length]=new Date().toISOString()+' '+s;if(!/^(TX|RX) /.test(s))noteEvent(logs[(seq-1)%logs.length])}
function lines(n){return Array.from({length:Math.min(seq,n)},(_,i)=>logs[(Math.max(0,seq-n)+i)%logs.length]).join('\n')}
function openTab(i){
 if(!$('p'+i))return
 autoOpened=false;tab=i
 chargeDrawn=0
 for(const n of [0,1,3,4,5,6,7,8])for(const p of ['p','tab'])$(p+n).classList.toggle('active',i===n)
 render()
}
// Empty means: take it from the car.
const ownCapacity=()=>localStorage.capacity!=null
// 88 or 80. “Automatic” is the absence of a choice, so the previous version still understands the settings.
const cellCount=()=>$('cells').value==='auto'?+localStorage.cellsAuto===80?80:88:+$('cells').value
for(const id of ['cells','capacity']){
 const e=$(id),key='value'
 if(localStorage[id])e[key]=JSON.parse(localStorage[id])
 if(id==='cells'&&!['80','88'].includes(e.value))e.value='auto'
 e.onchange=()=>{
  if(id==='capacity'&&(!e.value||!e.checkValidity())){delete localStorage.capacity;e.value=localStorage.capacityAuto||16;return}
  if(id==='cells'){if(e.value==='auto')delete localStorage.cells;else localStorage.cells=JSON.stringify(e.value);pack.resize(cellCount());drawBattery(true);return}
  localStorage[id]=JSON.stringify(e[key])
 }
}
if(!ownCapacity()&&localStorage.capacityAuto)$('capacity').value=localStorage.capacityAuto
pack=new Pack(cellCount())
// raw: what goes into the log when the screen shows something friendlier.
function status(s,raw=s){phase=s;log(raw);show('statusTxt',s);show('info',s)}
async function stopRadio(){
 $('classicHelp').hidden=true
 if(dongleResult?.verdict==='Busy'){dongleResult=null;drawDongle()}
 ++run;target=null;elm?.abort(Error('DISCONNECTED'));elm=null;pack=new Pack(cellCount());status('Uit')
 await radio?.stop()
}
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function search(type){
 wifi=false
 const done=stopRadio(),n=run;ble=type;openTab(3);$('devices').length=0
 try{
  await done
  if(n!==run)return
  status('Zoeken…')
  await radio.search({ble})
  while(n===run&&!target){
   const o=await radio.poll()
   if(n!==run)return
   for(const [id,name] of Object.entries(o.devices))
    if(!Array.from($('devices').options).some(x=>x.value===id))$('devices').add(new Option(name+' · '+id,id))
   if(o.state!=='scan'){status(o.detail||($('devices').length?'Kies adapter':'Geen apparaat gevonden'));return}
   await delay(400)
  }
 }catch(e){if(n===run)status(String(e))}
}
// WiFi: no scan. The user types host:port (default port 35000), and we connect straight to it.
async function connectWifi(){
 if(!wifiRadio)return status('Deze build heeft geen WiFi')
 const raw=($('wifiHost')?.value||'').trim()
 if(!raw)return status('Vul het adres van de adapter in, bijv. 192.168.0.10:35000')
 const id=/:\d+$/.test(raw)?raw:raw+':35000'
 await stopRadio()
 wifi=true;ble=false;released=false
 openTab(3)
 $('devices').replaceChildren(new Option(id,id));$('devices').value=id
 startRadio()
}
let lastFrame=0
function count(id,t,raw){
 lastFrame=performance.now()
 // The browser's own clock stands still while the phone sleeps, so count back from the real time.
 const timestamp=Math.round(Date.now()-(performance.now()-t))
 const decoded=liveTech.ingest(raw,timestamp)
 counts[id]=(counts[id]||0)+1
 minuteFrame(minute,id,lastFrame,pack.v)
}
let lastTurn=0,heldUp=-1e9
Elm.trusted=()=>!document.hidden&&performance.now()-heldUp>5000
document.addEventListener('visibilitychange',()=>{heldUp=performance.now()})
// Parts of the main screen that are scrolled out of sight. Looked up once a second.
let farAt=-1e9,farList=[]
function farParts(t){
 if(tab!==0)return []
 if(t-farAt>1000){farAt=t;farList=['car','charge','climate','minis','details'].filter(k=>{const e=$(k==='details'?'cards':k);if(!e||e.hidden)return false;const r=e.getBoundingClientRect();return r.bottom<40||r.top>innerHeight-50})}
 return farList
}
// Classic tries several ways, one after the other.
const openLimit=()=>wifi?12000:ble?20000:28000
const transportName=()=>wifi?'WiFi':ble?'BLE':'SPP'
async function startRadio(){
 const id=$('devices').value
 if(!id)return status('Zoek en kies eerst een adapter')
 // A test that was still running stops here.
 if(dongleResult?.verdict==='Busy'){dongleResult=null;drawDongle()}
 const n=++run
 elm?.abort(Error('DISCONNECTED'));elm=null;pack=new Pack(cellCount());target={id,ble};tries=errors=high=0;counts={};rates={};previous={};tick=performance.now()
 // What one dongle cannot do says nothing about the next one.
 if(Elm.adapterId!==id){Elm.adapterId=id;Elm.noGroups=false;Elm.brokeAt=-1e9}
 slow=false;loadPace();released=false;lastData=0;$('badAdapter').hidden=$('classicHelp').hidden=$('tryClassic').hidden=$('loudNote').hidden=true
 let began=0,quick=0,notBle=0
 while(n===run){
  try{
   status(transportName()+' · verbinden')
   await radio.open({...target,tidy:true})
   let deadline=performance.now()+openLimit()
   while(n===run){
    const o=await radio.poll(),t=performance.now()
    // Android held us up: what was missed meanwhile says nothing about the adapter.
    if(t-lastTurn>700)heldUp=t
    lastTurn=t
    if(n!==run)return
    detail=o.detail
    if(detail==='SLEPT')return wokeUp()
    if(o.state==='error'||o.state==='idle')throw Error(detail||'Verbinding weg')
    if(o.state==='ready'){
     if(!elm){
      $('classicHelp').hidden=true
      pack=new Pack(cellCount());liveTech=new Telemetry('live');elm=new Elm(log,count,pack,slow);began=t
      lastFrame=t;log(detail);status('Initialisatie')
     }
     batch=o.data.length;high=Math.max(high,batch)
     elm.extra=paceTest.busy?null:techFilters()
     elm.feed(o.data,t)
     const cmd=elm.next(t,o.busy)
     // Only a dongle that really delivers car data becomes “my dongle”.
     if(o.data&&elm.ready&&Object.keys(counts).length)rememberAdapter()
     if(cmd){
      if((cmd==='STM'||cmd==='ATMA')&&!phase.includes('luisteren'))status(transportName()+' · luisteren · '+(elm.stn?'STN':'ELM'))
      await radio.send(cmd==='14FF00'?{cmd,clear:elm.clearTarget}:{cmd})
     }
     pack.integrate(t)
    }else if(t>deadline)throw Error('Bluetooth timeout')
    await delay(elm&&!elm.stn?elm.pace.poll:20)
   }
  }catch(e){
   if(n!==run)return
   // This adapter will never work: do not keep trying.
   quick=/geweigerd|genegeerd/.test(String(e))&&performance.now()-began<8000?quick+1:0
   if(/ADAPTER_FILTER/.test(String(e))||quick>=4){log('ADAPTER '+(elm?.adapter||'?'));await stopRadio();$('badAdapter').hidden=false;openTab(3);status(xt('badAdapter'));return}
   if(!ble&&!elm)$('classicHelp').hidden=false
   if(ble&&/Geen BLE UART/.test(String(e))&&++notBle>=2)$('tryClassic').hidden=false
   elm?.broke(performance.now(),performance.now()-lastFrame<3000);elm?.abort(e);errors++;if(elm?.stn&&/overflow|BUFFER FULL|STF|STM|Filter genegeerd|Monitor geweigerd/i.test(String(e))){slow=true;streamFailed()}
   // Not even connected: say what it usually is. The technical text stays in the log.
   const plain=!elm&&/read failed|timeout|GATT \d|closed|connect/i.test(String(e))?xt('adapterBusy'):null
   elm=null;pack=new Pack(cellCount());tries++
   status(plain||String(e)+' · '+tr('retry')+' '+tries,String(e)+' · '+tr('retry')+' '+tries)
   await radio.stop()
   await delay(Math.min(8000,1000*tries))
  }
 }
}
// The car reports Ah. That sets the capacity, unless the owner filled in a value.
function suggestCapacity(){
 const ah=liveTech.channels.Ah?.x,button=$('capacityHint'),field=$('capacity')
 const kWh=ah>=10&&ah<=250?Math.round(ah*pack.count*.37)/100:null
 if(kWh&&String(kWh)!==localStorage.capacityAuto)localStorage.capacityAuto=kWh
 if(!ownCapacity()&&kWh&&document.activeElement!==field&&+field.value!==kWh)field.value=kWh
 const note=ownCapacity()||!localStorage.capacityAuto?'':xt('capacityAuto')
 if($('capacityNote').textContent!==note)$('capacityNote').textContent=note
 button.hidden=kWh==null||!ownCapacity()||Math.abs(kWh-field.value)<=kWh*.1
 if(button.hidden)return
 const text=tr('capacity')+' BMU '+ah+' Ah ≈ '+kWh+' kWh · '+wordFor(appText,'use')
 if(button.textContent!==text)button.textContent=text
 button.onclick=()=>{delete localStorage.capacity;field.value=kWh;render()}
}
// The number of cells follows from the pack voltage. A choice of the owner stays, with a hint when the car says otherwise.
function suggestCells(){
 const n=pack.counted,select=$('cells'),auto=select.value==='auto',button=$('cellsHint')
 if(n&&+localStorage.cellsAuto!==n)localStorage.cellsAuto=n
 if(auto)pack.resize(cellCount())
 const label=xt('automatic')+' · '+cellCount();if(select.options[0].text!==(auto?label:xt('automatic')))select.options[0].text=auto?label:xt('automatic')
 button.hidden=!n||auto||n===cellCount()
 if(button.hidden)return
 const text=tr('cells')+' '+n+' · '+wordFor(appText,'use');if(button.textContent!==text)button.textContent=text
 button.onclick=()=>{select.value='auto';select.onchange();render()}
}
// When the car stops talking right after charging, that is the news, not the missing data.
let chargedAt=null
function chargeNews(t){
 if(pack.mode(t)==='Laden'&&t-lastFrame<5000)chargedAt={at:Date.now(),t,soc:pack.get('soc',t)??chargedAt?.soc}
 else if(chargedAt&&(pack.get('gear',t)&&pack.get('gear',t)!=='P'||pack.get('speed',t)>1))chargedAt=null
 return chargedAt&&(!elm||lastFrame-chargedAt.t<120000)?xt(chargedAt.soc>=99?'chargeDone':'chargeStopped').replace('{n}',clockAt(chargedAt.at)):null
}
// One command at a time, straight to the adapter, with the normal connection closed.
async function askDongle(command,listen,n){
 const start=performance.now();let text='',sent=false,stopped=false
 for(;;){
  if(n!==run)throw Error('stop')
  const o=await radio.poll()
  if(o.state==='error'||o.state==='idle')throw Error(o.detail||'Verbinding weg')
  if(sent)text+=o.data
  if(!o.busy){
   if(!sent){log('TX '+command);await radio.send({cmd:command});sent=true}
   else if(text.includes('>'))break
   else if(listen&&!stopped&&(performance.now()-start>listen||text.split('\r').length>40)){stopped=true;await radio.send({cmd:' '})}
  }
  if(performance.now()-start>6000)throw Error('Timeout '+command)
  await delay(20)
 }
 const lines=text.split('>')[0].toUpperCase().split(/[\r\n]+/).map(s=>s.trim()).filter(Boolean)
 for(const s of lines)log('RX '+s)
 return lines
}
async function testDongle(){
 const id=$('devices').value||mine?.id
 if(!id)return status('Zoek en kies eerst een adapter')
 const type=$('devices').value?ble:mine.ble,was=!!target
 const done=stopRadio(),n=run
 dongleResult={verdict:'Busy'};$('badAdapter').hidden=true;drawDongle()
 // Set while testing, so nothing else starts a connection.
 ble=type;released=false;target={id,ble}
 try{
  await done
  status(xt('dongleBusy'));await radio.open({...target,tidy:true})
  for(const until=performance.now()+openLimit();;){
   if(n!==run)return
   const o=await radio.poll()
   if(o.state==='ready')break
   if(o.state==='error'||o.state==='idle'||performance.now()>until)throw Error(o.detail||'Bluetooth timeout')
   await delay(50)
  }
  dongleResult=await examineDongle((c,listen)=>askDongle(c,listen,n))
  log('DONGLE '+JSON.stringify(dongleResult))
 }catch(e){
  if(n!==run){if(dongleResult?.verdict==='Busy')dongleResult=null;return drawDongle()}
  dongleResult=null;drawDongle();await stopRadio();if(!type)$('classicHelp').hidden=false;return status(String(e))
 }
 if(n!==run)return
 drawDongle()
 const fine=['Good','NoCodes'].includes(dongleResult.verdict)
 await stopRadio()
 // Works, or was connected before: carry on.
 if(fine||was&&dongleResult.verdict==='Silent'){
  if(![...$('devices').options].some(x=>x.value===id))$('devices').add(new Option(mine.name,id))
  $('devices').value=id;startRadio()
  // Then how fast it can go, as soon as the car is heard.
  if(fine)paceTest.wanted=performance.now()+60000
 }
}
function drawDongle(){
 const r=dongleResult,box=$('dongleResult');box.hidden=!r;$('dongleTest').disabled=r?.verdict==='Busy'
 if(!r)return box.replaceChildren()
 const add=(tag,text,kind)=>{const e=document.createElement(tag);e.textContent=text;if(kind)e.className=kind;return e}
 const mark=x=>x==null?'—':x?'✓':'✗',rows=[]
 if(r.verdict!=='Busy')for(const [k,x] of [['Filter',r.filter],['Listen',r.listen],['Codes',r.codes],['Data',r.data]])rows.push(add('div',mark(x)+' '+xt('dongle'+k)))
 if(['Bad','Limited'].includes(r.verdict))rows.push(add('small',xt('dongleOther')))
 else if(r.quiet===false)rows.push(add('small',xt('dongleLoud')))
 box.replaceChildren(add('b',xt('dongle'+r.verdict),r.verdict),...rows)
}
$('dongleTest').onclick=testDongle
function render(){
 const t=performance.now(),g=k=>pack.get(k,t),fmt=(x,n=1)=>Number.isFinite(x)?x.toFixed(n):'—'
 const mode=pack.mode(t),p=g('kW'),soc=g('soc'),cap=+$('capacity').value
 const array=(k,n)=>Array.from({length:n},(_,i)=>g(k+i))
 const cells=array('c',pack.count),valid=cells.filter(Number.isFinite),temps=array('t',pack.count*.75),ts=temps.filter(Number.isFinite)
 const lo=Math.min(...valid),hi=Math.max(...valid)
 suggestCapacity();suggestCells()
 const news=chargeNews(t)
 $('loudNote').hidden=!(elm?.loud&&elm.canErrors>=10)
 $('connDot').classList.toggle('on',!!elm)
 // Only warn when the car really went silent, not when one slow signal is due.
 const silent=!!elm&&!elm.hold&&phase.includes('luisteren')&&t-lastFrame>8000
 $('connDot').classList.toggle('silent',silent)
 show('statusTxt',phase)
 const line=(elm?.hold?wordFor(appText,'diagBusy'):silent?news||wordFor(appText,'noData'):'')
 if(line)$('statusTxt').textContent=line+' · '+$('statusTxt').textContent
 $('statusTxt').title=$('statusTxt').textContent
 show('gear',g('gear')||'—')
 $('gear').dataset.position=g('gear')||''
 trackDrive(t);trackMinute(t);drawCharge(t);drawBattery()
 if(elm)elm.view={far:farParts(t),pick:tab===8?techSignals.find(d=>d.key===selected)?.id:null,also:tab===8?[...new Set(techViews.map(x=>x.d.id))]:null,page:document.hidden?'away':{1:'battery',5:'charge',8:'tech'}[tab]||'dashboard',off:Object.keys(parts).filter(k=>!homePrefs.show[k])}
 // The test compares like with like: always the main screen, complete.
 if(elm&&paceTest.busy)elm.view={page:'dashboard',off:[],plain:true}
 watchPace(t)
 dashboard(t,mode,g,p,soc,cap,fmt,ts,valid,lo,hi)
 if(t-tick>=1000){
  for(const k in counts)rates[k]=(counts[k]-(previous[k]||0))*1000/(t-tick)
  previous={...counts};tick=t
 }
 liveTech.online=!!elm&&phase.includes('luisteren')
 if(tab===8)renderTech()
}
$('oldViewFix').onclick=()=>device?.browserPage?.().catch(()=>{})
setupCockpit();setupBattery();setupHome();setupTech();setupDrive();setupCharge();setInterval(render,200);render()

