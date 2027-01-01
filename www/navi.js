'use strict'
// Navigation: OsmAnd does the routing, this block shows and operates it. Nothing here runs when switched off.
const naviText={
 navigation:['Navigatie','Navigation','Navigation','Navigation'],home:['Thuis','Home','Zuhause','Maison'],work:['Werk','Work','Arbeit','Travail'],
 hide:['Verberg','Hide','Ausblenden','Masquer'],show:['Navigatie tonen','Show navigation','Navigation anzeigen','Afficher la navigation'],
 to:['Adres of plaats','Address or place','Adresse oder Ort','Adresse ou lieu'],find:['Zoek','Search','Suchen','Chercher'],
 map:['Kaart','Map','Karte','Carte'],
 start:['Start','Start','Start','Démarrer'],asHome:['Bewaar als thuis','Save as home','Als Zuhause sichern','Enregistrer maison'],asWork:['Bewaar als werk','Save as work','Als Arbeit sichern','Enregistrer travail'],
 install:['Installeer eerst de gratis app OsmAnd en download daarin de kaart van je land.','First install the free OsmAnd app and download your country’s map in it.','Installiere zuerst die kostenlose App OsmAnd und lade dort die Karte deines Landes.','Installez d’abord l’application gratuite OsmAnd et téléchargez-y la carte de votre pays.'],
 access:['OsmAnd vraagt één keer toestemming. Zet zoeken, locatie en navigatie aan.','OsmAnd asks for permission once. Allow search, location and navigation.','OsmAnd fragt einmal um Erlaubnis. Suche, Standort und Navigation erlauben.','OsmAnd demande une autorisation une fois. Autorisez recherche, position et navigation.'],
 allow:['Toestaan','Allow','Erlauben','Autoriser'],accessOld:['Open OsmAnd en zet deze app aan bij Instellingen, OsmAnd-instellingen, Verbonden apps.','Open OsmAnd and enable this app under Settings, OsmAnd settings, Connected apps.','Öffne OsmAnd und aktiviere diese App unter Einstellungen, Verbundene Apps.','Ouvrez OsmAnd et activez cette application dans Réglages, Applications connectées.'],
 waiting:['OsmAnd wordt gestart…','Starting OsmAnd…','OsmAnd wird gestartet…','Démarrage d’OsmAnd…'],noAnswer:['OsmAnd antwoordt niet. Open OsmAnd één keer.','OsmAnd does not answer. Open OsmAnd once.','OsmAnd antwortet nicht. Öffne OsmAnd einmal.','OsmAnd ne répond pas. Ouvrez-le une fois.'],
 noPlace:['OsmAnd weet nog niet waar je bent. Open de kaart en sta locatie toe.','OsmAnd does not know where you are yet. Open the map and allow location.','OsmAnd kennt deinen Standort noch nicht. Karte öffnen und Standort erlauben.','OsmAnd ne connaît pas encore votre position. Ouvrez la carte et autorisez la position.'],
 searching:['Zoeken…','Searching…','Suche…','Recherche…'],none:['Niets gevonden. Staat de kaart van deze streek in OsmAnd?','Nothing found. Is this region’s map in OsmAnd?','Nichts gefunden. Ist die Karte dieser Region in OsmAnd?','Rien trouvé. La carte de cette région est-elle dans OsmAnd ?'],failed:['Dat lukte niet. Probeer het nog eens.','That did not work. Please try again.','Das hat nicht geklappt. Bitte erneut versuchen.','Cela n’a pas marché. Réessayez.'],
 planning:['Route berekenen…','Calculating route…','Route wird berechnet…','Calcul de l’itinéraire…'],opened:['OsmAnd opent met je route. Ga daarna terug naar deze app.','OsmAnd opens with your route. Then return to this app.','OsmAnd öffnet mit deiner Route. Danach zurück zu dieser App.','OsmAnd s’ouvre avec l’itinéraire. Revenez ensuite ici.'],
 noRoute:['Nog geen route. Open de kaart om te kijken wat OsmAnd vraagt.','No route yet. Open the map to see what OsmAnd asks.','Noch keine Route. Öffne die Karte.','Pas encore d’itinéraire. Ouvrez la carte.'],
 setFirst:['Zoek eerst het adres en kies daarna Bewaar.','Search the address first, then choose Save.','Zuerst die Adresse suchen, dann sichern.','Cherchez d’abord l’adresse, puis enregistrez.'],driving:['Adres invoeren kan als je stilstaat.','You can enter an address when standing still.','Adresseingabe nur im Stand.','Saisie possible à l’arrêt.'],
 arrive:['Aankomst','Arrival','Ankunft','Arrivée'],exit:['Rotonde, afslag','Roundabout, exit','Kreisverkehr, Ausfahrt','Rond-point, sortie'],offRoute:['Van de route af','Off route','Abseits der Route','Hors itinéraire'],uturn:['Keer om','Turn around','Wenden','Faites demi-tour'],
 bar:['Onze menubalk over de kaart','Our menu bar over the map','Unsere Menüleiste über der Karte','Notre menu sur la carte'],barNo:['Nee, alleen de kaart','No, just the map','Nein, nur die Karte','Non, seulement la carte'],
 barInfo:['Zal ik onderin de kaart onze menubalk laten staan? Dan ben je met één tik terug. Zet daarvoor “over andere apps weergeven” aan.','Keep our menu bar at the bottom of the map? One tap brings you back. Allow “display over other apps” for this.','Unsere Menüleiste unten auf der Karte zeigen? Ein Tipp bringt dich zurück. Erlaube dafür „Über anderen Apps einblenden“.','Garder notre menu en bas de la carte ? Un appui suffit pour revenir. Autorisez « Superposition aux autres applis ».'],

 resume:['Hervat route','Resume route','Route fortsetzen','Reprendre l’itinéraire'],
 forget:['Wis thuis en werk','Forget home and work','Zuhause und Arbeit löschen','Effacer maison et travail'],
 parts:['Wat wil je zien?','What do you want to see?','Was möchtest du sehen?','Que voulez-vous voir ?'],partsInfo:['Wat uit staat, verdwijnt helemaal van het dashboard. De waarschuwing voor de handrem blijft altijd.','What is off disappears from the dashboard. The parking brake warning always stays.','Ausgeschaltetes verschwindet vom Dashboard. Die Handbremswarnung bleibt immer.','Ce qui est désactivé disparaît du tableau de bord. L’alerte de frein reste toujours.']
}
function nt(key){return wordFor(naviText,key)}
const navDevice=window.Capacitor?.Plugins.CarNav
const navi={state:null,busy:false,note:'',results:[],until:0,timer:0,oldAccess:false,patience:8000,front:false,fails:0,gone:0,left:0,pending:null,last:null,since:null}
// The last destination, so a route that drops out is back with one tap, also while driving.
const rememberGoal=x=>{navi.last=x;try{x?localStorage.naviLast=JSON.stringify(x):localStorage.removeItem('naviLast')}catch{}}
try{const x=JSON.parse(localStorage.naviLast||'null');if(x&&+x.lat&&+x.lon&&Date.now()-x.at<43200000)navi.last=x}catch{}
// Never a place in the log, only what happened.
const navEvent=x=>noteEvent(new Date().toISOString()+' NAV '+x)
const within=(work,ms)=>Promise.race([work,new Promise((_,no)=>setTimeout(()=>no(Error('NAV_TIMEOUT')),ms))])
let places={}
try{places=JSON.parse(localStorage.places||'{}')||{}}catch{}
const savePlaces=()=>{try{localStorage.places=JSON.stringify(places)}catch{}}
const naviOn=()=>homePrefs.show.navi
const naviMoving=()=>pack.get('speed',performance.now())>=3
// A route that was just ended here counts as gone at once; OsmAnd needs a moment.
const routeRuns=()=>!!navi.state?.allowed&&navi.state.leftDistance>0&&navi.state.hasDestination,routeActive=()=>!navi.stopping&&!navi.released&&routeRuns()
const turnAngles={C:0,KL:-25,KR:25,TSLL:-45,TSLR:45,TL:-90,TR:90,TSHL:-135,TSHR:135}
// Own arrows: a stem that bends in the direction of the turn.
function turnArt(type=''){
 const wrap=s=>'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">'+s+'</svg>'
 if(/^RN(D|L)B/.test(type))return wrap('<circle cx="32" cy="29" r="14"/><path d="M32 58V44"/>'+(/\d+$/.test(type)?'<text x="32" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor" stroke="none">'+type.match(/\d+$/)[0]+'</text>':''))
 if(type==='TU')return wrap('<path d="M44 57V25a12 12 0 0 0-24 0v18M10 34l10 10 10-10"/>')
 if(type==='TRU')return wrap('<path d="M20 57V25a12 12 0 0 1 24 0v18M34 34l10 10 10-10"/>')
 if(type==='OFFR')return wrap('<path d="M32 10v28M32 52v.1"/>')
 const d=turnAngles[type]??0
 if(!d)return wrap('<path d="M32 57V10M18 23l14-14 14 14"/>')
 const a=d*Math.PI/180,x=32-10*Math.sign(d),y=30,l=29,ex=x+l*Math.sin(a),ey=y-l*Math.cos(a),h=s=>(ex-13*Math.sin(a+s)).toFixed(1)+' '+(ey+13*Math.cos(a+s)).toFixed(1)
 return wrap('<path d="M'+x+' 57V'+y+'L'+ex.toFixed(1)+' '+ey.toFixed(1)+'M'+h(.75)+'L'+ex.toFixed(1)+' '+ey.toFixed(1)+'L'+h(-.75)+'"/>')
}
const metres=m=>inMiles()?milesText(m):m>=1000?techNumber(+(m/1000).toFixed(m<10000?1:0))+' km':(m>=100?Math.round(m/50)*50:Math.round(m/10)*10)+' m'
// Short distances in yards, or in feet together with Fahrenheit.
const milesText=m=>{const mi=m/1609.344;if(mi>=.19)return techNumber(+mi.toFixed(mi<10?1:0))+' mi';const feet=inFahrenheit(),x=feet?m*3.28084:m*1.09361;return (x>=100?Math.round(x/50)*50:Math.round(x/10)*10)+(feet?' ft':' yd')}
const minutes=s=>{const m=Math.max(1,Math.round(s/60));return m<60?m+' min':Math.floor(m/60)+' u '.replace('u',locale==='nl'?'u':'h')+String(m%60).padStart(2,'0')}
function setupNavi(){
 const on=(id,f)=>{$(id).onclick=f}
 on('naviGo',findPlace);$('naviTo').onkeydown=e=>{if(e.key==='Enter')findPlace()}
 on('naviHome',()=>goPlace('home'));on('naviWork',()=>goPlace('work'))
 for(const id of ['naviMap','naviMap2','naviMap3'])on(id,()=>openMap(true))
 on('barYes',()=>{navi.askBar=false;drawNavi();allowBar()});on('barNo',()=>{homePrefs.navBar=false;saveHome();navi.askBar=false;drawNavi();openMap(false)})
 $('navBar').onchange=()=>{homePrefs.navBar=$('navBar').checked;saveHome();if(homePrefs.navBar&&!navi.barAllowed)allowBar();drawNavi()}
 window.addEventListener('focus',returned);returned()
 on('naviAllow',async()=>{try{await navDevice.access()}catch{navi.oldAccess=true;drawNavi()}})
 // Hidden on the main screen only: the route, the voice and the range check carry on.
 const fold=v=>()=>{homePrefs.naviHidden=v;if(v)navi.front=false;if(v&&navi.note==='lost')navi.note='';saveHome();drawNavi()}
 on('naviHide',fold(true));on('naviHide2',fold(true));// The button always answers: it brings navigation to the top of the main screen, or puts it away.
 on('naviShow',()=>{
  const inFront=tab===0&&!$('navi').hidden&&(navi.front||routeActive()||navi.note==='lost')&&$('navi').getBoundingClientRect().bottom>90
  if(inFront){fold(true)();return}
  navi.front=true;fold(false)();if(tab!==0)openTab(0);scrollTo(0,0);pollNavi()
 })
 on('naviEnd',()=>stopRoute())
 on('naviResume',()=>{if(navi.last)startNavi(navi.last)})
 on('naviForget',()=>{places={};rememberGoal(null);savePlaces();drawNavi()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){returned();pollNavi()}})
 pollNavi()
}
const allowBar=async()=>{try{await navDevice.barAccess()}catch{}}
const barLabels=()=>homePrefs.navBar!==false?[0,1,5,7].map(i=>$('tab'+i).textContent.trim().replace(/\|/g,' ')).join('|'):''
async function openMap(ask){
 // Never a question while driving: then the map just opens.
 if(ask&&homePrefs.navBar!==false&&!navi.barAllowed&&!naviMoving()){navi.askBar=true;drawNavi();return}
 try{await navDevice.openMap({bar:barLabels(),look:document.documentElement.dataset.skin})}catch(e){navi.note='failed';navEvent('map did not open '+(e?.message||''));drawNavi()}
}
// Back in our app: open the page tapped on the bar and look at the permission again.
async function returned(){
 if(!navDevice||!naviOn())return
 try{const page=+(await navDevice.page()).page;if(page>=0)openTab(page)}catch{}
 try{navi.barAllowed=!!(await navDevice.barState()).allowed}catch{navi.barAllowed=false}
 if(navi.barAllowed)navi.askBar=false
 drawNavi()
}
async function pollNavi(){
 clearTimeout(navi.timer)
 if(!naviOn()||!navDevice){navi.since=null;drawNavi();return}
 // A cold start of OsmAnd takes long on a car radio: do not call that a failure at once.
 navi.since??=performance.now()
 if(!document.hidden&&!navi.polling){
  navi.polling=true
  try{const s=await within(navDevice.info(),20000);if(naviOn())navi.state=s;navi.silent=false;navi.fails=0}
  catch(e){
   // OsmAnd needs time for a cold start. Only after several misses let go and connect again.
   navi.state=null;if(!navi.silent){navi.silent=true;navEvent('no answer '+(e?.message||''))}
   if(++navi.fails>=5){navi.fails=0;navEvent('reconnecting');try{await within(navDevice.disconnect(),2000)}catch{}}
  }
  navi.polling=false
  if(routeActive()&&navi.until){navi.until=0;navi.note=''}
  followGoal()
  // Accepted, but no route: OsmAnd's map was closed. Its own screen always starts it.
  if(navi.pending&&Date.now()-navi.pending.at>navi.patience){const x=navi.pending.target;navi.pending=null;if(!document.hidden){navEvent('no route in background, opening map');await launchNavi(x)}}
  if(navi.until&&Date.now()>navi.until){navi.until=0;navi.note='noRoute'}
 }
 drawNavi()
 clearTimeout(navi.timer);if(naviOn())navi.timer=setTimeout(pollNavi,routeActive()||navi.stopping||navi.released?1000:navi.until||navi.gone?1500:6000)
}
function followGoal(){
 const s=navi.state
 const ended=!!s?.allowed&&!routeRuns()
 if(navi.stopping){
  const age=Date.now()-navi.stopping
  if(ended)stopped()
  // Without an open map OsmAnd does not listen in the background. Its own screen does, for a moment, and only standing still.
  else if(!navi.halted&&!naviMoving()&&(age>2500||s&&!s.mapOpen)){navi.halted=true;navEvent('stopping through the map');navDevice.halt?.({bar:barLabels(),look:document.documentElement.dataset.skin})?.catch?.(()=>{})}
  // Whatever OsmAnd does: here the route is let go, until it ends there or another one starts.
  else if(age>(navi.halted?12000:4000)){navi.released={lat:s?.goalLat,lon:s?.goalLon};navEvent('route let go');stopped()}
  return
 }
 if(navi.released){
  const r=navi.released,other=routeRuns()&&r.lat!=null&&s.goalLat!=null&&(Math.abs(r.lat-s.goalLat)>.002||Math.abs(r.lon-s.goalLon)>.002)
  navi.ended=ended?(navi.ended||0)+1:0
  if(!other&&navi.ended<3)return
  navi.released=null;navi.ended=0
 }
 if(routeActive()){
  if(navi.gone>=3||!navi.left)navEvent('route active')
  navi.gone=0;navi.left=s.leftDistance;navi.pending=null
  if(navi.note==='lost')navi.note=''
  if(s.goalLat&&(!navi.last||Math.abs(navi.last.lat-s.goalLat)>.002||Math.abs(navi.last.lon-s.goalLon)>.002))rememberGoal({name:'',lat:s.goalLat,lon:s.goalLon,at:Date.now()})
 }else if(navi.left){
  // A new calculation can be silent for a moment.
  if(++navi.gone<3)return
  const left=navi.left;navi.left=navi.gone=0
  if(left<300){rememberGoal(null);navEvent('arrived')}
  else{navi.note='lost';navEvent('route lost, '+Math.round(left/1000)+' km left, '+(!s?'no answer':!s.connected?'not connected':s.mapOpen?'map open':'map closed'))}
 }
}
async function launchNavi(target){
 navi.note='opened';drawNavi();navEvent('start on the map')
 try{await navDevice.launch({...target,bar:barLabels(),look:document.documentElement.dataset.skin})}catch(e){navi.until=0;navi.note='failed';navEvent('map did not open '+(e?.message||''))}
}
/** Ends the route in OsmAnd on request. It is not reported as lost and not offered again. */
async function stopRoute(after=null){
 if(!routeActive())return
 navi.after=typeof after==='function'?after:null;navi.halted=false;navi.stopping=Date.now();navi.left=navi.gone=navi.until=0;navi.pending=null;navi.note='';rememberGoal(null);navEvent('route stopped here');drawNavi()
 try{await within(navDevice.control({action:'stop'}),5000)}catch(e){navEvent('route did not stop '+(e?.message||''))}
 pollNavi()
}
function stopped(){const go=navi.after;navi.stopping=0;navi.after=null;drawNavi();if(go&&!naviMoving()&&$('goalPop').hidden)go()}
async function findPlace(){
 const text=$('naviTo').value.trim();if(text.length<2||navi.busy||naviMoving())return
 const s=navi.state
 if(!s?.lat){navi.note='noPlace';drawNavi();return}
 navi.busy=true;navi.note='searching';navi.results=[];drawNavi()
 try{
  // Nearby first, then wider.
  for(const radius of ['1','4']){
   navi.results=JSON.parse((await navDevice.search({query:text,lat:s.lat,lon:s.lon,radius})).results).filter(r=>r.name&&(+r.lat||+r.lon)).slice(0,8)
   if(navi.results.length)break
  }
  navi.note=navi.results.length?'':'none'
 }catch(e){navi.note='failed'}
 navi.busy=false;drawNavi()
}
function goPlace(key){
 if(places[key])startNavi(places[key]);else{navi.note=naviMoving()?'driving':'setFirst';drawNavi()}
}
async function startNavi(place){
 const target={name:place.name,lat:String(place.lat),lon:String(place.lon)}
 navi.results=[];$('naviTo').value='';navi.until=Date.now()+45000;navi.pending=null;navi.stopping=0;navi.released=navi.after=null;rememberGoal({...target,at:Date.now()})
 if(navi.state?.mapOpen){
  navi.note='planning';navi.pending={target,at:Date.now()};navEvent('start in background');drawNavi()
  try{await within(navDevice.go(target),5000)}catch{navi.pending=null;await launchNavi(target)}
 }else await launchNavi(target)
 pollNavi()
}
let naviShape=''
function drawNavi(){paintNavi();homeClasses();updateReach()}
function paintNavi(){
 const box=$('navi'),visible=naviOn()&&!!navDevice
 // A route that dropped out shows itself again, also when the block was hidden.
 const folded=visible&&!!homePrefs.naviHidden&&navi.note!=='lost',button=$('naviShow')
 box.hidden=!visible||folded;button.hidden=!visible;button.classList.toggle('on',routeActive());button.classList.toggle('lost',navi.note==='lost');button.setAttribute('aria-label',nt('show'));button.title=nt('show')
 $('naviSettings').hidden=!naviOn()
 if(!visible)return
 const s=navi.state,ready=!!s?.allowed,route=routeActive(),moving=naviMoving()
 const setup=ready?'':!s?'waiting':!s.installed?'install':!s.connected?(performance.now()-navi.since<45000?'waiting':'noAnswer'):navi.oldAccess?'accessOld':'access'
 $('naviSetup').hidden=!setup;$('naviSetupText').textContent=setup?nt(setup):''
 $('naviAllow').hidden=setup!=='access';$('naviMap2').hidden=!['noAnswer','accessOld'].includes(setup)&&!(setup==='waiting'&&s)
 $('naviPick').hidden=!ready||route;$('naviHide').hidden=!setup&&!route;$('naviForm').hidden=moving
 $('naviRoute').hidden=!route
 $('naviResume').hidden=route||!navi.last||!!navi.pending||(!!s&&!s.installed);$('naviResume').textContent=nt('resume')+(navi.last?.name?' · '+navi.last.name:'')
 $('barAsk').hidden=!navi.askBar;$('barLine').hidden=!navDevice;$('navBar').checked=homePrefs.navBar!==false;{const ask=homePrefs.navBar!==false&&!navi.barAllowed;$('barHelp').textContent=ask?xt('barSteps'):'';$('barAppInfo').hidden=!ask}
 $('naviNote').textContent=navi.note&&(ready||navi.note==='lost')?(navi.note==='lost'?xt('navLost'):nt(navi.note)):'';$('naviNote').hidden=!$('naviNote').textContent
 const label=(id,key)=>{$(id).textContent=nt(key)}
 label('naviGo','find');$('naviEnd').textContent=xt('navStop');label('naviMap','map');label('naviMap2','map');label('naviMap3','map');label('naviAllow','allow');label('naviForget','forget')
 for(const [id,key] of [['naviHome','home'],['naviWork','work']]){label(id,key);$(id).classList.toggle('empty',!places[key])}
 $('naviTo').placeholder=nt('to');$('naviTo').setAttribute('aria-label',nt('to'));$('naviForget').hidden=!places.home&&!places.work
 for(const e of document.querySelectorAll('[data-n]'))e.textContent=nt(e.dataset.n)
 if(route){
  const type=s.turnType||'',exit=type.match(/^RN[DL]B(\d+)/)
  $('naviArrow').innerHTML=turnArt(type)
  $('naviDist').textContent=s.turnDistance>=0?metres(s.turnDistance):'—'
  $('naviStreet').textContent=exit?nt('exit')+' '+exit[1]+(s.turnName?' · '+s.turnName:''):s.turnName||(type==='OFFR'?nt('offRoute'):/^T(R)?U$/.test(type)?nt('uturn'):s.street||'')
  const at=new Date(Date.now()+s.leftTime*1000)
  $('naviEta').textContent=nt('arrive')+' '+String(at.getHours()).padStart(2,'0')+':'+String(at.getMinutes()).padStart(2,'0')+' · '+minutes(s.leftTime)+' · '+metres(s.leftDistance)
 }
 const shape=JSON.stringify([navi.results,moving,locale]);if(shape!==naviShape){naviShape=shape;drawResults(moving)}
}
function drawResults(moving){
 const list=$('naviList');list.replaceChildren()
 if(moving)return
 for(const r of navi.results){
  const row=document.createElement('div'),text=document.createElement('span'),name=document.createElement('b'),kind=document.createElement('small'),acts=document.createElement('div')
  name.textContent=r.name;kind.textContent=r.type;text.append(name,kind)
  const add=(key,f)=>{const b=document.createElement('button');b.textContent=nt(key);b.onclick=f;acts.append(b);return b}
  add('start',()=>startNavi(r)).className='primary'
  for(const [key,k] of [['asHome','home'],['asWork','work']])add(key,()=>{places[k]={name:r.name,lat:r.lat,lon:r.lon};savePlaces();drawNavi()})
  row.append(text,acts);list.append(row)
 }
}
if(typeof module!=='undefined')module.exports={turnArt}
