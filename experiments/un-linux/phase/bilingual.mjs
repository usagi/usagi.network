import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {parse} from 'parse5'
import assert from 'node:assert/strict'
const json=name=>JSON.parse(readFileSync('phase/en/'+name+'.json','utf8'))
const sources=json('sources')
export function book(html,slug){
 if(!Object.hasOwn(sources,slug))return html
 const items=[]
 function visit(n,inside){
  if(['script','style','svg','noscript','pre','code'].includes(n.tagName))return
  inside ||= n.tagName==='article'||slug==='notes'&&n.tagName==='body'
  if(inside&&n.value&&/[ぁ-龯]/.test(n.value))items.push(n.value.trim())
  n.childNodes?.forEach(child=>visit(child,inside))
 }
 visit(parse(html),false)
 const sha=createHash('sha256').update(JSON.stringify(items)).digest('hex')
 assert.equal(sha,sources[slug],slug+': review translation before updating the Japanese source digest')
 const lines=json(slug)
 assert.equal(lines.length,items.length,slug)
 assert(lines.every(line=>typeof line==='string'&&line.trim()))
 const data=JSON.stringify(lines).replaceAll('<','\\u003c').replaceAll('&','\\u0026')
 const tag='<template class="parallelText">'+data+'</template>'
 return html.replace('</article>',()=>tag+'</article>')
}
