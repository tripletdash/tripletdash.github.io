// Copies www/ to dist/ and rewrites scripts and styles for older Android System WebViews (car radios).
// dist/previous/ gets the screens of the version before this one, so people can go back without internet.
import {transform} from 'esbuild'
import {execFileSync} from 'node:child_process'
import {cp,mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const {version,previousVersion}=JSON.parse(await readFile('package.json','utf8'))
async function build(from,to){
 await mkdir(to,{recursive:true})
 for(const f of await readdir(from)){
  const kind=/\.(js|css)$/.exec(f)?.[1]
  if(!kind)await cp(join(from,f),join(to,f))
  else await writeFile(join(to,f),(await transform(await readFile(join(from,f),'utf8'),{loader:kind,target:'chrome69',charset:'utf8'})).code)
 }
}
await rm('dist',{recursive:true,force:true});await build('www','dist')
let before=''
if(previousVersion)try{
 const tag='v'+previousVersion,git=(...a)=>execFileSync('git',a,{maxBuffer:1<<26,stdio:['ignore','pipe','pipe']})
 const old=await mkdtemp(join(tmpdir(),'previous-'))
 for(const f of String(git('ls-tree','--name-only',tag,'www/')).trim().split('\n'))await writeFile(join(old,f.slice(4)),git('show',tag+':'+f))
 await build(old,'dist/previous');await rm(old,{recursive:true})
 // Its own copy of boot.js, if it has one, must not start a third version.
 const page=(await readFile('dist/previous/index.html','utf8')).replace(/\s*<script src="boot\.js"><\/script>/,'').replace('<head>','<head><script src="/boot.js"></script>')
 if(!page.includes('/boot.js'))throw Error('no <head>')
 await writeFile('dist/previous/index.html',page);await rm('dist/previous/boot.js',{force:true})
 before=previousVersion
}catch(e){
 await rm('dist/previous',{recursive:true,force:true})
 if(process.env.NEEDS_PREVIOUS)throw e
 console.warn('No copy of '+previousVersion+': '+String(e.message).split('\n')[0])
}
const boot=await readFile('dist/boot.js','utf8');if(!boot.includes('@NOW@')||!boot.includes('@BEFORE@'))throw Error('boot.js')
await writeFile('dist/boot.js',boot.replace('@NOW@',version).replace('@BEFORE@',before))
console.log('dist ready'+(before?' · with '+before:''))
