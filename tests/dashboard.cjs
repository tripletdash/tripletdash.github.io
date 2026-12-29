const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{
  let rx='',active=false
  window.opens=0;window.deny=true
  window.Capacitor={Plugins:{Radio:{
   search:async()=>{if(window.deny)throw Error('Geweigerd')},
   stop:async()=>{active=false;rx=''},
   open:async()=>{window.opens++;active=true},
   send:async({cmd})=>{rx=({ATI:'ELM327',STI:'STN1110',ATRV:'12.5V',STM:'374006E000000000000\r37300007C180C800000\r6E10100464701400141\r4184400000000000000\r2151900\r38403E8000014\r346000000000000005A\r2980000000000002AF8'})[cmd]||'OK';rx+='\r'+(cmd==='STM'?'':'>')},
   poll:async()=>{const data=rx;rx=''
    if(window.loss){window.loss=false;return {state:'error',detail:'EOF'}}
    return {state:active?'ready':'select',devices:{test:'Sim'},data,detail:'sim'}
   }
  }}}
 })
 await p.route('http://localhost/**',route=>route.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(route.request().url()).pathname.split('/').pop()}))
 await p.goto('http://localhost/index.html')
 await p.evaluate(()=>search(true));a.match(await p.innerText('#info'),/Geweigerd/)
 await p.evaluate(()=>{window.deny=false;return search(true)})
 await p.evaluate(()=>{startRadio();openTab(0)})
 await p.waitForFunction(()=>document.querySelector('#socVal').textContent==='50.0 %',null,{timeout:6000})
 a.equal(await p.innerText('#gear'),'D')
 a.equal(await p.evaluate(()=>liveTech.channels.V.x),320)
 for(const [width,height] of [[360,800],[1024,600],[1280,720]]){
  await p.setViewportSize({width,height})
  for(const i of [0,1,3,4,5,6,7,8]){
   await p.evaluate(i=>openTab(i),i)
   a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'layout '+width+' '+i)
   if(i===1)a.match(await p.getAttribute('#cellGrid','aria-label'),/2 \/ 88/)
   if(i===0&&width>900)a.ok(await p.evaluate(()=>document.querySelector('#charge').getBoundingClientRect().bottom<=innerHeight-52))
  }
 }
 await p.evaluate(()=>openTab(0))
 await p.screenshot({path:'/tmp/dashboard.png'})
 a.equal(await p.innerText('#heat'),'0.64 kW')
 a.equal(await p.innerText('#speed'),'50')
 await p.evaluate(()=>{pack.frame('69701',performance.now());render()})
 a.ok(await p.isVisible('#p5'))
 await p.evaluate(()=>{pack.frame('69700',performance.now());render()})
 a.ok(await p.isVisible('#p0'))
 await p.evaluate(()=>openTab(6))
 await p.locator('#editor input').first().uncheck()
 await p.locator('#editor button').nth(1).click()
 await p.evaluate(()=>openTab(0))
 a.equal(await p.isVisible('#distance'),false)
 a.equal(await p.evaluate(()=>document.querySelector('#cards').firstChild.id||document.querySelector('#cards').firstElementChild.id),'usage')
 await p.evaluate(()=>{document.querySelector('#restore').click()})
 a.ok(await p.isVisible('#distance'))
 await p.evaluate(()=>window.loss=true)
 await p.waitForFunction(()=>window.opens===2&&document.querySelector('#socVal').textContent==='50.0 %',null,{timeout:6500})
 for(let i=0;i<10;i++)await p.evaluate(async()=>{await stopRadio();startRadio();await stopRadio()})
 await p.waitForTimeout(500);a.equal(await p.evaluate(()=>window.opens),12);a.deepEqual(errors,[])
 console.log('PASS Chromium 27 layouts + widgets + laden, geweigerde toestemming, simulatie tot DOM, EOF/herstel, 10 start/stop')
 }finally{await b.close()}
})()
