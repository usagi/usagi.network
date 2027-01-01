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
// The selection belongs to the open shadow tree. Never quote the surrounding page or a private book.
const quoteTools=new WeakMap()
document.addEventListener('selectionchange',()=>{
 const article=paper.querySelector('article')
 if(reader.open&&article)quoteTools.get(article)?.()
})
function passageRange(text){
 const selection=window.getSelection()
 const inner=sheet.getSelection?.()||selection
 const range=selection?.getComposedRanges?.({shadowRoots:[sheet]})[0]||
  (inner?.rangeCount?inner.getRangeAt(0):null)
 if(!range||range.collapsed||!text.contains(range.startContainer)||!text.contains(range.endContainer))return
 return range
}
function selectedPassage(text){
 const range=passageRange(text)
 if(!range)return
 const excerpt=window.getSelection().toString().trim()
 if(!excerpt)return
 const start=range.startContainer.nodeType===1?range.startContainer:range.startContainer.parentElement
 const note=start.closest('.footnotes li[id]')
 const chapter=[...text.querySelectorAll('h2[id]')].reverse().find(h=>h.contains(start)||h.compareDocumentPosition(start)&Node.DOCUMENT_POSITION_FOLLOWING)
 return {excerpt,part:note||chapter}
}
function installEditionTools(article,flyleaf){
 queueReadingPosition()
 const tools=document.createElement('div')
 tools.className='edition'
 tools.innerHTML='<button>印刷・PDF</button>'
 tools.firstChild.onclick=()=>window.print()
 flyleaf.append(tools)
 if(article.classList.contains('private')||!/^\/essay\/[a-z0-9-]+\/$/.test(loadedPath))return
 const text=article.querySelector('.text')
 const base=new URL(loadedPath,'https://usagi.network')
 const share=document.createElement('dialog')
 share.className='shareSheet'
 share.setAttribute('aria-labelledby','shareTitle')
 share.innerHTML=`<button type="button" class="closeShare" aria-label="共有を閉じる">×</button>
  <strong id="shareTitle">随筆を共有</strong>
  <div class="letter">
   <blockquote dir="auto"></blockquote><cite></cite>
   <button class="omit"></button>
  </div>
  <label for="sharePart">共有する箇所</label>
  <select class="un-field" id="sharePart" autofocus></select>
  <div class="postActions">
   <button class="copyLink"></button><button class="copyQuote"></button>
  </div>
  <div role="status"></div>
  <div class="destinations">
   <a target="_blank" rel="noopener noreferrer"><b aria-hidden="true">𝕏</b><span></span></a>
   <a target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 11C9 5 1-1 1 5v4q0 5 6 4c-8 2 1 12 5 3 4 9 13-1 5-3q6 1 6-4V5c0-6-8 0-11 6Z"/></svg>Bluesky</a>
   <a target="_blank" rel="noopener noreferrer"><b aria-hidden="true">f</b>Facebook</a>
   <a target="_blank" rel="noopener noreferrer"><b aria-hidden="true">B!</b><span></span></a>
  </div>
  <small></small>
  <button class="nativeShare"></button>`
 const find=s=>share.querySelector(s)
 const select=find('select'),feedback=find('[role=status]'),omit=find('.omit')
 const [x,sky,fb,hatena]=share.querySelectorAll('.destinations a')
 const native=find('.nativeShare')
 const t=(ja,en)=>libraryLanguage.isEnglish()?en:ja
 let opener,revision=0,pending,quote='',url='',message=''
 function trigger(label,style){
  const button=document.createElement('button')
  button.className=style
  button.textContent=label
  button.setAttribute('aria-haspopup','dialog')
  button.onpointerdown=()=>{pending=selectedPassage(text)}
  button.onclick=e=>openShare(button,e.detail)
  return button
 }
 const top=trigger('共有','shareOpen')
 top.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M10 12V2m-4 4 4-4 4 4M5 9H3v8h14V9h-2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>')
 tools.append(top,share)
 article.querySelector('.endpaper')?.before(trigger('この随筆を共有','shareEssay'))
 const quick=trigger('引用して共有','quotePrompt')
 quick.hidden=true
 article.append(quick)
 quoteTools.set(article,()=>{
  if(share.open||sheet.activeElement===quick)return
  const range=passageRange(text)
  quick.hidden=!range
  if(!range)return
  const end=document.createRange()
  end.setStart(range.endContainer,range.endOffset)
  end.collapse(true)
  quick.classList.toggle('above',end.getBoundingClientRect().bottom>innerHeight-105)
 })
 quick.onblur=()=>{quick.hidden=true}
 quick.onpointercancel=()=>{pending=null}
 quick.onkeydown=e=>{if(e.key==='Escape')quick.hidden=true}
 quick.onpointerdown=e=>{pending=selectedPassage(text);e.preventDefault()}
 find('.closeShare').onclick=()=>share.close()
 share.oncancel=e=>e.stopPropagation()
 share.onclose=()=>{
  revision++
  pending=null
  quick.hidden=true
  if(!opener?.isConnected||!reader.open||share.open)return
  if(opener===quick){
   const chapter=article.querySelector('.text h2[id="'+select.value.slice(1)+'"]')||article.querySelector('h1')
   chapter.tabIndex=-1
   chapter.focus({preventScroll:true})
  }else opener.focus({preventScroll:true})
 }
 function openShare(button,clickCount){
  if(share.open)return
  opener=button
  const passage=selectedPassage(text)||(clickCount?pending:null)
  pending=null
  quick.hidden=true
  quote=passage?.excerpt||''
  select.replaceChildren(new Option(t('本全体','Whole essay'),''))
  for(const el of text.querySelectorAll('h2[id],.footnotes li[id],a[id^="ref-"]')){
   const n=el.id.split('-').pop()
   const label=el.matches('li')?t('脚注 ','Note ')+n:el.matches('a')?t('参考文献 ','Reference ')+n:el.textContent
   select.add(new Option(label,'#'+el.id))
  }
  const id=location.hash
  if(/^#footnote-ref-\d+(-\d+)?$/.test(id)&&sheet.getElementById(id.slice(1)))
   select.add(new Option(t('本文の注 ','Note in text ')+id.slice(14),id))
  select.value=passage?.part?'#'+passage.part.id:''
  find('.copyLink').textContent=t('URLをコピー','Copy link')
  find('.copyQuote').textContent=t('引用文とURLをコピー','Copy quote & link')
  x.querySelector('span').textContent=t('X で共有','Share on X')
  hatena.querySelector('span').textContent=t('はてなブックマーク','Hatena Bookmark')
  native.textContent=t('ほかのアプリで共有…','Share via another app…')
  native.hidden=!navigator.share
  refresh()
  share.showModal()
  share.scrollTop=0
 }
 function refresh(){
  revision++
  feedback.replaceChildren()
  const en=libraryLanguage.isEnglish()
  const title=article.querySelector('h1').textContent
  const credit=en?'Usagi, “'+title+'”':'Usagi『'+title+'』'
  const excerpt=quote?(en?'“'+quote+'”':'「'+quote+'」'):''
  find('blockquote').hidden=!quote
  find('blockquote').textContent=excerpt
  find('cite').textContent=(quote?'―― ':'')+credit
  omit.hidden=!quote
  omit.textContent=t('引用を外す','Remove quote')
  find('.copyQuote').hidden=!quote
  select.disabled=!!quote
  select.title=select.selectedOptions[0]?.text||''
  url=base.href+(en?(article.classList.contains('teaVolume')?'en/':'?lang=en'):'')+select.value
  message=(quote?excerpt+'\n\n―― ':'')+credit
  const post=message+'\n'+url
  const link=(a,path,key,value)=>{
   const dest=new URL(path)
   dest.searchParams.set(key,value)
   a.href=dest.href
  }
  link(x,'https://twitter.com/intent/tweet','text',post)
  link(sky,'https://bsky.app/intent/compose','text',post)
  link(fb,'https://www.facebook.com/sharer/sharer.php','u',url)
  link(hatena,'https://b.hatena.ne.jp/add','url',url)
  const long=quote&&([...message].reduce((n,c)=>n+(c.codePointAt(0)>0x10ff?2:1),0)>256||[...post].length>300)
  find('small').textContent=quote?t('Facebook・はてなにはリンクのみを渡します。','Facebook and Hatena receive only the link.'):t('本文の一節を選択すると、引用して共有できます。','Select a passage in the essay to share a quote.')
  if(long)feedback.textContent=t('長い引用です。投稿先で文字数をご確認ください。','Long quote. Check the character count before posting.')
  for(const a of [x,sky]){
   const oversized=a.href.length>4000
   if(oversized)a.removeAttribute('href')
   a.hidden=oversized
   if(oversized)feedback.textContent=t('長い引用です。コピーして投稿先に貼り付けてください。','Copy this long quote and paste it into your post.')
  }
 }
 omit.onclick=()=>{quote='';refresh();select.focus()}
 select.onchange=refresh
 async function copy(include){
  const request=++revision
  const value=(include?message+'\n':'')+url
  try{
   await navigator.clipboard.writeText(value)
   if(request!==revision||!share.open)return
   feedback.textContent=include?t('引用文とURLをコピーしました','Quote and link copied.'):t('URLをコピーしました','Link copied.')
  }catch{
   if(request!==revision||!share.open)return
   const field=document.createElement('textarea')
   field.readOnly=true;field.value=value;field.setAttribute('aria-label',t('共有する内容','Text to share'))
   feedback.replaceChildren(t('選択した内容をコピーしてください','Copy the selected text.'),field)
   field.focus();field.select()
  }
 }
 find('.copyLink').onclick=()=>copy(false)
 find('.copyQuote').onclick=()=>copy(true)
 native.onclick=async()=>{
  const request=++revision
  try{await navigator.share({text:message,url})}
  catch(e){if(e.name!=='AbortError'&&request===revision&&share.open)feedback.textContent=t('共有できませんでした。コピーをお試しください。','Sharing failed. Try copying instead.')}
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
