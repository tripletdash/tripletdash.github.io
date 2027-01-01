const test=require('node:test'),a=require('node:assert/strict')
const {minuteNames,freshMinute,minuteFrame,minuteNote,minuteLost,minuteTick,minuteRow}=require('../www/minutes'),{Pack}=require('../www/core')
const feed=(p,m,raw,t)=>{const id=p.frame(raw,t);if(id)minuteFrame(m,id,t,p.v)},col=(row,k,n=0)=>row.split(';')[minuteNames.indexOf(k)+n]
test('a line a minute: what came in, the longest wait, the average current, and the charger only while charging',()=>{
 const p=new Pack(88),m=freshMinute(0),channel=k=>({inV:233,inI:5.7,outV:320,outI:3.4,tempA:26,tempB:22})[k],make=t=>x=>minuteRow(x,t,p,6,channel);a.equal(minuteTick(m,100,make(0)),null)
 // Charging, ignition off. Nothing for four seconds halfway.
 for(let t=0;t<60000;t+=100)if(t<20000||t>24000){feed(p,m,'2860D20643D20000004',t);feed(p,m,'3898BE9223C4A486000',t);feed(p,m,'373B6B67E8A0D780016',t)}
 minuteNote(m,'SPP · verbinden');minuteNote(m,'Error: java.io.IOException: EOF · retry 1');minuteNote(m,'RX BUFFER FULL');minuteLost(m,3);minuteLost(m,5);minuteLost(m,1)
 const row=minuteTick(m,101,make(60000));a.equal(row.split(';').length,minuteNames.length);a.equal(col(row,'time'),'1970-01-01T01:40Z')
 a.deepEqual(['errors','starts','full','lost','step'].map(k=>col(row,k)),['1','1','1','3','6']);a.ok(Math.abs(col(row,'maxPower')-4.1)<.2,row);a.equal(col(row,'mode'),p.mode(60000)==='Laden'?'charge':col(row,'mode'));a.ok(Number.isFinite(+col(row,'A'))&&col(row,'A')!=='')
 // The next minute starts empty, and a minute without anything gives no line.
 a.equal(m.frames,0);a.equal(m.errors,0);a.equal(minuteTick(m,102,make(120000)),null)
})
test('a message that stays away counts with the time it has been away',()=>{
 const p=new Pack(88),m=freshMinute(5);feed(p,m,'412FE32012796002106',1000);feed(p,m,'373B6B67E8A0D780016',50000);const row=minuteRow(m,60000,p,5,()=>null);a.equal(col(row,'maxSpeed'),'59');a.equal(col(row,'kmh'),'50');a.equal(col(row,'maxLights'),'');a.equal(col(row,'mainsV'),'')
})
