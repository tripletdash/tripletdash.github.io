'use strict'
// Adapter test: which of the commands the app needs does this adapter really know?
// ask(command, listen) sends one command and returns its answer lines. Nothing here is sent to the car.
const carFrame=/^[0-7][A-F0-9]{2}(?:[A-F0-9]{2}){1,8}$/
async function examineDongle(ask){
 const ok=async c=>/^OK$/.test((await ask(c)).slice(-1)[0]||'')
 await ask('ATZ')
 // The app cannot do without these. Silent mode is only an extra precaution.
 let basic=true
 for(const c of ['ATE0','ATL0','ATS0','ATH1','ATSP6','ATCAF0'])if(!await ok(c))basic=false
 const quiet=await ok('ATCSM1')
 const name=(await ask('ATI')).join(' ')
 // Two ways to let one message through; one is enough.
 let filter=await ok('ATCRA373')
 if(!filter)filter=await ok('ATCM7FF')&&await ok('ATCF373')
 const lines=await ask('ATMA',1500),seen=lines.map(s=>s.replace(/ /g,'')).filter(s=>carFrame.test(s)),refused=lines.includes('?')
 // Some copies say OK and then let everything through.
 if(filter&&seen.filter(s=>!s.startsWith('373')).length>seen.length*.2)filter=false
 let codes=true
 for(const c of ['ATSH761','ATFCSH761','ATFCSD300000','ATFCSM1'])codes=codes&&await ok(c)
 const data=seen.length>0,verdict=refused||!basic?'Bad':!data?'Silent':!filter?'Limited':codes?'Good':'NoCodes'
 return {name,filter,listen:refused?false:data||null,codes,data:refused?false:data||null,quiet,verdict}
}
if(typeof module!=='undefined')module.exports={examineDongle}
