const test=require('node:test'),a=require('node:assert/strict')
global.localStorage={}
const {goalLeft,recentUsage,follow,ownUsage,hoursToFull,cleanRecord}=require('../www/drive'),{moduleParts}=require('../www/battery')
const pack=()=>({km:0,energy:0,regen:0,charge:0}),fresh=()=>({trips:[],charges:[],health:[],trip:null,charge:null,price:null,recent:[],goal:null})
test('a trip survives reconnecting and closes after a pause; short moves are not kept',()=>{
 const r=fresh();let p=pack(),t=1e6
 for(let i=0;i<10;i++){p.km+=.5;p.energy+=.07;p.regen+=.01;follow(p,t+=60000,80-i,r)}
 p=pack();follow(p,t+=60000,70,r);for(let i=0;i<4;i++){p.km+=.5;p.energy+=.07;follow(p,t+=60000,69,r)}
 a.ok(Math.abs(r.trip.km-7)<1e-9);a.ok(Math.abs(r.trip.kWh-.98)<1e-9);a.equal(r.trip.soc0,80);a.equal(r.trip.soc1,69)
 follow(p,t+=16*60000,69,r);a.equal(r.trips.length,1);a.equal(r.trip,null)
 p.km+=.1;follow(p,t+=1000,69,r);follow(p,t+=16*60000,69,r);a.equal(r.trips.length,1)
})
test('charging is recorded apart from driving',()=>{
 const r=fresh(),p=pack();let t=1e6;for(let i=0;i<20;i++){p.charge+=.2;follow(p,t+=60000,50+i,r)}
 follow(p,t+=20*60000,70,r);a.equal(r.trips.length,0);a.equal(r.charges.length,1);a.ok(Math.abs(r.charges[0].kWh-4)<1e-9);a.equal(r.charges[0].soc1,69)
})
test('own usage needs 10 km; time to full only while charging',()=>{
 const r=fresh();a.equal(ownUsage(r),null);r.trips.push({km:50,kWh:6},{km:50,kWh:8},{km:20,kWh:10});a.equal(ownUsage(r).toFixed(1),(2400/120).toFixed(1))
 a.equal(hoursToFull(50,16,0),null);a.equal(hoursToFull(100,16,3),null);a.equal(hoursToFull(50,16,3.2),2.75)
})
test('a damaged or foreign backup cannot put rubbish in the history',()=>{
 a.deepEqual(cleanRecord({trips:[{at:1,end:2,km:'<b>',kWh:1,regen:0},{at:1,end:2,km:3,kWh:1,regen:0}],charges:'x',health:[{m:'<img>',Ah:1},{m:'2026-12',Ah:90}],price:-1}),{trips:[{at:1,end:2,km:3,kWh:1,regen:0}],charges:[],health:[{m:'2026-12',Ah:90}],trip:null,charge:null,price:null,recent:[],goal:null})
 a.deepEqual(cleanRecord(null),fresh())
})
test('twelve modules hold 88 cells and 66 sensors, each once',()=>{
 const all=Array.from({length:12},(_,i)=>moduleParts(i+1));a.deepEqual(all.flatMap(x=>x.cells),Array.from({length:88},(_,i)=>i));a.deepEqual(all.flatMap(x=>x.temps),Array.from({length:66},(_,i)=>i))
})
test('charging while the app was away is filled in from the battery level and marked as an estimate',()=>{
 const p=()=>({km:0,energy:0,regen:0,charge:0}),fresh=()=>({trips:[],charges:[],trip:null,charge:null});let t=1e9
 // Closed at 40 %, opened at 90 % while it still charges: 50 % of 16 kWh is added, and a new session starts.
 let r=fresh(),q=p();for(let i=0;i<5;i++){q.charge+=.2;follow(q,t+=60000,36+i,r,16)}
 q=p();follow(q,t+=2*3600000,undefined,r,16);a.equal(r.charges.length,0);q.charge=.01;follow(q,t+=1000,90,r,16)
 a.equal(r.charges.length,1);a.ok(Math.abs(r.charges[0].kWh-9)<1e-9);a.equal(r.charges[0].est,true);a.equal(r.charges[0].soc1,90);a.equal(r.charge.soc0,90)
 // Short interruption: same session. The measured part waits until the level is known, nothing gets lost.
 r=fresh();q=p();q.charge=1;follow(q,t+=1000,50,r,16);q=p();q.charge=.1;follow(q,t+=600000,undefined,r,16);a.equal(r.charge.kWh,1);q.charge=.2;follow(q,t+=1000,55,r,16)
 a.ok(Math.abs(r.charge.kWh-2)<1e-9);a.equal(r.charge.est,true)
 // No rise, no estimate.
 r=fresh();q=p();q.charge=1;follow(q,t+=1000,50,r,16);follow(p(),t+=3600000,49,r,16);a.equal(r.charges[0].kWh,1);a.equal(r.charges[0].est,undefined)
})
test('usage of the last five kilometres: steady, remembered, and heating at a standstill counts',()=>{
 const rec={trips:[],charges:[],trip:null,charge:null},p={km:0,energy:0,regen:0,charge:0};let now=1e6;const go=(km,per100)=>{for(let i=0;i<km*100;i++){p.km+=.01;p.energy+=per100/1e4;follow(p,now+=1000,50,rec)}}
 go(.3,15);a.equal(recentUsage(rec),null);go(4.7,15);a.ok(Math.abs(recentUsage(rec)-15)<.1);go(2.5,25);a.ok(Math.abs(recentUsage(rec)-20)<.5);go(6,25);a.ok(Math.abs(recentUsage(rec)-25)<.1);a.ok(rec.recent.length<=52)
 p.energy+=.5;follow(p,now+=1000,50,rec);a.ok(Math.abs(recentUsage(rec)-35)<.5)
 const again=cleanRecord(JSON.parse(JSON.stringify(rec)));a.equal(recentUsage(again),recentUsage(rec));a.deepEqual(cleanRecord({recent:[[1,2],['x',1],[-1,2],3]}).recent,[[1,2]]);a.equal(recentUsage(cleanRecord({})),null)
})
test('a distance typed in counts down, also when part of it was driven without a connection, and ends by itself',()=>{
 const rec={trips:[],charges:[],trip:null,charge:null,goal:{km:45,done:0,at:1e6,odo:null}},p={km:0,energy:0,regen:0,charge:0};a.equal(goalLeft(rec,1000,1e6),45)
 for(let i=0;i<100;i++){p.km+=.1;follow(p,1e6+i*1000,50,rec)}a.ok(Math.abs(goalLeft(rec,1010,1.1e6)-35)<.01);a.equal(goalLeft(rec,1031,1.2e6),15);a.equal(goalLeft(rec,undefined,1.2e6),15)
 const again=cleanRecord(JSON.parse(JSON.stringify(rec)));a.equal(goalLeft(again,1031,1.2e6),15);a.equal(goalLeft(rec,1047,1.3e6),0);a.equal(rec.goal,null);a.equal(goalLeft(again,1031,1e6+25*3600000),0);a.equal(again.goal,null)
 for(const goal of [{km:-1,done:0,at:1},{km:'<b>',done:0,at:1},5,null])a.equal(cleanRecord({goal}).goal,null)
})
