import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {parse,parseFragment,serialize} from 'parse5'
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

// Static English for link previews and scriptless readers. Both editions share one bookmark key.
export function englishArticle(body,path){
 const tree=parseFragment(body)
 const lines=json(path.split('/')[2])
 const words=json('interface')
 let index=0
 function translate(node){
  if(node.nodeName==='#text'&&/[ぁ-龯]/.test(node.value))node.value=node.value.replace(node.value.trim(),()=>lines[index++])
  for(const a of node.attrs||[]){
   if(a.name==='aria-label')a.value=words[a.value]||a.value
   if(a.name==='src'&&a.value===path+'cover.png')a.value=path+'cover-en.png'
  }
  node.childNodes?.forEach(translate)
 }
 translate(tree)
 assert.equal(index,lines.length)
 const english=serialize(tree).replace(/<template class="parallelText">.*?<\/template>/s,'')
  .replace('</h1>','</h1><p>AI translation of the <a href="'+path+'?lang=ja">Japanese original</a>. It may contain errors.</p>')
 return english+'<template id="originalText">'+body+'</template>'+
  '<script>history.replaceState(history.state,"","'+path+'?lang=en"+location.hash);document.getElementById("content").replaceChildren(document.getElementById("originalText").content)</script>'
}
