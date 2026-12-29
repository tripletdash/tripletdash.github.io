'use strict'
// Every style on every screen: fits, readable, dial works, and it all comes back after a restart.
const {chromium}=require('playwright'),a=require('node:assert/strict'),shots=process.env.SHOTS,only=process.env.LOOK
const contrast=()=>{const num=c=>(c.match(/[\d.]+/g)||[]).map(Number),lum=c=>{const [r,g,b]=num(c).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b},out=[]
   for(const e of document.querySelectorAll('.page.active *,header *,nav *')){if(!e.getClientRects().length||e.closest('.sr,svg,#skins,#styles,button.primary,#gauge,[data-skin=classic] #dial')||e.disabled||![...e.childNodes].some(x=>x.nodeType===3&&x.data.trim()))continue
    let q=e,bg;while(q){const c=num(getComputedStyle(q).backgroundColor);if(c.length===3||c[3]>.5){bg=getComputedStyle(q).backgroundColor;break}q=q.parentElement}
    if(!bg)continue;const x=lum(getComputedStyle(e).color),y=lum(bg),r=(Math.max(x,y)+.05)/(Math.min(x,y)+.05),big=parseFloat(getComputedStyle(e).fontSize)>=18||e.closest('.lamp,#gears,#climSteps');if(r<(big?3:4.5))out.push((e.id||e.className||e.tagName)+' '+e.textContent.trim().slice(0,20)+' '+r.toFixed(1))}return [...new Set(out)]}
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});try{
 const p=await b.newPage({locale:'nl-NL',viewport:{width:412,height:892}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{window.bars=[];window.Capacitor={Plugins:{Radio:{stop:async()=>{},search:async()=>{},poll:async()=>({devices:{}})},CarScreen:{bars:async x=>{bars.push(x)},music:async()=>({track:'Voorbeeldnummer',artist:'Voorbeeldartiest',playing:true}),awake:async()=>{}},CarNav:{info:async()=>({installed:true,connected:true,allowed:true,mapOpen:true,lat:'52',lon:'5',...(window.noRoute?{}:{hasDestination:true,leftDistance:34200,leftTime:4000,turnDistance:340,turnType:'RNDB2',turnName:'Dorpsstraat'})}),barState:async()=>({allowed:true}),page:async()=>({page:'-1'}),disconnect:async()=>{}}}}})
 await p.route('http://localhost/**',r=>r.fulfill({path:(process.env.IMIEV_WEB||'www')+'/'+new URL(r.request().url()).pathname.split('/').pop()}))
 await p.goto('http://localhost/index.html');await p.waitForSelector('#carArt');await p.waitForTimeout(300)
 const live=(speed=68,kW='B1B3')=>p.evaluate(([speed,kW])=>{const t=performance.now(),x=n=>n.toString(16).padStart(2,'0').toUpperCase();pack.put('aux',13.7,t)
  for(const f of ['41844000000000000','373'+kW+'76A00D780016','374B0A800004536B400','346393A5720000000BB','215'+x(speed*128>>8)+x(speed*128&255)+'0000','4240062000000','3A48005','412FE46012796002106','3840000000032'])pack.frame(f,t)
  for(let m=1;m<=12;m++)for(let i=1;i<=4;i++)pack.frame('6E'+i+x(m)+'403F3F0'+(0x170+(m*i)%4).toString(16).toUpperCase()+'0'+(0x170+i).toString(16).toUpperCase(),t);render();drawNavi()},[speed,kW])
 const looks=[['dark','modern'],['light','modern'],['sport','modern'],['dark','eighties'],['dark','future'],['dark','classic']].filter(x=>!only||x.includes(only)),problems=[]
 for(const [skin,style] of looks)for(const night of [false,true]){const name=style==='modern'?skin:style;if(night&&!['light','classic'].includes(name))continue
  await p.setViewportSize({width:412,height:892});await p.evaluate(([skin,style,night])=>{homePrefs.night=night?'on':'off';document.body.classList.toggle('dim',night);homePrefs.skin=skin;homePrefs.style=style;applySkin()},[skin,style,night])
  for(const n of [0,1,5,7,3,4,8,6]){await p.evaluate(n=>openTab(n),n);await live();await p.waitForTimeout(n?120:900);const bad=await p.evaluate(contrast);if(bad.length)problems.push('contrast '+name+(night?' night ':' ')+n+': '+bad.slice(0,9).join(' | '))
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))problems.push('wide '+name+n)
   if(shots)await p.screenshot({path:shots+'/L-'+name+(night?'-night':'')+'-'+n+'.png'})}
  if(night)continue
  await p.evaluate(()=>openTab(0))
  for(const [width,height] of [[320,640],[412,892],[527,1071],[800,360],[1024,600],[1280,720]]){await p.setViewportSize({width,height})
   for(const l of ['de','el','hu','ru','nl']){await p.evaluate(v=>{$('lang').value=v;$('lang').dispatchEvent(new Event('change'))},l);await live();await p.waitForTimeout(40)
    const bad=await p.evaluate(()=>{const out=[],r=e=>e.getBoundingClientRect(),c=r($('car'));if(document.documentElement.scrollWidth>innerWidth)out.push('page wide')
     for(const e of document.querySelectorAll('.lamp')){const q=r(e),s=e.querySelector('span');if(q.left<c.left||q.right>c.right+1||(s.clientWidth&&s.scrollWidth>s.clientWidth+1))out.push('lamp '+e.textContent)}
     for(const id of ['charge','climate','music','navi','minis']){const e=$(id);if(e.scrollWidth>e.clientWidth+2)out.push('cut '+id)}
     for(const e of document.querySelectorAll('nav>button')){const q=r(e);if(q.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2)out.push('menu '+e.textContent.trim())}
     const d=r($('dial')),x=r($('reach')),s=r($('speed'));if(!x.width)out.push('no reach');if(x.left<0||x.right>innerWidth||x.bottom>d.bottom+8)out.push('reach place');const o=r($('odo'));if(x.top<s.top+s.height*1&&x.top<s.bottom-2)out.push('reach over speed '+Math.round(s.bottom-x.top));if(document.documentElement.dataset.skin!=='classic'&&x.top<r($('pwrVal')).bottom-1)out.push('reach over kW');if(!o.width||o.left<0||o.right>s.left+s.width/2&&o.bottom>s.top+4)out.push('odo place');if(d.width<200)out.push('small dial '+d.width)
     return out});for(const x of bad)problems.push([name,width,l,x].join(' '))}
   if(shots){await p.waitForTimeout(700);await live();await p.screenshot({path:shots+'/L-'+name+'-'+width+'.png'})}}
 }
 for(const x of [...new Set(problems)].slice(0,60))console.log('PROBLEM',x)
 await p.setViewportSize({width:412,height:892})
 // Needles, bars and dot follow the numbers; choosing works and stays.
 const pick=async k=>{await p.evaluate(()=>openTab(6));await p.click('#styles .'+k);await p.evaluate(()=>openTab(0));for(let i=0;i<14;i++){await live();await p.waitForTimeout(90)}}
 await p.evaluate(()=>{homePrefs.night='off';document.body.classList.remove('dim')})
 await pick('classic');const turn=id=>p.evaluate(id=>+$(id).getAttribute('transform').match(/rotate\(([\d.]+)/)[1],id);a.ok(Math.abs(await turn('speedPin')-(150+240*68/140))<2);a.equal(await p.innerText('#speed'),'68');a.ok(await p.isHidden('#skinBox'))
 await pick('eighties');const n=await p.evaluate(()=>({kW:pack.get('kW',performance.now()),on:document.querySelectorAll('.bar.on').length,low:document.querySelectorAll('.bar.low.on').length}));a.ok(n.kW<0?n.low===n.on&&n.on>0:n.low===0&&n.on>0,JSON.stringify(n))
 await pick('future');a.ok(await p.evaluate(()=>$('gaugeFill').getAttribute('d').length>10&&+$('gaugeDot').getAttribute('cx')>0));await p.reload();await p.waitForSelector('#carArt');a.equal(await p.evaluate(()=>document.documentElement.dataset.skin),'future');a.equal((await p.evaluate(()=>bars[0])).top,'#0A0F2C')
 await p.evaluate(()=>openTab(6));await p.click('#styles .modern');a.ok(await p.isVisible('#skinBox'));a.ok(await p.evaluate(()=>!!$('gauge').querySelector('.zero')))
 a.deepEqual(errors,[]);a.deepEqual(problems,[]);console.log('PASS looks: 6 looks, every screen readable, 6 sizes × 5 languages, dials, night, remembered')
}finally{await b.close()}})().catch(e=>{console.error(String(e).slice(0,600));process.exitCode=1})
