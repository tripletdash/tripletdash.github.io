const test=require('node:test'),a=require('node:assert/strict')
const {chargeSteps,addPoint,alertStep,fillPower,hoursUntil}=require('../www/charge'),{cleanRecord,follow}=require('../www/drive')
test('only the steps still to come',()=>{a.deepEqual(chargeSteps(42),[50,60,70,80,90,100]);a.deepEqual(chargeSteps(90.5),[100]);a.deepEqual(chargeSteps(80),[90,100]);a.deepEqual(chargeSteps(100),[])})
test('power curve: a point a minute and never too long',()=>{const l=[];a.ok(addPoint(l,0,2.5));a.equal(addPoint(l,.5,2.5),false);for(let m=1;m<3000;m++)addPoint(l,m,2.5);a.ok(l.length<=600);a.ok(l[0][0]===0&&l[l.length-1][0]===2999)})
test('alert: once, not when starting above it, full also when charging ends',()=>{
 let s={};a.deepEqual([70,79.5,80,80.5].map(x=>alertStep(s,80,true,x)),[false,false,true,false])
 s={};a.deepEqual([85,90].map(x=>alertStep(s,80,true,x)),[false,false])
 s={};alertStep(s,100,true,97);a.equal(alertStep(s,100,false,99),true);s={};alertStep(s,100,true,60);a.equal(alertStep(s,100,false,61),false)
 s={};alertStep(s,80,true,70);a.equal(alertStep(s,60,true,75),false);a.equal(alertStep({},0,true,50),false);a.equal(alertStep({},80,true,undefined),false)
})
test('saved curve is cleaned; only the newest session keeps it',()=>{
 const c=cleanRecord({charges:[{at:1,end:2,kWh:3,p:[[1,2],['<b>',1],5]},{at:1,end:2,kWh:3,p:'x'}]}).charges;a.deepEqual(c.map(x=>x.p),[[[1,2]],[]])
 const r={trips:[],charges:[{at:1,end:2,kWh:3,p:[[1,2]]}],trip:null,charge:{at:3,end:4,kWh:5,p:[[0,1]]}};follow({km:0,energy:0,regen:0,charge:0},4e6,50,r);a.equal(r.charges.length,2);a.equal(r.charges[0].p,undefined);a.deepEqual(r.charges[1].p,[[0,1]])
})
test('times follow the ampere-hours: 42 to 70 % with 3.37 A in a 37 Ah battery of 80 cells takes three hours',()=>{
 const h=hoursUntil(70,42,10.95,fillPower(3.37,80));a.ok(Math.abs(h-3.07)<.05,String(h));a.ok(hoursUntil(70,42,10.95,1.06)<2.95)
})
