'use strict'
// One log for problem reports. Nothing leaves the phone until the user shares it.
const appVersion='1.0.0-beta.4'
// The address of the project, for the button that e-mails the log. Empty: no button.
const mailAddress='tripletdash@proton.me'
const supportText={
 title:['Hulp bij problemen','Help with problems','Hilfe bei Problemen','Aide en cas de problème'],
 info:['Werkt er iets niet? Deel het logbestand. Er staan technische gegevens van de app, je telefoon, de dongle en de auto in, en soms de kilometerstand. Geen locatie, contacten of muziek. Een chassisnummer wordt weggelaten.','Something not working? Share the log file. It holds technical data about the app, phone, adapter and car, and sometimes the odometer. No location, contacts or music. A chassis number is left out.','Etwas funktioniert nicht? Teile die Protokolldatei. Sie enthält technische Daten zu App, Telefon, Adapter und Auto, manchmal den Kilometerstand. Keine Standorte, Kontakte oder Musik. Die Fahrgestellnummer wird entfernt.','Un problème ? Partagez le journal. Il contient des données techniques sur l’app, le téléphone, l’adaptateur et la voiture, parfois le kilométrage. Ni position, ni contacts, ni musique. Le numéro de châssis est retiré.'],
 describe:['Wat ging er mis? (mag leeg blijven)','What went wrong? (optional)','Was ging schief? (optional)','Que s’est-il passé ? (facultatif)'],
 share:['Logbestand delen','Share log file','Protokoll teilen','Partager le journal'],
 saved:['Opgeslagen in Downloads','Saved in Downloads','In Downloads gespeichert','Enregistré dans Téléchargements'],
 failed:['Delen is niet gelukt','Sharing failed','Teilen fehlgeschlagen','Échec du partage']
}
function st(key){return wordFor(supportText,key,key==='failed'?'shareFailed':key)}
function redact(text){
 return String(text)
  .replace(/((?:"vin"\s*:\s*"|\bVIN[ \t]*(?:[:=][ \t]*)?))([A-HJ-NPR-Z0-9]{17})(?![A-HJ-NPR-Z0-9])/gi,'$1[VIN]')
  .replace(/\b(?:[0-9A-F]{2}:){5}[0-9A-F]{2}\b/gi,'[Bluetooth]')
  // 6FA carries the chassis number in parts.
  .replace(/\b6FA(?:[0-9A-F]{2}){1,8}\b/g,'6FA[VIN]')
}
// Connection changes and errors survive longer than the fast traffic log.
// They are kept when the app closes, so a log tells about the whole day.
const eventLog=(()=>{try{const x=JSON.parse(localStorage.events||'[]');return Array.isArray(x)?x.filter(s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT/.test(s)).slice(-300):[]}catch{return []}})()
function saveEvents(){try{localStorage.events=JSON.stringify(eventLog.slice(-300))}catch{}}
function noteEvent(line){eventLog.push(line);if(eventLog.length>400)eventLog.splice(0,100)}
// Average difference between dash signal and wheels, per speed range. Helps to match other cars.
const speedSum={}
function notePair(dash,wheel){if(!(wheel>=20))return;const k=Math.floor(wheel/20)*20,x=speedSum[k]||(speedSum[k]=[0,0]);x[0]+=dash-wheel;x[1]++}
const speedPairs=()=>Object.entries(speedSum).map(([k,[s,n]])=>k+'+: '+(s/n).toFixed(1)+' ('+n+')').join(' · ')||'no pairs'
function supportLog(note=''){
 const t=performance.now(),data=Object.entries(pack.v).filter(([k])=>!/^[ct]\d/.test(k))
 return redact([
  'TripletDash '+appVersion+' · '+new Date().toISOString(),
  'NOTE '+(note||'—'),
  'PHONE '+navigator.userAgent,
  'SCREEN '+innerWidth+'x'+innerHeight+' · '+locale,
  'ADAPTER '+(elm?.adapter||'—')+' · '+(ble?'BLE':'SPP')+' · '+(elm?.stn?'STN':elm?.grouped?'groups':'single')+' · '+detail,
  'STATE '+phase+' · errors '+errors+' · retries '+tries+' · buffer '+high+' · bus errors '+(elm?.canErrors||0)+' · order '+(elm?.stn?'all':elm?.quick?'quick':'calm')+' · step '+Elm.level+' · '+paceNote(),
  'SETTINGS cells '+$('cells').value+'/'+pack.count+(pack.counted?' (measured '+pack.counted+')':'')+' · capacity '+$('capacity').value+' · '+JSON.stringify({...homePrefs,musicApp:undefined,musicName:undefined}),
  'SPEED dash '+(pack.get('cluster',t)??'—')+' · wheel '+(pack.get('speed',t)?.toFixed(1)??'—')+' · '+speedPairs(),
  '','== FRAMES ==',...Object.keys(counts).sort().map(k=>k+' '+counts[k]+' · '+(rates[k]||0).toFixed(1)+' Hz'),
  '','== VALUES (age s) ==',data.map(([k,v])=>k+'='+(typeof v.x==='number'?+v.x.toFixed(3):v.x)+' ('+((t-v.t)/1000).toFixed(1)+')').join(' · '),
  'cells '+Object.keys(pack.v).filter(k=>/^c\d/.test(k)).length+' · temperatures '+Object.keys(pack.v).filter(k=>/^t\d/.test(k)).length,
  '','== LAST FRAMES ==',Object.entries(liveTech.last).map(([,v])=>v.raw).join(' · ')||'—',
  '','== LAST FAULT CODE SCAN ==',window.liveReport?JSON.stringify(window.liveReport):'—',
  '','== EVENTS ==',...eventLog,
  '','== MINUTES ==',...minuteText(t),
  '','== TRAFFIC ==',lines(logs.length)
 ].join('\n'))
}
async function shareText(prefix,text,extra={}){
 const name=prefix+'-'+new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')+'.txt'
 if(device?.share)return (await device.share({name,text,...extra})).name
 return (await radio.exportLog({text})).name
}
function setupSupport(){
 const note=$('supportNote'),out=$('supportStatus')
 $('shareLog').onclick=async()=>{
  $('shareLog').disabled=true
  try{out.textContent=st('saved')+' · '+await shareText('TripletDash-log',supportLog(note.value))}
  catch{out.textContent=st('failed')}
  finally{$('shareLog').disabled=false}
 }
 $('mailLog').onclick=async()=>{try{out.textContent=st('saved')+' · '+await shareText('TripletDash-log',supportLog(note.value),{mail:mailAddress,subject:'TripletDash '+appVersion})}catch{out.textContent=st('failed')}}
}
function translateSupport(){
 for(const e of document.querySelectorAll('[data-s]'))e.textContent=st(e.dataset.s)
 $('supportNote').placeholder=st('describe');$('supportNote').setAttribute('aria-label',st('describe'))
}
if(typeof module!=='undefined')module.exports={redact,supportText}
