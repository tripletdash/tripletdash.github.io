'use strict'
// Four styles. The page itself stays the same everywhere: looks.css dresses every screen, this file draws the dial.
const styleNames={eighties:'styleEighties',modern:'styleModern',future:'styleFuture',classic:'styleClassic'}
const barColors={dark:['#070B11','#0C131D'],light:['#E9EEF4','#FFFFFF'],sport:['#000000','#08080B'],eighties:['#1B1C19','#1B1C19'],future:['#0A0F2C','#0A0F2C'],classic:['#143828','#143828']}
// Height of the dial compared to its width.
const dialShape={eighties:.64}
const dialRatio=()=>dialShape[document.documentElement.dataset.skin]||282/384
let gaugeLook='',gaugeScale='',litBars='',speedGoal=null,speedNow=0
const spin=(from,span,min,max,v)=>from+span*(Math.max(min,Math.min(max,v))-min)/(max-min)
const around=(cx,cy,r,deg)=>[cx+r*Math.cos(deg*Math.PI/180),cy+r*Math.sin(deg*Math.PI/180)]
const ends='<text id="gaugeLeft"></text><text id="gaugeRight"></text>'
// A round clock with marks, numbers and a needle.
function clockArt(id,cx,cy,r,min,max,major,minor,numbers,zones=[]){
 const at=v=>spin(150,240,min,max,v),line=(v,a,b)=>'M'+around(cx,cy,r*a,at(v)).map(n=>n.toFixed(1))+'L'+around(cx,cy,r*b,at(v)).map(n=>n.toFixed(1))
 let thin='',thick='',text=''
 for(let v=min;v<=max;v+=minor)if(v%major)thin+=line(v,.86,.79);else{thick+=line(v,.86,.74);if(numbers){const p=around(cx,cy,r*.61,at(v));text+='<text class="num" x="'+p[0].toFixed(1)+'" y="'+(p[1]+r*.05).toFixed(1)+'" font-size="'+r*.14+'">'+v+'</text>'}}
 const arc=(a,b,c)=>'<path d="M'+around(cx,cy,r*.885,at(a)).map(n=>n.toFixed(1))+'A'+r*.885+' '+r*.885+' 0 0 1 '+around(cx,cy,r*.885,at(b)).map(n=>n.toFixed(1))+'" fill="none" stroke="'+c+'" stroke-width="'+r*.045+'"/>'
 return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#chrome)"/><circle cx="'+cx+'" cy="'+cy+'" r="'+r*.93+'" fill="#4a5054"/><circle cx="'+cx+'" cy="'+cy+'" r="'+r*.915+'" fill="url(#face)"/><path class="ink" d="'+thin+'" stroke-width="'+(r*.008+.3)+'"/><path class="ink" d="'+thick+'" stroke-width="'+(r*.02+.4)+'"/>'+zones.map(z=>arc(...z)).join('')+text+
  '<path id="'+id+'" class="needle" d="M'+(cx-r*.13)+' '+(cy-r*.04)+'L'+(cx+r*.8)+' '+cy+'L'+(cx-r*.13)+' '+(cy+r*.04)+'z"/><circle cx="'+cx+'" cy="'+cy+'" r="'+r*.085+'" fill="url(#chrome)"/>'
}
const clockRange={powerPin:[31,186,30,-40,60]}
// The scale follows the chosen units.
const clocks={get speedPin(){return [140,103,100,0,inMiles()?90:140]},get powerPin(){return clockRange.powerPin},get tempPin(){return [249,186,30,...(inFahrenheit()?[0,120]:[-10,50])]}}
const gaugeArtwork={
 eighties:()=>{let bars='';for(let i=0;i<50;i++){const h=60*(.22+.78*Math.pow(i/49,1.35)),kW=-40+2*i;bars+='<rect class="bar '+(kW<0?'low':kW>=42?'top':'')+'" x="'+(i*6)+'" y="'+(62-h).toFixed(1)+'" width="4.200" height="'+h.toFixed(1)+'"/>'}return {box:'0 0 300 78',html:bars+'<text x="0" y="74" id="gaugeLeft"></text><text x="121" y="74" class="mid">0</text><text x="298" y="74" id="gaugeRight"></text>'}},
 future:()=>{let ticks='';for(let i=0;i<=60;i++){const v=150+i*4,a=around(140,134,102,v),b=around(140,134,i%6?97:93,v);ticks+='M'+a.map(n=>n.toFixed(1))+'L'+b.map(n=>n.toFixed(1))}
  return {box:'0 0 280 236',html:'<defs><linearGradient id="glowline" gradientUnits="userSpaceOnUse" x1="40" x2="250" y1="0" y2="0"><stop offset="0" stop-color="#4dffb0"/><stop offset=".3" stop-color="#59f0ff"/><stop offset=".65" stop-color="#8c7bff"/><stop offset="1" stop-color="#ff6bd6"/></linearGradient></defs><path d="'+gaugeArc(-40,60)+'" class="track"/><path d="'+ticks+'" class="ticks"/><path id="gaugeHalo"/><path id="gaugeFill"/><circle id="gaugeDot" r="6"/>'+gaugeEnds()}},
 classic:()=>({box:'0 0 280 218',html:'<defs><linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#8d949a"/><stop offset=".42" stop-color="#f4f6f7"/><stop offset=".62" stop-color="#5d646a"/><stop offset=".82" stop-color="#dfe4e7"/><stop offset="1" stop-color="#70777d"/></linearGradient><radialGradient id="face"><stop offset=".6" class="face1"/><stop offset="1" class="face2"/></radialGradient></defs>'
  +clockArt('speedPin',...clocks.speedPin,inMiles()?10:20,inMiles()?2:5,true)+clockArt('powerPin',...clocks.powerPin,20,10,false,[[-40,0,'#2f7a3c'],[45,60,'#b8231c']])+clockArt('tempPin',...clocks.tempPin,inFahrenheit()?20:10,inFahrenheit()?10:5,false,inFahrenheit()?[[0,32,'#2b6cb0'],[104,120,'#b8231c']]:[[-10,0,'#2b6cb0'],[40,50,'#b8231c']])
  +'<text class="small" x="31" y="202" id="powerText"></text><text class="unitText" x="31" y="209.500">kW</text><text class="small" x="249" y="202" id="tempText"></text><text class="unitText" x="249" y="209.500">'+heatUnit()+'</text><g class="gone">'+ends+'</g>'}),
 modern:()=>{const n1=gaugePoint(0,101),n2=gaugePoint(0,129);return {box:'0 0 280 236',html:'<path d="'+gaugeArc(-40,60)+'" class="track"/><path id="gaugeFill"/><path d="M'+n1+'L'+n2+'" class="zero"/>'+gaugeEnds()}}
}
function gaugeEnds(){const a=gaugePoint(-40),z=gaugePoint(60);return '<text x="'+(a[0]+16)+'" y="'+(a[1]+24)+'" id="gaugeLeft"></text><text x="'+(z[0]-16)+'" y="'+(z[1]+24)+'" id="gaugeRight"></text>'}
function buildGauge(){
 const look=document.documentElement.dataset.skin,kind=gaugeArtwork[look]?look:'modern',scale=distUnit()+heatUnit();if(gaugeLook===kind&&gaugeScale===scale)return
 gaugeLook=kind;gaugeScale=scale;litBars='';const g=gaugeArtwork[kind](),svg=$('gauge');svg.setAttribute('viewBox',g.box);svg.setAttribute('class',{modern:'arc',future:'arc ring',eighties:'bars',classic:'clocks'}[kind]);svg.innerHTML=g.html
 $('gaugeLeft').textContent=ht('charge');$('gaugeRight').textContent=ht('power');paintGauge()
}
function paintGauge(){
 const kW=gaugeGoal==null?null:gaugeNow
 if(gaugeLook==='classic'){
  for(const [id,v] of [['speedPin',speedNow],['powerPin',kW??0]]){const [x,y,,min,max]=clocks[id];$(id).setAttribute('transform','rotate('+spin(150,240,min,max,v).toFixed(1)+' '+x+' '+y+')')}
  return
 }
 if(gaugeLook==='eighties'){
  const n=kW==null||Math.abs(kW)<.05?0:Math.round(Math.max(-20,Math.min(30,kW/2))+(kW>0?.49:-.49)),key=String(n);if(key===litBars)return;litBars=key
  ;[...$('gauge').querySelectorAll('.bar')].forEach((e,i)=>e.classList.toggle('on',n>0?i>=20&&i<20+n:i<20&&i>=20+n));return
 }
 const d=kW==null||Math.abs(kW)<.05?'':kW>0?gaugeArc(0,kW):gaugeArc(kW,0)
 $('gaugeFill').setAttribute('d',d);$('gaugeFill').classList.toggle('regen',kW<0)
 if(gaugeLook==='future'){$('gaugeHalo').setAttribute('d',d);const p=gaugePoint(kW??0);$('gaugeDot').setAttribute('cx',p[0].toFixed(1));$('gaugeDot').setAttribute('cy',p[1].toFixed(1))}
}
// The bar or needle glides to the newest measurement; the number always shows the measurement itself.
function moveGauge(){
 const near=(now,goal,step,stop)=>{now+=(goal-now)*step;return Math.abs(goal-now)<stop?goal:now},goal=gaugeGoal??0,speed=speedGoal??0
 gaugeNow=near(gaugeNow,goal,.18,.05);speedNow=near(speedNow,speed,.12,.1);paintGauge()
 gaugeBusy=(gaugeNow!==goal||speedNow!==speed)&&!document.hidden;if(gaugeBusy)requestAnimationFrame(moveGauge)
}
function clockTexts(t,kW){
 if(gaugeLook!=='classic')return
 let sum=0,n=0;for(let i=0;i<66;i++){const x=pack.get('t'+i,t);if(x!=null){sum+=x;n++}}
 const mean=heat(n?sum/n:null),[x,y,,min,max]=clocks.tempPin
 $('powerText').textContent=kW==null?'—':String(Math.round(kW));$('tempText').textContent=mean==null?'—':String(Math.round(mean));$('tempPin').setAttribute('transform','rotate('+spin(150,240,min,max,mean??min).toFixed(1)+' '+x+' '+y+')')
}
// Weak car radios get the same style without the glow.
const lite=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2
document.documentElement.classList.toggle('lite',lite)
function applySkin(){
 if(!styleNames[homePrefs.style])homePrefs.style='modern'
 if(!skinNames[homePrefs.skin])homePrefs.skin='dark'
 const root=document.documentElement,dim=document.body.classList.contains('dim'),skin=homePrefs.style!=='modern'?homePrefs.style:homePrefs.skin==='light'&&dim?'dark':homePrefs.skin
 root.classList.toggle('night',dim)
 if(root.dataset.skin!==skin){
  root.dataset.skin=skin;buildGauge();sizeDial()
  try{Promise.resolve(device?.bars?.({light:skin==='light',top:barColors[skin][0],bottom:barColors[skin][1]})).catch(()=>{})}catch{}
 }
 for(const b of $('styles').children)b.setAttribute('aria-pressed',String(b.dataset.style===homePrefs.style))
 for(const b of $('skins').children)b.setAttribute('aria-pressed',String(b.dataset.skin===homePrefs.skin))
 $('skinBox').hidden=homePrefs.style!=='modern'
}
function setupLooks(){
 const tiles=(root,names,pick)=>{root.innerHTML=Object.keys(names).map(k=>'<button class="'+k+'"><i>50</i><span data-x="'+names[k]+'"></span></button>').join('');[...root.children].forEach((b,i)=>{const k=Object.keys(names)[i];pick(b,k)})}
 tiles($('styles'),styleNames,(b,k)=>{b.dataset.style=k;b.onclick=()=>{homePrefs.style=k;saveHome();applySkin();updateHome()}})
 tiles($('skins'),skinNames,(b,k)=>{b.dataset.skin=k;b.onclick=()=>{homePrefs.skin=k;saveHome();applySkin()}})
 applySkin()
}
