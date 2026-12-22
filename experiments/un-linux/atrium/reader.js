const site=window.atriumSite
const pageHash=()=>site?site.hash():location.hash
const reader=$('#reader'),sheet=$('#pages').attachShadow({mode:'open'})
sheet.innerHTML=`<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/atrium/books.css">
<style>
:host{--ink:#fff4e4;--accent:#ffcf73;--sub:#c3b7da;--line:#ffffff25}
main:focus-visible{outline:none}
.cover h1{font-family:Georgia,serif;font-weight:400;letter-spacing:-.04em}
article{padding-bottom:4em}
article a{scroll-margin-top:10px}
</style><link rel="stylesheet" href="/atrium/gramophone.css"><main tabindex="-1"></main>`
const paper=sheet.querySelector('main')
const readerStyles=Promise.all([...sheet.querySelectorAll('link')].map(link=>
 link.sheet||new Promise(done=>{link.onload=link.onerror=done})
))
let requestNumber=0,loadedPath=''
function syncReadingSound(){
 $('#readingCapture').hidden=musicActive
 $('#readingSound').hidden=libraryPlay.hidden
 const label=musicActive&&recording.paused?'▶　再開':libraryPlay.textContent
 const button=$('#readingPlay')
 if(button.ariaLabel!==label){
  button.ariaLabel=label
  const detail=document.createElement('span')
  detail.textContent=label.slice(1)
  button.replaceChildren(label[0]||'',detail)
 }
 const level=$('#readingVolume')
 level.value=musicActive?Math.round(recordLevel*100):$('#volume').value
 slider(level)
}
$('#readingPlay').onclick=()=>libraryPlay.click()
$('#readingVolume').oninput=e=>{
 if(musicActive){setRecordLevel(e.target.value/100);slider(e.target);return}
 $('#volume').value=e.target.value
 $('#volume').dispatchEvent(new Event('input'))
 slider(e.target)
}
function turnPage(hash){
 if(site)return site.go(hash)
 history.replaceState({...history.state,scroll:reader.scrollTop},'')
 history.pushState({fromEssay:pageHash().startsWith('#/essay/')},'',hash)
 restore()
}
$('#shelf').onclick=()=>{
 const link=site?.imprint(location.pathname)?$('#library .atlasKey'):site?.space(location.pathname)&&!site.stacks(location.pathname)?($('#library a[href="'+location.pathname+'"]')||$('#library a[href="/software/"]')):pageHash()==='#/music/'?$('#music'):$('#essays')
 turnPage(site?'/':location.pathname)
 link.focus({preventScroll:true})
}
$('#otherShelf').onclick=()=>{
 if(pageHash()==='#/music/'&&(history.state?.fromEssay||history.state?.fromSpace))history.back()
 else turnPage(pageHash()==='#/music/'?(site?'#/library/':'#/essay/'):'#/music/')
}
// The reader represents a URL. Only transient controls should dismiss on Esc.
reader.oncancel=e=>e.preventDefault()
reader.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.isComposing||e.defaultPrevented||e.composedPath().find(el=>el instanceof HTMLDialogElement)!==reader)return
 e.preventDefault()
})
$('#music').onclick=$('#essays').onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 turnPage(site?'#'+e.currentTarget.pathname:e.currentTarget.hash)
}
sheet.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 if(a.hasAttribute('download')||a.target==='_blank')return
 if(site&&a.origin===location.origin&&a.pathname==='/colophon/'&&loadedPath==='/music/'){
  e.preventDefault()
  site.go(a.pathname+a.hash)
  return
 }
 if((site?.stacks(loadedPath)||site?.imprint(loadedPath))&&a.origin===location.origin&&a.pathname!=='/music-box/notes/'){
  e.preventDefault()
  site.go(a.pathname+a.hash)
  return
 }
 if(e.defaultPrevented||site?.space(loadedPath))return
 if(a.dataset.track!==undefined){
  e.preventDefault()
  musicCommand(a.dataset.track===recording.dataset.track?'TOGGLE':'SELECT',a.dataset.track)
  return
 }
 if(site&&(a.hasAttribute('download')||a.target==='_blank'))return
 const hash=site&&a.origin===location.origin?'#'+(a.dataset.private||a.pathname)+a.hash:a.getAttribute('href')
 if(!hash.startsWith('#/essay/'))return
 e.preventDefault()
 turnPage(hash)
})
function placeReader(){
 if(site&&!site.space(loadedPath)&&(paper.classList.contains('volume')&&location.hash||history.state?.scroll!=null)){
  const request=requestNumber
  readerStyles.then(()=>{
   if(!reader.open||request!==requestNumber)return
   paper.getBoundingClientRect()
   return document.fonts.ready.then(()=>{
    if(reader.open&&request===requestNumber)positionReader()
   })
  })
 }else positionReader()
}
function positionReader(){
 if(paper.classList.contains('volume'))narration.open()
 let id=pageHash().split('#')[2]||''
 try{id=decodeURIComponent(id)}catch{/* malformed fragments do not prevent reading */}
 const target=id&&sheet.getElementById(id)
 sheet.querySelector('[data-anchor]')?.removeAttribute('data-anchor')
 if(site?.space(location.pathname))site.select()
 paper.querySelector('.shareSheet[open]')?.close()
 if(target){target.dataset.anchor='';target.tabIndex=-1}
 ;(target||paper.querySelector('article h1')||paper).focus({preventScroll:true})
 if(history.state?.scroll!=null)reader.scrollTop=history.state.scroll
 else if(target&&(!site?.space(loadedPath)||site?.imprint(loadedPath)))reader.scrollTop+=target.getBoundingClientRect().top-readingEdge()
 else if(site?.space(loadedPath)&&(target||history.state?.showProduct))return
 else if(paper.classList.contains('volume')&&readMark(loadedPath))resumeMark()
 else reader.scrollTop=0
}
function readPage(){
 narration.close()
 if(!reader.open){
  showInstrument(false)
  reader.showModal()
  cancelAnimationFrame(anim)
  syncClock()
  syncReadingSound()
 }
 stopLights()
 closeMarkMenu()
 $('#bookmark').hidden=true
 const path=pageHash().split('#')[1]
 if(site)site.metadata(location.pathname)
 const music=path==='/music/'
 const shop=site?.space(path)
 reader.classList.toggle('atWorkshop',!!shop)
 reader.classList.toggle('listening',music)
 reader.classList.toggle('atDesk',!shop&&!music&&path!=='/essay/')
 reader.classList.toggle('atShelf',path==='/essay/')
 reader.ariaLabel=shop?site.label(path):music?'音楽':'随筆'
 $('#otherShelf').textContent=music?(history.state?.fromSpace?history.state.fromSpace+'に戻る':history.state?.fromEssay?'読書に戻る':site?'蔵書':'Essay'):site?'♫ 音盤室':'Music'
 $('#otherShelf').ariaLabel=$('#otherShelf').textContent
 ++requestNumber
 if(path===loadedPath&&!(music&&albumChanged)){
  if(music){
   paper.featuredTrack=Array.from(paper.querySelectorAll('.song[id]')).find(row=>row.id===location.hash.slice(1))?.dataset.track??null
   syncGramophone()
  }
  if(paper.classList.contains('volume'))syncMark()
  if(paper.classList.contains('bookshelf'))markShelf()
  return placeReader()
 }
 sizeObserver.disconnect()
 loadedPath=''
 paper.className=''
 if(!site)document.title=reader.ariaLabel+'　｜　USAGI.NETWORK'
 const progress=document.createElement('p')
 progress.role='status'
 progress.textContent=reader.ariaLabel+'を開いています…'
 paper.replaceChildren(progress)
 reader.scrollTop=0
 if(site)return site.read(path,requestNumber)
 worker.postMessage({reader:requestNumber,path,legacy:music?undefined:legacyMarks()})
}
function displayPage(data){
 if(!reader.open||data.reader!==requestNumber)return
 if(data.error){
  showPressing=false
  if(site){
   const notice=document.createElement('p'),retry=document.createElement('button')
   notice.role='alert'
   notice.textContent='開けませんでした。'+data.error
   retry.textContent='もう一度開く'
   retry.onclick=()=>readPage()
   paper.replaceChildren(notice,retry)
   retry.focus()
   return
  }
  paper.textContent=data.error
  const back=document.createElement('a');back.href=site?'/essay/':'#/essay/';back.textContent='　書棚へ'
  paper.append(back);return
 }
 loadedPath=pageHash().split('#')[1]
 document.title=(libraryLanguage.isEnglish()?libraryLanguage.english(data.title):data.title)+'　｜　USAGI.NETWORK'
 if(data.content)paper.replaceChildren(...data.content.childNodes)
 else paper.innerHTML=data.html
 if(data.content)libraryLanguage.bind(paper)
 if(site?.space(loadedPath)){
  $('#homeError').hidden=true;$('#shelf').title='書庫に戻る';site.mount(data);return
 }
 const music=loadedPath==='/music/'
 if(!music){
  savedMarks=data.marks
  if(savedMarks&&!data.markError)site?.showTrail(savedMarks)
  markError=data.markError
  $('#homeError').hidden=!markError
  $('#homeError').textContent=markError?'栞は利用できません。'+markError:''
 }
 $('#shelf').title=!data.pid?'書庫へ戻る':'UN/Linux · '+(music?'un-music':'un-essay')+' · PID '+data.pid
 paper.classList.toggle('salon',music)
 if(music){
  if(site){
   sheet.querySelector('.publicDiscs')?.remove()
   const list=paper.querySelector('.publicDiscs')||site.discs()
   if(list)sheet.append(list)
  }
  albumChanged=false
  if(site?.catalogueOnly&&!paper.querySelector('.personal')){
   paper.classList.remove('salon')
   mountNotes(sheet.querySelector('.publicDiscs'))
   placeReader()
   return
  }
  mountGramophone();markSong()
  if(showPressing){
   musicCommand('CUE',showPressing)
   showPressing=false
  }
 }
 else if(loadedPath==='/essay/')mountShelf()
 else {openVolume();syncMark();sizeObserver.observe(paper.querySelector('article'))}
 for(const a of paper.querySelectorAll('a[href]')){
  if(a.dataset.track!==undefined)continue
  const href=a.getAttribute('href')
  if(site&&href.startsWith('#')){
   if(history.state?.privatePath)a.dataset.private=loadedPath
   a.href=location.pathname+href
  }
  else if(site&&a.origin===location.origin&&a.pathname.startsWith('/essay/')){
   if(a.pathname.startsWith('/essay/private-')){a.dataset.private=a.pathname;a.href='/essay/'}
  }
  else if(href.startsWith('#'))a.href='#'+loadedPath+href
  else if(a.origin===location.origin&&a.pathname.startsWith('/essay/'))a.href='#'+a.pathname+a.hash
  else {a.target='_blank';a.rel='noopener'}
 }
 placeReader()
}
