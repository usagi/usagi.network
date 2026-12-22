// Run at the repository root. Only collect contacts external services.
import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync,appendFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {join,dirname} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import assert from 'node:assert/strict'
import {overlay} from '../experiments/un-linux/phase/refresh.mjs'
const read=f=>JSON.parse(readFileSync(f))
const write=(f,v)=>{mkdirSync(dirname(f),{recursive:true});writeFileSync(f,JSON.stringify(v),{flag:'wx'})}
const run=(script,...args)=>execFileSync(process.execPath,[script,...args],{stdio:'inherit'})
const root='experiments/un-linux/',build=root+'.build/',rc=build+'phase5-rc5p/'
const base=read(root+'inputs/public.json').data
const prefix='colophon/sources/'
const pins=read(root+'phase/sources.lock.json').files
const action=process.argv[2]
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const key='latest-activity'
const data='assets/data'
const save=(dir,obj)=>{for(const k in obj)write(join(dir,k+'.json'),obj[k])}
function verify(dir,index){
 const entries=readdirSync(dir,{recursive:true,withFileTypes:true})
 assert(entries.every(e=>e.isDirectory()||e.isFile()))
 assert.equal(entries.filter(e=>e.isFile()).length,Object.keys(index).length)
 for(const [k,h] of Object.entries(index)){
  assert(/^[\w./-]+$/.test(k)&&!k.includes('..')&&!k.startsWith('/'))
  assert.equal(sha(join(dir,k)),h,k)
 }
}
function output(name,value){
 console.log(name,value)
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,name+'='+value+'\n')
}
if(action==='seed'){
 assert(!existsSync('previous'))
 save('previous/data',base)
}else if(action==='collect'){
 const prev=overlay(base,'previous/data')
 assert(!existsSync(data))
 save(data,{artwork:base.artwork,dictionary:base.dictionary,software:prev.software})
 for(const name of ['fetch-stream-data','fetch-soundcloud-data','refresh-software-releases','build-latest-activity'])
  run('scripts/'+name+'.cjs')
}else if(action==='compare'){
 const old=overlay(base,'previous/data'),next=overlay(base,data)
 // Collection timestamps do not describe a change to the work.
 for(const obj of [old,next])for(const k of [key,'soundcloud-tracks'])delete obj[k].generated_at
 output('changed',!isDeepStrictEqual(old,next))
}else if(action==='pack'){
 const m=read(rc+'manifest.json'),hashes=read('recovery.sha256.json')
 verify(rc+'candidate',m.candidate)
 verify('recovery',hashes)
 const snapshot=overlay(base,'assembled')
 assert(!existsSync('state'))
 save('state/data',snapshot)
 write('state/hashes.json',hashes)
 // Only the additions to the legacy edition need to travel with the snapshot.
 for(const k of Object.keys(hashes)){
  if(Object.hasOwn(m.rollback,k)||isSource(k))continue
  cpSync('recovery/'+k,'state/extra/'+k)
 }
}else if(action==='restore'){
 assert(!existsSync('recovery'))
 run('build.mjs','--sources-only',...(process.env.UN_SOURCE_CACHE?[]:['--fetch']))
 const hashes=read('previous/hashes.json')
 cpSync('baseline','recovery',{recursive:true})
 for(const k of Object.keys(hashes)){
  assert(/^[\w./-]+$/.test(k)&&!k.includes('..')&&!k.startsWith('/'))
  if(existsSync('baseline/'+k))continue
  const from=isSource(k)?build+'sources/'+k.slice(prefix.length):'previous/extra/'+k
  cpSync(from,'recovery/'+k,{errorOnExist:true,force:false})
 }
 verify('recovery',hashes)
}else throw Error('Expected seed, collect, compare, pack or restore')
function isSource(k){
 return k.startsWith(prefix)&&Object.hasOwn(pins,k.slice(prefix.length))
}
