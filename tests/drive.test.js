const test=require('node:test'),a=require('node:assert/strict')
global.localStorage={}
const {follow,ownUsage,hoursToFull,cleanRecord}=require('../www/drive'),{moduleParts}=require('../www/battery')
const pack=()=>({km:0,energy:0,regen:0,charge:0}),fresh=()=>({trips:[],charges:[],health:[],trip:null,charge:null,price:null})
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
 a.deepEqual(cleanRecord({trips:[{at:1,end:2,km:'<b>',kWh:1,regen:0},{at:1,end:2,km:3,kWh:1,regen:0}],charges:'x',health:[{m:'<img>',Ah:1},{m:'2026-12',Ah:90}],price:-1}),{trips:[{at:1,end:2,km:3,kWh:1,regen:0}],charges:[],health:[{m:'2026-12',Ah:90}],trip:null,charge:null,price:null})
 a.deepEqual(cleanRecord(null),fresh())
})
test('twelve modules hold 88 cells and 66 sensors, each once',()=>{
 const all=Array.from({length:12},(_,i)=>moduleParts(i+1));a.deepEqual(all.flatMap(x=>x.cells),Array.from({length:88},(_,i)=>i));a.deepEqual(all.flatMap(x=>x.temps),Array.from({length:66},(_,i)=>i))
})
