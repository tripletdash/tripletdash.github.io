'use strict'
// Charging page: times per step, this session, power over time and an alert. The app only listens; it cannot stop the charging.
const chargeSteps=soc=>[10,20,30,40,50,60,70,80,90,100].filter(x=>x>soc)
/** Hours until a level at this power. The last bit gets some extra, because the car balances and slows down there. */
const hoursUntil=(to,soc,cap,kW)=>!(kW>.3&&soc<to)?null:to===100?hoursToFull(soc,cap,kW):(to-soc)/100*cap/kW
/** The level counts ampere-hours, while the capacity in kWh is at the usual 3.7 V per cell. Charging happens at a higher
 *  voltage, so the power at that usual voltage gives the right times. */
const fillPower=(A,cells)=>A*cells*3.7/1000
const alertLevels=[0,50,60,70,80,90,100],alertLevel=()=>alertLevels.includes(homePrefs.chargeAlert)?homePrefs.chargeAlert:0
/** One point a minute, thinned out when a session gets long. */
function addPoint(list,minute,kW){
 const last=list[list.length-1]
 if(last&&minute-last[0]<1)return false
 list.push([Math.round(minute*10)/10,Math.round(kW*100)/100])
 if(list.length>600)list.splice(0,list.length,...list.filter((x,i)=>i%2===0))
 return true
}
/** Says once that the chosen level is reached. Starting above it stays quiet. */
function alertStep(state,target,charging,soc){
 if(state.target!==target){state.target=target;state.armed=false}
 if(!target||soc==null)return false
 if(charging&&soc<target)state.armed=true
 // Full is not always exactly 100: the end of charging counts as well.
 if(state.armed&&(soc>=target||target===100&&!charging&&soc>=95)){state.armed=false;return true}
 return false
}
let sound=null
function beep(){
 try{navigator.vibrate?.([200,150,200,150,200])}catch{}
 try{
  sound=sound||new (window.AudioContext||window.webkitAudioContext)();sound.resume?.()
  for(let i=0;i<3;i++){const o=sound.createOscillator(),v=sound.createGain(),t=sound.currentTime+.05+i*.35;o.frequency.value=i===2?1175:880;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.5,t+.02);v.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(v);v.connect(sound.destination);o.start(t);o.stop(t+.3)}
 }catch{}
}
const alertState={};let chargeKW=null,chargeA=null,chargeKWAt=0,chargeDrawn=0,etaShape='',tilesShape='',plotShape=''
function setupCharge(){
 $('chargeAlert').onchange=()=>{homePrefs.chargeAlert=+$('chargeAlert').value;saveHome();$('chargeNotice').hidden=true;if(homePrefs.chargeAlert)beep()}
 $('chargeNotice').onclick=()=>{$('chargeNotice').hidden=true}
}
function translateCharge(){
 $('chargeAlert').replaceChildren(...alertLevels.map(x=>new Option(x?x+' %':xt('nightOff'),x)));$('chargeAlert').value=alertLevel()
 etaShape=tilesShape=plotShape='';drawCharge(performance.now(),true)
}
function chargePlot(list){
 const W=640,H=150,end=Math.max(1,list[list.length-1][0]),top=Math.max(1,...list.map(x=>x[1]))*1.12,x=m=>(m/end*W).toFixed(1),y=k=>(H-Math.max(0,k)/top*H).toFixed(1)
 const line=list.map((p,i)=>(i?'L':'M')+x(p[0])+' '+y(p[1])).join('')
 return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="'+line+'L'+W+' '+H+'L0 '+H+'Z"/><path class="curve" d="'+line+'"/></svg>'
}
function drawCharge(t,force){
 if(!force&&t-chargeDrawn<1000)return
 chargeDrawn=t
 const g=k=>pack.get(k,t),now=Date.now(),busy=pack.mode(t)==='Laden',soc=g('soc'),cap=+$('capacity').value,kW=g('kW')
 // Smoothed over some ten seconds, so the times do not jump.
 if(busy&&kW!=null){const p=Math.max(0,-kW);chargeKW=chargeKW==null||t-chargeKWAt>60000||Math.abs(p-chargeKW)>chargeKW*.4?p:chargeKW+(p-chargeKW)*.15;chargeKWAt=t
  const a=Math.max(0,-g('A')||0);chargeA=chargeA==null||Math.abs(a-chargeA)>chargeA*.4?a:chargeA+(a-chargeA)*.15}
 else if(!busy)chargeKW=chargeA=null
 const power=busy&&t-chargeKWAt<15000?chargeKW:null,session=record.charge
 if(session&&busy&&kW!=null){session.p=Array.isArray(session.p)?session.p:[];if(addPoint(session.p,(now-session.at)/60000,-kW))record.changed=true}
 if(!force&&alertStep(alertState,alertLevel(),busy,soc)){beep();if(tab===0&&$('autoCharge').checked)openTab(5);$('chargeNotice').textContent=xt('chargeReached').replace('{n}',alertLevel());$('chargeNotice').hidden=false}
 if(tab!==5)return
 const rows=soc!=null&&power?chargeSteps(soc).map(to=>[to,hoursUntil(to,soc,cap,chargeA?fillPower(chargeA,pack.count):power)]).filter(x=>x[1]):[]
 const eta=rows.length?'<div class="head"><small>'+xt('chargeTo')+'</small><small>'+xt('chargeLeft')+'</small><small>'+xt('chargeAt')+'</small></div>'+rows.map(([to,h])=>'<div'+(to===80||to===100?' class="key"':'')+'><b>'+to+' %</b><span>'+minutes(h*3600)+'</span><span>'+clockAt(now+h*3600000)+'</span></div>').join('')+'<small>'+xt('chargeSlow')+'</small>':''
 if(eta!==etaShape){etaShape=eta;$('chargeEta').innerHTML=eta}
 // The last session stays readable after unplugging.
 const x=session||(busy?null:record.charges[record.charges.length-1]),num=(v,d=1)=>Number.isFinite(v)?techNumber(+v.toFixed(d)):'—'
 const own=ownUsage(),left=soc*cap/100,perKWh=own?100/own:g('range')>0&&left>1?g('range')/left:null
 const live=k=>{const c=liveTech.channels[k];return busy&&c&&c.x!=null&&now-c.t<30000?c.x:null}
 const inV=live('inV'),inI=live('inI'),outV=live('outV'),outI=live('outI'),temps=[live('tempA'),live('tempB')].filter(v=>v!=null)
 const input=inV*inI,output=outV*outI,loss=input>300&&output>200&&output<=input?100*(1-output/input):null
 const tile=(name,value,extra='')=>'<div><small>'+name+'</small><b>'+value+'</b>'+(extra?'<span>'+extra+'</span>':'')+'</div>'
 const socs=x&&x.soc0!=null&&x.soc1!=null?Math.round(x.soc0)+' → '+Math.round(x.soc1)+' %':''
 const tiles=tile(xt('chargeAdded'),x?num(x.kWh,2)+' kWh':'—',[socs,x?.est?xt('estimate'):''].filter(Boolean).join(' · '))+(x&&record.price!=null?tile(xt('chargeCost'),money(x.kWh).slice(3)):'')+(power&&perKWh?tile(xt('chargeRange'),'+'+Math.round(dist(power*perKWh))+' '+distUnit()):'')
 const more=[['chargeMains',inV==null?'—':num(inV,0)+' V · '+num(inI)+' A · '+num(input/1000)+' kW'],['chargeUnit',outV==null?'—':num(outV,0)+' V · '+num(outI)+' A · '+num(output/1000)+' kW'],['chargerTemp',temps.length?temps.map(v=>num(heat(v),0)).join(' · ')+' '+heatUnit():'—'],['chargeLoss',loss==null?'—':'± '+num(loss,0)+' %']].map(([k,v])=>'<div class="pair"><span>'+xt(k)+'</span><b>'+v+'</b></div>').join('')
 if(tiles+more!==tilesShape){tilesShape=tiles+more;$('chargeTiles').innerHTML=tiles;$('chargerInfo').innerHTML=more}
 const points=Array.isArray(x?.p)?x.p:[],shape=points.length+' '+(x?.at||0)
 $('chargePlotBox').hidden=points.length<3
 if(points.length>=3&&shape!==plotShape){plotShape=shape;const top=Math.max(...points.map(p=>p[1]));$('chargePlot').innerHTML=chargePlot(points);$('chargePlotTop').textContent='max '+num(top)+' kW';$('chargePlotFrom').textContent=clockAt(x.at);$('chargePlotTo').textContent=clockAt(x.at+points[points.length-1][0]*60000)}
}
if(typeof module!=='undefined')module.exports={fillPower,hoursUntil,chargeSteps,addPoint,alertStep,alertLevels}
