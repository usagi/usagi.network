// Package only verified inputs and generated public files.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {copyFileSync,existsSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import assert from 'node:assert/strict'
import {parse} from 'parse5'

import {revision,root} from './revision.mjs'
const dist='../../baseline',host='https://usagi.network'
const read=p=>readFileSync(p,'utf8')
import {sourceFiles} from './sources.mjs'
const openStudy=true,final=true,withSources=true
const {baseline,added}=JSON.parse(read('phase/package-files.json'))
added.push("music-box/notes/language.js","atelier-eles.wasm","atelier-eles.txt","eles-lab.js")
if(final)added.push('atom.xml','colophon/rust-library.txt')
if(withSources) added.push(...sourceFiles)
const keep=p=>!p.startsWith('_astro/')&&!p.startsWith('assets/js/')&&p!=='assets/styles.css'
const notices=['LICENSE','LICENSE-MIT','THIRD-PARTY.md']
import {jacketFiles} from './records.mjs'
const media=[...jacketFiles,'films/hotaru.webp']
const makerFiles=[
 "software/usagi-avatar-maker/coat-colors.webp",
 "software/usagi-avatar-maker/dutch.webp",
 "software/usagi-avatar-maker/ear-wash.webp",
 "software/usagi-avatar-maker/en/index.html",
 "software/usagi-avatar-maker/en/terms/index.html",
 "software/usagi-avatar-maker/en/terms/usagi-terms-1.0-en.txt",
 "software/usagi-avatar-maker/french-angora.webp",
 "software/usagi-avatar-maker/holland-lop.webp",
 "software/usagi-avatar-maker/index.html",
 "software/usagi-avatar-maker/lepus-timidus.webp",
 "software/usagi-avatar-maker/lionhead.webp",
 "software/usagi-avatar-maker/maker.css",
 "software/usagi-avatar-maker/mini-rex.webp",
 "software/usagi-avatar-maker/netherland-dwarf.webp",
 "software/usagi-avatar-maker/og-en.png",
 "software/usagi-avatar-maker/og-ja.png",
 "software/usagi-avatar-maker/oryctolagus-cuniculus.webp",
 "software/usagi-avatar-maker/ready-to-go.webp",
 "software/usagi-avatar-maker/terms/index.html",
 "software/usagi-avatar-maker/terms/usagi-terms-1.0.txt",
 "software/usagi-avatar-maker/utatchi.png"
]
import {perfectAssets} from './perfectsync.mjs'
import {extra} from './exhibit.mjs'
import {files as icons} from './distribution.mjs'
import {packageAssets} from './package-room.mjs'
import {agentAssets} from './agent-link.mjs'
import {connectAssets} from './connect.mjs'
import {screenAssets} from './screen-assets.mjs'
import {motionAssets} from './motion.mjs'
import {avatarAssets} from './avatar.mjs'
import {assets,samples} from './denoise.mjs'
const speechHashes=JSON.parse(read('phase/speech-hashes.json'))
const makerPages=makerFiles.filter(p=>p.endsWith("/index.html")).map(p=>p.slice(0,-11))
makerPages.push('essay/results-demand-choices','essay/results-demand-choices/en',...extra.filter(p=>!p.includes("usagi-avatar-maker")).map(p=>p.slice(1,-1)))
const special=extra.map(p=>p.slice(1)+"index.html")
const candidate=[...perfectAssets,...agentAssets,...packageAssets,...connectAssets,...screenAssets,...motionAssets,...avatarAssets,...assets,...icons,...special,...makerFiles.filter(p=>!special.includes(p)),...media,...baseline.filter(keep),...added,...notices.map(f=>'kernel/'+f)]
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
function inventory(dir,allowed){
 const files=readdirSync(dir,{recursive:true}).map(p=>p.replaceAll('\\','/')).filter(p=>{
  const st=lstatSync(dir+'/'+p)
  assert(!st.isSymbolicLink(),p)
  return !st.isDirectory()
 }).sort()
 assert.deepEqual(files,[...allowed].sort(),dir+' inventory changed; review package-files.json')
 return Object.fromEntries(files.map(p=>[p,sha(dir+'/'+p)]))
}
function copy(src,dest,p){
 assert(/^[a-zA-Z0-9_./-]+$/.test(p)&&!p.startsWith('/')&&!p.includes('..'),p)
 assert(lstatSync(src+'/'+p).isFile(),p)
 mkdirSync(dirname(dest+'/'+p),{recursive:true})
 copyFileSync(src+'/'+p,dest+'/'+p)
}
function audit(dir){
 const map=read(dir+'/sitemap-0.xml')
 const urls=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
 assert.equal(urls.length,(openStudy?25:24)+makerPages.length)
 assert.equal(new Set(urls).size,(openStudy?25:24)+makerPages.length)
 assert.equal(read(dir+'/CNAME').trim(),'usagi.network')
 assert(read(dir+'/robots.txt').includes(host+'/sitemap-index.xml'))
 for(const path of candidate.filter(p=>p.endsWith('.html'))){
  const page=host+'/'+path.slice(0,-10),html=read(dir+'/'+path)
  const info={}
  function visit(n){
   const a=Object.fromEntries((n.attrs||[]).map(k=>[k.name,k.value]))
   if(a.rel==='canonical')info.canonical=a.href
   if(a.rel==='icon'&&a.type==='image/svg+xml')info.icon=a.href
   if(a.property||a.name)info[a.property||a.name]=a.content
   for(const ref of [a.src,a.href,a.poster]){
    if(!ref||!ref.startsWith('/')||ref.startsWith('//'))continue
    const url=new URL(ref,page)
    const file=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'')
    assert(candidate.includes(file),path+' missing '+file)
   }
   n.childNodes?.forEach(visit)
  }
  visit(parse(html))
  if(!openStudy&&path==='music-box/notes/index.html'){
   assert.equal(info.robots,'noindex')
   assert(!urls.includes(page))
   continue
  }
  assert(urls.includes(page),page)
  assert.equal(info.canonical,page)
  assert.equal(info['og:url'],page)
  assert(info['og:title']&&info['og:description']&&!info.robots?.includes('noindex'),path)
  const image=new URL(info['og:image'])
  assert.equal(info['twitter:card'],'summary_large_image',path)
  assert.equal(info.icon,'/favicon.svg',path)
  if(path.startsWith('essay/results-demand-choices/')){
   assert.equal(image.pathname,'/essay/results-demand-choices/'+(path.endsWith('/en/index.html')?'cover-en.png':'cover.png'))
   assert.equal(info['og:type'],'article')
   assert.equal(info['og:image:width'],'1200')
   assert.equal(info['og:image:height'],'630')
  }
  if(page===host+'/')assert.equal(image.pathname,'/ogp/atrium-2027.png')
  if(/^\/essay\/[^/]+\/$/.test(new URL(page).pathname))assert.equal(image.href,page+'cover.png')
  const png=readFileSync(dir+image.pathname)
  assert.equal(png.readUInt32BE(16),Number(info['og:image:width']),path)
  assert.equal(png.readUInt32BE(20),Number(info['og:image:height']),path)
  assert(image.origin===host&&candidate.includes(image.pathname.slice(1)),path)
 }
 for(const p of candidate){
  let content=readFileSync(dir+'/'+p).toString('latin1')
  if(p==='software/un-motion/vision_wasm_internal.wasm'){
   // The unmodified MediaPipe 0.10.35 npm binary embeds OpenCV build metadata.
   assert.equal(sha(dir+'/'+p),'6a5c64584c2ab61c763b6e204afbdbc7ce1caf7f5216187322bca8df94f646bc')
   content=content.replace(/\/home\/vrabaud\/(?=opencv\/src\/opencv_contrib\/modules|CUDA\/lib64|CUDNN\/lib)/g,'')
  }
  if(/(?:[a-z]:[\\/]Users[\\/]|\/home\/[a-z0-9_.-]+\/|\/mnt\/[a-z]\/|codex:\/\/threads\/)/i.test(content)){
   throw Error(p+' contains a local path')
  }
  if(samples.includes(p)){
   assert.equal(sha(dir+'/'+p),speechHashes[p.split('/').pop()],p)
   continue
  }
  if(media.includes(p)){
   assert(lstatSync(dir+'/'+p).size<90_000_000,p)
   continue
  }
  assert(!/\.(mp4|mp3|wav|flac|ogg|opus|m4a|sqlite|ext4|part|map|rs)$/i.test(p),p)
  if(/\.(html|js|mjs|json|css|sh)$/i.test(p))
   assert(!/(?:file:\/\/\/|[A-Z]:[\\/]Users[\\/]|-----BEGIN [A-Z ]*PRIVATE KEY-----)/i.test(read(dir+'/'+p)),p)
 }
}
function verify(folder){
 const candidateFiles=inventory(folder+'/candidate',candidate)
 const rollback=inventory(folder+'/rollback',baseline)
 assert.deepEqual(rollback,inventory(dist,baseline))
 audit(folder+'/candidate')
 return JSON.stringify({localOnly:true,candidate:candidateFiles,rollback},null,2)+'\n'
}
if(process.argv.includes('--check')){
 assert.equal(verify(root),read(root+'/manifest.json'),'package hash mismatch')
}else{
 if(final)assert(openStudy&&!existsSync(root),'Keep the reviewed candidate intact. Rebuild in an isolated directory.')
 const work=mkdtempSync('.build/phase5-'),stage=work+'/stage',next=work+'/next',dir=next+'/candidate'
 try{
  const before=inventory(dist,baseline)
  execFileSync(process.execPath,['--experimental-wasm-jspi','phase/build.mjs','--candidate',stage,...(final?['--final']:[]),...(withSources?['--sources']:[]),'--streaming'],{stdio:'inherit'})
  if(revision){
   const editions=JSON.parse(read('inputs/editions.json'))
   for(const p of media){
    assert(p.endsWith('.webp'))
    copy('inputs',dir,p)
    assert.equal(sha(dir+'/'+p),editions[p].sha256,p)
   }
  }
  for(const p of baseline)copy(dist,next+'/rollback',p)
  for(const p of [...baseline.filter(keep),...added])copy(stage,dir,p)
  for(const p of special)copy(stage,dir,p)
  for(const p of [...perfectAssets,...agentAssets,...packageAssets,...connectAssets,...screenAssets,...motionAssets,...avatarAssets,...assets,...icons,...makerFiles.filter(p=>!special.includes(p))])copy("inputs",dir,p)
  for(const p of notices)copy('node_modules/unkernel',dir+'/kernel',p)
  for(const p of added.filter(p=>p.startsWith('kernel/')))assert.equal(sha(dir+'/'+p),sha('node_modules/unkernel/dist/'+p.slice(7)),p)
  const map=dir+'/sitemap-0.xml'
  const shelves=[...makerPages,'library','technical','research','colophon',...(openStudy?['music-box/notes']:[])].map(s=>'<url><loc>'+host+'/'+s+'/</loc></url>').join('')
  writeFileSync(map,read(map).replace('</urlset>',shelves+'</urlset>'))
  assert.deepEqual(before,inventory(dist,baseline))
  writeFileSync(next+'/manifest.json',verify(next))
  renameSync(next,root)
 }finally{
  rmSync(work,{recursive:true,force:true})
 }
}
console.log('LOCAL ONLY',candidate.length,'candidate files,',baseline.length,'rollback files,',((openStudy?25:24)+makerPages.length)+' sitemap entries')
