import {extra} from './exhibit.mjs'

import {translations} from './distribution.mjs'
import {guest as buildGuest} from './guest-build.mjs'
import {execFileSync} from 'node:child_process'
import {colophon} from './colophon.mjs'
import {notebook} from './notebook.mjs'
import {terminalScript} from './tty-library.mjs'
import {engrave} from './prelude.mjs'
import {pages,data} from './catalogue.mjs'
import {furnish} from './journal.mjs'
import {collections,shelfNav} from './library.mjs'
import {archive,musicShelf} from './archive.mjs'
import {compile} from './workshop.mjs'
import {readFileSync as read, writeFileSync as write, mkdirSync,cpSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {parse} from 'parse5'
import {book,englishArticle} from './bilingual.mjs'
import {createKernel} from 'unkernel'
import {install} from '../guest.js'
import assert from 'node:assert/strict'

const candidate=process.argv.includes('--candidate')
assert(candidate && process.argv.includes('--final') && process.argv.includes('--streaming'))
const streaming=true, catalogueOnly=false
const out=candidate?process.argv[3]:'.build/phase',host='https://usagi.network'
if(candidate)assert(/^\.build\/phase5-[a-zA-Z0-9]+\/stage$/.test(out))
const text=file=>read(file,'utf8')
const paths=[...text('../../baseline/sitemap-0.xml').matchAll(/<loc>https:\/\/usagi.network([^<]+)<\/loc>/g)].map(m=>m[1])
assert.equal(new Set(paths).size,paths.length)
function inspect(html){
 const info={profiles:[],links:[],images:[],headings:[]}
 const inner=n=>n.value??n.childNodes?.map(inner).join('')??''
 function walk(node){
  const a=Object.fromEntries((node.attrs||[]).map(x=>[x.name,x.value]))
  if(/^h[1-3]$/.test(node.tagName))info.headings.push(inner(node))
  if(node.tagName==='a'&&a.href){
   info.links.push(a.href)
   const classes=a.class?.split(/\s+/)||[]
   if(classes.includes('side-links__item')){
    const icon=node.childNodes.find(c=>c.tagName==='img')?.attrs.find(a=>a.name==='src')?.value
    assert.ok(/^\/icons\/[\w-]+\.svg$/.test(icon)&&existsSync('../../baseline'+icon),a.href)
    info.profiles.push([a.href,a['aria-label'],icon])
   }
  }
  if(node.tagName==='img')info.images.push(a.src)
  if(a.class==='text')info.opening=node.childNodes.filter(c=>c.tagName==='p').map(inner)[0]
  if(a.class==='essay-keywords')info.keywords=inner(node.childNodes.find(c=>c.tagName==='p')).trim()
  if(a.rel==='canonical')info.canonical=a.href
  if(a.property?.startsWith('og:'))info[a.property]=a.content
  if(a.name==='description')info.description=a.content
  if(node.tagName==='title'&&!info.title)info.title=node.childNodes[0]?.value
  if(node.tagName==='body')info.body=createHash('sha256').update(html.slice(html.indexOf('<body'))).digest('hex')
  node.childNodes?.forEach(walk)
 }
 walk(parse(html))
 return info
}
const inventory=Object.fromEntries(paths.map(path=>{
 const page=inspect(text('../../baseline'+path+'index.html'))
 assert.equal(page.canonical,host+path)
 assert(page['og:image']&&page.title)
 assert(pages[path],path+' missing from synced catalogue')
 page.links=pages[path]
 if(path==='/')page.releases=data['latest-activity'].items.filter(t=>t.kind==='release').map(t=>[t.url,t.title])
 return [path,page]
}))
const routes=JSON.parse(text('site/routes.json'))
const tea='/essay/results-demand-choices/'
paths.push(tea)
inventory[tea]={description:routes[tea].description,keywords:'光計算機, 結晶, 時間, 遅延評価'}
mkdirSync(out,{recursive:true})
for(const side of ['back','binding','cover-en','back-en'])cpSync('site'+tea+side+'.png',out+tea+side+'.png')
write('.build/baseline.json',JSON.stringify(inventory,null,2))
cpSync('../../baseline',out,{recursive:true})
for(const file of ['favicon.ico','favicon.svg','apple-touch-icon.png'])cpSync('inputs/'+file,out+'/'+file)
for(const file of ['atrium-2027.png','usagi-network.png'])cpSync('inputs/atrium-2027.png',out+'/ogp/'+file)
inventory['/'].description='Usagiの書庫へようこそ。音楽を聴き、随筆を読み、工房を訪ねる。円窓を回せば、星の軌道があなただけの旋律を紡ぎます。'
for(const [key,records] of Object.entries(data))write(out+'/assets/data/'+key+'.json',JSON.stringify(records))
for(const file of ['kernel','guest.js','wave.svg','style.css','logo.svg','routes.json'])cpSync('site/'+file,out+'/'+file,{recursive:true})
buildGuest('un-essay.rs',out+'/un-essay')
buildGuest('un-music.rs',out+'/un-music',streaming?['--cfg','streaming']:catalogueOnly?['--cfg','catalogue_only']:['--cfg','lossless'])
const featured=true,movies=['hotaru']
mkdirSync(out+'/atrium',{recursive:true})
buildGuest('atrium/machine.rs',out+'/atrium/un-orrery')
for(const f of ['xterm.css','xterm.mjs','addon-fit.mjs','xterm-LICENSE.txt','addon-fit-LICENSE.txt'])cpSync('site/atrium/'+f,out+'/atrium/'+f)
cpSync('atrium',out+'/atrium',{recursive:true,filter:p=>!p.includes('node_modules')&&(!p.includes('.')||/\.(css|js|webp|sh)$/.test(p))})
write(out+'/atrium/console.sh',terminalScript(paths))
cpSync('phase/screening.js',out+'/screening.js')
cpSync('phase/reading.js',out+'/reading.js')
const controls='../../vendor/un-uit/web/controls.css'
cpSync('phase/deck.js',out+'/deck.js')
if(process.argv.includes('--final'))assert(existsSync(controls),'Missing UNUIT Web inputs')
write(out+'/site.css',[existsSync(controls)?['unuit','controls','motion'].map(name=>text(controls.replace('controls.css',name+'.css'))).join('\n'):'',text('phase/site.css'),text('phase/deck.css')].join('\n'))
if(existsSync(controls)){
 write(out+'/atrium/books.css',text(controls)+'\n'+text('atrium/books.css'))
 console.log('UNUIT Web controls:',controls)
}
cpSync('site/atrium/library.webp',out+'/atrium/library.webp')
const art=read('inputs/thumb.webp')
write(out+'/atrium/instrument.css',text('atrium/instrument.css').replace('url(library.png)','url(library.webp)'))
const bodies={'/':''}
await compile(out,routes,inventory)
paths.push(...extra)
archive(out,routes,inventory['/'],movies)
const rooms=path=>['/artwork/','/stream/','/about/'].includes(path)
const workshop=path=>/^\/(software|dictionary|beatsaber)\//.test(path)
const vm=await createKernel({memoryMiB:96})
let prelude
try{
 await install(vm,'un-orrery',read(out+'/atrium/un-orrery'))
 await notebook(vm,out)
 const result=await vm.exec('/tmp/un-orrery',[],{input:new TextEncoder().encode('SCORE 50 79 4\n')})
 const {n,e,turns,points,events}=JSON.parse(result.stdout.split('\0')[0])
 prelude=engrave(events)
 const idle={n,e,turns,points:points.filter((_,i)=>i%Math.max(1,Math.floor(points.length/600))===0).map(p=>p.map(x=>Math.round(x*100)/100))}
 write(out+'/site.js',text('phase/site.js')+'\n;'+text('phase/ring.js')+'\n;window.atriumSite.idle='+JSON.stringify(idle))
 for(const app of ['un-essay','un-music','un-software','un-archive']){
  await install(vm,app,read(out+'/'+app))
  async function run(...args){
   const r=await vm.exec('/tmp/'+app,args)
   assert.equal(r.exitCode,0,r.stderr)
   return r.stdout
  }
  for(const path of (await run('--routes')).trim().split('\n')){
   assert(paths.includes(path)&&Object.hasOwn(routes,path)&&!Object.hasOwn(bodies,path),path)
   const html=await run('--document',path)
   bodies[path]=path==='/music/'?html+musicShelf(featured):html
   assert(bodies[path].includes('<h1'))
  }
 }
}finally{await vm.stop()}
assert.deepEqual(Object.keys(bodies).sort(),paths.sort())

const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const samples={}
for(const path of paths.filter(p=>/^\/essay\/[^/]+\/$/.test(p))){
 let chapter=0
 bodies[path]=bodies[path].replaceAll('<h2>',()=>'<h2 id="chapter-'+(++chapter)+'">')
 const sample=inspect(bodies[path]).opening
 bodies[path]=book(bodies[path],path.split('/')[2])
 samples[path]=[...sample].slice(0,115).join('')+([...sample].length>115?'…':'')
}
const chapters=Object.fromEntries([...text('phase/notebook.html').matchAll(/<section id="([\w-]+)"><b>[^<]+<\/b><h2>([^<]+)<\/h2>/g)].map(([,id,title])=>[id,title]))
assert.equal(Object.keys(chapters).length,6)
const shelves=collections(out,bodies['/essay/'],chapters)
shelves['/colophon/']=colophon(out,existsSync(controls)?controls:null,!candidate||process.argv.includes('--sources'))
for(const [path,page] of Object.entries(shelves)){
 assert(!Object.hasOwn(bodies,path))
 mkdirSync(out+path,{recursive:true})
 bodies[path]=page.body
 routes[path]={title:page.title}
}
const previews=JSON.parse(text('phase/en/previews.json'))
const headData=Object.fromEntries(Object.keys(bodies).map(path=>[path,{
 title:routes[path]?.title||'USAGI.NETWORK　｜　Dr.USAGI',
 description:(shelves[path]||inventory[path]).description,
 sample:samples[path],preview:previews[path],keywords:inventory[path]?.keywords,
 image:inventory[path]?.cover?host+inventory[path].cover:path==='/'||workshop(path)||rooms(path)||shelves[path]?host+'/ogp/atrium-2027.png':host+path+'cover.png'
}]))
write(out+'/site.js',text(out+'/site.js')+'\nwindow.atriumSite.chapters='+JSON.stringify(chapters)+'\nwindow.atriumSite.heads='+JSON.stringify(headData))
if(featured)write(out+'/site.js',text(out+'/site.js')+'\nwindow.atriumSite.editions=true\nwindow.atriumSite.movies='+JSON.stringify(movies))
if(catalogueOnly)write(out+'/site.js',text(out+'/site.js')+'\nwindow.atriumSite.catalogueOnly=true')
write(out+'/workshop.css',text(out+'/workshop.css')+'\n'+text('phase/exhibit.css'))
write(out+'/workshop.js',text(out+'/workshop.js')+'\n'+text('phase/exhibit.js'))
const language=text('phase/language.js').replace('__MESSAGES__',()=>JSON.stringify({...JSON.parse(text('phase/en/interface.json')), ...translations}))
write(out+'/site.js',language+';\n'+text(out+'/site.js'))
write(out+'/site.css',text(out+'/site.css')+'\n'+text('phase/language.css'))
write(out+'/atrium/books.css',text(out+'/atrium/books.css')+'\n'+text('phase/language-paper.css'))
const notes=out+'/music-box/notes/'
write(notes+'index.html',book(text(notes+'index.html'),'notes').replace('<header>','<header><button type="button" class="langKey" data-language lang="en" aria-label="View in English">EN</button>').replace('<script src="notebook.js"','<script src="language.js"></script><script src="notebook.js"'))
write(notes+'language.js',language+';\nlibraryLanguage.start(true)')
write(notes+'notebook.css',text(notes+'notebook.css')+'\n'+text('phase/language.css')+text('phase/language-paper.css'))
const pin=path=>'sha256-'+createHash('sha256').update(read(out+path)).digest('base64')
const integrity={routes:pin('/routes.json')}
for(const name of ['un-essay','un-music','un-archive','un-software','un-orrery']){
 integrity[name]=pin((name==='un-orrery'?'/atrium/':'/')+name)
}
const workerPath='/atrium/worker.js'
write(out+workerPath,text(out+workerPath).replace('const integrity={}','const integrity='+JSON.stringify(integrity)))
const version=path=>createHash('sha256').update(read(out+path)).digest('hex').slice(0,16)
write(out+'/site.js',text(out+'/site.js').replace(workerPath,workerPath+'?v='+version(workerPath)))
const template=await furnish(text('atrium/index.html')
 .replace(/<button id="dial"[^>]*>/,'$&'+prelude)
 .replace('<h1>星を綴る機械</h1>','<div class="machineTitle"><h1>星を綴る機械</h1><a href="/music-box/notes/">研究ノート →<small>開くと演奏を休止</small></a></div>')
 .replace('<option>書庫の小夜曲</option>','<option>書庫の小夜曲</option><option>月影の舟歌</option><option>星のこだま</option>')
 .replaceAll('https://usagi.network/','/')
 .replace('円窓をドラッグして手回し。逆回転もできる。','ペンの軌跡の高低が旋律に響く。円窓をドラッグして手回しでも演奏できる。')
 .replace('<span>歯車を交換</span>', '<span>歯車を選んで旋律を変える</span>')
 .replace('ドラッグで手回し</span>', '軌跡から自動作曲</span>')
 .replaceAll('href="#/','href="/')
 .replace(/(src|href)="([\w-]+\.(?:js|css))"/g,'$1="/atrium/$2"')
 .replace('<script src="/atrium/clock.js">','<script src="/site.js"></script><script src="/atrium/clock.js">')
 .replace('<script src="/atrium/books.js"></script>','$&<script src="/reading.js"></script>')
 .replace('<script src="/atrium/play.js"></script>','$&<script src="/deck.js"></script>')
 .replace('</head>','<link rel="stylesheet" href="/site.css"></head>')
 .replace('<body><main>','<body><main id="hall">')
 .replace('<div id="pages">',shelfNav()+'<div id="spaceError" hidden role="status"><span></span> <button>ページを再読み込み</button></div>$&')
 .replace('<img src="library.png"', '<img style="background:center/cover url(data:image/webp;base64,'+art.toString('base64')+')" width="1774" height="887" src="/atrium/library.webp"')
,inventory['/'],bodies,routes,out)
// Keep the static document usable if either download fails. The classic
// scripts share global lexical bindings and must start together, in order.
const scripts=[...template.matchAll(/<script src="(\/(?:atrium\/)?[\w-]+\.js)"><\/script>/g)]
assert.equal(scripts.shift()[1],'/site.js')
const tags=scripts.map(m=>m[0]).join('')
assert(template.includes(tags))
write(out+'/atrium/runtime.js',scripts.map(m=>streaming&&m[1]==='/atrium/music.js'?text('phase/soundcloud.js')+'\n'+text(out+m[1]):text(out+m[1])).join('\n;\n')+"\n;libraryLanguage.start();document.documentElement.classList.add('interactive')")
const runtime='/atrium/runtime.js?v='+version('/atrium/runtime.js')
const shell=template.replace('</head>','<link rel="preload" as="script" href="'+runtime+'"></head>')
 .replace(tags,`<div role="status" id="simple" hidden>簡易表示で開いています。 <button onclick="location.reload()">再読み込み</button></div>
<script>
if(window.atriumSite){
 const runtime=document.createElement('script')
 runtime.src="${runtime}"
 runtime.onerror=showSimple
 document.body.append(runtime)
}else showSimple()
function showSimple(){
 document.documentElement.classList.remove('preparing')
 const banner=$('#simple')
 document.body.prepend(banner)
 banner.hidden=false
}
</script>`)
for(const [path,body] of Object.entries(bodies)){
 const page=shelves[path]||inventory[path],title=path==='/'?'USAGI.NETWORK　｜　Dr.USAGI':routes[path].title+'　｜　USAGI.NETWORK'
 const image=headData[path].image
 if(body&&!workshop(path)&&!rooms(path)&&!shelves[path])cpSync('site'+path+'cover.png',out+path+'cover.png')
 const png=read(existsSync(out+new URL(image).pathname)?out+new URL(image).pathname:'inputs'+new URL(image).pathname)
 const meta='<meta name="twitter:card" content="summary_large_image"><meta property="og:image:width" content="'+png.readUInt32BE(16)+'"><meta property="og:image:height" content="'+png.readUInt32BE(20)+'"><title>'+esc(title)+'</title><link rel="canonical" href="'+host+path+'"><meta name="description" content="'+esc(page.description)+'">'+
  Object.entries({'og:title':title,'og:url':host+path,'og:image':image,'og:type':path.startsWith('/essay/')&&body.includes('<article')?'article':'website','og:description':page.description,'og:site_name':'USAGI.NETWORK'}).map(([k,v])=>'<meta property="'+k+'" content="'+esc(v)+'">').join('')
 let html=shell.replace(/<title>.*?<\/title>/,()=>meta)
 // The small, inert shelf is generated from the same source as the direct URL.
 if(path==='/')html=html.replace('<body>',()=>'<body><template id="shelfStart"><style id="libraryStyle">'+text(out+'/library.css')+'</style><div id="content">'+bodies['/library/']+'</div></template>')
 if(body){
  html=html.replace('<body><main id="hall">',()=>'<body class="direct"><div id="document"><header><a href="/">← 書庫へ</a>　<a href="/essay/">Essay</a>　<a href="/music/">Music</a></header><div id="content">'+body+'</div></div><main id="hall" hidden>')
   .replace('src="/atrium/library.webp"','data-src="/atrium/library.webp"')
 }
 if((shelves[path]&&path!=='/colophon/')||path==='/essay/')html=html.replace('<div id="content">',shelfNav(path)+'$&')
 if(shelves[path])html=html.replace('id="document"','id="plain"').replace('</head>','<link rel="stylesheet" href="/'+(path==='/colophon/'?'colophon':'library')+'.css"></head>')
 if(rooms(path))html=html.replace('id="document"','id="plain"').replace('</head>','<link rel="stylesheet" href="/rooms.css"></head>')
 if(workshop(path)){
  const app=body.match(/class="immersive" data-id="([a-z-]+)"/)?.[1]
  if(app&&['un-packagemanager','un-agent-link','un-avatar','un-motion','un-connect','un-virtual-eye-tracker','un-denoise','un-vrc-perfectsync'].includes(app)&&!path.includes('un-virtual-avatar-connect')){
   const base='/software/'+app+'/'
   if(path.endsWith('/en/'))html=html.replace('<html lang="ja"','<html lang="en"').replace('← 書庫へ','← Home')
   html=html.replace('</head>','<link rel="alternate" hreflang="ja" href="'+host+base+'"><link rel="alternate" hreflang="en" href="'+host+base+'en/"></head>')
  }
  const preload=app?'<link rel="preload" as="style" href="/software/'+app+'/'+(app==='usagi-avatar-maker'?'maker':'style')+'.css">':''
  html=html.replace('id="document"','id="plain"').replace('</head>',preload+`<link rel="stylesheet" href="/workshop.css">
<style>body.direct{background:#101328}html.preparing body.direct #plain{visibility:hidden}#plain img{max-width:100%;height:auto}</style>
<script>document.documentElement.classList.add('preparing');setTimeout(()=>document.documentElement.classList.remove('preparing'),3000)</script></head>`)
 }
 html=html.replace(/<script src="(\/(?:atrium\/)?[\w-]+\.js)"/g,(_,src)=>'<script src="'+src+'?v='+version(src)+'"')
 if(path===tea){
  const url=host+path
  const links='<link rel="alternate" hreflang="ja" href="'+url+'"><link rel="alternate" hreflang="en" href="'+url+'en/">'
  html=html.replace('</head>',links+'<meta property="og:locale" content="ja_JP"></head>')
  const enTitle=previews[path].title+'　｜　USAGI.NETWORK'
  const desc='I’d like a good cup of tea tomorrow morning. A thought experiment on optical computers and a universe without time.'
  const head=meta.replaceAll(esc(title),esc(enTitle)).replaceAll(esc(page.description),esc(desc))
   .replaceAll(url+'"',url+'en/"').replace(image,url+'cover-en.png')
  const en=html.replace(meta,head).replace('lang="ja"','lang="en"').replace('content="ja_JP"','content="en_US"')
   .replace('← 書庫へ','← Home').replace(body,()=>englishArticle(body,path))
  mkdirSync(out+path+'en',{recursive:true})
  write(out+path+'en/index.html',en)
 }
 write(out+path+'index.html',html)
 assert.equal(inspect(html).canonical,host+path)
 assert(existsSync(out+new URL(image).pathname)||existsSync('inputs'+new URL(image).pathname),image)
}
console.log('baseline',paths.length,'ELF documents',paths.length-1,'+ Home +',Object.keys(shelves).length,'library and colophon views')
