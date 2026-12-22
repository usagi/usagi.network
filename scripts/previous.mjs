// Only trust a completed deployment by this main-branch workflow.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const repo=process.env.GITHUB_REPOSITORY
const api=path=>JSON.parse(execFileSync('gh',['api','repos/'+repo+'/actions/'+path],{encoding:'utf8'}))
const workflow=api('workflows/pages.yml')
const {artifacts}=api('artifacts?name=atrium-state&per_page=100')
const candidates=artifacts.filter(a=>a.workflow_run?.head_branch==='main').sort((a,b)=>b.id-a.id)
for(const a of candidates){
 const run=api('runs/'+a.workflow_run.id)
 if(run.workflow_id!==workflow.id||run.conclusion!=='success'||run.head_repository.full_name!==repo||
  !['workflow_dispatch','push','schedule'].includes(run.event))continue
 assert(!a.expired,'State expired. Review a new opening snapshot.')
 console.log('Using verified edition from run',run.id)
 execFileSync('gh',['run','download',String(run.id),'--repo',repo,'--name','atrium-state','--dir','previous'],{stdio:'inherit'})
 process.exit(0)
}
throw Error('No successful edition found. Check opening status.')
