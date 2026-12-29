'use strict'
// Miles and Fahrenheit on every screen, the icon switch, and back to kilometres without losing anything.
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'en-US',timezoneId:'Europe/Amsterdam',viewport:{width:412,height:892}}),errors=[];p.on('pageerror',e=>errors.push(String(e.stack)))
 await p.addInitScript(()=>{window.icons=[];const n=Date.now();localStorage.record||=JSON.stringify({trips:[{at:n-9e6,end:n-8e6,km:16.09344,kWh:2,regen:.2,soc0:80,soc1:65}],charges:[],health:[],trip:null,charge:null,price:null})
  window.Capacitor={Plugins:{Radio:{stop:async()=>{},search:async()=>{},poll:async()=>({devices:{}})},CarScreen:{bars:async()=>{},icon:async x=>{icons.push(x.name)},music:async()=>({}),awake:async()=>{}},CarNav:{info:async()=>({installed:true,connected:true,allowed:true,mapOpen:true,lat:'52',lon:'5',hasDestination:true,leftDistance:32186.88,leftTime:1800,turnDistance:180,turnType:'TR',turnName:'Main Street'}),barState:async()=>({allowed:true}),page:async()=>({page:'-1'}),disconnect:async()=>{}}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 await p.goto('http://localhost/index.html');await p.waitForSelector('#carArt');await p.waitForTimeout(1500)
 const live=()=>p.evaluate(()=>{const t=performance.now(),x=n=>n.toString(16).padStart(2,'0').toUpperCase();pack.put('aux',13.7,t)
  for(const f of ['41844000000000000','373B1B376A00D780016','374B0A800004536B400','346393A57200000004C','2153200000000','4240062000000','412FE64012796002106'])pack.frame(f,t)
  for(let m=1;m<=12;m++)for(let i=1;i<=4;i++)pack.frame('6E'+i+x(m)+'4646460'+(0x170+(m*i)%4).toString(16).toUpperCase()+'0'+(0x170+i).toString(16).toUpperCase(),t)
  render();drawNavi();drawBattery(true)})
 const text=id=>p.innerText('#'+id),go=n=>p.evaluate(n=>openTab(n),n)
 // An English phone in the Netherlands stays on kilometres.
 await live();a.equal(await text('speed'),'100');a.match(await text('rangeVal'),/^76 km/);a.match(await text('odo'),/75,670\s*km/)
 await go(6);await p.click('#unitDistance [data-v=mi]');await p.click('#unitHeat [data-v=F]');await go(0);await live()
 a.equal(await text('speed'),'62');a.equal(await p.innerText('#dial .unit'),'mph');a.match(await text('rangeVal'),/^47 mi/);a.match(await text('odo'),/47,019\s*mi/);a.match(await text('miniTemp'),/68.*°F/);a.match(await text('minis'),/kWh\/100 mi/)
 a.equal(await text('naviDist'),'600 ft');a.match(await text('naviEta'),/20 mi/);await p.evaluate(()=>{reachMore=true;updateReach()});a.match(await text('reach'),/· 27 mi/)
 a.match(await p.textContent('#usage'),/kWh\/100 mi/);if(shots)await p.screenshot({path:shots+'/U-dash.png'})
 await go(1);await live();a.match(await text('batTemps'),/68 °F/);a.match(await text('batRange'),/^47 mi/)
 await go(4);a.match(await text('tripList'),/10 mi · 20 kWh\/100 mi/)
 await go(8);await p.evaluate(()=>{section=5;translateTech();const f=liveTech;f.online=true;f.ingest('2153200000000000000',Date.now());selected='speed';renderTech(true)});a.match(await text('reading'),/62\.14 mph/)
 // The classic clock gets a scale in miles, with the needle in the right place.
 await go(6);await p.click('#styles .classic');await go(0);for(let i=0;i<25;i++){await live();await p.waitForTimeout(60)}
 a.ok(Math.abs(await p.evaluate(()=>+speedPin.getAttribute('transform').match(/rotate\(([\d.]+)/)[1])-(150+240*62/90))<2);a.match(await p.textContent('#gauge'),/90/);a.match(await p.textContent('#gauge'),/°F/);if(shots)await p.screenshot({path:shots+'/U-classic.png'})
 // Correction in the unit of the dial.
 await go(6);await p.click('#speedMore');await go(0);await live();a.equal(await text('speed'),'63');await go(6);await p.click('#speedLess')
 // The icon follows only when asked, and never while connected.
 const leave=()=>p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{value:false,configurable:true})})
 await leave();await p.check('#matchIcon');await leave();await p.evaluate(()=>{target={id:'x'}});await leave();await p.evaluate(()=>{target=null});a.deepEqual(await p.evaluate(()=>icons),['std','classic'])
 // A car whose own dash is in miles reports 76 miles, not 76 km. Speed and odometer stay as they were.
 await go(6);await p.click('#unitCar [data-v=mi]');await go(0);a.match(await text('rangeVal'),/^—/);await live();a.match(await text('rangeVal'),/^76 mi/);a.equal(await text('speed'),'62');a.match((await text('odo')).replace(/\s/g,''),/47019/);a.match(await p.evaluate(()=>{liveTech.ingest('412FE64012796002106',Date.now());return supportLog()}),/== LAST FRAMES ==\n.*412FE64012796002106/)
 await go(6);await p.click('#unitCar [data-v=km]')
 // Remembered, and back to kilometres with the same numbers as before.
 if(shots){await p.evaluate(()=>iconCard.scrollIntoView());await p.screenshot({path:shots+'/U-settings.png'})}
 await p.reload();await p.waitForSelector('#carArt');await p.waitForTimeout(400);await live();a.equal(await text('speed'),'62');await go(6);await p.click('#unitDistance [data-v=km]');await p.click('#unitHeat [data-v=C]');await go(0);await live();a.equal(await text('speed'),'100');a.match(await text('rangeVal'),/^76 km/);a.match(await text('miniTemp'),/20.*°C/)
 a.equal(await p.evaluate(()=>record.trips[0].km),16.09344);a.deepEqual(errors,[]);console.log('PASS units: miles, Fahrenheit, classic scale, navigation, trips, technical, correction, icon, back again')
}finally{await b.close()}})().catch(e=>{console.error(String(e.stack||e).slice(0,900));process.exitCode=1})
