// An already assembled data tree, never a request to the deployed site.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export function overlay(base,dir){
 const next={}
 for(const key of Object.keys(base)){
  const obj=JSON.parse(readFileSync(join(dir,key+'.json'),'utf8'))
  if(['dictionary','artwork'].includes(key))assert.deepEqual(obj,base[key],key+' requires asset review')
  if(key==='software'){
   const stable=o=>JSON.stringify(o,(k,v)=>/^fallback(ReleaseDate|ReleaseTag|Version)$/.test(k)?undefined:v)
   assert.equal(stable(obj),stable(base[key]),'Product definition changed')
   for(const item of obj.groups.flatMap(g=>g.items)){
    assert.match(item.fallbackVersion,/^v?[\w.-]+$/)
    assert.match(item.fallbackReleaseTag,/^[\w.-]+$/)
    assert(Number.isFinite(Date.parse(item.fallbackReleaseDate)))
   }
  }
  if(key.startsWith('stream/')||key==='latest-activity'||key==='soundcloud-tracks'){
   const rows=obj.items??obj.tracks??obj
   assert(Array.isArray(rows)&&(rows.length>0||base[key].length===0),key)
   const ids=new Set()
   for(const row of rows){
    const id=row.permalink_url||row.url||row.id
    assert(id&&!ids.has(id)&&row.title?.trim()&&Number.isFinite(Date.parse(row.date||row.created_at)),key)
    ids.add(id)
    if(key==='soundcloud-tracks')assert(row.permalink_url.startsWith('https://soundcloud.com/')&&row.duration>0)
    if(key.startsWith('stream/'))assert.match(String(row.id),/^[\w-]+$/)
   }
  }
  next[key]=obj
 }
 return next
}

