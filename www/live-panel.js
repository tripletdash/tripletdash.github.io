'use strict'
function element(parent,type,text){
 const e=document.createElement(type)
 if(text!=null)e.textContent=text
 parent.append(e);return e
}
function action(parent,label,fn,disabled=false){
 const e=element(parent,'button',label);e.disabled=disabled;e.onclick=fn;return e
}
function fold(parent,id,label,open){
 const d=element(parent,'details');d.dataset.uid=id;d.open=open.has(id)
 element(d,'summary',label);return d
}
// Diagnosis screen for real ECU data. The practice simulation stays separate below it.
const liveWords={
 title:['Foutcodes van de auto','Vehicle fault codes','Fehlercodes des Fahrzeugs','Codes défaut du véhicule'],
 intro:['Zet de auto stil in P, handrem aan, laadkabel los en contact op ON (READY is niet nodig). Tijdens de scan staan de live meters even stil.','Park in P, parking brake on, charging cable unplugged and switch ON (READY not needed). Live gauges pause during the scan.','In P parken, Handbremse an, Ladekabel ab, Zündung ON (READY nicht nötig). Live-Anzeigen pausieren während des Scans.','Stationner en P, frein à main serré, câble débranché, contact sur ON (READY inutile). Les jauges s’arrêtent pendant l’analyse.'],
 scan:['Foutcodes uitlezen','Read fault codes','Fehlercodes lesen','Lire les codes'],
 cancel:['Stoppen','Stop','Stopp','Arrêter'],
 report:['Rapport delen','Share report','Bericht teilen','Partager le rapport'],
 offline:['Maak eerst verbinding met de dongle.','Connect to the adapter first.','Zuerst mit dem Adapter verbinden.','Connectez d’abord l’adaptateur.'],
 ready:['Klaar om uit te lezen.','Ready to read.','Bereit zum Lesen.','Prêt à lire.'],
 busy:['Bezig met uitlezen…','Reading…','Wird gelesen…','Lecture…'],
 clearing:['Bezig met wissen. Laat het contact aan.','Clearing. Keep the switch ON.','Wird gelöscht. Zündung eingeschaltet lassen.','Effacement en cours. Laissez le contact.'],
 done:['Scan voltooid','Scan finished','Scan abgeschlossen','Analyse terminée'],
 answered:['modules gelezen','modules read','Module gelesen','modules lus'],
 found:['foutcode(s)','fault code(s)','Fehlercode(s)','code(s) défaut'],
 stopped:['Gestopt','Stopped','Gestoppt','Arrêté'],
 failed:['Uitlezen mislukt','Reading failed','Lesen fehlgeschlagen','Échec de la lecture'],
 waiting:['wacht','waiting','wartet','en attente'],
 scanning:['bezig','reading','liest','lecture'],
 none:['geen foutcodes','no fault codes','keine Fehlercodes','aucun code'],
 noResponse:['geen antwoord – toestand onbekend','no answer – state unknown','keine Antwort – Zustand unbekannt','pas de réponse – état inconnu'],
 negative:['verzoek geweigerd','request refused','Anfrage abgelehnt','demande refusée'],
 pending:['antwoord bleef uit','answer stayed pending','Antwort blieb aus','réponse en attente'],
 invalid:['onleesbaar antwoord','unreadable answer','unlesbare Antwort','réponse illisible'],
 adapterError:['adapter- of busfout','adapter or bus error','Adapter- oder Busfehler','erreur adaptateur ou bus'],
 cancelled:['niet gelezen','not read','nicht gelesen','non lu'],
 blocked:['niet gelezen','not read','nicht gelesen','non lu'],
 active:['nu aanwezig','present now','jetzt vorhanden','présent'],
 stored:['opgeslagen, nu niet aanwezig','stored, not present now','gespeichert, jetzt nicht vorhanden','mémorisé, absent'],
 intermittent:['nog niet bevestigd','not yet confirmed','noch nicht bestätigt','pas encore confirmé'],
 unclear:['status onduidelijk','status unclear','Status unklar','état incertain'],
 lamp:['waarschuwingslamp','warning lamp','Warnleuchte','témoin'],
 unknown:['Geen omschrijving in de app','No description in the app','Keine Beschreibung in der App','Aucune description'],

 obc:['De boordlader heeft in het handboek eigen nummers (01–45). Vergelijk daarom ook de ruwe gegevens.','The charger uses its own numbers (01–45) in the manual. Compare the raw data too.','Das Ladegerät nutzt im Handbuch eigene Nummern (01–45). Auch Rohdaten vergleichen.','Le chargeur a ses propres numéros (01–45) dans le manuel. Comparez aussi les données brutes.'],
 optional:['Meestal normaal: deze code hoort bij een optie die op veel auto’s ontbreekt. Zonder die optie komt hij na wissen direct terug.','Usually normal: this code belongs to an option many cars lack. Without it the code returns right after clearing.','Meist normal: Der Code gehört zu einer Option, die vielen Fahrzeugen fehlt. Er kehrt nach dem Löschen sofort zurück.','Généralement normal : option absente de nombreuses voitures. Le code revient aussitôt après effacement.'],
 obcSilent:['Op deze auto niet rechtstreeks uitleesbaar. Laadfouten worden ook door de EV-ECU gemeld.','Not directly readable on this car. Charging faults are also reported by the EV-ECU.','Bei diesem Fahrzeug nicht direkt lesbar. Ladefehler meldet auch das EV-ECU.','Non lisible directement sur cette voiture. L’EV-ECU signale aussi les défauts de charge.'],
 kline:['Airbag (SRS) en klimaatregeling (A/C-ECU) gebruiken een andere lijn (K-line) en zijn niet gelezen.','Airbag (SRS) and climate control (A/C-ECU) use another line (K-line) and were not read.','Airbag (SRS) und Klimaregelung (A/C-ECU) nutzen die K-Line und wurden nicht gelesen.','L’airbag (SRS) et la climatisation (A/C-ECU) utilisent la K-line et n’ont pas été lus.'],
 clear:['Foutcodes wissen','Clear fault codes','Fehlercodes löschen','Effacer les codes'],
 noClear:['Wissen is voor deze module uitgeschakeld.','Clearing is disabled for this module.','Löschen ist für dieses Modul gesperrt.','L’effacement est désactivé pour ce module.'],
 effect:['Dit wist alle foutcodes van deze module, met de bijbehorende opgeslagen momentopnamen. Het repareert niets en kan niet ongedaan worden gemaakt. Fouten die nog bestaan, komen terug.','This clears all codes in this module and their stored snapshots. It repairs nothing and cannot be undone. Faults that still exist will return.','Löscht alle Codes dieses Moduls samt Momentaufnahmen. Es repariert nichts und ist endgültig. Bestehende Fehler kehren zurück.','Efface tous les codes du module et leurs données figées. Cela ne répare rien et est irréversible. Les défauts présents reviendront.'],
 unproven:['Dit wiscommando volgt het Mitsubishi-protocol, maar er is voor deze module nog geen praktijkopname van.','This clear command follows the Mitsubishi protocol, but no real recording exists for this module yet.','Dieser Löschbefehl folgt dem Mitsubishi-Protokoll; für dieses Modul gibt es noch keine Praxisaufnahme.','Cette commande suit le protocole Mitsubishi, sans enregistrement réel pour ce module.'],
 hv:['Let op: hier staat een fout van het hoogspannings- of accusysteem bij. Laat die eerst onderzoeken door iemand die bevoegd is voor hoogspanning.','Caution: this includes a high-voltage or battery fault. Have it checked first by a qualified high-voltage technician.','Achtung: Hochspannungs- oder Batteriefehler. Zuerst von einer Hochvolt-Fachkraft prüfen lassen.','Attention : défaut haute tension ou batterie. Faites-le d’abord contrôler par un technicien habilité.'],
 confirm:['De auto staat stil in P, handrem aan, laadkabel los, contact op ON.','The car is parked in P, parking brake on, cable unplugged, switch ON.','Fahrzeug steht in P, Handbremse an, Kabel ab, Zündung ON.','Voiture en P, frein serré, câble débranché, contact sur ON.'],
 go:['Rapport opslaan en wissen','Save report and clear','Bericht speichern und löschen','Enregistrer et effacer'],
 back:['Niet wissen','Do not clear','Nicht löschen','Ne pas effacer'],
 saveFirst:['Niet gewist: het rapport kon niet worden opgeslagen.','Not cleared: the report could not be saved.','Nicht gelöscht: Bericht konnte nicht gespeichert werden.','Non effacé : rapport non enregistré.'],
 cleared:['Gewist. Bij opnieuw uitlezen zijn er geen foutcodes meer.','Cleared. Reading again shows no fault codes.','Gelöscht. Erneutes Lesen zeigt keine Codes.','Effacé. La relecture ne montre aucun code.'],
 remaining:['Wissen uitgevoerd, maar er staan nog foutcodes. Die fouten bestaan waarschijnlijk nog.','Clear accepted, but codes remain. Those faults probably still exist.','Löschen ausgeführt, aber Codes bleiben. Die Fehler bestehen vermutlich noch.','Effacement accepté, mais des codes restent. Ces défauts existent sans doute encore.'],
 rejected:['De module weigerde het wissen.','The module refused to clear.','Das Modul lehnte das Löschen ab.','Le module a refusé l’effacement.'],
 unknownResult:['Resultaat onbekend. Lees opnieuw uit voordat je iets anders doet.','Result unknown. Read again before doing anything else.','Ergebnis unbekannt. Zuerst erneut lesen.','Résultat inconnu. Relisez avant toute autre action.'],
 notCleared:['Er is niets gewist','Nothing was cleared','Es wurde nichts gelöscht','Rien n’a été effacé'],
 changed:['de foutcodes zijn veranderd sinds de scan; lees opnieuw uit','the codes changed since the scan; read again','Codes haben sich seit dem Scan geändert; erneut lesen','les codes ont changé depuis l’analyse ; relisez'],
 readFailed:['de module was niet opnieuw te lezen','the module could not be read again','Modul nicht erneut lesbar','relecture du module impossible'],
 sessionFailed:['de module gaf geen toegang tot de diagnosesessie','the module did not open the diagnostic session','Diagnosesitzung nicht geöffnet','session de diagnostic refusée'],
 gearUnknown:['rijstand onbekend – staat het contact aan?','gear unknown – is the switch ON?','Fahrstufe unbekannt – Zündung an?','rapport inconnu – contact mis ?'],
 notInP:['zet de auto in P','put the car in P','in P schalten','mettez en P'],
 speedUnknown:['snelheid onbekend','speed unknown','Geschwindigkeit unbekannt','vitesse inconnue'],
 moving:['de auto rijdt','the car is moving','Fahrzeug bewegt sich','la voiture roule'],
 chargeUnknown:['laadstatus onbekend','charging state unknown','Ladestatus unbekannt','état de charge inconnu'],
 charging:['de auto laadt; haal de laadkabel los','the car is charging; unplug the cable','Fahrzeug lädt; Kabel abziehen','la voiture charge ; débranchez'],
 search:['Foutcode opzoeken','Look up a fault code','Fehlercode nachschlagen','Rechercher un code'],
 searchHint:['Code of woord, bijvoorbeeld P1A32 of pomp','Code or word, for example P1A32','Code oder Wort, z. B. P1A32','Code ou mot, par ex. P1A32'],
 searchNone:['Niet gevonden','Not found','Nicht gefunden','Introuvable']
}
const liveLanguages=['nl','en','de','fr']
function lw(key){
 const row=liveWords[key]
 if(!row)return key
 const i=liveLanguages.indexOf(locale)
 if(i>=0)return row[i]
 return key==='cancel'?tr('stop'):liveMore[locale]?.[key]||row[1]
}
function describeLive(ecu,code){
 const text=dtcNl.describe(ecu,code)
 return text?faultText(text):lw('unknown')
}
// Fault descriptions exist in Dutch and English. Other languages show the English text, marked as such.
const helpOpen=new Set()
// What it means in plain words, unfolded on request.
function explanation(parent,id,text,optional){
 if(!text)return
 const d=element(parent,'details'),e=explainFault(text,optional),mark=locale==='nl'||locale==='en'?'':'EN · ';d.className='faultHelp';d.open=helpOpen.has(id)
 d.ontoggle=()=>{if(d.open)helpOpen.add(id);else helpOpen.delete(id)}
 element(d,'summary',xt('explain'));element(d,'p',mark+e.what)
 const line=(k,v,level)=>{const q=element(d,'p');element(q,'b',xt(k)+' ');const x=element(q,'span',v);if(level!=null)x.dataset.level=level}
 line('drive',e.drive,e.level);line('causes',e.causes);line('checks',e.checks);element(d,'small',xt('general'))
}
const faultText=text=>locale==='nl'?text:(locale==='en'?'':'EN · ')+englishFault(text)
function liveReportText(report,clears){
 const out=['TripletDash '+appVersion,new Date(report.started).toLocaleString(locale),'Adapter '+(report.adapter||'—'),'']
 for(const m of report.modules){
  out.push(m.name+' '+m.tx+'/'+m.rx+' · '+(m.state==='ok'?(m.codes.length?m.codes.length+' '+lw('found'):lw('none')):lw(m.state)+(m.detail?' ('+m.detail+')':'')))
  for(const c of m.codes||[])out.push('  '+c.code+' · '+describeLive(m.name,c.code)+' · '+lw(c.storage==='none'?'unclear':c.storage)+(c.lamp?' · '+lw('lamp'):'')+(dtcNl.optional(m.name,c.code)?' · '+lw('optional'):'')+' · 0x'+c.raw.toString(16).padStart(2,'0'))
  if(m.identity)out.push('  1A87 '+m.identity)
  if(m.battery)out.push('  2101 '+m.battery)
 }
 out.push('',lw('kline'))
 for(const c of clears)out.push('',lw('clear')+' · '+c.name+' · '+new Date(c.started).toLocaleString(locale)+' · '+c.state+(c.detail?' ('+c.detail+')':''),'  < '+c.before.map(x=>x.code).join(' '),'  > '+(c.after?c.after.map(x=>x.code).join(' ')||'—':'?'))
 out.push('','RAW',JSON.stringify({format:'imiev.dtc.1',report,clears}))
 return redact(out.join('\n'))
}
function mountLiveDiagnosis(){
 const page=$('p7')
 const root=document.createElement('div');root.className='card';root.id='liveDiag'
 page.prepend(root)
 const title=element(root,'strong',''),intro=element(root,'p','')
 const bar=element(root,'div');bar.className='diagbar'
 const scan=element(bar,'button','');scan.className='primary';scan.id='liveScan'
 const cancel=element(bar,'button','');cancel.id='liveCancel'
 const save=element(bar,'button','');save.id='liveSave'
 const meter=element(root,'progress');meter.id='liveProgress';meter.value=0
 const status=element(root,'p','');status.id='liveStatus';status.setAttribute('role','status')
 const ask=element(root,'div');ask.id='liveConfirm'
 const list=element(root,'div');list.id='liveModules'
 const note=element(root,'small','')
 let report=null,clears=[],job=null,mode='',message=null,plan=null,seen=new Set()
 const online=()=>!!elm&&!!elm.ready&&!paceTest.busy
 const say=(key,extra='')=>{message={key,extra}}
 const reasons=r=>r.map(lw).join(', ')
 async function store(){
  try{return (await radio.exportLog({text:liveReportText(report,clears)})).name}catch{return null}
 }
 function newJob(progress){
  return new liveDtc.Job({elm,progress,
   read:since=>Object.fromEntries(['gear','speed','ac','dc'].map(k=>{const m=pack.v[k];return [k,m&&m.t>=since?m.x:undefined]}))})
 }
 scan.onclick=async()=>{
  if(job||!online())return
  const chosen=liveDtc.ecus.filter(e=>!e.name.startsWith('CMU'))
  const adapter=elm.adapter
  plan=null;clears=[];seen=new Set();mode='scan';say('busy');report=null
  job=newJob(r=>{report=r;r.adapter=adapter;draw()});draw()
  try{
   report=Object.assign(await job.scan(chosen),{adapter})
   const b=report.modules.find(m=>m.battery),Ah=b&&liveDtc.batteryAh(b.battery,pack.v.soc?.x,liveTech.channels.Ah?.x)
   if(Ah)try{localStorage.bmuAh=JSON.stringify({Ah,at:Date.now()})}catch{}
   if(report.stopped)say('stopped',reasons(report.stopped))
   else say(job.cancelled?'stopped':'done')
  }catch(e){say('failed',String(e.message||e))}
  finally{window.liveReport=report;job=null;mode='';draw()}
 }
 cancel.onclick=()=>{if(job&&mode==='scan'){job.cancel();say('stopped');draw()}}
 save.onclick=async()=>{
  if(!report||job)return
  try{message={text:await shareText('TripletDash-rapport',liveReportText(report,clears))+' · Downloads'}}catch{message={text:tr('saveFail')}}
  draw()
 }
 async function clearNow(){
  if(job||!plan||!online())return
  const {row,ecu}=plan
  plan=null;mode='clear';say('clearing')
  // Reserve the job before the first await, so a second tap cannot start another one.
  job=newJob(()=>{});draw()
  try{
   if(!await store()){say('saveFirst');return}
   const r=await job.clear(ecu,row.codes)
   clears.push(r)
   if(r.after){row.codes=r.after;row.raw=r.afterRaw;row.at=r.ended}
   else if(r.sent){row.state='pending';delete row.codes;delete row.raw}
   if(['cleared','remaining','rejected'].includes(r.state))say(r.state,r.state==='rejected'?r.detail||'':'')
   else if(r.state==='unknown')say('unknownResult',r.detail||'')
   else say('notCleared',r.state==='blocked'?reasons(r.reasons):lw(r.state)+(r.detail?' ('+r.detail+')':''))
   await store()
  }catch(e){say('notCleared',String(e.message||e))}
  finally{job=null;mode='';draw()}
 }
 function drawConfirm(){
  ask.replaceChildren()
  if(!plan)return
  const {row,ecu}=plan
  element(ask,'strong',lw('clear')+' · '+row.name+' · '+row.codes.map(c=>c.code).join(', '))
  if(row.codes.some(c=>dtcNl.highVoltage(row.name,c.code)))element(ask,'p','⚠ '+lw('hv'))
  element(ask,'p',lw('effect'))
  if(ecu.name!=='EV-ECU')element(ask,'p',lw('unproven'))
  const label=element(ask,'label'),check=element(label,'input');check.type='checkbox'
  element(label,'span',' '+lw('confirm'))
  const buttons=element(ask,'div');buttons.className='diagbar'
  const go=action(buttons,lw('go'),clearNow,true)
  check.onchange=()=>{go.disabled=!check.checked}
  action(buttons,lw('back'),()=>{plan=null;draw()})
 }
 function draw(){
  title.textContent=lw('title');intro.textContent=lw('intro')
  scan.textContent=lw('scan');cancel.textContent=lw('cancel');save.textContent=lw('report')
  const open=new Set([...list.querySelectorAll('details[open]')].map(e=>e.dataset.uid))
  list.replaceChildren()
  const rows=report?.modules||[],read=rows.filter(m=>m.state==='ok')
  const left=rows.filter(m=>['waiting','scanning'].includes(m.state)).length
  meter.max=rows.length||1;meter.value=rows.length-left;meter.hidden=mode!=='scan'
  for(const m of rows){
   const count=m.codes?.length
   const label=m.state==='ok'?(count?count+' '+lw('found'):'✓ '+lw('none')):lw(m.state)
   const d=fold(list,'live'+m.name,m.name+' · '+label,open)
   if(count&&!seen.has(m.name)){seen.add(m.name);d.open=true}
   for(const c of m.codes||[]){
    const row=element(d,'div');row.className='liveCode'
    element(row,'b',c.code+' ')
    element(row,'span',describeLive(m.name,c.code))
    element(row,'small',lw(c.storage==='none'?'unclear':c.storage)+(c.lamp?' · '+lw('lamp'):''))
    if(dtcNl.optional(m.name,c.code))element(row,'small','ⓘ '+lw('optional'))
    explanation(row,m.name+' '+c.code,dtcNl.describe(m.name,c.code),dtcNl.optional(m.name,c.code))
   }
   if(m.name==='OBC/DC-DC'&&count)element(d,'p',lw('obc'))
   if(m.name==='OBC/DC-DC'&&m.state==='noResponse')element(d,'p',lw('obcSilent'))
   if(m.detail)element(d,'small',m.detail)
   const ecu=liveDtc.ecus.find(e=>e.name===m.name)
   if(count&&ecu.clear)action(d,lw('clear')+' · '+m.name,()=>{plan={row:m,ecu};draw();ask.scrollIntoView({block:'center'})},!!job||!online())
   else if(count)element(d,'p',lw('noClear'))
  }
  note.textContent=rows.length?lw('kline'):''
  drawConfirm();refresh()
  const total=read.reduce((n,m)=>n+m.codes.length,0)
  if(message?.key==='done')status.textContent=lw('done')+' · '+read.length+'/'+rows.length+' '+lw('answered')+' · '+total+' '+lw('found')
 }
 function refresh(){
  scan.disabled=!!job||!online();cancel.disabled=mode!=='scan';save.disabled=!!job||!report
  if(message?.key==='done')return
  status.textContent=message?(message.text||lw(message.key)+(message.extra?' · '+message.extra:'')):lw(online()?'ready':'offline')
 }
 let was=null
 setInterval(()=>{
  const now=online()
  if(now===was)return
  was=now
  // Buttons inside the results depend on the connection as well.
  if(plan&&!now)plan=null
  if(!job)draw()
 },500)
 // Search works without a connection.
 function drawSearch(){
  $('searchTitle').textContent=lw('search');$('query').placeholder=lw('searchHint');$('query').setAttribute('aria-label',lw('search'))
  const root=$('searchResults'),q=$('query').value.trim();root.replaceChildren()
  if(q.length<2)return
  const word=q.trim().toUpperCase()
  const found=locale==='nl'?dtcNl.search(q):dtcNl.search('').filter(r=>r.code.includes(word)||englishFault(r.text).toUpperCase().includes(word)||r.ecus.includes(word))
  if(!found.length){element(root,'p',lw('searchNone'));return}
  for(const {code,ecus,text} of found.slice(0,30)){
   const row=element(root,'div');row.className='liveCode'
   element(row,'b',code+' ');element(row,'span',faultText(text));element(row,'small',ecus.join(', '))
   if(dtcNl.ecus.some(e=>dtcNl.optional(e,code)))element(row,'small','ⓘ '+lw('optional'))
   explanation(row,'search '+code+text,text,dtcNl.ecus.some(e=>dtcNl.optional(e,code)))
  }
 }
 $('query').oninput=drawSearch
 // Called by the language switch, after the new language is active.
 window.drawDiagnosis=()=>{draw();drawSearch()}
 drawSearch()
 draw()
}
if(typeof module!=='undefined')module.exports={liveWords,liveLanguages}
