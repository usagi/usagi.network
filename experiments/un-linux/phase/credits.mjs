import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

const file='phase/credits.json'
const read=p=>readFileSync(p,'utf8')
const lock=JSON.parse(read('package-lock.json')).packages
const hash=s=>createHash('sha256').update(s).digest('hex')
const bundled={'@xterm/xterm':'xterm','@xterm/addon-fit':'addon-fit',unkernel:'kernel'}
const normalize=s=>s.replace(/\r\n/g,'\n').trim()
export function credits(out,controls){
 const rows=JSON.parse(read(file))
 assert.deepEqual(rows.map(r=>'node_modules/'+r.name).sort(),Object.keys(lock).filter(Boolean).sort(),'Refresh and review credits')
 const texts=[]
 for(const row of rows){
  assert.equal(row.version,lock['node_modules/'+row.name].version,row.name)
  assert(row.scope&&row.scope===(bundled[row.name]),row.name)
  if(!bundled[row.name])continue
  assert.equal(row.license,JSON.parse(read('node_modules/'+row.name+'/package.json')).license)
  const kernel=row.scope==='kernel'
  const text=read('node_modules/'+row.name+'/LICENSE')
  assert.equal(hash(normalize(text)),row.digest,row.name+' license changed')
  if(kernel){
   assert(readFileSync(out+'/kernel/unkernel.wasm').equals(readFileSync('node_modules/unkernel/dist/unkernel.wasm')))
   texts.push(['unkernel · SDK','MIT',read('node_modules/unkernel/LICENSE-MIT')],
    ['unkernel · Linux · BusyBox','GNU GPL v2',text],
    ['unkernel · 上流の同梱資料','THIRD-PARTY.md',read('node_modules/unkernel/THIRD-PARTY.md')])
  }else{
   assert.equal(normalize(read(out+'/atrium/'+row.scope+'-LICENSE.txt')),normalize(text))
   texts.push([row.name+' '+row.version,row.license,text])
  }
 }
 if(controls)texts.push(['U.N. UIT · Web','MIT',read(resolve(controls,'../../LICENSE'))])
 return {texts,version:rows.find(r=>r.name==='unkernel').version}
}
