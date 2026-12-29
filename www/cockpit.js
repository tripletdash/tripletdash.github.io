'use strict'
let refreshEditor
function setupCockpit(){
 const row=([name,key])=>'<div class="pair"><span>'+name+'</span><b id="'+key+'">—</b></div>'
 const groups={
  distance:['Bereik & rit',['Auto','factory'],['Berekend','estimate'],['Rit','trip']],
  usage:['Verbruik · kWh/100 km',['Actueel','instant'],['Gemiddeld','average'],['Teruggewonnen','recovered']],
  voltage:['Accupack',['Spanning','packV'],['Stroom','packA'],['OBD-voeding','auxV']],
  health:['Cellen',['Verschil','delta'],['Temperatuur','packTemp'],['Actueel','coverage']],
  thermal:['Klimaat · passief',['Verwarming','heat'],['Airco','cool'],['Totaal','totalClimate']],
  energy:['Energie',['Netto rit','net'],['Regeneratie','regen'],['Geladen','received']]
 }
 for(const [id,[name,...rows]] of Object.entries(groups)){
  const card=document.createElement('article')
  card.id=id;card.className='card';card.dataset.name=name
  card.innerHTML='<div class="lbl">'+name+'</div>'+rows.map(row).join('')
  $('cards').append(card)
 }
 $('chargeInfo').innerHTML=[['Accuspanning','chargeV'],['Accustroom','chargeA'],['Resterend in accu','available']].map(row).join('')
 const defaults=Array.from($('cards').children,c=>c.id)
 let order=defaults.slice(),hidden=new Set()
 try{
  const prefs=JSON.parse(localStorage.layout)
  if(defaults.length===prefs.order.length&&defaults.every(k=>prefs.order.includes(k))){
   order=prefs.order;hidden=new Set(prefs.hidden)
  }
 }catch{}
 function arrange(){
  $('editor').replaceChildren()
  order.forEach((id,i)=>{
   const card=$(id);card.hidden=hidden.has(id);$('cards').append(card)
   const edit=document.createElement('div')
   edit.className='edit'
   edit.innerHTML='<label><input type="checkbox"> '+local(card.dataset.name)+'</label><button aria-label="Omhoog">↑</button><button aria-label="Omlaag">↓</button>'
   const check=edit.querySelector('input')
   check.checked=!card.hidden
   check.disabled=check.checked&&hidden.size===order.length-1
   check.onchange=()=>{if(check.checked)hidden.delete(id);else hidden.add(id);arrange()}
   edit.querySelectorAll('button').forEach((btn,j)=>{
    btn.setAttribute('aria-label',tr(j?'down':'up'))
    const dest=i+(j?1:-1)
    btn.disabled=!order[dest]
    btn.onclick=()=>{order.splice(i,1);order.splice(dest,0,id);arrange()}
   })
   $('editor').append(edit)
  })
  localStorage.layout=JSON.stringify({order,hidden:[...hidden]})
 }
 refreshEditor=arrange
 $('restore').onclick=()=>{order=defaults.slice();hidden.clear();arrange()}
 $('autoCharge').checked=localStorage.chargeView!=='off'
 $('autoCharge').onchange=()=>localStorage.chargeView=$('autoCharge').checked?'on':'off'
 arrange()
}
let lastCharge=null,chargeBase=0,chargeSaved=0
try{const x=JSON.parse(localStorage.lastCharge);if(Number.isFinite(x.kWh)&&Number.isFinite(x.at))lastCharge=x}catch{}
function chargedEnergy(){
 if(!pack.charged)return lastCharge?.kWh??null
 const now=Date.now()
 if(!pack.chargeStarted){pack.chargeStarted=true;chargeBase=lastCharge&&now-lastCharge.at<900000?lastCharge.kWh:0}
 const kWh=chargeBase+pack.charge
 lastCharge={kWh,at:now}
 if(now-chargeSaved>5000){chargeSaved=now;try{localStorage.lastCharge=JSON.stringify(lastCharge)}catch{}}
 return kWh
}
let previousPack,chargeOffered=false,autoOpened=false
function dashboard(t,mode,g,p,soc,cap,fmt,ts,valid,lo,hi){
 const m=pack.metrics(t,cap),charging=mode==='Laden'
 // Once per session, also when charging was already seen on another page. Going back to the dashboard yourself is respected.
 // Missing data is not the end: only a clear “not charging” is.
 if(charging){
  if(tab===5)chargeOffered=true
  else if(!chargeOffered&&(tab===0||tab===3&&!dongleResult)&&$('autoCharge').checked){openTab(5);chargeOffered=autoOpened=true}
 }else if(mode==='Rijden'||g('ac')===false&&g('dc')===false){
  chargeOffered=false
  if(tab===5&&autoOpened)openTab(0)
 }
 const value=(id,x,unit='',n=1)=>show(id,fmt(x,n)+unit)
 show('drive',mode==='—'?'Snelheid':mode)
 // The dash reads a little high. Show what the driver sees there; trip and usage keep the wheel speed.
 // Only when both agree, so a car without this report never shows a wrong speed.
 const wheel=g('speed'),dash=elm?.grouped||elm?.stn?g('cluster'):null
 const shown=dash!=null&&wheel!=null&&Math.abs(dash-wheel)<=Math.max(8,wheel*.15)?dash:wheel
 if(dash!=null&&wheel!=null&&pack.v.cluster.t!==dashboard.pair){dashboard.pair=pack.v.cluster.t;notePair(dash,wheel)}
 // The user's own correction counts only while driving, so standing still stays 0.
 value('speed',shown>=5?dist(shown)+homePrefs.speedFix:dist(shown),'',0);value('rpmVal',g('rpm'),' RPM',0)
 value('pwrVal',p,' kW');value('socVal',soc,' %')
 show('direction',p==null?'—':p<0?(charging?'Laden':mode==='Rijden'?'Regeneratie':'Instroom'):p>0?'Ontladen':'Neutraal')
 const unit=' '+distUnit()
 value('rangeVal',dist(g('range')),unit,0);value('topAux',g('aux'),' V')
 updateHome()
 const own=ownUsage(),reach=own&&Number.isFinite(m.remaining)?' · '+Math.round(dist(100*m.remaining/own))+' '+distUnit()+' '+xt('ownRange'):''
 $('kwhRem').textContent=fmt(m.remaining)+' / '+fmt(cap)+' kWh'+reach
 value('factory',dist(g('range')),unit,0);value('estimate',dist(m.estimate),unit,0)
 value('trip',pack.driven?dist(pack.km):null,unit,2)
 value('instant',usage(m.instant));value('average',usage(m.avg))
 value('recovered',pack.driven?pack.regen:null,' kWh',3)
 value('net',pack.driven?pack.energy:null,' kWh',2)
 value('regen',mode==='Rijden'&&p!=null?Math.max(0,-p):null,' kW')
 value('received',chargedEnergy(),' kWh',2)
 value('packV',g('V'),' V');value('packA',g('A'),' A',2);value('auxV',g('aux'),' V')
 const temperatures=fmt(heat(Math.min(...ts)),0)+' … '+fmt(heat(Math.max(...ts)),0)+' '+heatUnit()
 show('packTemp',temperatures);show('coverage',valid.length+' / '+pack.count)
 value('delta',valid.length>1?(hi-lo)*1000:null,' mV',0)
 value('heat',m.heat,' kW',2);value('cool',m.cool,' kW',2);value('totalClimate',Number.isFinite(m.heat)&&Number.isFinite(m.cool)?m.heat+m.cool:null,' kW',2)
 const dc=g('dc')
 show('source',charging&&typeof dc==='boolean'?(dc?'DC · snellader':'AC · boordlader'):'Laadstatus · '+mode)
 const neat=(id,x,unit,n=1)=>show(id,Number.isFinite(x)?x.toLocaleString(locale,{minimumFractionDigits:n,maximumFractionDigits:n})+unit:'—'+unit)
 neat('chargeSoc',soc,' %')
 if(soc==null)$('chargeBar').hidden=true
 else{$('chargeBar').hidden=false;$('chargeBar').value=soc}
 neat('inputPower',charging&&p!=null?Math.max(0,-p):null,' kW',2)
 neat('chargeV',g('V'),' V');neat('chargeA',g('A'),' A')
 neat('available',m.remaining,' kWh')
 show('chargeTemp',tr('cells')+' '+temperatures+' · Δ '+$('delta').textContent)
}
