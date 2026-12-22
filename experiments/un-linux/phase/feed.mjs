import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const home='https://usagi.network/'
const xml=value=>{
 assert(typeof value==='string'&&value.trim()&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(value))
 return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
export const feedHead='<link rel="alternate" type="application/atom+xml" title="USAGI.NETWORK　書庫の日誌" href="'+home+'atom.xml">'
export function publishDiary(out,{software,essays,tracks,films,latest}){
 const rows=new Map()
 function add({href,title,date,kind},key){
  const url=new URL(href,home)
  assert(url.protocol==='https:'&&!url.username&&!url.password&&[new URL(home).hostname,'soundcloud.com','www.twitch.tv','www.youtube.com','github.com','clips.twitch.tv'].includes(url.hostname))
  const updated=new Date(/^\d{4}-\d\d-\d\d$/.test(date)?date+'T00:00:00+09:00':date).toISOString()
  const id=key||url.href
  if(!rows.has(id))rows.set(id,{id,updated,url:url.href,title,kind})
 }
 add({href:'/music-box/notes/',date:'2026-12-22T12:00:00+09:00',kind:'技術書架',title:'なぜ、星は歌わないのか。'})
 for(const row of software)add(row,new URL(row.href,home).href+'#release-'+encodeURIComponent(row.version))
 for(const row of [...essays,...tracks,...films])add(row)
 for(const item of latest){
  const tag=item.url.match(/^https:\/\/github\.com\/usagi\/([^/]+)\/releases\/tag\/([^/]+)$/i)
  const product=tag&&software.find(s=>s.href==='/software/'+tag[1].toLowerCase()+'/')
  add({href:item.url,title:item.title,date:item.date,kind:item.provider},product?new URL(product.href,home).href+'#release-'+encodeURIComponent(decodeURIComponent(tag[2]).replace(/^v/,'')):undefined)
 }
 const records=[...rows.values()].sort((a,b)=>a.updated===b.updated?(a.id<b.id?-1:1):a.updated>b.updated?-1:1)
 const entries=records.map(r=>`  <entry>
    <title>${xml(r.title)}</title>
    <id>${xml(r.id)}</id>
    <updated>${r.updated}</updated>
    <link rel="alternate" href="${xml(r.url)}"/>
    <category term="${xml(r.kind)}"/>
    <summary>${xml(r.kind)}　／　${xml(r.title)}</summary>
  </entry>`).join('\n')
 writeFileSync(out+'/atom.xml',`<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ja">
  <title>USAGI.NETWORK　書庫の日誌</title>
  <subtitle>Usagi の随筆、アプリ、音楽と配信の記録</subtitle>
  <id>${home}atom.xml</id>
  <updated>${records[0].updated}</updated>
  <author><name>Usagi</name><uri>${home}about/</uri></author>
  <link rel="self" href="${home}atom.xml" type="application/atom+xml"/>
  <link rel="alternate" href="${home}#journal"/>
${entries}
</feed>
`)
}
