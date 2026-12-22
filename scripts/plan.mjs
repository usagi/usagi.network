import {appendFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export function plan(event,mode,request){
 if(event==='workflow_dispatch'){
  if(request==='verify'||request==='sync')return request
  if(request==='open'&&mode==='opening')return 'open'
  if(request==='restore'&&mode==='hold')return 'restore'
  if(request==='publish'&&mode==='live')return 'publish'
  throw Error('Check the operation and ATRIUM_MODE')
 }
 if(mode==='live'&&(event==='push'||event==='schedule'))return 'publish'
 return event==='push'?'verify':'skip'
}
if(import.meta.main){
 const e=process.env
 assert(e.GITHUB_REF==='refs/heads/main')
 const task=plan(e.GITHUB_EVENT_NAME,e.MODE,e.REQUEST)
 appendFileSync(e.GITHUB_OUTPUT,'task='+task+'\n')
 console.log(task)
}
