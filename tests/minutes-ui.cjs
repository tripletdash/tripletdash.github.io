'use strict'
// The log of a whole charge: one line a minute, kept after closing the app, and harmless when the storage is full.
const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const c=await b.newContext({locale:'nl-NL'}),errors=[];await c.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 const open=async()=>{const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://localhost/index.html');await p.waitForTimeout(400);return p}
 const part=p=>p.evaluate(()=>supportLog().split('== MINUTES ==\n')[1].split('\n\n')[0].split('\n'))
 let p=await open();a.deepEqual(await part(p),['—'])
 // Ten hours of charging on the app's own clocks.
 const run=(minutes,from)=>p.evaluate(([n,from])=>{const d0=Date.UTC(2027,0,1,18)+from*60000,now=performance.now();minute.at=0;for(let i=0;i<=n*12;i++){const t=now+i*5000;Date.now=()=>d0+i*5000;performance.now=()=>t;elm=elm||{looks:{lost:0},view:{}};for(const f of ['2860D20643D20000004','3898BE9223C4A486000','373B6B67E8A0D780016']){const id=pack.frame(f,t);count(id,t,f)}trackMinute(t)}},[minutes,from])
 await run(600,0);let rows=await part(p);a.equal(rows.length,601);a.match(rows[1],/^2027-01-01T18:00Z;/);a.match(rows[600],/^2027-01-02T03:59Z;/);a.ok((await p.evaluate(()=>supportLog().length))<200000)
 await p.evaluate(()=>{status('Error: proef');saveMinutes()});await p.close();p=await open();rows=await part(p);a.equal(rows.length,601);a.ok(await p.evaluate(()=>eventLog.some(x=>/Error: proef/.test(x))))
 // Never more than 25 hours, and full storage stops nothing.
 await run(1600,700);a.ok((await part(p)).length<=1502);await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('full')};saveMinutes()})
 // Rubbish in the storage is dropped.
 await p.close();p=await c.newPage();await p.addInitScript(()=>{localStorage.minutes='<b>x</b>\n2027-01-01T18:00Z;charge;1';localStorage.events='{"a":1}'});await p.goto('http://localhost/index.html');await p.waitForTimeout(300);a.equal((await part(p)).length,2)
 a.deepEqual(errors,[]);console.log('PASS minutes: a whole night of charging, kept after closing, limited, full or damaged storage')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
