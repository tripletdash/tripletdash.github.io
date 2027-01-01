'use strict'
// Battery page: state, temperature per module, cells.
let allTemps=false,openModule=null,batteryDrawn=0
// Twelve modules. Six and twelve are half size: four cells, three sensors. Cars with 80 cells do not have these two.
const moduleParts=(m,count=88)=>{const small=m===6||m===12,half=small,gap=m<7?0:count===80?2:1,c=8*(m-1)-4*gap,t=6*(m-1)-3*gap;return count===80&&small?{cells:[],temps:[]}:{cells:Array.from({length:half?4:8},(_,i)=>c+i),temps:Array.from({length:half?3:6},(_,i)=>t+i)}}
// A cell as “7-C”: module and position, the way the workshop counts them.
const cellName=(i,count=88)=>{for(let m=1;m<13;m++){const k=moduleParts(m,count).cells.indexOf(i);if(k>=0)return m+'-'+'ABCDEFGH'[k]}return ''}
const middle=list=>{const s=list.slice().sort((a,b)=>a-b);return s.length?s[Math.floor(s.length/2)]:NaN}
function setupBattery(){
 $('p1').innerHTML=`<div class="card" id="batTop"><div id="batIcon"><i></i><b id="batSoc"></b></div><div><strong id="batState"></strong><span id="batKwh"></span><span id="batRange"></span></div><div id="batFacts"></div><small id="batModule" hidden></small></div>
<div class="card"><h3 data-x="temps"></h3><div class="trio" id="batTemps"></div><div id="modules"></div><p id="sensorCount"></p><small data-x="tapModule"></small><div id="moduleInfo" hidden></div><div id="tempList" hidden></div><button id="allTemps"></button></div>
<div class="card"><h3 data-x="cells"></h3><div class="trio" id="batCells"></div><p id="batVerdict"></p><div id="cellGrid" role="img"></div><small id="batOdd"></small></div>
<div class="card" id="batHealth" hidden><h3 data-x="health"></h3><div id="healthBars"></div><small data-x="healthInfo"></small> <small data-x="healthFixed"></small></div>`
 $('modules').innerHTML=Array.from({length:12},(_,i)=>'<button data-m="'+(i+1)+'"><small>'+(i+1)+'</small><b></b><span>'+moduleParts(i+1).temps.map(()=>'<i></i>').join('')+'</span></button>').join('')
 $('allTemps').onclick=()=>{allTemps=!allTemps;drawBattery(true)}
 for(const b of $('modules').children)b.onclick=()=>{openModule=openModule===+b.dataset.m?null:+b.dataset.m;drawBattery(true)}
 $('cellGrid').innerHTML=Array.from({length:88},(_,i)=>'<i data-c="'+i+'"></i>').join('')
}
const heatColor=x=>x==null?'var(--track)':x<=0?'#2f7fe0':x<10?'#2aa7d8':x<28?'#2fb56a':x<38?'#e0a12b':'#e0522f'
const trio=(id,rows)=>{$(id).innerHTML=rows.map(([k,v])=>'<div><small></small><b></b></div>').join('');[...$(id).children].forEach((e,i)=>{e.firstChild.textContent=rows[i][0];e.lastChild.textContent=rows[i][1]})}
function drawBattery(force){
 const now=performance.now();if(tab!==1||(!force&&now-batteryDrawn<700))return
 batteryDrawn=now
 const g=k=>pack.get(k,now),n=(x,d=1)=>Number.isFinite(x)?techNumber(+x.toFixed(d)):'—',cap=+$('capacity').value,soc=g('soc'),A=g('A'),ah=liveTech.channels.Ah?.x
 $('batSoc').textContent=n(soc)+' %';$('batIcon').firstChild.style.width=(soc??0)+'%';$('batIcon').dataset.low=String(soc<15)
 $('batState').textContent=A==null?'—':xt(A>.5?'charging':A<-.5?'discharging':'resting')
 $('batKwh').textContent=n(soc*cap/100)+' / '+n(cap)+' kWh';$('batRange').textContent=n(dist(g('range')),0)+' '+distUnit()
 trio('batFacts',[[xt('volt'),n(g('V'))+' V'],[xt('ampere'),n(A)+' A'],['kW',n(Math.abs(g('kW')))],[xt('capacityAh'),n(ah)+' Ah']])
 // Measured by the car itself, read during the last fault scan.
 let own=null;try{const x=JSON.parse(localStorage.bmuAh||'null');if(x?.Ah>0)own='BMU · '+techNumber(x.Ah)+' Ah · '+new Date(x.at).toLocaleDateString(locale,{day:'numeric',month:'short',year:'numeric'})}catch{}
 const notes=[own,g('module')?xt('moduleFound').replace('{n}',g('module')):null].filter(Boolean).join(' · ');$('batModule').hidden=!notes;$('batModule').textContent=notes
 const cells=Array.from({length:pack.count},(_,i)=>g('c'+i)),temps=Array.from({length:pack.count*.75},(_,i)=>g('t'+i)),cs=cells.filter(Number.isFinite),ts=temps.filter(Number.isFinite)
 const mean=ts.reduce((a,b)=>a+b,0)/ts.length,tMid=middle(ts)
 trio('batTemps',[[xt('coldest'),ts.length?n(heat(Math.min(...ts)),0)+' '+heatUnit():'—'],[xt('middle'),ts.length?n(heat(mean),0)+' '+heatUnit():'—'],[xt('warmest'),ts.length?n(heat(Math.max(...ts)),0)+' '+heatUnit():'—']])
 const odd=[]
 for(const b of $('modules').children){
  const m=+b.dataset.m,part=moduleParts(m,pack.count),mt=part.temps.map(i=>temps[i]).filter(Number.isFinite),avg=mt.length?mt.reduce((a,c)=>a+c,0)/mt.length:null
  b.hidden=!part.cells.length;b.children[1].textContent=avg==null?'—':n(heat(avg),0)+'°';part.temps.forEach((i,k)=>{const e=b.lastChild.children[k];e.style.background=heatColor(temps[i]);e.className=ts.length>20&&Math.abs(temps[i]-tMid)>=4?'odd':''});b.classList.toggle('on',m===openModule)
  // A single sensor that differs clearly from the pack is marked, not judged.
  part.temps.forEach((i,k)=>{if(ts.length>20&&Math.abs(temps[i]-tMid)>=4)odd.push(xt('module')+' '+m+': '+n(heat(temps[i]),0)+' '+heatUnit())})
  b.classList.toggle('odd',part.temps.some(i=>ts.length>20&&Math.abs(temps[i]-tMid)>=4))
 }
 $('sensorCount').textContent=xt('sensorCount').replace('{n}',ts.length).replace('{m}',temps.length);$('allTemps').textContent=xt(allTemps?'fewNumbers':'allNumbers');$('tempList').hidden=!allTemps
 if(allTemps)$('tempList').innerHTML=[...$('modules').children].filter(b=>!b.hidden).map(b=>'<div><b>'+b.dataset.m+'</b>'+moduleParts(+b.dataset.m,pack.count).temps.map(i=>'<span>'+n(heat(temps[i]),0)+'°</span>').join('')+'</div>').join('')
 const info=$('moduleInfo');info.hidden=!openModule
 if(openModule&&!moduleParts(openModule,pack.count).cells.length)openModule=null
 info.hidden=!openModule
 if(openModule){const part=moduleParts(openModule,pack.count);info.textContent=xt('module')+' '+openModule+'\n'+xt('sensors')+': '+part.temps.map(i=>n(heat(temps[i]),0)+'°').join('  ')+'\n'+xt('cells')+': '+part.cells.map(i=>n(cells[i],3)).join('  ')+' V'}
 const lo=Math.min(...cs),hi=Math.max(...cs),mid=middle(cs),delta=(hi-lo)*1000,low=cells.indexOf(lo),high=cells.indexOf(hi)
 trio('batCells',cs.length?[[xt('lowest')+' · '+xt('cell')+' '+(low+1)+' ('+cellName(low,pack.count)+')',n(lo,3)+' V'],[xt('highest')+' · '+xt('cell')+' '+(high+1)+' ('+cellName(high,pack.count)+')',n(hi,3)+' V'],[xt('spreadWord'),n(delta,0)+' mV']]:[[xt('lowest'),'—'],[xt('highest'),'—'],[xt('spreadWord'),'—']])
 const complete=cs.length===pack.count,loaded=A!=null&&Math.abs(A)>15,verdict=!complete?'':loaded?'underLoad':delta<=30?'good':delta<=80?'watch':'check'
 $('batVerdict').textContent=verdict?xt(verdict):cs.length+' / '+pack.count;$('batVerdict').dataset.v=verdict
 const low0=Math.min(lo,mid-.03),span=Math.max(.06,Math.max(hi,mid+.03)-low0)
 for(const e of $('cellGrid').children){const i=+e.dataset.c,v=cells[i];e.hidden=i>=pack.count;e.style.height=v==null?'4%':Math.max(6,100*(v-low0)/span).toFixed(0)+'%';const off=v!=null&&complete&&!loaded&&Math.abs(v-mid)>.03;e.className=v==null?'none':off?'odd':'';if(off)odd.push(xt('cell')+' '+(i+1)+' ('+cellName(i,pack.count)+'): '+n(v,3)+' V')}
 $('cellGrid').setAttribute('aria-label',xt('cells')+' '+cs.length+' / '+pack.count)
 $('batOdd').textContent=odd.length?xt('deviating')+': '+odd.slice(0,8).join(' · '):''
 const bars=record.health.slice(-24);$('batHealth').hidden=!bars.length
 if(bars.length){const top=Math.max(...bars.map(x=>x.Ah));$('healthBars').innerHTML=bars.map(x=>'<div><b>'+techNumber(x.Ah)+'</b><i style="height:'+(60*x.Ah/top).toFixed(0)+'px"></i><small>'+x.m.slice(5)+'-'+x.m.slice(2,4)+'</small></div>').join('')}
}
if(typeof module!=='undefined')module.exports={moduleParts,cellName,middle}
