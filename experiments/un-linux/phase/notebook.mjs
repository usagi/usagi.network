import {mkdirSync,readFileSync,copyFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export async function notebook(vm,out){
 const folder=out+'/music-box/notes/'
 mkdirSync(folder,{recursive:true})
 async function compute(commands){
  const r=await vm.exec('/tmp/un-orrery',[],{input:new TextEncoder().encode(commands.join('\n')+'\n')})
  assert.equal(r.exitCode,0,r.stderr)
  const rows=r.stdout.split('\0').filter(Boolean).map(s=>JSON.parse(s))
  assert.equal(rows.length,commands.length)
  return rows
 }
 const gears={raw:[50,79,0],night:[50,79,3],original:[50,79,4],old48:[48,79,4],boat:[50,79,5],slow:[48,79,5],inner:[50,20,5],echo:[50,79,6]}
 const [sky,...scores]=await compute(['ORBIT 0 94',...Object.values(gears).map(a=>'SCORE '+a.join(' '))])
 const [later]=await compute(['ORBIT 0 94 + '+sky.end])
 assert.equal(later.start,sky.end)
 const samples={}
 for(const [i,name] of Object.keys(gears).entries()){
  const s=scores[i],beats=(s.bars||s.turns)*4,events=[]
  for(let offset=0;offset<32;offset+=beats)
   for(const [b,...args] of s.events)if(offset+b<32)events.push([offset+b,...args])
  samples[name]={n:s.n,events,points:s.points.filter((_,j)=>j%3===0)}
 }
 const melody=id=>samples[id].events.filter(e=>e[1])
 const a=melody('original'),b=melody('old48')
 assert.equal(a.length,19)
 assert.deepEqual(a.map(e=>e[0]),b.map(e=>e[0]))
 assert.deepEqual(a.filter((e,i)=>e[2]!==b[i][2]).map(e=>e[0]),[10,18])
 writeFileSync(folder+'scores.json',JSON.stringify({samples,sky,later}))
 writeFileSync(folder+'notebook.js',['atrium/sound.js','atrium/orbit.js','phase/notebook.js'].map(file=>readFileSync(file,'utf8')).join('\n;\n'))
 for(const f of ['notebook.css','index.html'])copyFileSync('phase/'+(f==='index.html'?'notebook.html':f),folder+f)
}
