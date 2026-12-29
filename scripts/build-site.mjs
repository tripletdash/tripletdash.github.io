// Builds the website with the manual into _site/.
// REPO=owner/name, and RELEASE=file with the newest published release as GitHub returns it (optional).
import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {marked} from 'marked'
import QR from 'qrcode'
const slug=process.env.REPO||'OWNER/tripletdash',[owner,name]=slug.split('/'),repo='https://github.com/'+slug
const home='https://'+owner.toLowerCase()+'.github.io/'+(name.toLowerCase()===owner.toLowerCase()+'.github.io'?'':name+'/')
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
// ---- The download button points straight at the APK of the newest release.
async function release(){
 const file=process.env.RELEASE;if(!file||!existsSync(file))return null
 const r=JSON.parse((await readFile(file,'utf8')).trim()||'null'),apk=r?.assets?.find(a=>a.name.endsWith('.apk'))
 return apk?{url:apk.browser_download_url,version:r.tag_name.replace(/^v/,''),size:apk.size,sha:(apk.digest||'').replace('sha256:',''),date:r.published_at,page:r.html_url,test:r.prerelease}:null
}
const newest=await release(),langs={en:{dir:'',manual:'manual/',report:'report/'},nl:{dir:'nl/',manual:'nl/handleiding/',report:'nl/melden/'}}
const wide=n=>/radio$/.test(n)&&n!=='settings-radio'
const picture=(up,lang,n,alt,lazy=true)=>`<img class="phone${wide(n)?' wide':''}" src="${up}images/${lang}/${n}.webp" width="${wide(n)?1024:412}" height="${wide(n)?600:860}" alt="${esc(alt)}"${lazy?' loading="lazy"':''}>`
const page=(t,up,path,other,title,body,script='')=>`<!DOCTYPE html>
<html lang="${t.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${home+path}"><link rel="alternate" hreflang="${t.lang==='en'?'nl':'en'}" href="${home+other}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(t.description)}"><meta property="og:image" content="${home}images/share.png">
<link rel="icon" href="${up}images/icon.png"><link rel="stylesheet" href="${up}style.css"></head><body>
<header><div class="wrap"><a class="brand" href="${up+langs[t.lang].dir||'./'}"><img src="${up}images/icon.png" alt="" width="36" height="36"><span>TripletDash</span></a>
<nav><a href="${up+langs[t.lang].manual}">${t.nav.manual}</a><a href="${up+langs[t.lang].report}">${t.report.nav}</a><a class="far" href="${repo}">${t.nav.source}</a><a href="${up+other||'./'}" lang="${t.lang==='en'?'nl':'en'}">${t.other}</a></nav></div></header>
${body}
<footer><div class="wrap">${esc(t.footer)} <a href="${repo}">GitHub</a> · <a href="mailto:tripletdash@proton.me">tripletdash@proton.me</a></div></footer>${script}</body></html>
`
function download(t){
 if(!newest)return `<div class="actions"><div class="soon"><b>${t.soon}</b>${t.soonInfo}</div></div>`
 const date=new Date(newest.date).toLocaleDateString(t.lang==='nl'?'nl-NL':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
 const size=(newest.size/1e6).toLocaleString(t.lang,{maximumFractionDigits:1})
 const meta=t.meta.replace('{version}',newest.version).replace('{size}',size).replace('{date}',date)
 return `<div class="actions"><a class="button" href="${esc(newest.url)}">${t.download}</a></div><div class="meta">${newest.test?'<b>'+t.testVersion+'.</b> ':''}${esc(meta)} · <a href="${esc(newest.page)}">${t.notes}</a>${newest.sha?`<details><summary>${t.check}</summary><code>${esc(newest.sha)}</code></details>`:''}</div>`
}
function manual(source,t,up){
 const toc=[]
 let text=source.replaceAll('{{repo}}',repo).replaceAll('{{report}}',up+langs[t.lang].report)
  .replace(/^\{shots (.+)\}$/gm,(_,list)=>'<div class="shots">'+list.split('|').map(x=>{const [,n,alt]=/^\s*(\S+)\s+"(.+)"\s*$/.exec(x);return `<figure${wide(n)?' class="land"':''}><a href="${up}images/${t.lang}/${n}.webp">${picture(up,t.lang,n,alt)}</a><figcaption>${alt}</figcaption></figure>`}).join('')+'</div>')
  .replace(/^!!! (.+)$/gm,(_,x)=>'<div class="note">\n\n'+x+'\n\n</div>')
  .replace(/^(##+) (.+) \{#(\S+)\}$/gm,(_,h,title,id)=>{if(h==='##')toc.push([id,title]);return `<h${h.length} id="${id}"><a class="anchor" href="#${id}">${esc(title)}</a></h${h.length}>`})
 const html=marked.parse(text).replaceAll('<table>','<div class="tablebox"><table>').replaceAll('</table>','</table></div>').replaceAll('<p><div','<div').replaceAll('</div></p>','</div>')
 return {html,toc}
}
await rm('_site',{recursive:true,force:true});await mkdir('_site');await cp('site/images','_site/images',{recursive:true});await cp('site/style.css','_site/style.css')
const code=await QR.toString(home,{type:'svg',margin:0})
for(const lang of Object.keys(langs)){
 const t=JSON.parse(await readFile('site/content/home.'+lang+'.json','utf8')),{dir,manual:where,report:form}=langs[lang],alt=langs[lang==='en'?'nl':'en'],up='../'.repeat(dir.split('/').length-1),upM='../'.repeat(where.split('/').length-1)
 const write=async(d,h)=>{await mkdir('_site/'+d,{recursive:true});await writeFile('_site/'+d+'index.html',h)}
 await write(dir,page(t,up,dir,alt.dir,t.title,`<main><section class="hero wrap"><div><h1>${esc(t.h1).replace(/i-MiEV|C-Zero/g,"<span class=\"nb\">$&</span>")}</h1><p class="lead">${esc(t.lead)}</p>${download(t)}
<ul class="facts">${t.facts.map(x=>'<li>'+x+'</li>').join('')}</ul><div class="qr">${code}<span>${t.qr}</span></div></div>${picture(up,lang,'dashboard',t.parts[3].alt,false)}</section>
<div>${t.parts.map(x=>`<section class="part wrap"><div><h2>${esc(x.h)}</h2><p>${esc(x.p)}</p></div><div class="pic">${picture(up,lang,x.img,x.alt)}</div></section>`).join('\n')}</div>
<section class="band"><div class="wrap"><h2>${t.looks}</h2><p>${t.looksInfo}</p><div class="strip">${['light','eighties','future','classic'].map(x=>picture(up,lang,'look-'+x,x)).join('')}</div>${picture(up,lang,'radio',t.looks)}</div></section>
<section class="two wrap"><div><h2>${t.need}</h2><ul>${t.needList.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><a href="${up+where}#adapter">${t.needLink}</a></div><div><h2>${t.honest}</h2><p>${esc(t.honestText)}</p><a class="button quiet" href="${up+where}">${t.read}</a></div></section></main>`))
 const r=t.report,upR='../'.repeat(form.split('/').length-1),small=(id,max)=>`<label for="${id}">${r[id]} <small>(${r.optional})</small></label><input id="${id}" maxlength="${max}" autocomplete="off">`
 await write(form,page(t,upR,form,alt.report,r.title+' · TripletDash',`<main class="report wrap"><h1>${r.title}</h1><p class="lead">${esc(r.lead)}</p>
<form id="report" data-repo="${repo}" data-subject="${r.subject}" data-empty="${esc(r.empty)}" data-copied="${esc(r.copied)}">
<label for="what">${esc(r.what)}</label><p id="hint">${esc(r.hint)}</p><textarea id="what" rows="9" maxlength="1500" aria-describedby="hint"></textarea>
${small('car',80)}${small('adapter',80)}${small('device',100)}
<p>${esc(r.log)}</p>
<div class="ways"><div><button type="button" class="button" id="byMail">${r.mail}</button><p>${esc(r.mailInfo)}</p></div><div><button type="button" class="button quiet" id="byGithub">${r.github}</button><p>${esc(r.githubInfo)}</p></div></div>
<p>${esc(r.none)} <button type="button" class="plain" id="copy">${r.copy}</button></p><p id="said" role="status"></p></form><p class="meta">${esc(r.privacy)}</p></main>`,`<script src="${upR}report.js"></script>`))
 const m=manual(await readFile('site/content/manual.'+lang+'.md','utf8'),t,upM)
 await write(where,page(t,upM,where,alt.manual,t.manualTitle,`<main class="manual wrap"><details class="toc" open><summary>${t.toc}</summary><ol>${m.toc.map(([id,x])=>`<li><a href="#${id}">${esc(x)}</a></li>`).join('')}</ol></details><article class="doc"><h1>${t.manualTitle}</h1><p class="lead">${esc(t.manualLead)}</p>${download(t)}${m.html}<p class="top"><a href="#">${t.top}</a></p></article></main>`,
 // Marks the chapter you are reading; on a small screen the contents start closed.
 `<script>(()=>{const t=document.querySelector('.toc');if(innerWidth<=900)t.open=false;const links=[...t.querySelectorAll('a')],heads=links.map(a=>document.getElementById(a.hash.slice(1)));let busy=false;const mark=()=>{busy=false;let i=0;heads.forEach((h,k)=>{if(h.getBoundingClientRect().top<140)i=k});links.forEach((a,k)=>a.classList.toggle('here',k===i))};addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(mark)}},{passive:true});mark()})()</script>`))
}
await writeFile('_site/report.js',await readFile('site/report.js'))
await writeFile('_site/.nojekyll','')
console.log('_site ready · '+slug+' · '+(newest?'download '+newest.version:'no release yet'))
