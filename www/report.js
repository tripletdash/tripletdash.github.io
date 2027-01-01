'use strict'
// Turns a log file into a report: your own, or one somebody sent you. All on this device; the file goes nowhere.
// The text in a log comes from elsewhere, so it is only ever shown as plain text.
const reportNeeds=typeof module!=='undefined'?{...require('./core'),...require('./battery'),...require('./report-text')}:{Pack,cellName,moduleParts,rt}
const logStamp=/^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z) (.*)$/
/** Splits the file. Every part may be missing: older versions wrote less. */
function readLog(text){
 text=String(text).replace(/\r/g,'');const head=text.match(/^TripletDash (\S+) · (\S+)/);if(!head)return null
 const part=name=>{const i=text.indexOf('\n== '+name+' ==\n');if(i<0)return [];const from=i+name.length+8,to=text.indexOf('\n== ',from);return text.slice(from,to<0?undefined:to).split('\n').filter(Boolean)}
 const row=k=>text.match(new RegExp('^'+k+' (.*)$','m'))?.[1]||'',json=s=>{try{return JSON.parse(s)}catch{return null}},timed=list=>list.map(l=>l.match(logStamp)).filter(Boolean).map(m=>({t:Date.parse(m[1]),s:m[2]}))
 const state=row('STATE'),settings=row('SETTINGS'),adapter=row('ADAPTER').split(' · '),values={}
 for(const m of (part('VALUES (age s)')[0]||'').split(' · ')){const x=m.match(/^(\w+)=(\S+) \(/);if(x)values[x[1]]=x[2]==='true'?true:x[2]==='false'?false:Number.isFinite(+x[2])?+x[2]:x[2]}
 const rows=part('MINUTES'),names=(rows[0]||'').split(';'),minutes=rows.slice(1).map(l=>{const c=l.split(';'),o={};names.forEach((k,i)=>{const key=k==='nr'?names[i-1]+'Nr':k;o[key]=key==='time'||key==='mode'||key==='step'?c[i]:c[i]===''||c[i]==null?null:+c[i]});o.t=Date.parse(String(o.time).replace('Z',':00Z'));return o}).filter(o=>Number.isFinite(o.t))
 const frames={};for(const l of part('FRAMES')){const m=l.match(/^([0-9A-F]{3}) (\d+)/);if(m)frames[m[1]]=+m[2]}
 return {version:head[1],at:Date.parse(head[2]),note:row('NOTE').replace(/^—$/,''),phone:row('PHONE'),screen:row('SCREEN'),name:adapter[0]||'',channel:adapter[1]||'',kind:adapter[2]||'',detail:adapter.slice(3).join(' · '),
  pace:json(state.match(/\{.*\}$/)?.[0]),stepNow:+(state.match(/ step (\d)/)?.[1]||0),busErrors:+(state.match(/bus errors (\d+)/)?.[1]||0),count:+(settings.match(/cells \w+\/(\d+)/)?.[1]||settings.match(/cells (\d+)/)?.[1]||88)===80?80:88,capacity:+(settings.match(/capacity ([\d.]+)/)?.[1]||0),prefs:json(settings.match(/\{.*\}$/)?.[0])||{},
  values,frames,minutes,scan:json(part('LAST FAULT CODE SCAN')[0]||''),events:timed(part('EVENTS')),traffic:timed(part('TRAFFIC'))}
}
const logErrors=[[/Geen BLE UART/,'eClassic'],[/Zet Bluetooth aan/,'eOff'],[/Zoek opnieuw/,'eSearch'],[/ATCSM1 geweigerd/,'eQuiet'],[/SLEPT/,'eSlept'],[/Geblokkeerd/,'eBlocked'],[/Timeout STM/,'eSilent'],[/CAN ERROR|BUS ERROR/,'eCan'],[/ADAPTER_FILTER|ADAPTER|geweigerd|Filter genegeerd/,'eLacks'],[/GATT (8|147)\//,'eRange'],[/GATT|^Write|^Notify|Discovery/,'eBle'],[/read failed|connect failed|socket|Classic|Bluetooth timeout|EOF|Broken pipe|reset/i,'eBusy'],[/Timeout/,'eSlow']]
const errorKind=s=>(logErrors.find(x=>x[0].test(s))||[0,'eOther'])[1]
const listening=/^(BLE|SPP) · luisteren/,sorted=l=>l.slice().sort((a,b)=>a-b),mid=l=>sorted(l)[l.length>>1]
/** What the detailed traffic of the last minutes says: how fresh, how quick, and the battery itself. */
function studyTraffic(log){
 const seen={},answers=[],aux=[],ids={},p=new reportNeeds.Pack(log.count);let sent=null,full=0
 for(const {t,s} of log.traffic){
  if(s.startsWith('TX ')){sent={c:s.slice(3),t};continue}
  if(!s.startsWith('RX ')){if(/· verbinden$|^Error/.test(s))for(const k in seen)seen[k].last=null;continue}
  const x=s.slice(3).replace(/ /g,'');if(/BUFFERFULL/.test(x))full++
  if(x==='OK'&&sent&&/^ATC[MFR]/.test(sent.c)){answers.push(t-sent.t);sent=null}
  const v=x.match(/^(\d+\.\d+)V$/);if(v)aux.push({t,x:+v[1]})
  if(!/^[0-7][0-9A-F]{2}(?:[0-9A-F]{2}){1,8}$/.test(x))continue
  const id=x.slice(0,3),a=seen[id]||(seen[id]={last:null,gaps:[]});ids[id]=(ids[id]||0)+1
  if(a.last==null)a.last=t;else if(t-a.last>=(id==='6E1'?1500:120)){a.gaps.push(t-a.last);a.last=t}
  try{p.frame(x,t)}catch{}
 }
 return {seen,answers,aux,ids,full,pack:p}
}
/** Charging lines that belong together; the last session. */
function chargeRows(minutes){
 const rows=minutes.filter(m=>m.mode==='charge'&&m.soc!=null),out=[];for(let i=rows.length-1;i>=0;i--){if(out.length&&out[0].t-rows[i].t>45*60000)break;out.unshift(rows[i])}
 return out.length>1?out:null
}
function chargeFacts(rows){
 const last=rows[rows.length-1],f={from:rows[0].t,to:last.t+60000,soc0:rows[0].soc,soc1:last.soc,Ah:0,kWh:0,mains:0,out:0,gaps:[],points:[],top:null,part:{Ah:0,soc:0}},all=rows.every(r=>r.mainsV>0&&r.mainsA!=null&&r.outV>0&&r.outA!=null)
 rows.forEach((r,i)=>{
  // Only what was measured. During a gap the charging may have gone on or not, so neither current nor level of it counts.
  const wait=i?(r.t-rows[i-1].t)/60000:1;if(wait>2)f.gaps.push([rows[i-1].t+60000,r.t])
  const time=wait>2?1:wait;f.Ah+=(r.A||0)*time/60;f.kWh+=-(r.kW||0)*time/60;f.points.push([(r.t-f.from)/60000,Math.max(0,-(r.kW||0))])
  if(i&&wait<=2){f.part.Ah+=(r.A||0)*wait/60;f.part.soc+=r.soc-rows[i-1].soc}
  if(all){f.mains+=r.mainsV*r.mainsA/60000;f.out+=r.outV*r.outA/60000}
  for(const k of ['charger1','charger2'])if(r[k]!=null)f.top=Math.max(f.top??-99,r[k])
 })
 f.capacity=f.part.soc>=10&&f.part.Ah>1?100*f.part.Ah/f.part.soc:null
 f.loss=all&&f.mains>.1&&f.out>0&&f.out<=f.mains?100*(1-f.out/f.mains):null
 return f
}
const neededIds=['373','412','418','424','215','231','236','346','374','286','697','384','3A4','6E1','6E2','6E3','6E4'],ignitionIds=['215','231','236','384','3A4']
// On the bus of these cars, seen before and not used by the app.
const knownIds=['101','119','149','156','200','208','210','212','285','288','298','29A','2F2','300','308','325','375','377','389','38A','38D','39B','408','423','5A1','564','565','568','695','696','6FA','720','75A','75B','762','772']
/** The report: sections with lines. Each line is {k,v,level} or {text,level}. Everything shown or shared comes from here. */
function makeReport(log,{now='',describe=null,number=x=>String(x)}={}){
 const {rt,cellName}=reportNeeds,say=(k,n,m)=>rt(k).replace('{n}',n).replace('{m}',m),num=(x,d=1)=>Number.isFinite(x)?number(+x.toFixed(d)):'—'
 const nl=rt('hours')==='u'?'nl-NL':'en-GB',clock=t=>new Date(t).toLocaleTimeString(nl,{hour:'2-digit',minute:'2-digit'}),day=t=>new Date(t).toLocaleDateString(nl,{day:'numeric',month:'short',year:'numeric'}),long=m=>m<1?Math.round(m*60)+' s':m<60?Math.round(m)+' min':Math.floor(m/60)+' '+rt('hours')+' '+String(Math.round(m%60)).padStart(2,'0')
 const times=n=>n===1?rt('once'):say('times',n),sections=[],add=(id,lines,more={})=>{lines=lines.filter(Boolean);const order=['bad','watch'];if(lines.length)sections.push({id,title:rt(id),level:order.find(l=>lines.some(x=>x.level===l))||(lines.some(x=>x.level==='good')?'good':'info'),lines,...more})}
 const study=studyTraffic(log),v=log.values,mins=log.minutes,all=[...log.events.map(e=>e.t),...mins.map(m=>m.t),...log.traffic.slice(0,1).map(e=>e.t)],begin=all.length?Math.min(...all):log.at
 const drive=mins.filter(m=>m.mode==='drive'),charge=chargeRows(mins),charging=v.ac===true||v.dc===true
 // Connection: every error with its meaning, and how long it took to come back.
 const errors=log.events.filter(e=>/Error:|^ADAPTER \?$/.test(e.s)).map(e=>({t:e.t,raw:e.s.replace(/^.*?Error: (java\.\S+: )?/,'').replace(/ · \S+ \d+$/,'')})),kinds={},story=[]
 let up=false,down=null,drops=0,worst=0,connects=0,testing=false,tests=0
 for(const e of log.events){
  const s=e.s,put=(k,x='')=>story.push({t:e.t,text:rt(k)+(x?' · '+x:'')})
  if(/^SPEED \{/.test(s)){testing=true;tests++}else if(/^SPEED (check|stopped)/.test(s))testing=false
  if(listening.test(s)){connects++;if(down){worst=Math.max(worst,e.t-down);put('tConnected',long((e.t-down)/60000))}else put('tConnected',s.slice(0,3));up=true;down=null}
  else if(/Error:/.test(s)){if(up){up=false;down=e.t;if(!testing){drops++;put('tLost')}}}
  else if(/^DONGLE /.test(s))put('tTest');else if(/slaapt|asleep/i.test(s)){up=false;down=null;put('tSleep')}else if(/^(Vrijgegeven|Released)/.test(s)){up=false;down=null;put('tReleased')}else if(s==='Uit'){up=false;down=null}
  else if(/^WARNING (?!gone)/.test(s)){const [,k,sp]=s.match(/^WARNING (\w+) · (\d+)/)||[];if(k)put({brake:'wBrake',lights:'wLights',belt:'wBelt',door:'wDoor',hazard:'wHazard',auxLow:'wAux',hot:'wHot',cold:'wCold'}[k]||'warnings',sp+' km/h')}
 }
 for(const e of errors){const k=errorKind(e.raw),x=kinds[k]||(kinds[k]={n:0,t:0,raw:new Set()});x.n++;x.t=e.t;x.raw.add(e.raw.slice(0,90))}
 const serious=['eLacks','eClassic','eOther','eBlocked']
 add('connection',[
  {k:rt('from'),v:day(begin)+' '+clock(begin)+' – '+clock(log.at)+' ('+long((log.at-begin)/60000)+')'},log.note&&{k:rt('note'),v:log.note},
  {k:rt('link'),v:(log.channel==='SPP'?'Classic':'BLE')+(/RFCOMM SPP 2/.test(log.detail)?' · '+rt('way2'):/RFCOMM SPP 3/.test(log.detail)?' · '+rt('way3'):'')},connects&&{k:rt('connects'),v:String(connects)},
  errors.length?{k:rt('errorsN'),v:String(errors.length)}:{text:rt('noErrors'),level:connects?'good':null},
  drops>0&&{k:rt('drops'),v:times(drops),level:'watch'},worst>0&&{k:rt('longest'),v:long(worst/60000)},
  ...Object.entries(kinds).map(([k,x])=>({text:rt(k),small:times(x.n)+' · '+say('last',clock(x.t))+' · '+[...x.raw].slice(0,3).join(' / '),level:k==='eClassic'&&log.channel==='SPP'||['eOff','eSearch'].includes(k)&&log.events.some(e=>e.t>x.t&&listening.test(e.s))?null:serious.includes(k)?'bad':'watch'}))
 ])
 // Adapter
 const test=log.events.filter(e=>/^DONGLE \{/.test(e.s)).map(e=>{try{return JSON.parse(e.s.slice(7))}catch{return null}}).filter(Boolean).pop(),pace=log.pace||{},steps=Array.isArray(pace.list)?pace.list:[],top=steps.length?Math.max(...steps.map(x=>x.step)):7
 const fullNow=mins.reduce((s,m)=>s+(m.full||0),0)||study.full,lostNow=mins.reduce((s,m)=>s+(m.lost||0),0),lower=log.events.filter(e=>/^INFO speed step/.test(e.s)),seenAll=mins.reduce((s,m)=>s+(m.frames||0),0)
 const fresh=(id,name)=>{const g=study.seen[id]?.gaps||[];if(g.length<3)return null;const late=g.filter(x=>x<120000);return {k:rt('refresh')+' · '+rt(name),v:say('usually',num(mid(late)/1000),num(Math.max(...late)/1000))}}
 add('adapter',[
  {k:rt('kind'),v:(log.name||'—')+(log.kind==='STN'?' · OBDLink/STN':'')},test&&{k:rt('verdictKind'),v:rt(test.verdict==='Good'?'kGood':test.verdict==='Poor'?'kPoor':'kBad'),level:test.verdict==='Good'?'good':test.verdict==='Poor'?'watch':'bad'},test&&test.quiet===false&&{text:rt('kLoud'),level:log.busErrors>=10?'watch':null},
  {k:rt('speed'),v:log.kind==='STN'||pace.stream?rt('speedAuto')+(pace.rate?' · '+num(pace.rate,0)+' '+rt('perSecond'):''):log.stepNow?say('speedOf',log.stepNow,Math.max(top,log.stepNow))+(pace.tested?'':' · '+rt('untested')):'—'},
  ...steps.map(x=>({k:'  '+rt('speed')+' '+x.step,v:x.ok?num(x.rate)+' '+rt('perSecond'):'✕'})),
  (pace.from||lower.length)&&{k:rt('lowered'),v:pace.from?pace.from+' → '+pace.step:times(lower.length),level:'watch'},
  study.answers.length>5&&{k:rt('answer'),v:num(mid(study.answers),0)+' ms'},
  fullNow>0&&{k:rt('overflow'),v:times(fullNow)+(tests&&!lower.length?' · '+rt('inTest'):''),level:tests&&!lower.length?null:'watch'},
  mins.length&&{k:rt('lost'),v:String(lostNow),level:lostNow>Math.max(20,seenAll*.002)?'watch':lostNow===0?'good':null},
  ...[['373','fPower'],['412','fSpeed'],['424','fLights'],['231','fBrake'],['374','fSoc'],['6E1','fCells']].map(x=>fresh(...x)),
  ...[['maxPower','fPower'],['maxSpeed','fSpeed'],['maxLights','fLights']].map(([k,n])=>{const x=drive.map(m=>m[k]).filter(y=>y!=null);return x.length>1&&{k:rt('overTrip')+' · '+rt(n),v:num(Math.max(...x))+' s',level:mid(x)>6?'watch':null}})
 ])
 // Battery: the same limits as the battery page.
 const p=study.pack,end=study.pack.v,cs=Array.from({length:p.count},(_,i)=>end['c'+i]?.x),cv=cs.filter(Number.isFinite),ts=Array.from({length:p.count*.75},(_,i)=>end['t'+i]?.x),tv=ts.filter(Number.isFinite),loaded=Math.abs(v.A??0)>15
 const lo=Math.min(...cv),hi=Math.max(...cv),cm=mid(cv),tm=mid(tv),delta=(hi-lo)*1000,name=i=>(i+1)+' ('+cellName(i,p.count)+')',complete=cv.length===p.count
 const oddC=complete&&!loaded?cs.map((x,i)=>[x,i]).filter(([x])=>Math.abs(x-cm)>.03):[],oddT=tv.length>20?ts.map((x,i)=>[x,i]).filter(([x])=>Math.abs(x-tm)>=4):[],moduleOf=i=>{for(let m=1;m<13;m++)if(reportNeeds.moduleParts(m,p.count).temps.includes(i))return m}
 const lowest={},hard=drive.filter(m=>m.A<-20&&m.cellMinNr);for(const m of hard)lowest[m.cellMinNr]=(lowest[m.cellMinNr]||0)+1
 const often=Object.entries(lowest).sort((a,b)=>b[1]-a[1])[0],facts=charge&&chargeFacts(charge),isNew=log.capacity>0&&log.capacity<=17?50:null
 add('battery',[
  v.soc!=null&&{k:rt('soc'),v:num(v.soc)+' %'},v.V!=null&&{k:rt('volt'),v:num(v.V)+' V · '+num(v.A)+' A'},cv.length>0&&{k:rt('cells'),v:cv.length+' / '+p.count},
  cv.length>1&&{k:rt('spread'),v:num(delta,0)+' mV'+(loaded?' · '+rt('underLoad'):''),level:!complete||loaded?null:delta<=30?'good':delta<=80?'watch':'bad'},
  cv.length>1&&{k:rt('lowest'),v:name(cs.indexOf(lo))+' · '+num(lo,3)+' V'},cv.length>1&&{k:rt('highest'),v:name(cs.indexOf(hi))+' · '+num(hi,3)+' V'},
  oddC.length>0&&{k:rt('oddCells'),v:oddC.slice(0,10).map(([x,i])=>name(i)+' '+num(x,3)+' V').join(' · '),level:'watch'},
  hard.length>=5&&often[1]>=hard.length*.7&&{k:rt('weak'),v:name(+often[0]-1)+' · '+Math.round(100*often[1]/hard.length)+' %',small:rt('weakHelp')},
  tv.length>0&&{k:rt('temps'),v:Math.min(...tv)+' … '+Math.max(...tv)+' °C',level:tm>=45?'watch':null},oddT.length>0&&{k:rt('oddTemps'),v:oddT.slice(0,8).map(([x,i])=>'module '+moduleOf(i)+': '+x+' °C').join(' · '),level:'watch'},
  log.capacity>0&&{k:rt('capacityCar'),v:num(log.capacity)+' kWh'},
  facts&&(facts.capacity?{k:rt('capacityMeasured'),v:'± '+num(facts.capacity,0)+' Ah ≈ '+num(facts.capacity*p.count*3.7/1000)+' kWh'+(isNew?' · '+say('ofNew',Math.round(100*facts.capacity/isNew),isNew):''),small:rt('capacityNote')}:{text:rt('capacityShort')})
 ])
 if(facts){const m=(facts.to-facts.from)/60000;add('charging',[
  {k:rt('duration'),v:clock(facts.from)+' – '+clock(facts.to)+' ('+long(m)+')'},{k:rt('soc'),v:num(facts.soc0)+' → '+num(facts.soc1)+' %'},{k:rt('added'),v:num(facts.Ah)+' Ah · '+num(facts.kWh,2)+' kWh',small:facts.gaps.length?rt('measuredOnly'):''},
  {k:rt('power'),v:say('fromTo',num(Math.min(...facts.points.map(x=>x[1]))),num(Math.max(...facts.points.map(x=>x[1]))))+' kW'},facts.loss!=null&&{k:rt('loss'),v:num(facts.loss,0)+' %',level:facts.loss>25?'watch':null},
  facts.top!=null&&{k:rt('charger'),v:'max '+num(facts.top,0)+' °C',level:facts.top>=70?'watch':null},facts.gaps.length>0&&{k:rt('gaps'),v:facts.gaps.slice(0,6).map(([a,b])=>clock(a)+' – '+clock(b)).join(', ')}
 ],{chart:facts.points.length>2?facts.points:null})}
 if(drive.length>1){const od=drive.map(m=>m.odo).filter(x=>x>0),km=od.length?od[od.length-1]-od[0]:0,kWh=drive.reduce((s,m)=>s+(m.kW||0)/60,0),sp=drive.map(m=>m.kmh).filter(x=>x!=null);add('driving',[{k:rt('duration'),v:long(drive.length)},km>0&&{k:rt('distance'),v:num(km,0)+' km'},km>=5&&kWh>0&&{k:rt('usage'),v:'± '+num(100*kWh/km)+' kWh/100 km'},sp.length>0&&{k:rt('avgSpeed'),v:num(sp.reduce((a,b)=>a+b,0)/sp.length,0)+' km/h'}])}
 // 12 V: while the car is on or charging it should be lifted by the converter.
 const on=mins.filter(m=>m.aux!=null&&m.mode!=='-').map(m=>m.aux),rest=mins.filter(m=>m.aux!=null&&m.mode==='-').map(m=>m.aux),volts=[...study.aux.map(x=>x.x),...mins.map(m=>m.aux).filter(x=>x!=null),...(v.aux!=null?[v.aux]:[])]
 if(volts.length){const live=on.length?on:v.ready===true||charging?volts:[],low=live.length&&mid(live)<12.9,idle=!live.length&&Math.min(...volts)<12;add('aux',[{k:rt('auxRange'),v:Math.min(...volts)===Math.max(...volts)?num(volts[0])+' V':num(Math.min(...volts))+' … '+num(Math.max(...volts))+' V'},low?{text:rt('auxLow'),level:'bad'}:live.length?{text:rt('auxGood'),small:mid(live)<14?rt('auxMeter'):'',level:mid(live)<14?null:'good'}:idle||rest.some(x=>x<12)?{text:rt('auxRest'),level:'watch'}:{text:rt('auxIdle')}])}
 // Fault codes
 const mods=Array.isArray(log.scan?.modules)?log.scan.modules:null
 add('faults',!mods?[{text:rt('noScan')}]:(()=>{const codes=mods.flatMap(m=>(Array.isArray(m.codes)?m.codes:[]).map(c=>({m,c}))),silent=mods.filter(m=>m.state!=='ok');return [{k:rt('scanned'),v:(mods.length-silent.length)+' / '+mods.length},codes.length?{k:rt('codesN'),v:String(codes.length)}:{text:rt('noCodes'),level:silent.length===mods.length?null:'good'},
  ...codes.map(({m,c})=>{const d=describe?.(String(m.name),String(c.code))||{};return {k:m.name+' · '+c.code+' · '+rt(c.storage==='active'?'active':'stored'),v:d.text||'',small:d.what||'',level:d.optional?null:c.storage==='active'?'bad':'watch'}}),silent.length>0&&{k:rt('notRead'),v:silent.map(m=>m.name).join(', ')}]})())
 const warned=log.events.map(e=>({t:e.t,m:e.s.match(/^WARNING (?!gone)(\w+) · (\d+)/)})).filter(x=>x.m)
 add('warnings',warned.length?story.filter(x=>warned.some(w=>w.t===x.t)).map(x=>({k:clock(x.t),v:x.text})):[mins.length>0&&{text:rt('noWarnings')}])
 const got=Object.keys(log.frames).length?log.frames:study.ids,total=Object.values(got).reduce((a,b)=>a+b,0),off=ignitionIds.every(id=>!got[id]),gone=total>800?neededIds.filter(id=>!got[id]&&!((charging||off)&&ignitionIds.includes(id))):[],odd=Object.keys(study.ids).filter(id=>!neededIds.includes(id)&&!knownIds.includes(id)&&!/^6D|^7/.test(id))
 add('signals',[{k:rt('messages'),v:num(total,0)},gone.length?{k:rt('missing'),v:gone.join(' '),small:rt('missingHelp'),level:'watch'}:total>800&&{text:rt('allThere'),level:'good'},off&&total>800&&{text:rt('ignitionOff')},odd.length>0&&{k:rt('unknownIds'),v:odd.join(' ')}])
 const android=log.phone.match(/Android (\d+)/)?.[1],chrome=+(log.phone.match(/Chrome\/(\d+)/)?.[1]||0),beta=s=>{const m=String(s).match(/^(\d+)\.(\d+)\.(\d+)(?:-(\w+)\.(\d+))?/);return m?[+m[1],+m[2],+m[3],m[4]?0:1,m[4]==='beta'?1:0,+(m[5]||0)].reduce((a,b)=>a*100+b,0):0}
 add('device',[{k:rt('version'),v:log.version},now&&beta(log.version)<beta(now)&&{text:rt('older'),level:'watch'},android&&!/; K[;)]/.test(log.phone)&&{k:rt('system'),v:android+(log.phone.match(/; ([^;)]+) Build/)?' · '+log.phone.match(/; ([^;)]+) Build/)[1]:'')},chrome>0&&{k:rt('webview'),v:String(chrome),small:chrome<85?rt('oldWebview'):'',level:chrome<85?'watch':null},log.screen&&{k:rt('screen'),v:log.screen},log.prefs.awake===false&&{text:rt('awake'),level:'watch'}])
 if(story.length)sections.push({id:'timeline',title:rt('timeline'),level:'info',lines:story.slice(-60).map(x=>({k:clock(x.t),v:x.text}))})
 const found=sections.flatMap(s=>s.lines.filter(l=>l.level==='bad'||l.level==='watch').map(l=>({level:l.level,text:s.title+': '+(l.text||l.k.trim()+(l.v?' '+l.v:''))}))).sort((a,b)=>(a.level==='bad'?0:1)-(b.level==='bad'?0:1))
 return {title:rt('title')+' · '+day(log.at)+' '+clock(log.at),found,sections}
}
/** The same report as plain text. */
function reportAsText(r){
 const {rt}=reportNeeds,mark={bad:'[!!] ',watch:'[!] ',good:'[ok] '},out=['TripletDash · '+r.title,'',rt('verdict').toUpperCase(),...(r.found.length?r.found.map(f=>mark[f.level]+f.text):['[ok] '+rt('allGood')])]
 for(const s of r.sections){out.push('',s.title.toUpperCase());for(const l of s.lines)out.push((mark[l.level]||'')+(l.text||l.k+': '+l.v)+(l.small?'\n     '+l.small:''))}
 return out.concat('',rt('limits')).join('\n')
}
let reportNow=null
function describeCode(ecu,code){
 const text=dtcNl.describe(ecu,code);if(!text)return null
 const optional=dtcNl.optional(ecu,code);return {text:faultText(text),what:explainFault(text,optional).what,optional}
}
function showReport(text){
 const log=readLog(text);if(!log){$('supportStatus').textContent=xt('repBad');return false}
 reportNow=makeReport(log,{now:appVersion,describe:describeCode,number:techNumber});drawReport();return true
}
function drawReport(){
 const pop=$('reportPop'),box=$('reportBox'),r=reportNow;pop.hidden=!r;document.body.classList.toggle('reading',!!r);if(!r)return
 box.replaceChildren();const bar=element(box,'div');bar.className='navrow';const button=(t,go,id)=>{const b=element(bar,'button',t);b.onclick=go;b.id=id;return b}
 button(xt('repClose'),()=>{reportNow=null;drawReport()},'reportClose');button(xt('repShare'),async()=>{try{$('reportStatus').textContent=st('saved')+' · '+await shareText('TripletDash-rapport',redact(reportAsText(r)))}catch{$('reportStatus').textContent=st('failed')}},'reportShare').className='primary'
 element(box,'p').id='reportStatus';element(box,'h3',r.title)
 const line=(root,l)=>{const d=element(root,'div');d.className='rline';if(l.level)d.dataset.v=l.level;if(l.text)element(d,'p',l.text);else{element(d,'span',l.k);element(d,'b',l.v)}if(l.small)element(d,'small',l.small)}
 const sum=element(box,'div');sum.className='card';element(sum,'strong',rt('verdict'));if(r.found.length)for(const f of r.found.slice(0,12))line(sum,f);else line(sum,{text:rt('allGood'),level:'good'})
 for(const s of r.sections){
  const d=element(box,'details');d.className='card';d.dataset.r=s.id;d.open=s.level==='bad';const h=element(d,'summary',s.title);if(s.level!=='info'){const b=element(h,'em',rt(s.level));b.dataset.v=s.level}
  for(const l of s.lines)line(d,l)
  if(s.chart){const c=element(d,'div');c.className='rchart';c.innerHTML=chargePlot(s.chart)}
 }
 element(box,'small',rt('limits'));pop.scrollTop=0;$('reportClose').focus()
}
function setupReport(){
 $('analyseLog').onclick=()=>showReport(supportLog($('supportNote').value));$('openLog').onclick=()=>$('logFile').click()
 $('logFile').onchange=async()=>{const f=$('logFile').files[0];$('logFile').value='';if(!f)return;try{if(f.size>3e7)throw Error('size');showReport(await new Response(f).text())}catch{$('supportStatus').textContent=xt('repBad')}}
}
function translateReport(){$('analyseLog').textContent=xt('repMake');$('openLog').textContent=xt('repOpen');if(reportNow){reportNow=null;drawReport()}}
if(typeof module!=='undefined')module.exports={readLog,makeReport,reportAsText,errorKind,chargeFacts,chargeRows}
