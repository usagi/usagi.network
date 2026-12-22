// Read-only with respect to GitHub. No deployment credentials or remote writes.
import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,relative} from 'node:path'
import assert from 'node:assert/strict'
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
const [source,previous]=process.argv.slice(2)
const build='experiments/un-linux/.build/phase5-rc5p'
assert(!existsSync(build)&&!existsSync('recovery'),'Use a fresh checkout')
assert(!process.env.UN_SITE_DATA,'Use snapshot arguments for a checked refresh')
assert(!previous===!source,'Provide both snapshots or neither')
if(source){
 run('scripts/assemble.mjs',source,'assembled',previous)
 process.env.UN_SITE_DATA=resolve('assembled')
}
run('build.mjs',...(process.env.UN_SOURCE_CACHE?[]:['--fetch']))
run('scripts/recovery.mjs',build+'/rollback',build+'/candidate',build+'/manifest.json','recovery')
const manifest=JSON.parse(readFileSync(build+'/manifest.json'))
const files={}
for(const k of readdirSync('recovery',{recursive:true})){
 const p='recovery/'+k
 if(statSync(p).isFile())files[k.replaceAll('\\','/')]=createHash('sha256').update(readFileSync(p)).digest('hex')
}
for(const [k,h] of Object.entries(manifest.rollback))assert.equal(files[k],h,k)
for(const [k,h] of Object.entries(manifest.candidate)){
 if(k==='atom.xml'||k==='atelier-eles.txt'||k.startsWith('colophon/sources/')||k.endsWith('notices.txt'))assert.equal(files[k],h,k)
}
assert(files['music-box/notes/index.html']&&files['colophon/index.html'])
writeFileSync('recovery.sha256.json',JSON.stringify(files,null,2)+'\n',{flag:'wx'})
console.log('Verified recovery',Object.keys(files).length,'files')
