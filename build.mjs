import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {cpSync,readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const cache=resolve(process.env.UN_SOURCE_CACHE||'source-cache')
if(process.env.UN_SITE_DATA)process.env.UN_SITE_DATA=resolve(process.env.UN_SITE_DATA)
process.chdir(fileURLToPath(new URL('experiments/un-linux/',import.meta.url)))
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
const output='.build/phase5-rc5p'
if(existsSync(output)){
 if(process.argv.includes('--verify'))run('phase/candidate.mjs','--rc5p','--check')
 else throw Error('Output exists. Use a fresh build tree.')
}else{
 const pins=JSON.parse(readFileSync('phase/sources.lock.json'))
 mkdirSync('.build/sources',{recursive:true})
 for(const [name,entry] of Object.entries(pins.files)){
  const bundled=name.startsWith('alpine-busybox-')
  const file=join(bundled?'inputs':cache,name)
  const dest='.build/sources/'+name
  let data
  if(existsSync(file))data=readFileSync(file)
  else{
   assert(!bundled&&process.argv.includes('--fetch'),'Missing source: '+name)
   const url=name.startsWith('linux-')?'https://cdn.kernel.org/pub/linux/kernel/v7.x/'+name:
    name.startsWith('busybox-')?'https://sources.buildroot.net/busybox/'+name:
    'https://codeload.github.com/pithings/unkernel/tar.gz/'+pins.unkernel
   const res=await fetch(url)
   assert(res.ok,url+' '+res.status)
   data=Buffer.from(await res.arrayBuffer())
  }
  assert.equal(data.length,entry.size,name)
  assert.equal(createHash('sha256').update(data).digest('hex'),entry.sha256,name)
  writeFileSync(dest,data)
 }
 if(process.argv.includes('--sources-only'))process.exit(0)
 cpSync('inputs/colophon/sources/licenses.json','.build/sources/licenses.json')
 for(const name of ['musl-1.2.5-COPYRIGHT.txt','editions.json','public.json','vocabulary.json','traces.json'])
  cpSync('inputs/'+name,'.build/'+name)
 for(const name of ['web.mjs','unkernel.wasm','_chunks'])
  cpSync('node_modules/unkernel/dist/'+name,'site/kernel/'+name,{recursive:true})
 for(const name of ['xterm','addon-fit']){
  const src='node_modules/@xterm/'+name+'/'
  cpSync(src+'LICENSE','site/atrium/'+name+'-LICENSE.txt')
  cpSync(src+'lib/'+name+'.mjs','site/atrium/'+name+'.mjs')
 }
 cpSync('node_modules/@xterm/xterm/css/xterm.css','site/atrium/xterm.css')
 run('phase/tables.mjs')
 run('--experimental-wasm-jspi','phase/candidate.mjs','--rc5p')
 run('phase/candidate.mjs','--rc5p','--check')
}
