const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {redact,supportText}=require('../www/support'),dtc=require('../www/dtc-nl')
test('shared text drops chassis number and Bluetooth address, keeps the rest',()=>{
 const s=redact('VIN: JMBXXXXX1XX123456 RX 6FA014A4D4258444746 RX 373B6B67D510D780016 AA:BB:CC:DD:EE:FF 2026-12-27T19:00:00.123Z')
 a.equal(s,'VIN: [VIN] RX 6FA[VIN] RX 373B6B67D510D780016 [Bluetooth] 2026-12-27T19:00:00.123Z')
 a.ok(Object.values(supportText).every(x=>x.length===4&&x.every(Boolean)))
})
test('every documented CAN code of the read ECUs has a Dutch text and can be found',()=>{
 const {explainFault}=require('../www/explain');global.locale='nl'
 for(const {text} of dtc.search('')){const e=explainFault(text);a.ok(e.what&&e.causes&&e.checks&&e.drive,text)}
 for(const [q,level] of [['P1A15',null],['isolatie',0],['contactor plus',0],['vacuümpomp rem',0],['celspanning te laag',1]])for(const r of dtc.search(q))if(level!=null)a.equal(explainFault(r.text).level,level,r.text)
 a.ok(!fs.existsSync(path.join(__dirname,'../www/manual-links.json')))
 a.deepEqual(dtc.search('p1a5d').map(x=>x.ecus.join()),['BMU']);a.ok(dtc.search('pomp').length>5);a.equal(dtc.search('U1116').length,1);a.deepEqual(dtc.search('zzz'),[])
 a.equal(new Set(dtc.search('').map(x=>x.code+x.text)).size,dtc.search('').length)
})
test('no secrets, tokens or upload addresses in the app',()=>{
 for(const f of fs.readdirSync(path.join(__dirname,'../www')).filter(x=>/\.(js|html)$/.test(x))){
  const s=fs.readFileSync(path.join(__dirname,'../www',f),'utf8');a.doesNotMatch(s,/ghp_|github_pat_|Authorization|XMLHttpRequest|api\.github/,f)
 }
 a.doesNotMatch(fs.readFileSync(path.join(__dirname,'../android/app/src/main/AndroidManifest.xml'),'utf8'),/permission\.INTERNET/)
})
