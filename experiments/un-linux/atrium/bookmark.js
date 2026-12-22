const markPrefix='atrium.bookmark.v1:'
const ribbon=$('#ribbon'),markMenu=$('#markMenu')
let noticeTimeout,undo,pendingEdit,noticePosition=0
const feedback=$('#markFeedback')
function hideNotice(){
 clearTimeout(noticeTimeout)
 feedback.hidden=true
 $('#markNotice').textContent=''
}
$('#markDismiss').onclick=()=>{hideNotice();ribbon.focus({preventScroll:true})}
function markNotice(text,action=null){
 hideNotice()
 if(action)undo=action
 noticePosition=reader.scrollTop
 feedback.hidden=false
 $('#undoMark').hidden=!action
 $('#markNotice').textContent=text
 noticeTimeout=setTimeout(()=>{if(!feedback.matches(':focus-within,:hover'))hideNotice()},action?7000:3200)
}
let savedMarks,markError
function readMark(path){return savedMarks?.[path]}
// Read-only bridge for the previous prototype. Existing Linux files win.
function legacyMarks(){
 if(savedMarks)return
 const legacy={}
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i)
   if(!key?.startsWith(markPrefix))continue
   let value
   try{value=JSON.parse(localStorage.getItem(key))}catch{continue}
   if(value&&Number.isInteger(value.index)&&value.index>=0&&value.index<=4294967295&&Number.isFinite(value.offset)&&Math.abs(value.offset)<=1&&typeof value.start==='boolean')
    legacy[key.slice(markPrefix.length)]=value
  }
 }catch(e){console.warn('旧版の栞を読み出せません',e)}
 return legacy
}
function receiveMarks(data){
 const edit=pendingEdit
 pendingEdit=null
 ribbon.disabled=false
 if(data.error){
  console.error(data.error)
  markNotice('栞を保存できません。もう一度お試しください')
  return
 }
 if(edit.undo)undo=null
 savedMarks=data.marks
 site?.showTrail(savedMarks,data.path)
 if(paper.classList.contains('bookshelf'))markShelf()
 if(paper.classList.contains('volume'))syncMark()
 if(data.path!==loadedPath)return
 const message=edit.undo?'栞を元に戻しました':data.removed?'栞を外しました':edit.before?'栞を移しました':'栞を挟みました'
 markNotice(message,edit.undo?null:{path:data.path,mark:edit.before})
}
function markShelf(){
 for(const row of paper.querySelectorAll('.bookshelf .row')){
  const path=row.dataset.private||row.hash.slice(1)||row.pathname
  const marked=!!readMark(path)
  row.classList.toggle('marked',marked)
  row.querySelector('.continue')?.remove()
  if(marked){
   const label=document.createElement('small')
   label.className='continue'
   label.textContent='栞から読む　›'
   row.append(label)
   row.title='栞から読む'
   row.setAttribute('aria-description','栞から読む')
  }else{
   row.removeAttribute('title')
   row.removeAttribute('aria-description')
  }
 }
}
function syncMark(){
 const mark=readMark(loadedPath)
 const marked=!!mark
 ribbon.querySelector('b').textContent=marked?'栞の位置':'栞を挟む'
 drawRibbon(mark)
 $('#bookmark').hidden=false
 ribbon.classList.toggle('marked',marked)
 ribbon.title=ribbon.ariaLabel=marked||undo?.path===loadedPath?'栞の操作':'表示中の本文の先頭に栞を挟む'
 $('#placeMark').textContent=marked?'表示中の先頭に栞を移す':'ここに栞を挟む'
 $('#findMark').hidden=$('#removeMark').hidden=!marked
}
function closeMarkMenu(){
 markMenu.hidden=true
 ribbon.ariaExpanded='false'
 hideNotice()
}
function markBlocks(){
 return [...paper.querySelectorAll('.text > :not(section),.text section li')]
}
function readingEdge(){return $('.readingBar').getBoundingClientRect().bottom+18}
const sizeObserver=new ResizeObserver(()=>drawRibbon(readMark(loadedPath)))
function drawRibbon(mark){
 const article=paper.querySelector('article')
 if(!article)return
 article.querySelector('.pageRibbon')?.remove()
 const blocks=markBlocks(),block=mark&&blocks[mark.index]
 if(!block)return
 const box=block.getBoundingClientRect()
 const top=mark.start?article.querySelector('h1').getBoundingClientRect().top:box.top+box.height*Math.max(0,mark.offset)
 const flag=document.createElement('button')
 flag.className='pageRibbon'
 flag.ariaLabel=flag.title='この位置の栞を操作'
 flag.onclick=()=>ribbon.click()
 flag.style.top=(top-article.getBoundingClientRect().top)+'px'
 article.append(flag)
}
function describeMark(){
 const mark=readMark(loadedPath),blocks=markBlocks()
 const block=blocks[mark.index]
 $('#findMark').disabled=!block
 const heading=blocks.slice(0,mark.index+1).reverse().find(el=>el.matches('h2'))
 $('#markChapter').textContent=mark.start?'冒頭':heading?.textContent||'本文'
 if(!block){
  $('#markProgress').textContent='位置が見つかりません'
  $('#markExcerpt').textContent='栞を挟み直してください'
  return
 }
 const excerpt=block.matches('h2')?blocks[mark.index+1]||block:block
 const text=excerpt.textContent.trim()
 const offset=block===excerpt?Math.max(0,mark.offset):0
 const begin=Math.max(0,Math.floor(text.length*offset)-12)
 $('#markExcerpt').textContent=(begin?'…':'')+text.slice(begin,begin+62)+(begin+62<text.length?'…':'')
 const rect=paper.querySelector('.text').getBoundingClientRect()
 const box=block.getBoundingClientRect()
 const percent=mark.start?0:Math.round(100*(box.top-rect.top+box.height*mark.offset)/rect.height)
 $('#markProgress').textContent='栞の位置　·　'+Math.max(0,Math.min(100,percent))+'%'
}
function writeMark(mark,isUndo=false){
 pendingEdit={before:readMark(loadedPath)||null,undo:isUndo}
 ribbon.disabled=true
 markNotice('保存中…')
 worker.postMessage({bookmark:true,path:loadedPath,mark})
}
$('#undoInMenu').onclick=$('#undoMark').onclick=()=>{
 if(!undo||undo.path!==loadedPath)return
 ribbon.focus({preventScroll:true})
 closeMarkMenu()
 writeMark(undo.mark,true)
}
function saveMark(remove=false){
 closeMarkMenu()
 ribbon.focus({preventScroll:true})
 if(markError)return markNotice('栞を保存できません')
 const blocks=markBlocks(),edge=readingEdge()
 const index=blocks.findIndex(el=>el.getBoundingClientRect().bottom>edge)
 if(!remove&&index<0)return markNotice('本文が見える位置で栞を挟んでください')
 let mark=null
 if(!remove){
  const box=blocks[index].getBoundingClientRect()
  const offset=Math.max(-1,(edge-box.top)/box.height)
  mark={index,offset,start:reader.scrollTop===0}
 }
 writeMark(mark)
}
function resumeMark(){
 const mark=readMark(loadedPath)
 const block=mark&&markBlocks()[mark.index]
 if(!block){reader.scrollTop=0;return markNotice('栞の位置を見つけられませんでした')}
 if(mark.start)reader.scrollTop=0
 else{
  const box=block.getBoundingClientRect()
  reader.scrollTop+=box.top+box.height*mark.offset-readingEdge()
 }
 const destination=mark.start?paper.querySelector('article h1'):block
 destination.tabIndex=-1;destination.focus({preventScroll:true})
 markNotice('栞の位置から再開')
}
ribbon.onclick=()=>{
 if(!markMenu.hidden)return closeMarkMenu()
 const marked=!!readMark(loadedPath)
 const canUndo=undo?.path===loadedPath&&!!undo.mark
 if(!marked&&!canUndo)return saveMark()
 closeMarkMenu()
 $('#undoInMenu').hidden=!canUndo
 $('#undoInMenu').textContent=marked?'直前の操作を取り消す':'外した栞を戻す'
 $('.savedPlace').hidden=!marked
 if(marked)describeMark()
 markMenu.hidden=false
 ribbon.ariaExpanded='true'
 markMenu.querySelector('button:not([hidden]):not(:disabled)').focus({preventScroll:true})
}
$('#placeMark').onclick=()=>saveMark()
$('#removeMark').onclick=()=>saveMark(true)
$('#firstPage').onclick=()=>{closeMarkMenu();reader.scrollTop=0;paper.focus({preventScroll:true})}
$('#findMark').onclick=()=>{closeMarkMenu();resumeMark()}
reader.addEventListener('scroll',()=>{
 if(Math.abs(reader.scrollTop-noticePosition)>32&&!feedback.hidden&&!feedback.matches(':focus-within')&&!ribbon.disabled)hideNotice()
},{passive:true})
reader.addEventListener('click',e=>{
 if(!markMenu.hidden&&!$('#bookmark').contains(e.target)&&!e.composedPath().some(el=>el.classList?.contains('pageRibbon')))closeMarkMenu()
})
reader.addEventListener('focusin',e=>{
 if(!markMenu.hidden&&!$('#bookmark').contains(e.target))closeMarkMenu()
})
reader.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!markMenu.hidden){e.preventDefault();closeMarkMenu();ribbon.focus()}
})
