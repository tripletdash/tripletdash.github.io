const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const read=f=>fs.readFileSync(__dirname+'/../www/'+f,'utf8')
const table=(file,name)=>vm.runInNewContext('('+read(file).match(new RegExp('const '+name+'=(\\{[\\s\\S]*?\\n\\})'))[1]+')')
const home=require('../www/home-languages'),live=require('../www/live-languages'),dtc=require('../www/dtc-nl'),{englishFault}=require('../www/dtc-en')
const c={localStorage:{},navigator:{language:'en'}};vm.createContext(c)
for(const f of ['languages.js','europe.js','more-terms.js'])vm.runInContext(read(f),c)
const [codes,base]=vm.runInContext('[Object.keys(languages),translations]',c),others=codes.filter(l=>!['nl','en','de','fr'].includes(l))
test('every language has every word of the main screen, navigation, settings, support and diagnosis',()=>{
 a.equal(others.length,25)
 const need=[...Object.keys(table('home.js','homeText')),...Object.keys(table('navi.js','naviText')),...Object.keys(table('support.js','supportText')).map(k=>k==='failed'?'shareFailed':k)]
 const covered=new Set([...home.wordKeys.flat(),...Object.keys(home.sharedWords),...Object.keys(home.samePart)])
 a.deepEqual(need.filter(k=>!covered.has(k)),[])
 for(const l of others){
  for(const k of home.wordKeys.flat())a.ok(home.moreWords[l][k],l+' '+k)
  for(const k of live.liveKeys.flat())a.ok(live.liveMore[l][k],l+' '+k)
  for(const s of [home.moreWords[l],live.liveMore[l]])a.ok(!Object.keys(s).some(k=>k.startsWith('extra')),l)
  for(const k of Object.values(home.sharedWords))a.ok(base[k][codes.indexOf(l)],l+' '+k)
 }
 a.deepEqual(Object.keys(table('live-panel.js','liveWords')).filter(k=>k!=='cancel'&&!live.liveMore.es[k]),[])
})
test('nl, en, de and fr tables have four texts each',()=>{
 for(const [f,n] of [['home.js','homeText'],['navi.js','naviText'],['support.js','supportText'],['live-panel.js','liveWords'],['home-languages.js','appText']])
  for(const [k,row] of Object.entries(table(f,n)))a.ok(row.length===4&&row.every(Boolean),n+' '+k)
})
test('every fault description has its own English text',()=>{
 for(const {text} of dtc.search('')){const en=englishFault(text);a.notEqual(en,text);a.ok(!en.includes('#'),text);const n=text.match(/\(CMU\) (\d+)/);if(n)a.ok(en.includes('(CMU) '+n[1]))}
})

test('every text of trips, battery, units, radio and backup is there in all 29 languages',()=>{
 const {extraText}=require('../www/extra-text'),{extraKeys,extraMore}=require('../www/extra-languages')
 a.deepEqual([...extraKeys].sort(),Object.keys(extraText).sort());a.deepEqual(Object.keys(extraMore).sort(),[...others].sort())
 for(const k of extraKeys)a.equal(extraText[k].length,4,k)
 for(const [l,words] of Object.entries(extraMore))for(const k of extraKeys){
  a.ok(words[k]?.trim(),l+' '+k)
  for(const mark of ['{n}','{m}','BLE','READY','ELM327','Classic SPP','Android System WebView'])a.equal(words[k].includes(mark),extraText[k][1].includes(mark),l+' '+k+' '+mark)
 }
})
test('units: miles only where phone and time zone agree',()=>{
 const {homeUnits}=require('../www/units')
 a.deepEqual(homeUnits('nl-NL','Europe/Amsterdam'),{distance:'km',heat:'C',car:'km'});a.deepEqual(homeUnits('en-US','Europe/Amsterdam'),{distance:'km',heat:'C',car:'km'})
 a.deepEqual(homeUnits('en-GB','Europe/London'),{distance:'mi',heat:'C',car:'mi'});a.deepEqual(homeUnits('en-US','America/Chicago'),{distance:'mi',heat:'F',car:'mi'})
})

test('a code of a missing option gets a matching explanation',()=>{
 const {explainFault}=require('../www/explain');const e=explainFault(dtc.describe?dtc.describe('METER','U1116'):'Geen bericht van het sleutelloze systeem',true);a.equal(e.level,2);a.match(e.checks,/nothing to do/);a.doesNotMatch(JSON.stringify(e),/spare key/)
})
test('later texts: all 29 languages, same marks and names',()=>{
 const {laterKeys,laterText}=require('../www/later-text');a.deepEqual(Object.keys(laterText).sort(),[...codes].sort())
 for(const [l,w] of Object.entries(laterText)){a.equal(Object.values(w).filter(x=>x?.trim()).length,laterKeys.length,l)
  for(const k of laterKeys)for(const mark of ['{n}','{m}','BLE','READY','Classic SPP','GitHub','TripletDash'])a.equal(w[k].includes(mark),laterText.en[k].includes(mark),l+' '+k+' '+mark)}
})
