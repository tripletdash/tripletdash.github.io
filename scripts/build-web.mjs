// Copies www/ to dist/ and rewrites scripts and styles for older Android System WebViews (car radios).
import {transform} from 'esbuild'
import {cp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises'
await rm('dist',{recursive:true,force:true});await mkdir('dist')
for(const f of await readdir('www')){
 const kind=/\.(js|css)$/.exec(f)?.[1]
 if(!kind)await cp('www/'+f,'dist/'+f)
 else await writeFile('dist/'+f,(await transform(await readFile('www/'+f,'utf8'),{loader:kind,target:'chrome69',charset:'utf8'})).code)
}
console.log('dist ready')
