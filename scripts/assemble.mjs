// Build the activity index from a complete, separately acquired snapshot.
import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync,mkdtempSync,rmSync,renameSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {overlay} from '../experiments/un-linux/phase/refresh.mjs'
const read=f=>JSON.parse(readFileSync(f,'utf8'))
const [source,output,previous]=process.argv.slice(2)
assert(source&&output&&previous,'Expected source, fresh output, previous validated snapshot')
const base=read(new URL('../experiments/un-linux/inputs/public.json',import.meta.url)).data
const latest='latest-activity'
const old=overlay(base,previous)
const next=overlay(base,source)
const time=d=>Date.parse(d[latest].generated_at)
assert(time(next)>time(old)&&time(old)>=time(base),'Stale data generation')
for(const k of Object.keys(old)){
 if(k.startsWith('stream/')||k==='soundcloud-tracks'){
  const last=d=>Math.max(-Infinity,...(d[k].tracks??d[k]).map(x=>Date.parse(x.date||x.created_at)))
  assert(last(next)>=last(old),'Regressed '+k)
 }
}
const releases=d=>d.software.groups.flatMap(g=>g.items)
releases(next).forEach((x,i)=>assert(Date.parse(x.fallbackReleaseDate)>=Date.parse(releases(old)[i].fallbackReleaseDate),'Regressed release'))
const dest=resolve(output)
assert(!existsSync(dest),'Output already exists')
mkdirSync(dirname(dest),{recursive:true})
const tmp=mkdtempSync(join(dirname(dest),'assemble-'))
try{
 const dir=join(tmp,'assets/data')
 for(const k of Object.keys(base)){
  const f=join(dir,k+'.json')
  mkdirSync(dirname(f),{recursive:true})
  writeFileSync(f,JSON.stringify(next[k]))
 }
 const job=join(tmp,'scripts/build-latest-activity.cjs')
 cpSync(fileURLToPath(new URL('./build-latest-activity.cjs',import.meta.url)),job)
 execFileSync(process.execPath,[job],{stdio:'inherit'})
 const file=join(dir,latest+'.json')
 const report=read(file)
 assert.deepEqual(report.items,next[latest].items,'Activity index does not match source data')
 report.generated_at=next[latest].generated_at
 writeFileSync(file,JSON.stringify(report))
 overlay(base,dir)
 renameSync(dir,dest)
}finally{rmSync(tmp,{recursive:true,force:true})}
