'use strict'
// Looking for a new version. The app goes online only here: after the button, the explanation and “continue”.
const updater=window.Capacitor?.Plugins.Updates
function setupUpdates(){
 const card=$('updateCard'),text=$('updateText'),yes=$('updateYes'),no=$('updateNo'),find=$('updateFind')
 card.hidden=!updater
 if(!updater)return
 let shown=null,version='',size='',busy=false
 const words=()=>{
  find.textContent=xt('updCheck');no.textContent=tr('cancel')
  text.textContent=shown?xt(shown).replace('{n}',shown==='updBusy'?String(percent):version).replace('{m}',size):''
  yes.textContent=xt(shown==='updAsk'?'updGo':'updGet')
  find.hidden=busy||['updAsk','updNew','updAllow'].includes(shown)
  yes.hidden=no.hidden=busy||!['updAsk','updNew','updAllow'].includes(shown)
  text.hidden=!shown
 }
 const say=key=>{shown=key;words()}
 let percent=0
 const work=async step=>{busy=true;words();try{await step()}catch(e){log('UPDATE '+(e?.code||'')+' '+(e?.message||e));const m=String(e?.message);say(m==='ALLOW'?'updAllow':m==='BAD'?'updBad':'updFail')}finally{busy=false;words()}}
 let fetched=false
 find.onclick=()=>say('updAsk')
 no.onclick=()=>say(null)
 yes.onclick=()=>shown==='updAsk'?work(async()=>{
  shown=null;fetched=false;text.hidden=false;text.textContent='…'
  const x=await updater.check()
  if(!x.version)return say('updNone')
  version=x.version;size=techNumber(Math.max(1,Math.round(x.size/1e6)));say('updNew')
 }):work(async()=>{
  if(!fetched){
   percent=0;say('updBusy')
   const watch=setInterval(async()=>{try{percent=(await updater.progress()).percent;if(shown==='updBusy')words()}catch{}},500)
   try{await updater.download();fetched=true}finally{clearInterval(watch)}
  }
  // The trips are saved before Android closes the app to replace it.
  saveRecord();await updater.install();say('updNew')
 })
 translateUpdates=words;words()
}
let translateUpdates=()=>{}
