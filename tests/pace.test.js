const test=require('node:test'),a=require('node:assert/strict'),{stepFine,bestStep}=require('../www/pace')
const s=(step,rate,lost=0,trouble=null)=>({step,rate,all:100,lost,trouble})
test('the fastest reliable step is chosen, and a slower one when it is practically as fast',()=>{
 a.equal(bestStep([s(1,1),s(2,2),s(3,3),s(4,4),s(5,5),s(6,6)]),6)
 a.equal(bestStep([s(1,1),s(2,2),s(3,3),s(4,4,0,'full')]),3);a.equal(bestStep([s(1,1),s(2,2),s(3,3,20)]),2)
 a.equal(bestStep([s(1,1),s(2,2),s(3,3),s(4,3.02),s(5,3.05)]),3)
 a.equal(bestStep([s(1,1,50)]),null);a.equal(bestStep([]),null);a.ok(!stepFine({...s(1,1),all:2}));a.ok(stepFine({...s(1,1,1),all:9}));a.ok(!stepFine({...s(1,1,2),all:9}))
})
