function installBookCards(){
 const rows=[...paper.querySelectorAll('.row:not(.private)')]
 const card=document.createElement('dialog')
 card.className='catalogueCard'
 card.setAttribute('aria-labelledby','cardTitle')
 card.innerHTML=`<header><span></span><button aria-label="紹介を閉じる" autofocus>閉じる　×</button></header>
 <div aria-live="polite"><div class="miniature" aria-hidden="true"></div>
 <small></small><h2 id="cardTitle"></h2><p></p><div class="subjects"></div>
 <blockquote></blockquote></div>
 <footer><button>‹ 前の本</button><button class="openBook"></button><button>次の本 ›</button></footer>`
 const [close,prev,read,next]=card.querySelectorAll('button')
 close.onclick=()=>card.close()
 card.addEventListener('cancel',e=>e.stopPropagation())
 function show(i){
  const row=rows[i],entry=site.heads[row.pathname]
  const set=(sel,value)=>card.querySelector(sel).textContent=value
  set('header span','ESSAY   /   '+String(i+1).padStart(2,'0')+'  —  '+rows.length)
  set('small',row.querySelector('time').textContent+'　·　'+row.querySelector('span').textContent)
  const preview=libraryLanguage.isEnglish()&&entry.preview
  set('h2',preview?preview.title:entry.title)
  set('p',preview?preview.summary:entry.description)
  set('.subjects',preview?'AI translation · Japanese original':entry.keywords?.split(', ').filter(k=>k!=='essay').join('  ·  ')||'')
  set('blockquote',preview?preview.quote:entry.sample)
  const cover=card.querySelector('.miniature')
  cover.style.setProperty('--panel',row.style.getPropertyValue('--panel'))
  cover.replaceChildren(row.querySelector('strong').cloneNode(true))
  read.textContent=row.classList.contains('marked')?'栞から読む':'この本を読む'
  read.onclick=()=>{card.close();row.click()}
  prev.onclick=()=>show((i+rows.length-1)%rows.length)
  next.onclick=()=>show((i+1)%rows.length)
  if(!card.open)card.showModal()
  card.querySelector('[aria-live]').scrollTop=0
 }
 card.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowLeft')prev.click()
  if(e.key==='ArrowRight')next.click()
 }
 rows.forEach((row,i)=>{
  const book=document.createElement('div'),peek=document.createElement('button')
  book.className='binding'
  peek.textContent='扉を覗く'
  peek.setAttribute('aria-label','扉を覗く　'+row.querySelector('strong').textContent)
  peek.setAttribute('aria-haspopup','dialog')
  peek.onclick=()=>show(i)
  row.replaceWith(book)
  book.append(row,peek)
 })
 paper.append(card)
}

// Position is transient. It never writes a bookmark or changes the shared URL.
let readingFrame=0
function queueReadingPosition(){
 if(!readingFrame&&reader.open&&paper.classList.contains('volume'))readingFrame=requestAnimationFrame(()=>{
  readingFrame=0
  if(!reader.open||!paper.classList.contains('volume'))return
  const length=reader.scrollHeight-reader.clientHeight
  const ratio=length>0?Math.min(1,Math.max(0,reader.scrollTop/length)):1
  const edge=readingEdge()+Math.min(150,reader.clientHeight*.18)
  const chapters=paper.querySelectorAll('article .text h2')
  let index=-1,limit=chapters.length
  while(index+1<limit){
   const mid=Math.floor((index+limit)/2)
   if(ratio>=.999||chapters[mid].getBoundingClientRect().top<=edge)index=mid
   else limit=mid
  }
  const links=paper.querySelectorAll('.contents li a')
  const current=paper.querySelector('.contents [aria-current]')
  if(current!==(links[index]||null)){
   current?.removeAttribute('aria-current')
   links[index]?.setAttribute('aria-current','location')
  }
  reader.style.setProperty('--readThrough',String(ratio))
 })
}
reader.addEventListener('scroll',queueReadingPosition,{passive:true})
const readingSize=new ResizeObserver(queueReadingPosition)
readingSize.observe(paper)
readingSize.observe(reader)
function installEditionTools(article,flyleaf){
 queueReadingPosition()
 const tools=document.createElement('div')
 tools.className='edition'
 tools.innerHTML='<button>印刷・PDF</button>'
 tools.firstChild.onclick=()=>window.print()
 flyleaf.append(tools)
 if(article.classList.contains('private'))return
 const copy=document.createElement('button'),feedback=document.createElement('div')
 const share=document.createElement('dialog')
 share.className='shareSheet'
 share.setAttribute('aria-labelledby','shareTitle')
 share.innerHTML='<button class="closeShare" aria-label="共有を閉じる">×</button><strong id="shareTitle">随筆を共有</strong><p></p><label for="sharePart">共有する箇所</label>'
 share.querySelector('p').textContent=article.querySelector('h1').textContent
 share.querySelector('button').onclick=()=>share.close()
 share.oncancel=e=>e.stopPropagation()
 let opener,revision=0
 share.onclose=()=>{
  revision++
  if(opener?.isConnected&&reader.open&&!share.open)opener.focus({preventScroll:true})
 }
 function trigger(label,style){
  const button=document.createElement('button')
  button.className=style
  button.textContent=label
  button.setAttribute('aria-haspopup','dialog')
  button.onclick=()=>openShare(button)
  return button
 }
 feedback.role='status'
 copy.textContent='URLをコピー'
 tools.append(trigger('共有URL','shareOpen'),share)
 article.querySelector('.endpaper')?.before(trigger('この随筆を共有','shareEssay'))
 const base=new URL(loadedPath,location.origin)
 const select=document.createElement('select')
 select.className='un-field'
 copy.className='un-button copyLink'
 select.id='sharePart'
 select.autofocus=true
 select.add(new Option('本全体',''))
 for(const el of article.querySelectorAll('.text h2[id],.footnotes li[id]')){
  select.add(new Option(el.matches('li')?'脚注 '+el.id.split('-').pop():el.textContent,'#'+el.id))
 }
 share.append(select,copy,feedback)
 select.onchange=()=>{revision++;feedback.replaceChildren()}
 function openShare(button){
  opener=button
  revision++
  feedback.replaceChildren()
  const id=location.hash
  if(/^#footnote-ref-\d+(-\d+)?$/.test(id)&&sheet.getElementById(id.slice(1))&&![...select.options].some(o=>o.value===id))
   select.add(new Option('本文の注 '+id.slice(14),id))
  select.value=''
  share.showModal()
 }
 copy.onclick=async()=>{
  const request=++revision
  const url=base.href+(libraryLanguage.isEnglish()?(article.classList.contains('teaVolume')?'en/':'?lang=en'):'')+select.value, label=select.selectedOptions[0].text
  try{
   await navigator.clipboard.writeText(url)
   if(request!==revision||!share.open)return
   feedback.textContent=label+'のURLをコピーしました'
  }catch{
   if(request!==revision||!share.open)return
   const field=document.createElement('input')
   field.readOnly=true;field.value=url;field.setAttribute('aria-label','共有URL')
   feedback.replaceChildren('選択したURLをコピーしてください',field)
   field.focus();field.select()
  }
 }
}

window.addEventListener('beforeprint',()=>{
 const article=paper.querySelector('article')
 if(!reader.open||!paper.classList.contains('volume')||!article)return
 document.getElementById('printVolume')?.remove()
 const page=document.createElement('div')
 page.id='printVolume'
 for(const selector of ['h1',...(article.classList.contains('teaVolume')?['.teaSubtitle']:[]),...(article.lang==='en'?['.translationCredit']:[]),'small','.text']){
  const part=article.querySelector(selector)
  if(part)page.append(part.cloneNode(true))
 }
 for(const el of page.querySelectorAll('button,[data-footnote-backref],.pageRibbon'))el.remove()
 for(const link of page.querySelectorAll('[data-footnote-ref]'))link.setAttribute('href',link.hash)
 document.body.append(page)
})
window.addEventListener('afterprint',()=>document.getElementById('printVolume')?.remove())
