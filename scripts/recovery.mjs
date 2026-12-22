// Expand a verified legacy tree with the legal material and feed of the outgoing edition.
import {readFileSync,writeFileSync,cpSync,existsSync,mkdirSync,renameSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {createHash} from 'node:crypto'
import {parse,serializeOuter} from 'parse5'
import assert from 'node:assert/strict'
const [old,live,manifest,destination]=process.argv.slice(2)
assert(old&&live&&manifest&&destination)
const out=resolve(destination)
assert(!existsSync(out))
const {candidate,rollback}=JSON.parse(readFileSync(manifest))
function verified(dir,k,hash){
 assert(/^[a-zA-Z0-9_.\/-]+$/.test(k)&&!k.includes('..')&&!k.startsWith('/'))
 const p=dir+'/'+k
 assert.equal(createHash('sha256').update(readFileSync(p)).digest('hex'),hash,k)
 return p
}
mkdirSync(dirname(out),{recursive:true})
const stage=mkdtempSync(out+'-')
try{
 for(const [k,h] of Object.entries(rollback))cpSync(verified(old,k,h),stage+'/'+k)
 for(const [k,h] of Object.entries(candidate)){
  if(k==='colophon/index.html')continue
  if(k.startsWith('music-box/notes/')){
   const input=verified(live,k,h)
   assert(!Object.hasOwn(rollback,k))
   if(k.endsWith('.html')){
    mkdirSync(stage+'/music-box/notes',{recursive:true})
    const notes=readFileSync(input,'utf8').replace(/<a [^>]*href="\/(?:#music-box|\?[^"]+|technical\/)"[^>]*>[^<]*<\/a>/g,'')
    writeFileSync(stage+'/'+k,notes)
   }else cpSync(input,stage+'/'+k)
   continue
  }
  if(/^(colophon\/|colophon\.css$|atom\.xml$|atelier-eles\.txt$|kernel\/(LICENSE|THIRD-PARTY))/.test(k)){
   assert(!Object.hasOwn(rollback,k))
   cpSync(verified(live,k,h),stage+'/'+k)
  }
 }
 const key='colophon/index.html'
 const page=parse(readFileSync(verified(live,key,candidate[key]),'utf8'))
 function find(n){
  if(n.attrs?.some(a=>a.name==='class'&&a.value==='colophonBook'))return n
  for(const c of n.childNodes||[]){const v=find(c);if(v)return v}
 }
 const book=find(page)
 assert(book)
 // The recovery colophon is static and Japanese only.
 function omitTranslationCredit(node){
  if(!node.childNodes)return
  node.childNodes=node.childNodes.filter(c=>!c.attrs?.some(a=>a.name==='class'&&a.value.split(/\s+/).includes('translationCredit')))
  node.childNodes.forEach(omitTranslationCredit)
 }
 omitTranslationCredit(book)
 const body=serializeOuter(book).replaceAll('href="/#music-box"','href="/music-box/notes/"').replaceAll('書庫の日誌に戻る','トップへ戻る').replaceAll('href="/#journal"','href="/"').replaceAll('href="/software/#eles"','href="https://crates.io/crates/eles"')
 assert(body.includes('id="source-kit"')&&!body.includes('<script')&&!body.includes('data-language'))
 writeFileSync(stage+'/'+key,'<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>書庫の奥付 ｜ USAGI.NETWORK</title><link rel="stylesheet" href="/colophon.css"><body class="imprintHost">'+body+'</body></html>')
 renameSync(stage,out)
}finally{if(existsSync(stage))rmSync(stage,{recursive:true})}
