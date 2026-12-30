/* Runs before everything else, also in the copy of the previous version. Plain old JavaScript on purpose. */
(function(){
 // scripts/build-web.mjs fills these in. Empty: there is no copy of a previous version.
 var now='@NOW@',before='@BEFORE@'
 if(now.charAt(0)==='@')now=before=''
 // Functions that an older Android System WebView does not have yet.
 if(typeof globalThis==='undefined')window.globalThis=window
 if(!Object.fromEntries)Object.fromEntries=function(list){var o={};Array.from(list).forEach(function(x){o[x[0]]=x[1]});return o}
 if(!Object.hasOwn)Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
 if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{configurable:true,writable:true,value:function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]}})
 ;[window.Element,window.Document,window.DocumentFragment].forEach(function(T){
  if(!T.prototype.replaceChildren)T.prototype.replaceChildren=function(){while(this.lastChild)this.removeChild(this.lastChild);this.append.apply(this,arguments)}
 })
 var old=/^\/previous\//.test(location.pathname),started=false,failed=false
 var read=function(k){try{return localStorage.getItem(k)}catch(e){return null}},write=function(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
 // The choice only counts for this version. After an update the app starts with the new one again.
 var choice=now+'>'+before,go=function(back){write('versionChoice',back?choice:null);write('startsFailed',null);location.replace(back?'/previous/index.html':'/index.html')}
 window.versions={now:now,before:before,old:old,go:go}
 if(before&&!old){
  if(read('versionChoice')===choice)return go(true)
  // Three starts in a row that never finished: do not keep the user waiting any longer.
  var n=(+read('startsFailed')||0)+1
  if(n>3){write('versionRescue','1');return go(true)}
  write('startsFailed',String(n))
 }
 var nl=(read('language')||navigator.language||'').slice(0,2)==='nl'
 function add(box,tag,text,run){
  var e=document.createElement(tag);e.textContent=text;box.appendChild(e)
  if(run){e.onclick=run;e.style.cssText='margin:8px 8px 0 0;padding:12px 16px;font-size:16px'}
  return e
 }
 // Only when the screens did not get ready at all.
 function rescue(){
  if(started||failed||!document.body)return
  failed=true
  var box=document.createElement('div');box.id='rescue'
  box.style.cssText='position:fixed;left:0;right:0;top:0;bottom:0;z-index:9999;overflow:auto;padding:24px;background:#070b12;color:#e8eff8;font-family:sans-serif;font-size:18px;line-height:1.5'
  add(box,'h2',nl?'TripletDash is niet goed gestart':'TripletDash did not start properly')
  add(box,'p',nl?'Werk “Android System WebView” bij in de Play Store als dat kan.':'If you can, update “Android System WebView” in the Play Store.')
  add(box,'button',nl?'Opnieuw proberen':'Try again',function(){location.reload()})
  if(old)add(box,'button',(nl?'Nieuwe versie ':'New version ')+now,function(){go(false)})
  else if(before)add(box,'button',(nl?'Vorige versie ':'Previous version ')+before,function(){go(true)})
  document.body.appendChild(box)
 }
 window.addEventListener('error',function(e){if(e.message&&!started)setTimeout(rescue,500)})
 setTimeout(rescue,20000)
 window.bootDone=function(){
  started=true;if(!old)write('startsFailed',null)
  var box=document.getElementById('rescue');if(box)box.parentNode.removeChild(box)
 }
 if(!old)return
 // The previous version knows nothing about this file, so its way back is made here.
 document.addEventListener('DOMContentLoaded',function(){
  if(typeof openTab!=='function'||!document.querySelector('#lang option'))return rescue()
  bootDone()
  var text={};try{text=JSON.parse(read('versionTexts'))||{}}catch(e){}
  var page=document.getElementById('p3'),box=document.createElement('div');box.className='card';box.id='versionBack'
  if(read('versionRescue')){write('versionRescue',null);add(box,'p',nl?'De nieuwe versie startte drie keer niet goed.':'The new version did not start properly three times.')}
  add(box,'p',(text.old||(nl?'Je gebruikt de vorige versie.':'You are using the previous version.'))+' · '+before)
  add(box,'button',(text.back||(nl?'Terug naar de nieuwe versie':'Back to the new version'))+' · '+now,function(){go(false)}).style.cssText=''
  if(page)page.insertBefore(box,page.firstChild)
 })
})()
