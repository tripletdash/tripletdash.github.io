'use strict'
const localKeys=Object.keys(translations)
let locale=localStorage.language||navigator.language.split('-')[0]
if(!Object.hasOwnProperty.call(languages,locale))locale='en'
function tr(k){
 const row=translations[k]
 if(!Array.isArray(row))return k
 return row[Object.keys(languages).indexOf(locale)]||'EN · '+row[1]
}
const nlKeys=new Map(localKeys.map(k=>[translations[k][0],k]))
const aliases={'Laadniveau':'battery','Packvermogen naar accu':'power','Accuspanning':'voltage','Accustroom':'current','Niet verbonden':'off','Zoek en kies eerst een adapter':'choose','Zoeken…':'search','verbinden':'connect','Exporteer TXT naar Downloads':'export','Laadstatus':'chargeState','Celmatrix (':'cells','cellen)':'cells','Belasting':'power','Rijstand':'gear','Omhoog':'up','Omlaag':'down'}
function local(s){
 if(typeof s!=='string')return s
 if(s.includes('Bluetooth-scan geweigerd'))return 'Bluetooth · '+tr('negative')
 if(s.includes('Zet Bluetooth aan'))return 'Bluetooth · '+tr('off')
 if(s.includes('Zoek opnieuw'))return tr('search')
 if(s.includes('Geen BLE UART'))return 'BLE UART · '+tr('unavailable')
 if(s==='Alleen gekoppelde apparaten')return 'Android · Bluetooth'
 if(s.startsWith('Error: java.io.IOException: read failed'))s='Error: Classic · Bluetooth'
 if(s==='Verbinding weg')return tr('connectTab')+' · '+tr('off')
 const key=nlKeys.get(s)||aliases[s]
 if(key)return tr(key)
 if(s==='BMS / Accupack (0x373 / 0x374)')return 'BMS · 373 / 374'
 if(s==='kWh/100 km')return usageUnit()
 if(s==='Filter')return 'CAN-ID'
 if(s==='DC · snellader'||s==='AC · boordlader')return s.slice(0,2)+' · '+tr('charging')
 // Technical error texts: English outside Dutch.
 if(locale!=='nl'&&s.includes('Error:'))s=s.replace('gestopt','stopped').replace('geweigerd','refused').replace('genegeerd','ignored').replace('Geblokkeerd of bezig','blocked or busy')
 if(s.includes(' · '))return s.split(' · ').map(local).join(' · ')
 return s
}
function initLanguage(){
 const menu=$('lang')
 for(const [code,label] of Object.entries(languages))menu.add(new Option(label,code))
 menu.value=locale
 const nodes=[]
 const walker=document.createTreeWalker(document.querySelector('.app'),NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
  const node=walker.currentNode,v=node.nodeValue.trim()
  if(!v||node.parentElement.closest('#lang,#p1,#p4,#p7,#navi,#speedCard,#unitCard,#iconCard,#autoCard,#backup,#about,#versionCard,#classicHelp,#firstHelp,#badAdapter,#chargeTiles,#chargeEta,#chargerInfo,#chargeAlert,#chargePlotBox,#chargeNotice,#updateCard,#musicCard,#warnCard,#tryClassic,#loudNote,#oldView,#cells,#cellsHint,#volume,#dongleTest,#dongleResult,#paceCard,#pacePop,#parts,#climate,#devices,#summary,#stats,#ages,#editor,#info,#logArea'))continue
  if(nlKeys.has(v)||aliases[v]||v.includes(' · ')||v.startsWith('BMS /')||v==='Filter')nodes.push([node,v])
 }
 function update(){
  document.documentElement.lang=locale
  for(const [node,v] of nodes)node.nodeValue=' '+local(v)+' '
  $('langNote').textContent=localKeys.some(k=>!translations[k][Object.keys(languages).indexOf(locale)])?'⚠ EN':''
  $('gear').setAttribute('aria-label',tr('gear'))
  refreshEditor();translateHome();translateDrive();translateSupport();translateReport();translateTech()
  show('info',phase);render()
  if(typeof drawDiagnosis==='function')drawDiagnosis()
 }
 menu.onchange=()=>{locale=menu.value;localStorage.language=locale;update()}
 update()
}
