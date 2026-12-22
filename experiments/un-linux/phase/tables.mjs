import {writeFileSync,mkdirSync} from 'node:fs'
import {tracks} from '../media.mjs'
const cwd=process.cwd()
process.chdir('../..')
const {getEssays}=await import('../../../src/lib/essays.js')
const essays=getEssays()
process.chdir(cwd)
mkdirSync('.build',{recursive:true})
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function table(name,rows){
 const fields=rows[0].map(()=>'&str').join(',');
 const literal=s=>{
  if(s.includes('"####')||s.includes('\0'))throw Error('invalid input');
  return 'r####"'+s+'"####';
 };
 writeFileSync('.build/'+name+'.rs','static '+name.toUpperCase()+': &[('+fields+')] = &[\n'+rows.map(row=>'('+row.map(literal).join(',')+'),').join('\n')+'\n];');
}
table('essays',essays.map(({slug,data,html,readingMinutes})=>['/essay/'+slug+'/',escape(data.title),data.date.toISOString().slice(0,10),String(readingMinutes),escape(data.subtitle||''),html]));
table('tracks',tracks.map(t=>t.slice(0,3)));
