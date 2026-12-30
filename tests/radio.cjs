'use strict'
// Compiles the real Bluetooth code with a small stand-in for Android and runs RadioTest.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'radio-')),src=path.join(__dirname,'../android/app/src/main/java/nl/tripletdash/app'),files=[]
for(const line of fs.readFileSync(path.join(__dirname,'radio-fakes.txt'),'utf8').split(/\r?\n/)){
 if(!line||line.startsWith('//'))continue
 const i=line.indexOf('|'),pack=line.slice(0,i),code=line.slice(i+1),name=/(?:class|enum|@interface) (\w+)/.exec(code)[1],to=path.join(dir,'src',...pack.split('.'))
 fs.mkdirSync(to,{recursive:true});fs.writeFileSync(path.join(to,name+'.java'),'package '+pack+';'+code);files.push(path.join(to,name+'.java'))
}
fs.mkdirSync(path.join(dir,'out'))
const run=(...a)=>execFileSync(a[0],a.slice(1),{stdio:'inherit'})
run('javac','-nowarn','-Xlint:none','-d',path.join(dir,'out'),...files,...['Guard','Radio','AdapterWatch'].map(x=>path.join(src,x+'.java')),path.join(__dirname,'RadioTest.java'))
run('java','-cp',path.join(dir,'out'),'nl.tripletdash.app.RadioTest')
fs.rmSync(dir,{recursive:true,force:true})
