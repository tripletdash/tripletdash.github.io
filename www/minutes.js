'use strict'
// One line a minute while the adapter is connected: the connection, how fresh the values were, the battery and the charger.
// It covers a whole trip or a whole night of charging, where the detailed traffic only goes back a few minutes.
// Stays on this device until the log is shared. No location.
const minuteNames=['time','mode','frames','errors','starts','lost','full','step','maxPower','maxSpeed','maxLights','kmh','odo','soc','V','A','kW','aux','cellMin','nr','cellMax','nr','tMin','tMax','mainsV','mainsA','outV','outA','charger1','charger2']
const minuteLimit=1500
const minuteList=(()=>{try{return String(localStorage.minutes||'').split('\n').filter(x=>/^\d{4}-\d\d-\d\dT\d\d:\d\dZ;[\d;.A-Za-z—-]*$/.test(x)).slice(-minuteLimit)}catch{return []}})()
const freshMinute=at=>({at,frames:0,errors:0,starts:0,full:0,gap:{},last:{},sum:{A:0,kW:0,n:0},kmh:0,speeds:0,looks:null,lost:0})
let minute=freshMinute(0),minutesDropped=false
const watched={373:'power',412:'speed',424:'lights'}
/** Every message, t in milliseconds of the running clock. */
function minuteFrame(m,id,t,v){
 m.frames++
 const k=watched[id];if(!k)return
 if(m.last[k]!=null)m.gap[k]=Math.max(m.gap[k]||0,t-m.last[k])
 m.last[k]=t
 if(id==='373'&&v.A&&v.kW){m.sum.A+=v.A.x;m.sum.kW+=v.kW.x;m.sum.n++}
 if(id==='412'&&v.cluster){m.kmh+=v.cluster.x;m.speeds++}
}
/** Lines of the log that count: an error, a new start and an adapter that overflowed. */
function minuteNote(m,s){
 if(/Error:/.test(s))m.errors++
 else if(/^(BLE|SPP) · verbinden/.test(s))m.starts++
 else if(/BUFFER FULL/.test(s))m.full++
}
/** The adapter starts counting again after a reconnect and during the speed test. */
function minuteLost(m,lost){m.lost+=m.looks==null?0:lost>=m.looks?lost-m.looks:lost;m.looks=lost}
function minuteRow(m,t,p,step,channel){
 const g=k=>p.get(k,t),r=(x,d=1)=>typeof x==='number'&&Number.isFinite(x)?String(+x.toFixed(d)):'',mode=p.mode(t)
 const cells=[],temps=[];for(let i=0;i<p.count;i++){const x=g('c'+i);if(x!=null)cells.push([x,i+1])}for(let i=0;i<p.count*.75;i++){const x=g('t'+i);if(x!=null)temps.push(x)}
 cells.sort((a,b)=>a[0]-b[0]);const lo=cells[0]||[],hi=cells[cells.length-1]||[],n=m.sum.n
 // A message that stopped counts with the time it has been away by now.
 const gap=k=>m.last[k]==null?'':r(Math.max(m.gap[k]||0,t-m.last[k])/1000)
 const charging=mode==='Laden',c=k=>charging?r(channel(k)):''
 return [new Date(m.at*60000).toISOString().slice(0,16)+'Z',charging?'charge':mode==='Rijden'?'drive':mode==='Stand-by'?'still':'-',m.frames,m.errors,m.starts,m.lost,m.full,step,gap('power'),gap('speed'),gap('lights'),m.speeds?r(m.kmh/m.speeds,0):'',r(g('odo'),0),r(g('soc')),r(g('V')),n?r(m.sum.A/n,2):'',n?r(m.sum.kW/n,2):'',r(g('aux')),r(lo[0],3),lo[1]||'',r(hi[0],3),hi[1]||'',temps.length?Math.min(...temps):'',temps.length?Math.max(...temps):'',c('inV'),c('inI'),c('outV'),c('outI'),c('tempA'),c('tempB')].join(';')
}
/** Closes a minute when the clock moved on. Gives the line, or nothing when there was nothing to tell. */
function minuteTick(m,now,make){
 if(!m.at){m.at=now;return null}
 if(now===m.at)return null
 const row=m.frames||m.errors||m.starts?make(m):null,looks=m.looks,last=m.last
 Object.assign(m,freshMinute(now),{looks,last:{...last}})
 return row
}
const minuteChannel=k=>{const c=liveTech.channels[k];return c&&c.x!=null&&Date.now()-c.t<60000?c.x:null}
const minuteNow=(m,t)=>minuteRow(m,t,pack,elm?.stn?'S':Elm.level,minuteChannel)
function trackMinute(t){
 if(elm?.looks)minuteLost(minute,elm.looks.lost)
 const row=minuteTick(minute,Math.floor(Date.now()/60000),m=>minuteNow(m,t))
 if(!elm)minute.last={}
 if(row){minuteList.push(row);if(minuteList.length>minuteLimit)minuteList.splice(0,minuteList.length-minuteLimit);saveMinutes()}
}
function saveMinutes(){
 // Full storage must never get in the way of trips and settings: keep less, or nothing.
 for(const n of [minuteLimit,400,0])try{if(n)localStorage.minutes=minuteList.slice(-n).join('\n');else delete localStorage.minutes;break}catch{}
 saveEvents()
}
const clearMinutes=()=>{minuteList.length=0;eventLog.length=0;saveMinutes()}
/** For the log file: everything kept, and the minute that is still running. */
function minuteText(t){
 const rows=minuteList.slice();if(minute.frames||minute.errors)rows.push(minuteNow(minute,t))
 return rows.length?[minuteNames.join(';'),...rows]:['—']
}
if(typeof module!=='undefined')module.exports={minuteNames,freshMinute,minuteFrame,minuteNote,minuteLost,minuteRow,minuteTick}
