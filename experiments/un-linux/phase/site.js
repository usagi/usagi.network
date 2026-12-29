// Phase preview. Public documents are always reachable without a running guest.
window.atriumSite=(()=>{
 const rooms=path=>['/artwork/','/stream/','/about/'].includes(path)
 const shelves=$('#reader .shelfNav')
 const collection=path=>[...shelves.children].find(a=>a.pathname===path)
 const stacks=path=>path!=='/essay/'&&!!collection(path)
 const imprint=path=>path==='/colophon/'
 const space=path=>imprint(path)||stacks(path)||rooms(path)||/^\/(software|dictionary|beatsaber)\//.test(path)
 const label=path=>imprint(path)?'書庫の奥付':collection(path)?.textContent||({'/artwork/':'画廊','/stream/':'映写室','/about/':'執務室'}[path]||'工房')
 let bench,pendingSpace
 const spaceError=$('#spaceError')
 function failedSpace(path,err){
  console.warn(err)
  if(path!==location.pathname)return
  spaceError.hidden=false
  spaceError.firstElementChild.textContent=label(path)+'の表示や操作の一部を読み込めませんでした。'
 }
 spaceError.querySelector('button').onclick=()=>location.reload()
 function startSpace(){
  const path=location.pathname
  const module=imprint(path)?'colophon':stacks(path)?'library':rooms(location.pathname)?'rooms':'workshop'
  if(!sheet.getElementById(module+'Style')){
   const embedded=module==='library'&&$('#shelfStart')?.content.querySelector('style')
   if(embedded){sheet.append(embedded);return Promise.resolve()}
   const css=document.createElement('link')
   css.onerror=()=>{css.remove();failedSpace(path,'Missing '+module+'.css')}
   css.rel='stylesheet';css.href='/'+module+'.css';css.id=module+'Style';sheet.append(css)
  }
  if(module==='colophon'||module==='library')return Promise.resolve()
  const style=sheet.getElementById(module+'Style')
  const loaded=style.sheet?Promise.resolve():new Promise(resolve=>{
   style.addEventListener('load',resolve,{once:true})
   style.addEventListener('error',resolve,{once:true})
  })
  return Promise.all([import('/'+module+'.js'),loaded]).then(([code])=>code)
 }
 function mount(data){
  if(imprint(location.pathname)){
   paper.className='imprintHost'
   const css=sheet.getElementById('colophonStyle')
   const position=()=>{if(reader.open&&imprint(loadedPath))placeReader()}
   if(css&&!css.sheet)css.addEventListener('load',position,{once:true})
   position()
   return
  }
  if(stacks(location.pathname)){
   paper.className='stacksHost'
   placeReader()
   return
  }
  paper.className=rooms(location.pathname)?'rooms':'workshop'
  const path=location.pathname
  const expected=requestNumber
  paper.style.visibility='hidden'
  const show=()=>{if(expected===requestNumber)paper.style.removeProperty('visibility')}
  pendingSpace.then(module=>{
   if(expected!==requestNumber)return
   if(!reader.open||path!==loadedPath||bench)return
   bench=module.mount(paper,reader,worker,go)
   const finish=reveal
   return Promise.resolve(bench.ready).then(()=>{
    if(path!==loadedPath||!reader.open||expected!==requestNumber)return
    placeReader()
    show()
    finish?.()
   })
  }).catch(err=>{show();failedSpace(path,err)})
 }
 function select(){
  if(imprint(loadedPath)){
   for(const a of paper.querySelectorAll('.foil nav a')){
    if(a.hash===location.hash||(a.hash==='#rights'&&['#writing','#records','#samples','#pictures','#programs','#bgm'].includes(location.hash)))a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
   }
  }
  bench?.select()
  if(location.pathname==='/software/'&&location.hash){
   const product='/software/'+location.hash.slice(1)+'/'
   if(Object.hasOwn(site.heads,product))rememberShelf(product)
  }
 }
 $('#library').addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!window.atriumSite?.deck||!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.origin!==location.origin||(!space(a.pathname)&&!a.matches(".newWork")))return
  e.preventDefault()
  go(a.pathname+a.hash)
 })
 const atlas=$('#directory')
 const journal=$('#journal')
 const feedURL=journal.querySelector('.feedURL')
 if(feedURL){
  const url=journal.querySelector('.feedLink').href
  feedURL.value=url
  feedURL.onclick=()=>feedURL.select()
  journal.querySelector('.feedCopy').onclick=async()=>{
   const status=journal.querySelector('.feedStatus')
   try{
    await navigator.clipboard.writeText(url)
    status.textContent='購読用のURLをコピーしました。'
   }catch{
    feedURL.focus()
    feedURL.select()
    status.textContent='選択したURLを手動でコピーしてください。'
   }
  }
 }
 const destinations=[...atlas.querySelectorAll('nav a')]
 function point(link){
  atlas.style.setProperty('--bearing',destinations.indexOf(link)*360/destinations.length+'deg')
 }
 for(const link of destinations){
  link.onfocus=link.onpointerenter=()=>point(link)
 }
 const roomsNav=atlas.querySelector('nav')
 function resetNeedle(){
  const target=roomsNav.querySelector(':focus-visible')||roomsNav.querySelector('[aria-current]')
  if(target)point(target)
 }
 roomsNav.onpointerleave=resetNeedle
 atlas.addEventListener('focusin',e=>{if(!roomsNav.contains(e.target))resetNeedle()})
 for(const key of document.querySelectorAll('.atlasKey'))key.onclick=()=>{
  const here=location.pathname==='/'?
   (!instrument.hidden?'/#music-box':journal.contains(key)?'/#journal':'/'):
   '/'+location.pathname.split('/')[1]+'/'
  for(const link of destinations){
   const active=link.getAttribute('href')===here
   if(active){link.setAttribute('aria-current','page');point(link)}
   else link.removeAttribute('aria-current')
  }
  atlas.showModal()
  atlas.scrollTop=0
 }
 atlas.querySelector('button[autofocus]').onclick=()=>atlas.close()
 atlas.onkeydown=e=>{
  e.stopPropagation()
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  const i=destinations.indexOf(e.target)
  if(i<0)return
  // Two columns in both the illustrated and compact catalogues.
  const next={ArrowUp:i-2,ArrowDown:i+2,ArrowLeft:i-i%2,ArrowRight:i-i%2+1,
   Home:0,End:destinations.length-1}[e.key]
  if(!Number.isInteger(next))return
  e.preventDefault()
  destinations[next]?.focus()
 }
 atlas.onclick=e=>{
  if(e.target!==atlas)return
  const r=atlas.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)atlas.close()
 }
 function follow(e){
  if(!window.atriumSite?.deck)return
  const a=e.target.closest('a')
  if(!a||a.target==='_blank'||a.hasAttribute('download')||a.origin!==location.origin||a.pathname===notes||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(atlas.open)atlas.close()
  if(a.pathname!=='/'&&a.pathname===location.pathname&&!a.hash&&!location.hash&&!history.state?.privatePath)return
  go(a.pathname+a.hash)
 }
 for(const region of [journal,atlas,shelves,$('.wayfinding')])region.addEventListener('click',follow)
 // Only public catalogue paths are hints. The guest owns positions and private works.
 const trailKey='atrium.publicBookmarks.v1'
 const shortcut=$('#returnBook')
 shortcut.addEventListener('click',follow)
 const notes='/music-box/notes/',recent=$('#returnRoom'),recentKey='atrium.lastShelf.v1'
 recent.addEventListener('click',follow)
 let lastShelf
 function rememberShelf(path){
  if(!path)return
  lastShelf=path
  try{localStorage.setItem(recentKey,path);lastShelf=null}catch{/* available for this visit */}
 }
 function revisit({chapters,heads}){
  let path=lastShelf
  try{path??=localStorage.getItem(recentKey)}catch{}
  recent.hidden=true
  if(!shortcut.hidden||!path)return
  const [base,part]=path.split('#')
  const chapter=base===notes&&Object.hasOwn(chapters,part)?chapters[part]:null
  let title
  if(base===notes){
   path=notes+(chapter?'#'+part:'')
   title=chapter||'なぜ、星は歌わないのか。'
  }else if(path==='/#music-box')title='星を綴る機械'
  else if(path==='/music/')title='音盤室'
  else if(/^\/software\/[\w-]+\/$/.test(path)&&Object.hasOwn(heads,path))title=heads[path].title
  if(!title)return
  recent.href=path
  recent.querySelector('span').textContent=base===notes?'研究ノート'+(chapter?'の続き':''):path.startsWith('/software/')?'前回開いた製品':'前回の部屋へ'
  recent.querySelector('b').textContent=title
  recent.hidden=false
 }
 // The listening study is a standalone document. Keep the actual return position
 // in the current history entry, never in the public shortcut or the study URL.
 document.addEventListener('click',e=>{
  const a=e.composedPath()[0].closest?.('a')
  if(!a||a.origin!==location.origin||a.pathname!==notes||a.target==='_blank'||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!window.atriumSite.deck)return
  if(atlas.open)atlas.close()
  const held=musicActive&&recording.dataset.id?'disc':playing||sessionHeld?'sky':null
  const from=reader.open?(loadedPath==='/music/'?'音盤室':collection(loadedPath)?.textContent||'元の部屋'):
   !instrument.hidden?'円窓':journal.contains(a)?'日誌':'書庫'
  const paused=playing||!recording.paused
  site.deck.intent()
  if(playing)stop()
  // A newly selected mechanism can still be computing its first score.
  const circle=from==='円窓'&&sessionTouched
  const draft=circle?{...(stellar?{orbit:systemId}:{gear}),pen:$('#radius').value,scale:$('#scale').selectedIndex,
   v:$('#velocity').value,axis:$('#angle').value,style:$('#style').selectedIndex,bpm:speed,voices:voices.map(Number).join('')}:null
  savePlace(held,circle?{state:sessionState(),draft}:null)
  if(held==='sky')saveSession()
  if(!recording.paused||musicPending||preparing){recording.pause();musicCommand('PAUSE')}
  if(held==='disc')checkpoint()
  site.deck.changed()
  try{sessionStorage.setItem('atrium.studyTrip',JSON.stringify({from,paused,held,skyStyle:from==='円窓'&&!$('#style').hidden?$('#style').selectedIndex:null,time:Date.now()}))}catch{}
 })
 let sessionTrail=[]
 function showTrail(marks,latest){
  // Storage events can arrive before reader.js creates its global site binding.
  const catalogue=window.atriumSite
  let paths=sessionTrail,raw,legacy=false
  try{
   raw=localStorage.getItem(trailKey)
   legacy=raw===null&&!marks&&!!localStorage.getItem('atrium.used.books')
   const stored=JSON.parse(raw||'[]')
   if(Array.isArray(stored))paths=stored
  }catch{/* optional cache */}
  if(marks)paths=[latest,...paths,...Object.keys(marks)].filter(path=>Object.hasOwn(marks,path))
  paths=[...new Set(paths)].filter(path=>typeof path==='string'&&/^\/essay\/[^/]+\/$/.test(path)&&Object.hasOwn(catalogue.heads,path))
  sessionTrail=paths
  if(marks)try{
   const next=JSON.stringify(paths)
   if(next!==raw&&(paths.length||raw!==null||used('books')))localStorage.setItem(trailKey,next)
  }catch{/* the current visit still works */}
  shortcut.hidden=!paths.length&&!legacy
  revisit(catalogue)
  shortcut.querySelector('span').textContent=legacy?'随筆集':'栞から読む'
  if(legacy){
   shortcut.href='/essay/'
   shortcut.querySelector('b').textContent='書棚で栞を探す'
   return
  }
  if(!paths.length){
   shortcut.removeAttribute('href')
   shortcut.querySelector('b').textContent=''
   return
  }
  shortcut.href=paths[0]
  shortcut.querySelector('b').textContent=catalogue.heads[paths[0]].title
 }
 window.addEventListener('storage',e=>{if(e.key===trailKey||e.key===recentKey||e.key===null)showTrail()})
 window.addEventListener('pageshow',e=>{if(e.persisted)showTrail()})
 const initial=location.pathname,content=$('#content')
 const docs=new Map()
 function metadata(path){
  const entry=site.heads[path]
  const url='https://usagi.network'+path
  document.title=entry.title+(path==='/'?'':'　｜　USAGI.NETWORK')
  $('link[rel=canonical]').href=url
  $('meta[name=description]').content=entry.description
  for(const [k,value] of Object.entries({title:document.title,description:entry.description,url,image:entry.image,type:path.startsWith('/essay/')&&path!=='/essay/'?'article':'website'}))
   document.querySelector('meta[property="og:'+k+'"]').content=value
 }
 const prefs=new Set()
 let machineRequested=false,restoreMusic=false,task,guest
 function remember(key){
  prefs.add(key)
  try{localStorage.setItem('atrium.used.'+key,'1')}catch{/* session only */}
 }
 function used(key){
  try{return prefs.has(key)||!!localStorage.getItem('atrium.used.'+key)}catch{return true}
 }
 // Earlier Atrium builds wrote only the disk. Probe before this page can
 // create one. A missing hint must never hide an existing shelf.
 const previousHome=(async()=>{
  try{
   if(!globalThis.indexedDB)return false
   return (await indexedDB.databases()).some(d=>d.name==='kwdisk:atrium-home-v1')
  }catch{return true}
 })()
 let workshopReady=false
 const roomRequests=new Map()
 function workshopDocument(path,id){
  return new Promise(resolve=>{
   const finish=reply=>{
    roomRequests.delete(id)
    clearTimeout(timer)
    if(reply?.error)console.warn('un-software',reply.error)
    resolve(reply?.path===path?reply.html:null)
   }
   const timer=setTimeout(finish,130)
   roomRequests.set(id,finish)
   worker.postMessage({exhibition:id,path})
  })
 }
 function failedRequest(d,error){
  if(d.exhibition)return roomRequests.get(d.exhibition)?.({error})
  const reply={...d,error}
  if(d.lookup){if(rooms(location.pathname)===!!d.archiveIndex)bench?.result?.(reply)}
  else worker.onmessage({data:reply})
 }
 const pending=new Set()
 const worker={
  postMessage(data){
   if(!guest){
    try{
     if(!globalThis.Worker||!globalThis.WebAssembly)throw Error('この環境では UN/Linux を起動できません。')
     guest=new Worker('/atrium/worker.js',{type:'module'})
    }catch(e){
     queueMicrotask(()=>failedRequest(data,e.message))
     return
    }
    guest.onmessage=e=>{
     const r=e.data
     for(const d of pending){
      if(d.lookup&&d.archiveIndex!==r.archiveIndex)continue
      if(['exhibition','lookup','warm','transport','archive','bookmark','machine','playback','reader','id'].some(k=>d[k]!=null&&d[k]===r[k])){
       pending.delete(d)
       break
      }
     }
     if(r.exhibition){roomRequests.get(r.exhibition)?.(r);return}
     if(!r.error){
      if(r.bookmark||r.archive==='BIND')remember('books')
      if(r.playback==='CHECKPOINT'||r.archive==='PRESS')remember('music')
     }
     if(r.transport===transportId)busy('')
     if(r.lookup){if(rooms(location.pathname)===!!r.archiveIndex)bench?.result?.(r);return}
     if(r.warm){
      if(r.warm==='workshop')workshopReady=!r.error
      if(r.error)console.warn(r.error)
      else performance.mark('guest-ready')
      return
     }
     worker.onmessage(e)
    }
    guest.onerror=e=>{
     workshopReady=false
     guest.terminate()
     guest=null
     const failed=[...pending]
     pending.clear()
     busy('')
     for(const d of failed)failedRequest(d,e.message||'UN/Linux を開始できません')
    }
   }
   if(data.transport)busy('音盤を準備しています…')
   pending.add(data)
   guest.postMessage(data)
  }
 }
 function busy(text){
  const el=$('#readerNote')
  el.textContent=text
  el.hidden=!text
 }
 // Keep the original, playable dial in view. Its hit testing uses the
 // transformed bounds, so there is no second clock, canvas or gesture layer.
 const scene=document.querySelector('#hall figure')
 const controls=document.querySelector('#instrument')
 // Match the actual container layout even with a classic scrollbar.
 const pinned=()=>!controls.hidden&&getComputedStyle(scene).position==='sticky'
 const dialHeight=()=>innerHeight*.22
 function frameDial(){
  if(!pinned())return
  const top=controls.getBoundingClientRect().top
  const height=scene.offsetHeight
  if(!height)return
  // The dial occupies 8–54% of the illustration. Crop the desk first,
  // then reduce the window only as the controls approach its lower rim.
  const rim=Math.min(height*.52,dialHeight())
  const zoom=Math.min(1,Math.max(rim,top-12)/(height*.52))
  const lift=Math.min(Math.max(0,scrollY),height*.045*zoom)
  const edge=Math.min(height,(Math.max(rim+12,top)+lift)/zoom)
  // Sticky positioning stops at the section edge before scaling on
  // landscape screens where the original illustration exceeds the viewport.
  const correction=Math.max(0,height-scene.parentElement.getBoundingClientRect().bottom)
  scene.parentElement.style.setProperty('--band',rim+12+'px')
  scene.style.setProperty('--zoom',zoom)
  scene.style.setProperty('--offset',correction-lift+'px')
  scene.style.setProperty('--edge',edge+'px')
 }
 window.addEventListener('scroll',frameDial,{passive:true})
 window.addEventListener('resize',frameDial)
 new ResizeObserver(frameDial).observe(controls)
 controls.addEventListener('focusin',e=>{
  if(!pinned()||!e.target.matches(':focus-visible'))return
  const top=e.target.getBoundingClientRect().top
  if(top<dialHeight()+12)e.target.scrollIntoView({block:'center',behavior:'instant'})
  // Keyboard navigation may already have moved the viewport before focusin.
  frameDial()
 })
 scene.addEventListener('focusin',e=>{
  if(pinned()&&e.target.id!=='dial'&&e.target.matches(':focus-visible'))
   window.scrollTo({top:0,behavior:'instant'})
 })
 function machine(){
  if(machineRequested||job||['gear','orbit','pen','scale','v','axis','style','voices','bpm'].some(k=>query.has(k)))return
  machineRequested=true
  worker.postMessage({machine:'RESTORE'})
 }
 function restoreDisc(){
  if(restoreMusic||transportId)return
  restoreMusic=true
  worker.postMessage({playback:'RESTORE'})
 }
 function hash(){if(location.pathname==='/music/')return '#/music/'
  return '#'+(history.state?.privatePath||location.pathname)+location.hash}
 history.scrollRestoration='manual'
 function savePlace(studyAudio=null,studyInstrument=null){
  const journalY=location.pathname==='/'&&!library.hidden&&scrollY>=journal.offsetTop-1?scrollY-journal.offsetTop:null
  history.replaceState({...history.state,studyAudio,studyInstrument,bench:bench?.snapshot(),scroll:reader.scrollTop,hallY:scrollY,journalY},'')
 }
 let reveal
 window.addEventListener('librarylanguage',()=>{
  const m=location.pathname.match(/^(\/software\/un-(?:avatar|motion|connect|virtual-eye-tracker|vrc-perfectsync|denoise)\/)(?:en\/)?$/)
  if(!m||loadedPath!==location.pathname)return
  const url=new URL(location.href)
  url.pathname=m[1]+(window.libraryLanguage.isEnglish()?'en/':'')
  history.replaceState(history.state,'',url)
  loadedPath=url.pathname
 })
 function go(value,{showProduct=false}={}){
  const path=value.replace(/^#/,'')
  const privatePath=path.startsWith('/essay/private-')?path.split('#')[0]:null
  savePlace()
  history.pushState({showProduct,fromSpace:space(location.pathname)?label(location.pathname):null,fromEssay:location.pathname.startsWith('/essay/'),privatePath},'',privatePath?'/essay/'+path.slice(privatePath.length):path)
  turn()
 }
 let turnId=0
 function turn(){
  const id=++turnId
  reveal?.()
  if(loadedPath.startsWith('/software/')&&location.pathname.startsWith('/software/')&&loadedPath!==location.pathname&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   document.startViewTransition(()=>new Promise(resolve=>{
    if(id!==turnId)return resolve()
    const timer=setTimeout(resolve,320)
    reveal=()=>{clearTimeout(timer);resolve();reveal=null}
    restore()
   }))
  }else restore()
 }
 function navigate(){
  paper.style.removeProperty('visibility')
  document.documentElement.classList.remove('preparing')
  spaceError.hidden=true
  const libraryStyle=sheet.getElementById('libraryStyle')
  if(libraryStyle)libraryStyle.disabled=!stacks(location.pathname)
  shelves.hidden=!collection(location.pathname)
  for(const a of shelves.children){
   if(a.pathname===location.pathname)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
  }
  if(location.pathname!=='/music/'&&location.pathname!=='/')sheet.querySelector('.publicDiscs')?.remove()
  if(space(loadedPath)&&location.pathname!==loadedPath){
   bench?.close();bench=null;loadedPath=''
  }
  pendingSpace=space(location.pathname)?startSpace():null
  pendingSpace?.catch(()=>{}) // mount reports failures only for the active document.
  if(atlas.open)atlas.close()
  document.body.classList.remove('direct')
  $('#hall').hidden=false
  task?.abort()
  busy('')
  if(location.pathname==='/'){
   showTrail()
   const image=$('#hall figure img')
   if(!image.hasAttribute('src'))image.src=image.dataset.src
   metadata('/')
   requestAnimationFrame(()=>{
    if(location.pathname!=='/')return
    if(history.state?.journalY!=null)scrollTo(0,journal.offsetTop+history.state.journalY)
    else if(history.state?.hallY!=null)scrollTo(0,history.state.hallY)
    else if(location.hash==='#journal'){
     journal.focus({preventScroll:true})
     journal.scrollIntoView()
    }else scrollTo(0,0)
   })
  }
 }
 function current(id){return reader.open&&requestNumber===id}
 async function read(path,id){
  const music=path==='/music/'
  if(music&&!guest)worker.postMessage({warm:true})
  if(path.startsWith('/essay/private-')){
   worker.postMessage({reader:id,path})
   return
  }
  if(path.startsWith('/software/')&&!workshopReady&&![...pending].some(d=>d.warm==='workshop'))worker.postMessage({warm:'workshop'})
  if(!docs.has(path)){
   try{
    const shelf=path==='/library/'&&$('#shelfStart')?.content
    let doc=shelf||document
    if(!shelf&&(path!==initial||!content)){
     const craft=path.startsWith('/software/')
     const html=craft&&workshopReady?await workshopDocument(path,id):null

     if(!current(id))return
     if(html){
      doc=new DOMParser().parseFromString('<div id="content">'+html+'</div>','text/html')
     }else{
     const request=task=new AbortController()
     const deadline=setTimeout(()=>request.abort(new Error('読み込みが時間内に完了しませんでした。')),20000)
     try{
      const res=await fetch(path,{signal:request.signal})
      if(!res.ok)throw Error('HTTP '+res.status)
      doc=new DOMParser().parseFromString(await res.text(),'text/html')
     }finally{clearTimeout(deadline)}
     }
    }
    if(!current(id))return
    const body=doc.querySelector('#content')
    if(!body)throw Error('本文がありません')
    docs.set(path,{title:site.heads[path].title,template:body.cloneNode(true),body})
   }catch(e){
    if(e.name!=='AbortError'&&current(id))displayPage({reader:id,error:e instanceof TypeError?'通信状態を確認して再度お試しください。':e.message})
    return
   }
  }
  const page=docs.get(path)
  if(music)rememberShelf(path)
  if(path.startsWith('/software/')&&path!=='/software/')rememberShelf(path)
  displayPage({reader:id,content:page.body||page.template.cloneNode(true),title:page.title,marks:savedMarks,markError})
  page.body=null
  if(space(path))return
  const restore=used(music?'music':'books')||await previousHome
  if(!restore||!current(id))return
  if(music)restoreDisc()
  worker.postMessage({reader:id,path,legacy:music?undefined:legacyMarks()})
 }
 function receive(data){
  if(!current(data.reader))return
  if(!loadedPath)return displayPage(data)
  if(data.error){
   $('#homeError').hidden=false
   $('#homeError').textContent='保存内容を開けません。'+data.error
   return
  }
  const path=loadedPath
  if((path==='/essay/'&&data.html.includes('row private'))||(path==='/music/'&&data.html.includes('personal'))){
   const top=reader.scrollTop
   displayPage(data)
   if(top>0)reader.scrollTop=top
   return
  }
  if(!data.marks&&!data.markError)return
  savedMarks=data.marks
  if(savedMarks&&!data.markError)showTrail(savedMarks)
  markError=data.markError
  $('#homeError').hidden=!markError
  $('#homeError').textContent=markError?'栞は利用できません。'+markError:''
  if(path==='/essay/')markShelf()
  else{
   syncMark()
   if(readMark(path)&&!location.hash&&history.state?.scroll==null&&reader.scrollTop===0&&!pendingEdit&&!$('#narrator').classList.contains('active'))resumeMark()
  }
 }
 // Opt-in experiment on a disposable profile. Music already warms on entry.
 if(new URLSearchParams(location.search).get('warm')==='1')
  window.addEventListener('load',()=>worker.postMessage({warm:true}),{once:true})
 return {showTrail,rememberShelf,worker,restoreDisc,hash,go,turn,navigate,read,receive,machine,metadata,space,stacks,imprint,label,mount,select,discs:()=>docs.get('/music/')?.template.querySelector('.publicDiscs')?.cloneNode(true)}
})()
