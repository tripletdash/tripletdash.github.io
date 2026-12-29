// Puts the text into the visitor's own mail app or into a new GitHub report. Nothing is stored or sent here.
(()=>{
 const $=id=>document.getElementById(id),form=$('report').dataset,said=$('said')
 const value=id=>$(id).value.trim(),label=id=>document.querySelector('label[for='+id+']').firstChild.data.trim()
 const extra=['car','adapter','device']
 const text=()=>[value('what'),'',...extra.filter(value).map(id=>label(id)+': '+value(id))].join('\r\n').trim()
 const ready=()=>{const ok=!!value('what');said.textContent=ok?'':form.empty;if(!ok)$('what').focus();return ok}
 $('report').onsubmit=e=>e.preventDefault()
 $('byMail').onclick=()=>{if(ready())location.href='mailto:tripletdash@proton.me?subject='+encodeURIComponent(form.subject)+'&body='+encodeURIComponent(text())}
 $('byGithub').onclick=()=>{
  if(!ready())return
  const q=new URLSearchParams({template:'problem.yml',title:value('what').split('\n')[0].slice(0,70),what:value('what')})
  for(const id of extra)if(value(id))q.set(id,value(id))
  open(form.repo+'/issues/new?'+q,'_blank','noopener')
 }
 $('copy').onclick=async()=>{
  if(!ready())return
  try{await navigator.clipboard.writeText(text());said.textContent=form.copied}catch{$('what').select()}
 }
})()
