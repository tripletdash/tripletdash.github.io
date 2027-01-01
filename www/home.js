'use strict'
// Home screen: speed, power, battery, lights, parking brake and music.
const homeText={
 charge:['laden','regen','laden','régén.'],power:['vermogen','power','Leistung','puissance'],
 side:['Stadslicht','Side lights','Standlicht','Feux de position'],low:['Dimlicht','Low beam','Abblendlicht','Feux de croisement'],high:['Grootlicht','High beam','Fernlicht','Feux de route'],turn:['Richting','Indicator','Blinker','Clignotant'],
 front:['Mist voor','Front fog','Nebel vorn','Brouillard av.'],rear:['Mist achter','Rear fog','Nebel hinten','Brouillard ar.'],
 stopLamp:['Remlicht','Brake light','Bremslicht','Feu stop'],turnLeft:['Links','Left','Links','Gauche'],turnRight:['Rechts','Right','Rechts','Droite'],hazard:['Alarmlicht','Hazard','Warnblinker','Warnings'],
 brakeOn:['Handrem aan','Brake on','Bremse an','Frein serré'],brakeOff:['Handrem los','Brake off','Bremse los','Frein desserré'],brake:['Handrem ?','Brake ?','Bremse ?','Frein ?'],
 alarm:['Handrem staat nog aan','Parking brake is still on','Handbremse ist noch an','Le frein à main est serré'],alarmDo:['Stop veilig en haal de handrem los','Stop safely and release it','Sicher anhalten und lösen','Arrêtez-vous et desserrez-le'],
 lightsLeft:['Verlichting staat nog aan','Lights are still on','Licht ist noch an','Les feux sont allumés'],lightsDo:['Vergeet ze niet uit te zetten','Remember to switch them off','Bitte ausschalten','Pensez à les éteindre'],
 warm:['Warme lucht','Warm air','Warme Luft','Air chaud'],cold:['Koude lucht','Cold air','Kalte Luft','Air froid'],airOnly:['Alleen lucht','Air only','Nur Luft','Air seul'],fanOff:['Ventilator uit','Fan off','Gebläse aus','Ventilateur éteint'],fanUnknown:['Klimaat','Climate','Klima','Clim.'],step:['Stand','Level','Stufe','Niveau'],preheat:['Verwarming aan','Heater on','Heizung an','Chauffage actif'],
 dial:['Snelheid en vermogen','Speed and power','Tempo und Leistung','Vitesse et puissance'],chargePart:['Acculading en bereik','Battery and range','Ladestand und Reichweite','Charge et autonomie'],carPart:['Auto met verlichting','Car with lights','Auto mit Licht','Voiture et feux'],naviPart:['Navigatie','Navigation','Navigation','Navigation'],climatePart:['Ventilator en lucht','Fan and air','Gebläse und Luft','Ventilation'],musicPart:['Muziekbediening','Music controls','Musiksteuerung','Musique'],minisPart:['Verbruik, accu en rit','Usage, battery and trip','Verbrauch, Akku, Fahrt','Conso, batterie, trajet'],reachPart:['Haal ik het?','Will I make it?','Schaffe ich es?','Est-ce que j’y arrive ?'],detailsPart:['Meer gegevens (kaarten onderaan)','More data (cards below)','Weitere Daten (Karten unten)','Plus de données (cartes)'],route:['route','route','Route','itinéraire'],
 usage:['Verbruik','Usage','Verbrauch','Conso'],battery:['Accu','Battery','Akku','Batterie'],climate:['Klimaat','Climate','Klima','Clim.'],trip:['Deze rit','This trip','Diese Fahrt','Ce trajet'],
 music:['Muziek','Music','Musik','Musique'],musicHelp:['Tik om Spotify te openen','Tap to open Spotify','Spotify öffnen','Ouvrir Spotify'],
 reach:['Haal ik het?','Will I make it?','Schaffe ich es?','Est-ce que j’y arrive ?'],reachKm:['Afstand in km','Distance in km','Entfernung in km','Distance en km'],
 reachOk:['Over bij aankomst: ongeveer','Left on arrival: about','Rest bei Ankunft: etwa','Reste à l’arrivée : environ'],reachTight:['Krap. Over: ongeveer','Tight. Left: about','Knapp. Rest: etwa','Juste. Reste : environ'],reachNo:['Niet haalbaar. Tekort: ongeveer','Out of reach. Short by about','Nicht erreichbar. Es fehlen etwa','Hors de portée. Il manque environ'],
 settings:['Instellingen','Settings','Einstellungen','Réglages'],
 more:['Meer','More','Mehr','Plus'],details:['Meer gegevens','More data','Weitere Daten','Plus de données'],
 color:['Kleur van de auto','Car colour','Fahrzeugfarbe','Couleur de la voiture'],flip:['Auto draait de verkeerde kant op','Car turns the wrong way','Auto dreht falsch herum','La voiture tourne à l’envers'],awake:['Scherm aan laten tijdens verbinding','Keep screen on while connected','Bildschirm anlassen','Garder l’écran allumé']
}
function ht(key){return wordFor(homeText,key)}
const lampArt={
 low:'<path d="M14 6c6 0 9 3 9 7s-3 7-9 7c-1.5-4-1.5-10 0-14z"/><path d="M10 8 3 10M10 12l-7 2M10 16l-7 2"/>',
 high:'<path d="M14 6c6 0 9 3 9 7s-3 7-9 7c-1.5-4-1.5-10 0-14z"/><path d="M10 8H3M10 13H3M10 18H3"/>',
 front:'<path d="M14 6c6 0 9 3 9 7s-3 7-9 7c-1.5-4-1.5-10 0-14z"/><path d="M10 8 3 10M10 12l-7 2M10 16l-7 2M6.5 6c-2 4 2 6 0 9-1 2 0 4 0 5"/>',
 rear:'<path d="M12 6c-6 0-9 3-9 7s3 7 9 7c1.5-4 1.5-10 0-14z"/><path d="M16 9h7M16 13h7M16 17h7M19.5 6c-2 4 2 6 0 9-1 2 0 4 0 5"/>',
 side:'<path d="M4 7c4 0 6 3 6 6s-2 6-6 6zM22 7c-4 0-6 3-6 6s2 6 6 6z"/>',
 turn:'<path class="both" d="M3 13l6-6v4h8V7l6 6-6 6v-4H9v4z"/><path class="one" d="M3 13l7-7v4h12v6H10v4z"/>',
 stop:'<circle cx="13" cy="13" r="5" fill="currentColor"/><path d="M13 3v2M13 21v2M3 13h2M21 13h2M6 6l1.5 1.5M18.5 18.5 20 20M20 6l-1.5 1.5M6 20l1.5-1.5"/>',
 belt:'<circle cx="13" cy="6" r="3"/><path d="M7 22v-7c0-3 2-4 6-4s6 1 6 4v7M8 12l10 10"/>',warn:'<path d="M13 4 23 21H3zM13 11v5M13 18.500v.1"/>',
 wipers:'<path d="M3 17C7 9 19 9 23 17M13 20 7 9M13 20h.1"/>',
 defog:'<path d="M4 7h18l-2 12H6z"/><path d="M10 10c-1 1.500 1 2.500 0 5M14 10c-1 1.500 1 2.500 0 5M18 10c-1 1.500 1 2.500 0 5"/>',
 brake:'<circle cx="13" cy="13" r="8"/><path d="M4 6a12 12 0 0 0 0 14M22 6a12 12 0 0 1 0 14M13 9v5M13 17v.1"/>'
}
const lampColor={side:'#3ddc84',low:'#3ddc84',high:'#4da3ff',turn:'#ffae1a',front:'#ffd257',rear:'#ff5a4d',stop:'#ff5a4d',brake:'#ff5a4d',wipers:'#4da3ff',defog:'#ffae1a'}
const icon=k=>'<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+lampArt[k]+'</svg>'
const paints={white:['#dfe8f1','#8fa1b5','#f2f6fa'],silver:['#aeb9c5','#66727f','#c3ccd5'],grey:['#69747f','#363e47','#7d8893'],black:['#2b323b','#10141a','#3a434e'],red:['#c62f36','#701a20','#d9474e'],blue:['#2f6fc9','#173a70','#4a86da'],green:['#3f8f5b','#1f4a2f','#55a672']}
const paintNames={white:['wit','white','weiß','blanc'],silver:['zilver','silver','silber','argent'],grey:['grijs','grey','grau','gris'],black:['zwart','black','schwarz','noir'],red:['rood','red','rot','rouge'],blue:['blauw','blue','blau','bleu'],green:['groen','green','grün','vert']}
// Own drawing of a small electric city car, seen from above.
const carArt=`<svg viewBox="-40 -20 270 350" id="carArt" role="img"><defs>
<linearGradient id="gLow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
<linearGradient id="gHigh" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cfe6ff" stop-opacity=".95"/><stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/></linearGradient>
<linearGradient id="gFog" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd257" stop-opacity=".8"/><stop offset="1" stop-color="#ffd257" stop-opacity="0"/></linearGradient>
<linearGradient id="gTail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff2d2d" stop-opacity=".9"/><stop offset="1" stop-color="#ff2d2d" stop-opacity="0"/></linearGradient>
<linearGradient id="gBody" x1="0" x2="1"><stop offset="0" class="paintB"/><stop offset=".18" class="paintA"/><stop offset=".82" class="paintA"/><stop offset="1" class="paintB"/></linearGradient></defs>
<path id="steerLines" fill="none" stroke="#22d3ee" stroke-width="4" stroke-dasharray="9 8" stroke-linecap="round"/>
<g id="carBody">
<path class="lit stop" d="M48 268 30 318h44l-6-48zM142 268l18 50h-44l6-48z" fill="url(#gTail)"/>
<path class="lit high" d="M54 84 38 -6h40l-6 88zM136 84l16-90h-40l6 88z" fill="url(#gHigh)"/>
<path class="lit low" d="M55 84 28 4h50l-8 78zM135 84l27-80h-50l8 78z" fill="url(#gLow)"/>
<path class="lit front" d="M50 90 4 56l32-22 28 50zM140 90l46-34-32-22-28 50z" fill="url(#gFog)"/>
<path class="lit tail" d="M50 268 40 304h30l-4-34zM140 268l10 36h-30l4-34z" fill="url(#gTail)" opacity=".6"/>
<path class="lit rear" d="M60 272 36 320h118l-24-48z" fill="url(#gTail)"/>
<g fill="#0a0f16" stroke="#3a4656"><rect class="wheel" x="34" y="106" width="13" height="36" rx="5"/><rect class="wheel" x="143" y="106" width="13" height="36" rx="5"/><rect x="34" y="216" width="11" height="34" rx="5"/><rect x="145" y="216" width="11" height="34" rx="5"/></g>
<path d="M38 144c-9-3-15 1-15 7 0 5 7 7 15 6zM152 144c9-3 15 1 15 7 0 5-7 7-15 6z" class="paintFillB"/>
<path d="M95 70c30 0 47 9 52 34 3 14 5 32 5 62v58c0 30-6 48-57 48s-57-18-57-48v-58c0-30 2-48 5-62 5-25 22-34 52-34z" fill="url(#gBody)"/>
<path d="M95 101c26 0 41 6 45 19 1 5-1 15-5 27-24-6-56-6-80 0-4-12-6-22-5-27 4-13 19-19 45-19z" fill="#132233"/>
<g class="wipef" stroke="#dbe6f0" stroke-width="3" stroke-linecap="round" fill="none"><path class="arm" d="M70 103 92 122"/><path class="arm" d="M98 103l22 19"/></g>
<path d="M57 154c24-5 52-5 76 0 2 26 2 54 0 74-22 4-54 4-76 0-2-20-2-48 0-74z" class="paintFillC"/>
<path d="M50 154c3 22 3 52 1 74-5-4-8-10-8-20v-34c0-10 2-16 7-20zM140 154c-3 22-3 52-1 74 5-4 8-10 8-20v-34c0-10-2-16-7-20z" fill="#132233"/>
<path d="M57 235c24 4 52 4 76 0 5 8 4 17-2 21-20 6-52 6-72 0-6-4-7-13-2-21z" fill="#132233"/>
<path class="lit defog" d="M62 242c20 3 46 3 66 0M60 247.500c22 3.500 48 3.500 70 0M62 253c20 3 46 3 66 0" stroke="#ffae1a" stroke-width="2" fill="none"/><g class="wiper" stroke="#dbe6f0" stroke-width="3" stroke-linecap="round"><path class="arm" d="M95 257V241"/></g>
<path d="M95 78v18M66 82c-4 5-7 11-9 17M124 82c4 5 7 11 9 17" stroke="#000" stroke-opacity=".25" fill="none"/>
<path class="glass" d="M47 98c2-10 8-17 17-20 3 5-3 16-13 24zM143 98c-2-10-8-17-17-20-3 5 3 16 13 24z"/>
<g class="fogs"><circle cx="74" cy="76" r="4.5"/><circle cx="116" cy="76" r="4.5"/></g>
<path class="tails" d="M41 240c1 12 6 20 15 25l2-9c-8-4-13-10-14-20zM149 240c-1 12-6 20-15 25l-2-9c8-4 13-10 14-20z"/>
<rect class="lit stop" x="72" y="231" width="46" height="6" rx="3" fill="#ff2a2a"/><rect class="rearfog" x="84" y="263" width="22" height="6" rx="3"/>
<g class="lit left" fill="#ffae1a"><circle cx="43" cy="108" r="5"/><circle cx="42" cy="238" r="5"/></g><g class="lit right" fill="#ffae1a"><circle cx="147" cy="108" r="5"/><circle cx="148" cy="238" r="5"/></g>
</g></svg>`
const parts={dial:'dial',charge:'charge',car:'car',navi:'navi',climate:'climate',music:'music',minis:'minis',reach:'reach',details:'details'}
// The steering angle runs the other way in every car seen so far, so new installs start with it turned round.
const homePrefs={color:'white',flip:true,volume:true,warnBrake:true,warnLights:true,warnBelt:true,warnDoor:true,warnHazard:true,wipers:true,defog:true,musicApp:'',musicName:'',awake:true,show:{},speedFix:0,night:'off',auto:true,naviHidden:false,navBar:true,skin:'dark',style:'modern',matchIcon:false,chargeAlert:0,...homeUnits(navigator.language,Intl.DateTimeFormat().resolvedOptions().timeZone||'')}
try{const old=JSON.parse(localStorage.home||'{}');Object.assign(homePrefs,old);homePrefs.show={...Object.fromEntries(Object.keys(parts).map(k=>[k,true])),...(old.music===false?{music:false}:{}),...old.show};delete homePrefs.music;delete homePrefs.navApp}catch{homePrefs.show=Object.fromEntries(Object.keys(parts).map(k=>[k,true]))}
const saveHome=()=>{try{localStorage.home=JSON.stringify(homePrefs)}catch{}}
const skinNames={dark:'skinDark',light:'skinLight',sport:'skinSport'}
const device=window.Capacitor?.Plugins.CarScreen
const gaugeA=Math.PI*.83,gaugeSpan=Math.PI*1.34
function gaugePoint(kW,r=118){const a=gaugeA+(Math.max(-40,Math.min(60,kW))+40)/100*gaugeSpan;return [140+r*Math.cos(a),134+r*Math.sin(a)]}
function gaugeArc(from,to){const p=gaugePoint(from),q=gaugePoint(to);return 'M'+p.map(n=>n.toFixed(1))+'A118 118 0 '+((to-from)/100*gaugeSpan>Math.PI?1:0)+' 1 '+q.map(n=>n.toFixed(1))}
let gaugeGoal=null,gaugeNow=0,gaugeBusy=false
function sizeDial(){const w=$('dial').clientWidth;if(w){$('dial').style.setProperty('--d',w/100+'px');$('dial').style.height=(w*dialRatio()).toFixed(0)+'px'}}
let homeReady=false,movingSince=0,parkedSince=0,lightsHidden=false,awakeState=null,musicState={}
function setupHome(){
 $('gears').innerHTML=['P','R','N','D','B','C'].map(g=>'<i data-g="'+g+'">'+g+'</i>').join('')
 $('carBox').innerHTML=carArt
 const lamp=k=>'<div class="lamp" data-lamp="'+k+'" style="--on:'+lampColor[k]+'">'+icon(k)+'<span></span></div>'
 $('lampsLeft').innerHTML=['side','low','high','turn','wipers'].map(lamp).join('');$('lampsRight').innerHTML=['front','rear','brake','stop','defog'].map(lamp).join('')
 $('alarmIcon').innerHTML=icon('brake')
 $('alarm').onclick=()=>{const kind=$('alarm').dataset.kind;if(kind==='lights')lightsHidden=true;else if(riskSince[kind])riskSince[kind].off=true;else if(kind!=='brake')noticeOff[kind]=true;updateHome()}
 $('statusBox').onclick=()=>openTab(3)
 $('moreTab').onclick=()=>$('more').classList.toggle('open')
 document.addEventListener('click',e=>{if(!e.target.closest('#more,#moreTab'))$('more').classList.remove('open')})
 $('more').addEventListener('click',()=>$('more').classList.remove('open'))
 const press=key=>async()=>{try{await device.key({key})}catch{}setTimeout(pollMusic,400)}
 $('musicPrev').onclick=press('previous');$('musicPlay').onclick=press('play');$('musicNext').onclick=press('next')
 $('musicInfo').onclick=async()=>{try{await device.openMusic({app:homePrefs.musicApp})}catch{}}
 const volume=to=>async()=>{try{drawVolume(await device.volume({to}))}catch{}}
 $('volUp').onclick=volume('up');$('volDown').onclick=volume('down');$('volMute').onclick=volume('mute');setupMusic()
 const paint=$('paint');paint.replaceChildren(...Object.keys(paints).map(k=>new Option(k,k)));paint.value=homePrefs.color
 paint.onchange=()=>{homePrefs.color=paint.value;saveHome();drawPaint()}
 for(const [id,key] of [['steerFlip','flip'],['keepAwake','awake']]){$(id).checked=homePrefs[key];$(id).onchange=()=>{homePrefs[key]=$(id).checked;saveHome();updateHome()}}
 for(const key of Object.keys(parts)){
  const label=document.createElement('label'),box=document.createElement('input'),text=document.createElement('span')
  box.type='checkbox';box.id='show-'+key;box.checked=homePrefs.show[key];text.dataset.h=key==='dial'?'dial':key+'Part'
  box.onchange=()=>{homePrefs.show[key]=box.checked;saveHome();applyParts()}
  label.append(box,' ',text);$('partList').append(label)
 }
 for(const [key,text] of [['warnBrake',()=>ht('alarm')],['warnLights',()=>ht('lightsLeft')],['warnBelt',()=>xt('beltAlarm')],['warnDoor',()=>xt('doorAlarm')],['warnHazard',()=>xt('hazardAlarm')],['wipers',()=>xt('wipers')],['defog',()=>xt('defog')]]){
  const label=document.createElement('label'),box=document.createElement('input'),span=document.createElement('span');box.type='checkbox';box.id='set-'+key;box.checked=homePrefs[key]!==false;span.translate_=text
  box.onchange=()=>{homePrefs[key]=box.checked;saveHome();updateHome()};label.append(box,' ',span);$('warnList').append(label)
 }
 setupLooks();$('reach').onclick=()=>{if(handStill()&&($('reach').dataset.hand||pack.get('gear',performance.now())==='P'))return openGoal();reachMore=!reachMore;updateReach()}
 $('fan').innerHTML=fanArt;$('climSteps').innerHTML='<i></i>'.repeat(9)+'<i class="max">MAX</i>'
 if(window.ResizeObserver)new ResizeObserver(sizeDial).observe($('dial'));sizeDial()
 drawPaint();homeReady=true;applyParts();setupNavi();setInterval(pollMusic,2000);pollMusic()
}
// A part that is off is not drawn, not updated and leaves no gap.
function applyParts(){
 const s=homePrefs.show
 for(const k of ['dial','charge','car','climate','minis'])$(k).hidden=!s[k]
 $('detailsHead').hidden=$('cards').hidden=$('layout-cards').hidden=!s.details
 // Without the dial the range check stands on its own.
 if(s.dial)$('dial').append($('reach'));else $('home').prepend($('reach'))
 homeClasses()
 if(!s.navi){navi.state=null;navi.results=[];navi.note='';try{navDevice?.disconnect()}catch{}}
 if(s.navi)returned()
 pollNavi();pollMusic();updateHome()
}
// Forgotten while driving off: belt, a door, hazard lights. From about 8 km/h, like the car's own door warning,
// and only when it was reported twice. A tap closes it until the next stop in P, or until it happens again.
const riskSince={belt:{},door:{},hazard:{}}
function driveWarning(t,g){
 const speed=Math.max(g('cluster')??0,g('speed')??0),parked=g('gear')==='P'
 const now={door:homePrefs.warnDoor!==false&&g('door'),belt:homePrefs.warnBelt!==false&&g('belt'),hazard:homePrefs.warnHazard!==false&&g('left')&&g('right')}
 let found=null
 for(const k of ['door','belt','hazard']){
  const s=riskSince[k],at=pack.v[k==='hazard'?'left':k]?.t
  // Hazard lights blink in the message too: dark in between is normal. Count how often both were on together.
  if(k==='hazard'&&homePrefs.warnHazard!==false&&!parked){
   if(now.hazard){if(at!==s.seen){s.seen=at;s.times=(s.times||0)+1}}
   else if(s.seen&&at-s.seen<5000)now.hazard=true
   else s.times=s.seen=0
  }
  if(!now[k]||parked){s.since=0;s.off=false;continue}
  if(speed<8){s.since=s.times=0;continue}
  if(!s.since)s.since=at
  // Hazard lights are switched on on purpose at times, so those get a few seconds.
  if(!found&&!s.off&&at>s.since+(k==='hazard'?4000:0)&&(k!=='hazard'||s.times>=3))found=[k,k==='door'&&g('driverDoor')?'doorDriver':k+'Alarm',k+'Do']
 }
 return found
}
// Plain classes instead of newer selectors, so older car radios lay the page out correctly too.
function homeClasses(){
 const list=Object.keys(parts).filter(k=>!homePrefs.show[k]).map(k=>'no-'+k)
 if((!$('naviRoute').hidden||navi.front)&&!$('navi').hidden)list.push('route');if(navi.note==='lost')list.push('lost');if($('navi').hidden)list.push('navi-gone');if($('music').hidden)list.push('music-gone')
 const text=list.join(' ');if($('home').className!==text)$('home').className=text
}
const fanArt='<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2.5"/><g id="fanBlades" fill="currentColor">'+[18,108,198,288].map(a=>'<path d="M30 27c-9-4-10-16-1-20 9 2 10 12 3 20z" transform="rotate('+a+' 30 30)"/>').join('')+'<circle cx="30" cy="30" r="4.5"/></g></svg>'
const airArt=n=>'<svg viewBox="0 0 84 56" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+[10,28,46].slice(0,n).map((y,i)=>'<path d="M4 '+y+'c10-9 18 9 28 0s18 9 28 0M66 '+(y-7)+'l8 7-8 7" opacity="'+(1-i*.18)+'"/>').join('')+'</svg>'
function drawClimate(g,m,n){
 const level=g('fan'),heat=m.heat>.05,cool=m.cool>.05,running=level>0
 const kind=level==null&&!heat&&!cool?'unknown':heat?'warm':cool?'cold':running?'air':'off'
 $('climate').dataset.kind=running||kind!=='air'?kind:'off'
 $('climTitle').textContent=ht({unknown:'fanUnknown',warm:running||level==null?'warm':'preheat',cold:'cold',air:'airOnly',off:'fanOff'}[kind])
 const kW=(heat?m.heat:0)+(cool?m.cool:0),bits=[]
 if(running)bits.push(level>9?'MAX':ht('step')+' '+level)
 if(kW)bits.push(n(kW)+' kW')
 // Heater and airco have no power before READY.
 if(!kW&&g('ready')===false&&!g('ac')&&!g('dc'))bits.push(xt('needReady'))
 $('climInfo').textContent=bits.join(' · ')||(kind==='unknown'?'—':'')
 ;[...$('climSteps').children].forEach((e,i)=>e.classList.toggle('on',i<Math.min(10,level||0)));[...$('climSteps').children].forEach((e,i)=>e.classList.toggle('last',i===Math.min(10,level||0)-1))
 const air=running?airArt(level>6?3:level>3?2:1):'';if($('climAir').innerHTML!==air&&drawClimate.air!==air){drawClimate.air=air;$('climAir').innerHTML=air}
 const speed=running?(2.4-Math.min(10,level)*.2).toFixed(1)+'s':'0s';if(drawClimate.speed!==speed){drawClimate.speed=speed;$('fanBlades').style.animationDuration=speed}
}
// If the indicator report itself blinks, bridge the dark half so the lamp keeps running.
const turnState={left:{},right:{}}
function turning(k,t){
 const m=pack.v[k],s=turnState[k];if(!m||pack.get(k,t)==null)return false
 if(m.t!==s.t){
  if(m.x&&!s.x&&s.last&&m.t-s.last<2600)s.blinks=m.t
  if(m.x)s.last=m.t
  s.t=m.t;s.x=m.x
 }
 return m.x||(s.blinks&&t-s.blinks<6000&&t-s.last<1500)||false
}
// 45 degrees at the wheel turns the car 9 degrees, 90 gives 16, full lock about 35.
const carAngle=s=>Math.sign(s)*37*(1-Math.exp(-Math.abs(s)/155))
function drawPaint(){
 const [a,b,c]=paints[homePrefs.color]||paints.white
 for(const [k,v] of [['--paintA',a],['--paintB',b],['--paintC',c]])$('carArt').style.setProperty(k,v)
}
async function pollMusic(){
 const box=$('music');box.hidden=!device||!homePrefs.show.music;homeClasses()
 if(box.hidden||document.hidden)return
 try{musicState=await device.music()}catch{}
 // Titles of the chosen app, or Spotify's own broadcast. Nothing known: say what a tap does.
 const app=homePrefs.musicApp?homePrefs.musicName:'Spotify',known=musicState.track&&(musicState.titles||!homePrefs.musicApp||app==='Spotify')
 $('musicTitle').textContent=known?musicState.track:homePrefs.musicApp?app:ht('music')
 $('musicArtist').textContent=known?[musicState.artist,musicState.app||'Spotify'].filter(Boolean).join(' · '):xt('musicOpen').replace('{n}',app)
 drawVolume(musicState)
 if(document.activeElement!==$('musicTitles'))$('musicTitles').checked=!!musicState.titles
 $('musicPlay').dataset.playing=String(!!musicState.playing)
}
function drawVolume(s){
 $('volume').hidden=!(homePrefs.volume&&s?.max>0&&!s.fixed);if($('volume').hidden)return
 $('volBar').firstChild.style.width=(100*s.volume/s.max).toFixed(0)+'%';$('volMute').dataset.off=String(s.volume===0)
}
async function setupMusic(){
 $('musicCard').hidden=!device?.volume;if($('musicCard').hidden)return
 $('volShow').checked=homePrefs.volume;$('volShow').onchange=()=>{homePrefs.volume=$('volShow').checked;saveHome();drawVolume(musicState)}
 // Android itself gives this permission. The box shows how it really is.
 $('musicTitles').onchange=()=>{$('musicTitles').checked=!!musicState.titles;device.titleAccess().catch(()=>{})}
 const list=$('musicApp'),keep=()=>{const own=[...list.options].find(o=>o.value===homePrefs.musicApp);if(!own&&homePrefs.musicApp)list.add(new Option(homePrefs.musicName,homePrefs.musicApp));list.value=homePrefs.musicApp}
 list.replaceChildren(new Option('Spotify',''));keep()
 list.onchange=()=>{homePrefs.musicApp=list.value;homePrefs.musicName=list.value?list.selectedOptions[0].text.replace('♪ ',''):'';saveHome();pollMusic()}
 try{
  const apps=(await device.musicApps()).apps.sort((a,b)=>(b.player-a.player)||a.name.localeCompare(b.name))
  for(const x of apps)list.add(new Option((x.player?'♪ ':'')+x.name,x.id));list.replaceChildren(...[...list.options].filter((o,i,all)=>all.findIndex(q=>q.value===o.value)===i));keep()
 }catch{}
}
// Only with a route: the distance comes from OsmAnd.
// Total distance of the car. The last known value stays when the car is off.
let odoShown=0
try{odoShown=Math.max(0,Math.min(999999,+localStorage.odo||0))}catch{}
function drawOdo(km){
 if(km&&km!==odoShown){odoShown=km;try{localStorage.odo=km}catch{}}
 $('odo').hidden=!odoShown;const text=odoShown?techNumber(Math.round(dist(odoShown))):'',key=text+distUnit();if(drawOdo.text===key)return
 drawOdo.text=key;$('odoVal').innerHTML=[...text].map(c=>/\d/.test(c)?'<i>'+c+'</i>':'<u>'+c+'</u>').join('')+'<em> '+distUnit()+'</em>'
}
let reachMore=false
function updateReach(){
 const t=performance.now(),route=naviOn()&&routeActive(),hand=route?0:goalLeft(record,pack.get('odo',t),Date.now()),km=route?navi.state.leftDistance/1000:hand,range=pack.get('range',t),soc=pack.get('soc',t),box=$('reach')
 // Without navigation a distance can be typed in, standing still only.
 const empty=!route&&!hand&&pack.get('gear',t)==='P'&&!pack.get('ac',t)&&!pack.get('dc',t),show=homePrefs.show.reach&&(km>0||empty)&&range>0&&Number.isFinite(soc)
 box.hidden=!show;$('dial').classList.toggle('goal',show&&homePrefs.show.dial)
 box.dataset.hand=route?'':'1'
 if(!show)return
 if(empty){box.dataset.state='add';$('reachOut').textContent='+ '+xt('goalAdd');return}
 // The car's own range estimate, reduced to what is left over the distance.
 const left=soc*(1-km/range),state=left<0?'no':left<10?'tight':'ok'
 box.dataset.state=state
 if(hand&&reachMore){$('reachOut').textContent='⚑ '+Math.ceil(dist(km))+' '+distUnit()+' · '+Math.round(left)+' %';return}
 $('reachOut').textContent=state==='no'?'✕ '+xt('reachShort').replace('{n}',Math.ceil(dist(km-range))+' '+distUnit()):(state==='ok'?'✓ ':'! ')+xt('reachLeft').replace('{n}',Math.round(left)+' %'+(reachMore?' · '+Math.round(dist(range-km))+' '+distUnit():''))
}
const handStill=()=>!((pack.get('speed',performance.now())??0)>=3||(pack.get('cluster',performance.now())??0)>=3)
function openGoal(){
 const pop=$('goalPop'),box=$('goalBox'),g=record.goal;box.replaceChildren();pop.hidden=false
 if(routeActive()){
  // A route goes before a typed distance, so that has to end first.
  element(box,'h3',nt('navigation'));const row=element(box,'div');row.className='navrow';const stop=element(row,'button',xt('navStop')),back=element(row,'button',tr('cancel'));stop.id='goalStop';stop.className='primary';stop.onclick=()=>{pop.hidden=true;stopRoute(openGoal)};back.id='goalCancel';back.onclick=()=>{pop.hidden=true};back.focus();return
 }
 element(box,'h3',xt('goalAsk'));const field=element(box,'label','');const input=element(field,'input');input.id='goalKm';input.type='text';input.inputMode='decimal';input.maxLength=6;element(field,'span',' '+distUnit())
 if(g)input.value=String(Math.ceil(dist(g.km-g.done)))
 const two=element(box,'label','');two.className='goalBoth';const both=element(two,'input');both.type='checkbox';both.id='goalBoth';element(two,'span',' '+xt('goalBack'))
 const row=element(box,'div');row.className='navrow';const button=(text,go,id)=>{const b=element(row,'button',text);b.id=id;b.onclick=go;return b},close=()=>{pop.hidden=true;saveRecord();updateHome()}
 const set=()=>{const x=parseFloat(input.value.replace(',','.'))*(homePrefs.distance==='mi'?KM:1)*(both.checked?2:1);if(!(x>=1&&x<2000)){input.focus();return}record.goal={km:x,done:0,at:Date.now(),odo:null};reachMore=false;close()}
 button(xt('goalSet'),set,'goalSet').className='primary';if(g)button(xt('goalClear'),()=>{record.goal=null;close()},'goalClear');button(tr('cancel'),close,'goalCancel')
 input.onkeydown=e=>{if(e.key==='Enter')set()};input.focus()
}
function updateHome(){
 if(!homeReady)return
 const t=performance.now(),g=k=>pack.get(k,t),kW=g('kW'),gear=g('gear'),speed=g('speed'),park=g('park')
 for(const i of $('gears').children)i.classList.toggle('on',i.dataset.g===gear)
 const fill=$('gaugeFill')
 gaugeGoal=kW;speedGoal=parseFloat($('speed').textContent)||0;if(!gaugeBusy)moveGauge();clockTexts(t,kW);$('pwrVal').classList.toggle('regen',kW<0)
 $('socFill').style.width=(g('soc')??0)+'%';$('socFill').dataset.low=String(g('soc')<15)
 const left=turning('left',t),right=turning('right',t)
 drawOdo(g('odo'))
 // Lights as reported by the car. Unknown stays off and grey.
 const on={side:g('side'),low:g('low'),high:g('high'),front:g('fogF'),rear:g('fogR'),turn:left||right,stop:g('brake'),brake:park,wipers:g('wiperF')||g('wiperR'),defog:g('defog')}
 for(const e of document.querySelectorAll('.lamp')){
  const k=e.dataset.lamp;if(k==='wipers'||k==='defog')e.hidden=homePrefs[k]===false;e.classList.toggle('on',!!on[k])
  e.querySelector('span').textContent=k==='brake'?ht(park==null?'brake':park?'brakeOn':'brakeOff'):k==='stop'?ht('stopLamp'):k==='turn'&&(left||right)?ht(left&&right?'hazard':left?'turnLeft':'turnRight'):k==='wipers'||k==='defog'?xt(k):ht(k)
  if(k==='turn'){e.classList.toggle('single',left!==right);e.classList.toggle('flip',right&&!left)}
 }
 const car=$('carArt').classList
 for(const [k,v] of Object.entries({low:on.low,high:on.high,front:on.front,rear:on.rear,tail:on.side||on.low,stop:on.stop,left,right,wipef:homePrefs.wipers!==false&&g('wiperF'),wiper:homePrefs.wipers!==false&&g('wiperR'),defog:homePrefs.defog!==false&&on.defog}))car.toggle('is-'+k,!!v)
 const steer=(g('steer')??0)*(homePrefs.flip?-1:1)
 const angle=carAngle(steer),bend=Math.abs(angle)<1.5?0:angle*3.1
 $('carBody').style.transform='rotate('+angle.toFixed(1)+'deg)'
 $('steerLines').setAttribute('d',bend?[60,128].map(x=>'M'+x+' 58C'+[x+bend*.1,24,x+bend*.5,-4,x+bend,-20+Math.abs(bend)*.12].map(v=>v.toFixed(1)).join(' ')).join(''):'')
 for(const w of document.querySelectorAll('.wheel'))w.style.transform='rotate('+Math.max(-24,Math.min(24,steer/8)).toFixed(1)+'deg)'
 // Parking brake: warn only on a report received after the car started moving.
 const moving=speed>=3
 if(moving&&!$('goalPop').hidden)$('goalPop').hidden=true
 if(!moving)movingSince=0
 else if(!movingSince)movingSince=t
 if(elm)elm.urgent=moving&&park?'346':null
 const alarm=homePrefs.warnBrake!==false&&moving&&park===true&&pack.v.park.t>=movingSince
 const lit=on.side||on.low||on.high||on.front||on.rear
 if(gear==='P'&&!g('ac')&&!g('dc')&&lit){if(!parkedSince)parkedSince=t}else{parkedSince=0;lightsHidden=false}
 const risk=alarm?null:driveWarning(t,g),reminder=homePrefs.warnLights!==false&&!alarm&&!risk&&parkedSince&&t-parkedSince>10000&&!lightsHidden
 const box=$('alarm'),extra=!alarm&&!risk&&!reminder?notice(t,g):null;box.hidden=!alarm&&!risk&&!reminder&&!extra
 if(risk){box.dataset.kind=risk[0];$('alarmTitle').textContent=xt(risk[1]);$('alarmText').textContent=xt(risk[2])}
 else if(extra){box.dataset.kind=extra[0];$('alarmTitle').textContent=xt(extra[0])+extra[2];$('alarmText').textContent=xt(extra[1])}
 else  if(!box.hidden){box.dataset.kind=alarm?'brake':'lights';$('alarmTitle').textContent=ht(alarm?'alarm':'lightsLeft');$('alarmText').textContent=ht(alarm?'alarmDo':'lightsDo')}
 if(!box.hidden){const art=box.dataset.kind==='brake'?'brake':box.dataset.kind==='belt'?'belt':box.dataset.kind==='lights'?'side':'warn';if(box.dataset.art!==art){box.dataset.art=art;$('alarmIcon').innerHTML=icon(art)}}
 // Warnings stay in the part of the log that is not overwritten so soon.
 const shown=box.hidden?'':box.dataset.kind;if(shown!==(updateHome.shown||'')){noteEvent(new Date().toISOString()+' WARNING '+(shown||'gone')+' · '+Math.round(speed||0)+' km/h');updateHome.shown=shown}
 const loud=alarm?'brake':risk?.[0]||''
 if(loud&&loud!==updateHome.alarmed){try{navigator.vibrate?.([300,150,300])}catch{}if(tab!==0)openTab(0)}
 updateHome.alarmed=loud
 const m=pack.metrics(t,+$('capacity').value),n=(x,d=1)=>Number.isFinite(x)?techNumber(+x.toFixed(d)):'—'
 // The moment itself jumps too much to say anything. The technical page still has it.
 if(t-(updateHome.usedAt??-1e9)>=5000||updateHome.unit!==homePrefs.distance){updateHome.usedAt=t;updateHome.unit=homePrefs.distance;$('miniUsage').textContent=n(usage(recentUsage()??NaN))}
 $('miniTemp').textContent=$('packTemp').textContent
 if(homePrefs.show.climate)drawClimate(g,m,n)
 $('miniTrip').textContent=n(pack.driven?dist(pack.km):NaN)+' '+distUnit()
 updateReach()
 const want=homePrefs.awake&&!!elm
 if(device&&want!==awakeState){awakeState=want;Promise.resolve(device.awake({on:want})).catch(()=>{})}
}
function translateHome(){
 if(!homeReady)return
 for(const [id,text] of [['navi',nt('navigation')],['charge',ht('battery')],['climate',ht('climate')],['music',ht('music')]])$(id).dataset.label=text
 $('gaugeLeft').textContent=ht('charge');$('gaugeRight').textContent=ht('power')
 for(const e of document.querySelectorAll('#warnList span'))e.textContent=e.translate_()
 for(const e of document.querySelectorAll('[data-a]'))e.setAttribute('aria-label',xt(e.dataset.a))
 for(const e of document.querySelectorAll('[data-h]'))e.textContent=ht(e.dataset.h)
 for(const e of document.querySelectorAll('[data-n]'))e.textContent=nt(e.dataset.n);drawNavi();for(const o of $('paint').options)o.textContent=wordFor(paintNames,o.value);$('connectHint').textContent=wordFor(appText,'connectHint')
 pollMusic();updateHome()
}
