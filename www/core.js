'use strict'
const ids=['373','374','215','286','697','346','298','418','384','6E1','6E2','6E3','6E4','389','377','412','231','3A4','210','424','236','720']
// One full rotation takes up to 18 s; gear, speed and pack power return within 2 s.
// A cell module that misses its slot waits for the next round, so cells get longer.
const maxAge=k=>({gear:3000,speed:7000,V:5000,A:5000,kW:5000,aux:120000,steer:7000,left:7000,right:7000,brake:7000,cluster:4000,odo:9e8,module:9e8})[k]||(/^[ct]\d/.test(k)?90000:30000)
// Current with the car switched off is 32697-32698 raw: measured on a car, and close to what OBDZero calibrates.
const zeroCurrent=32700
class Pack {
 constructor(count=88){this.count=count;this.v={};this.regen=this.km=this.energy=this.charge=0}
 put(k,x,t){this.v[k]={x,t}}
 get(k,t){
  const m=this.v[k]
  if(m&&t-m.t<maxAge(k))return m.x
 }
 mode(t){
  const g=k=>this.get(k,t)
  if(g('dc')||g('ac'))return 'Laden'
  if(g('speed')>0)return 'Rijden'
  if(g('speed')===0&&g('ac')===false&&g('dc')===false)return 'Stand-by'
  return '—'
 }
 frame(line,t){
  if(!/^[0-7][A-F0-9]{2}(?:[A-F0-9]{2}){1,8}$/.test(line))return
  const id=line.slice(0,3),b=line.slice(3).match(/../g).map(x=>parseInt(x,16))
  const u=i=>256*b[i]+b[i+1],set=(k,x)=>this.put(k,x,t)
  if(id==='418'){
   const gear={0x50:'P',0x52:'R',0x4E:'N',0x44:'D',0x83:'B',0x32:'C'}[b[0]]
   set('gear',gear)
   return id
  }
  if(b.every(x=>x===255))return id
  switch(id){
   case '373':{
    if(!(u(4)>0&&u(4)<5000&&Math.abs(u(2)-zeroCurrent)<32000))break
    const a=(u(2)-zeroCurrent)/100,v=u(4)/10
    set('A',a);set('V',v);set('kW',-a*v/1000);break
   }
   case '384':
    if(b.length>=5){
     if(b[4]!==255)set('heatA',b[4]/10)
     if(b[0]!==255)set('coolA',u(0)/1000)
    }
    break
   // A replaced battery can count a little past full.
   case '374':if(b[1]>10&&b[1]<255)set('soc',Math.min(100,(b[1]-10)/2));break
   // Heartbeat of the open source battery module (imiev-bmu-mitm): version and uptime. Not from the car itself.
   case '720':if(b.length===8&&!b[2]&&!b[3])set('module',b[0]+'.'+b[1]);break
   case '215':if(u(0)<25600)set('speed',u(0)/128);break
   case '346':
    // The only value in the unit of the car's own dash; kept in km here.
    if(b[7]<255)set('range',b[7]*(Pack.milesDash?1.609344:1))
    if(b.length>4&&b[4]!==255)set('park',!!(b[4]&32))
    break
   case '424':
    // Bits as published for OVMS. Side and low beam still to be confirmed on the car.
    if(b.length<2||b[0]===255||b[1]===255)break
    for(const [k,i,mask] of [['fogF',0,8],['fogR',0,16],['side',1,32],['low',1,64],['high',1,4],['right',1,1],['left',1,2]])set(k,!!(b[i]&mask))
    break
   case '231':if(b[4]===0||b[4]===2)set('brake',b[4]===2);break
   case '412':
    if(b.length>1&&b[1]<255)set('cluster',b[1])
    // Total distance in three bytes, whole kilometres.
    if(b.length>4){const km=65536*b[2]+u(3);if(km>0&&km<1e6)set('odo',km)}
    break
   case '3A4':
    if(b.length<2||b[0]===255||b[1]===255)break
    set('fan',b[1]&15);set('airDir',b[1]>>4);set('acOn',!!(b[0]&128));set('recirc',!!(b[0]&64));set('maxHeat',!!(b[0]&32));break
   case '236':if(u(0)<65535&&Math.abs(u(0)-4096)<2400)set('steer',(u(0)-4096)/2);break
   case '298':if(u(6)<30000)set('rpm',u(6)-10000);break
   case '286':if(b[1]<255)set('ac',!!(b[1]&32));break
   case '697':if(b[0]<=1)set('dc',b[0]===1);break
   default:{
    if(!/^6E[1-4]$/.test(id)||b.length!==8)break
    const m=b[0]&15,p=Number(id[2])-1
    if(!m||m>12||((m===6||m===12)&&p>1))break
    const i=8*(m-1)+2*p-(m>=7?4:0),j=6*(m-1)+2*p-(m>=7?3:0)
    for(let n=0;n<2;n++){
     const voltage=2.1+u(4+2*n)*.005,temp=b[(p?1:2)+n]-50
     if(i+n<this.count&&voltage>=2.52&&voltage<=4.3)set('c'+(i+n),voltage)
     if(p<3&&!(p===1&&n===1&&(m===6||m===12))&&j+n<this.count*.75&&temp>=-30&&temp<=60)set('t'+(j+n),temp)
    }
   }
  }
  return id
 }
 metrics(t,capacity){
  const g=k=>this.get(k,t),p=g('kW'),speed=g('speed')
  const avg=this.km>0?100*this.energy/this.km:undefined
  const remaining=g('soc')*capacity/100
  return {
   avg,remaining,
   estimate:this.km>=1&&avg>0&&Number.isFinite(remaining)?100*remaining/avg:undefined,
   instant:speed>=3&&this.mode(t)==='Rijden'&&p!=null?100*p/speed:undefined,
   heat:g('heatA')*g('V')/1000,cool:g('coolA')*g('V')/1000
  }
 }
 integrate(t){
  const dt=(t-this.last)/3600000;this.last=t
  const p=this.v.kW,s=this.v.speed,mode=this.mode(t)
  if(!(dt>0&&dt<1/3600&&p&&t-p.t<5000))return
  if(mode==='Laden'){this.charge+=Math.max(0,-p.x)*dt;this.charged=true}
  else if(mode==='Rijden'&&t-s.t<7000){this.km+=s.x*dt;this.energy+=p.x*dt;this.regen+=Math.max(0,-p.x)*dt;this.driven=true}
 }
}
// ELM327 adapters can pass a range of IDs with one mask (idea seen in OBDZero, own code).
// need: what ends the window early. 6E1-6E4 repeat twelve modules each.
const groups={
 '6E0':{ids:['6E1','6E2','6E3','6E4'],need:48,max:900},
 '370':{ids:['373','374','377'],need:2,max:320},
 '380':{ids:['384','389'],need:2,max:320},
 // Heater and fan together: this mask lets exactly these two through.
 '384':{ids:['384','3A4'],need:2,max:260,mask:'7DF'},
 '400':{ids:['418','412','424'],need:3,max:260,mask:'7C0'},
 '230':{ids:['231','236'],need:2,max:240}
}
// What each screen needs. fast comes every round, one or two of slow after it.
// Always read, whatever is on screen: speed and power (trip), gear, parking brake, charging state.
const plans={
 dashboard:{fast:['G400','G230','373','G400','215'],slow:['346','G370','286','697','346','298','389','G6E0'],slots:1,swap:'G384'},
 battery:{fast:['373','G6E0','215'],slow:['G400','G370','346','286','697','389'],slots:1},
 charge:{fast:['373','G380','G400'],slow:['215','286','G370','697','346','G6E0'],slots:1},
 tech:{fast:['G400','G230','373','G400','215'],slow:['G6E0','346','G370','3A4','G380','346','286','298','697','210'],slots:2},
 // Nobody looks at our screen: trip, warnings and range only.
 away:{fast:['G400','373','215'],slow:['346','286','G370','697'],slots:1}
}
// Parts of the main screen that are switched off need no reading.
const partNeeds={G230:['car'],G384:['climate','details'],389:['details'],298:['details'],G6E0:['minis','details'],G370:['charge','minis','reach','details']}
// Cell data takes a long window. On the main screen twice a minute is plenty.
const cellPause=30000
function planFor(view={}){
 const plan=plans[view.page]||plans.dashboard,off=view.page==null||view.page==='dashboard'?view.off||[]:[]
 const wanted=step=>!partNeeds[step]||!partNeeds[step].every(part=>off.includes(part))
 return {fast:plan.fast.filter(wanted),slow:plan.slow.filter(wanted),slots:plan.slots,swap:plan.swap&&wanted(plan.swap)?plan.swap:null,page:view.page||'dashboard'}
}
class Elm {
 constructor(log,frame,pack,slow=false,filter=''){
  this.log=log;this.frame=frame;this.pack=pack;this.slow=slow
  this.ids=filter?[filter]:ids
  this.single=filter;this.view={}
  this.q=['ATZ','ATE0','ATL0','ATS0','ATH1','ATSP6','ATCAF0','ATCSM1','ATI','ATRV','STI']
  this.buf=this.reply=this.pending=''
  this.grouped=!filter&&!Elm.noGroups;this.step=this.slowIndex=this.emptyGroups=0;this.badGroups=new Set();this.group=null;this.seen=new Set();this.cellsAt=-1e9;this.exact=false;this.rounds=this.drops=this.retryAt=this.splitAt=this.moduleLooks=0
  this.hold=this.acquiring=this.ready=false;this.failure=this.waiter=null;this.collected=[];this.clearTarget=null
 }
 // Exclusive use of the adapter for one diagnostic job. Monitoring stops at the
 // next prompt and resumes only after release(). There is one owner at a time.
 acquire(){
  if(this.hold)return Promise.reject(Error('BUSY'))
  if(this.pending!=='ATMA'&&this.pending!=='STM'&&!this.ready)return Promise.reject(Error('NOT_READY'))
  this.hold=this.acquiring=true;this.requestLimit=5000
  return new Promise((resolve,reject)=>{this.waiter={resolve,reject}})
 }
 request(command,{limit=12000,clear=null}={}){
  if(!this.hold||this.waiter||this.q.length||this.pending)return Promise.reject(Error('BUSY'))
  this.q.push(command);this.clearTarget=clear;this.requestLimit=limit;this.collected=[]
  return new Promise((resolve,reject)=>{this.waiter={resolve,reject}})
 }
 release(restored=true){
  if(!this.hold)return
  this.hold=false;this.clearTarget=null
  // An adapter that cannot be restored is reset through the normal reconnect.
  if(!restored){this.failure=Error('RESTORE_FAILED');return}
  if(this.stn)this.q.push('STFCP',...this.ids.map(id=>'STFAP'+id+',7FF'),'STM')
  else this.rotate()
 }
 abort(error){
  const waiter=this.waiter
  this.waiter=null;this.hold=this.acquiring=false
  waiter?.reject(error)
 }
 settle(){
  const waiter=this.waiter,lines=this.collected
  if(this.acquiring){this.acquiring=false;this.q=[]}
  this.waiter=null;this.collected=[]
  waiter?.resolve(lines)
 }
 rotate(t){
  if(this.hold){this.masked=false;return this.settle()}
  if(t-this.voltageAt>=30000){this.voltageAt=t;this.q.push('ATRV')}
  if(this.fixMask){this.fixMask=false;if(!this.exact)this.q.push('ATCM7FF')}
  if(this.single)return this.push(this.single)
  // An added battery module reports once a second. Look twice, then leave it: most cars have none.
  this.moduleAt=this.moduleAt||t+4000
  if(this.moduleLooks<2&&t>=this.moduleAt){this.moduleLooks++;this.moduleAt=t+8000;if(!this.pack.get('module',t))return this.push('720')}
  // One odd answer must not slow the app down for the rest of the trip: a dongle that proved itself gets groups back.
  if(this.grouped)this.rounds++
  else if(this.retryAt&&t>=this.retryAt){this.retryAt=0;this.rounds=0;this.emptyGroups=0;this.grouped=true;this.fixMask=this.masked=false;this.log('INFO groups again')}
  if(this.badGroups.size&&t-this.splitAt>300000)this.badGroups.clear()
  // A group is read one ID at a time when the adapter has no masks, or when it overflows.
  const split=list=>list.flatMap(x=>x[0]==='G'&&(!this.grouped||this.badGroups.has(x.slice(1)))?groups[x.slice(1)].ids:[x])
  const plan=planFor(this.view)
  let fast=split(plan.fast),slow=split(plan.slow)
  // The dash speed comes with the lights. While it does, the wheel speed shares its turn with heater and fan.
  const swap=plan.swap&&this.grouped&&!this.badGroups.has(plan.swap.slice(1))&&this.pack.get('cluster',t)!=null
  if(plan.swap&&!swap)slow=slow.concat(split([plan.swap]))
  // Without masks the double groups would crowd out speed and power.
  if(!this.grouped){
   const always=['373','215','418'],all=[...new Set([...split(plan.fast),...slow])].filter(x=>!always.includes(x))
   // Lights, brake and steering share two turns a round, everything slow shares the last one.
   const often=(plan.page==='battery'?groups['6E0'].ids:plan.page==='dashboard'?['424','231','236','412']:[]).filter(x=>all.includes(x)),turn=2*Math.floor(this.step/6)
   fast=always.concat(often.length?[often[turn%often.length],often[(turn+1)%often.length]]:[]);slow=all.filter(x=>!often.includes(x))
  }
  if(this.extra?.length)slow=slow.concat(this.extra.filter(x=>!slow.includes(x)&&!fast.includes(x)&&(!this.grouped||x==='210')))
  // Charging with the ignition off: these stay silent, and waiting for them slows down the rest. One short look every ten seconds.
  if((this.pack.get('ac',t)||this.pack.get('dc',t))&&!(t-this.pack.v.speed?.t<15000)){
   const silent=['215','G230','231','236','G384','384','3A4','210'],keep=list=>[...new Set(list.map(x=>x==='G380'?'389':x))].filter(x=>!silent.includes(x))
   if(this.quietAt==null)this.quietAt=t
   else if(t-this.quietAt>10000){this.quietAt=t;return this.push('215')}
   fast=keep(fast);slow=keep(slow)
   if(plan.page==='charge'&&!fast.includes('389'))fast.push('389')
  }else this.quietAt=null
  const slots=this.grouped?plan.slots:1,at=this.step++%(fast.length+slots)
  if(at<fast.length)return this.push(swap&&fast[at]==='215'&&(this.swapped=!this.swapped)?plan.swap:fast[at])
  // A possible parking brake warning needs a fresh answer now.
  if(at===fast.length&&this.urgent)return this.push(this.urgent)
  let next=slow[this.slowIndex++%slow.length]
  // The charger is silent while driving; asking only costs time.
  if(next==='389'&&this.pack.get('speed',t)>0)next=slow[this.slowIndex++%slow.length]
  if(plan.page==='dashboard'&&this.grouped&&next==='G6E0'){
   if(t-this.cellsAt<cellPause)next=slow[this.slowIndex++%slow.length]
   else this.cellsAt=t
  }
  this.push(next)
 }
 push(step){
  if(step[0]==='G'){
   const mask=groups[step.slice(1)].mask||'7F0'
   if(this.masked!==mask)this.q.push('ATCM'+mask)
   this.masked=mask;this.q.push('ATCF'+step.slice(1),'ATMA')
  }else if(this.exact){
   // Some adapters lack ATCRA but do have a filter with a mask.
   if(this.masked!=='7FF')this.q.push('ATCM7FF')
   this.masked='7FF';this.q.push('ATCF'+step,'ATMA')
  }else{this.masked=false;this.q.push('ATCRA'+step,'ATMA')}
 }
 dropGroups(t=this.windowStart||0){
  // Masks are not followed (any more): one ID at a time.
  this.grouped=this.masked=false;this.fixMask=true;this.log('INFO single filters')
  // Never worked, or fails time and again: remember it, also after reconnecting.
  if(this.rounds>=40&&this.drops<3)this.retryAt=t+30000*2**this.drops++
  else Elm.noGroups=true
 }
 next(t,busy){
  if(this.failure)throw this.failure
  if(this.pending&&t>this.limit)throw Error('Timeout '+this.pending)
  if(busy)return
  if(((this.pending==='ATMA'&&t>=this.until)||(this.pending==='STM'&&this.hold))&&!this.stopping){
   this.stopping=true;this.limit=t+2500;this.log('TX stop');return ' '
  }
  if(this.pending||!this.q.length)return
  const c=this.pending=this.q.shift()
  this.log('TX '+c);this.reply='';this.stopping=false
  if(c.startsWith('ATCRA')){this.filterID=c.slice(5);this.group=null}
  if(c.startsWith('ATCF')){const id=c.slice(4);if(groups[id]&&this.masked!=='7FF'){this.filterID=null;this.group=id}else{this.filterID=id;this.group=null}}
  if(c==='ATMA'){this.seen.clear();this.full=false}
  this.windowStart=t
  this.until=t+(this.group?groups[this.group].max:this.filterID==='720'?1150:this.filterID?.startsWith('6E')?620:260)
  this.limit=t+(this.hold?this.requestLimit:c==='STM'?10000:5000)
  return c
 }
 feed(chunk,t){
  for(const ch of chunk){
   if(ch==='>'){
    const c=this.pending
    if(!c)continue
    if(this.buf)this.line(t)
    const ans=this.reply.trim()
    this.pending=''
    if(this.hold&&c!=='STM'&&c!=='ATMA'){this.settle();continue}
    if(c==='STM'){
     if(this.hold&&this.stopping){this.settle();continue}
     throw Error('STM gestopt '+ans)
    }
    if(c==='ATMA'){
     if(!this.stopping&&!this.full&&!/NO DATA|STOPPED/.test(ans))throw Error('Monitor gestopt '+ans)
     this.ready=true
     // 373 is always there while the car talks. Missing twice means the mask fails.
     if(this.group==='370'&&!this.full){
      const missing=!this.seen.has('373')&&this.pack.get('V',t)!=null
      this.emptyGroups=missing?this.emptyGroups+1:0
      if(this.emptyGroups>=2)this.dropGroups()
     }
     this.rotate(t)
    }else if(c==='STI'){
     this.stn=!this.slow&&/STN|OBDLINK/i.test(ans)
     if(this.stn)this.q.push('STFCP',...this.ids.map(id=>'STFAP'+id+',7FF'),'STM')
     else this.rotate(t)
     this.ready=true
    }else if(c==='ATRV'){
     this.voltageAt=t
     const v=ans.match(/^(\d+\.\d+)V$/i)
     if(v)this.pack.put('aux',Number(v[1]),t)
    }else if(c==='ATI')this.adapter=ans
    else if(c.startsWith('ATCRA')&&!/(^|\s)OK$/.test(ans)){
     // Try the second way to filter once. Without any filter this adapter cannot be used.
     if(this.exact)throw Error('ADAPTER_FILTER')
     this.exact=true;this.masked=false;this.q=[];this.log('INFO filter with mask');this.push(this.filterID)
    }
    else if(this.exact&&/^ATC[FM]/.test(c)&&!/(^|\s)OK$/.test(ans))throw Error('ADAPTER_FILTER')
    else if(/^ATC[FM]/.test(c)&&!/(^|\s)OK$/.test(ans)){this.q=[];if(this.grouped)this.dropGroups();this.fixMask=false;this.rotate(t)}
    // Silent mode is an extra precaution. Many adapters do not know the command and still listen well.
    else if(c==='ATCSM1'&&!/(^|\s)OK$/.test(ans)){this.loud=true;this.log('INFO no silent mode')}
    else if(c!=='ATZ'&&!/(^|\s)OK$/.test(ans))throw Error(c+' geweigerd '+ans)
   }else if(ch==='\r'||ch==='\n'){if(this.buf)this.line(t)}
   else if((this.buf+=ch).length>512)throw Error('RX overflow')
  }
 }
 line(t){
  const s=this.buf.trim().toUpperCase();this.buf=''
  if(!s)return
  this.log('RX '+s)
  // During a diagnostic exchange the job judges every line, including bus errors.
  if(this.hold&&!['ATMA','STM'].includes(this.pending)){
   if(this.collected.length>=256)throw Error('RX overflow')
   this.collected.push(s);return
  }
  if(this.group&&this.pending==='ATMA'&&/BUFFER FULL/.test(s)){
   // Too much at once for this adapter: read this group one by one from now on.
   this.full=true;this.splitAt=t;this.badGroups.add(this.group);return
  }
  if(/BUFFER FULL|CAN ERROR|BUS ERROR|UNABLE TO CONNECT|DATA ERROR|RX ERROR/.test(s))throw Error(s)
  if(['ATMA','STM'].includes(this.pending)){
   const raw=s.replace(/ /g,'')
   if(this.group&&this.pending==='ATMA'&&/^[0-7][A-F0-9]{2}(?:[A-F0-9]{2}){1,8}$/.test(raw)){
    // Neighbouring IDs inside the mask are normal. Outside it the mask is ignored.
    if((parseInt(raw.slice(0,3),16)&parseInt(groups[this.group].mask||'7F0',16))!==parseInt(this.group,16)){if(this.grouped)this.dropGroups();this.until=t;return}
    if(!this.ids.includes(raw.slice(0,3)))return
   }else if((this.grouped||this.fixMask)&&this.filterID&&this.pending==='ATMA'&&/^[0-7][A-F0-9]{2}(?:[A-F0-9]{2}){1,8}$/.test(raw)&&raw.slice(0,3)!==this.filterID){if(this.grouped)this.dropGroups();this.until=t;return}
   if(/^[0-7][A-F0-9]{2}(?:[A-F0-9]{2}){1,8}$/.test(raw)&&!(this.hold?ids:this.ids).includes(raw.slice(0,3)))throw Error('Filter genegeerd '+raw.slice(0,3))
   const id=this.pack.frame(raw,t)
   if(id){
    if(!(this.hold?ids:this.ids).includes(id))throw Error('Filter genegeerd '+id)
    this.frame(id,t,raw)
    if(this.group&&this.pending==='ATMA'){
     this.seen.add(id.startsWith('6E')?raw.slice(0,5):id)
     if(this.seen.size>=groups[this.group].need)this.until=Math.min(this.until,t)
     return
    }
    if(this.pending==='ATMA'&&!this.stopping&&!id.startsWith('6E'))this.until=Math.min(this.until,this.windowStart+80)
    if(this.pending==='STM'&&!this.stopping)this.limit=t+10000
    return
   }
   if(s==='?')throw Error('Monitor geweigerd')
  }
  this.reply=(this.reply+' '+s).slice(-512)
 }
}
if(typeof module!=='undefined')module.exports={Pack,Elm,zeroCurrent,ids,groups,plans,planFor}
