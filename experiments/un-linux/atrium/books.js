const bindings=new Map([
 ['loosely-coupled-polyphony',['うさぎが愛した','疎結合性','ポリフォニー']],
 ['akuma-wa-jibun-wo-akuma-da-to-shiranai',['悪魔は、','自分を悪魔だと','知らない']],
 ['erigonomics-design',['エリゴノミクス','・デザイン']],
 ['observer-is-not-outside-the-universe',['観測者は','宇宙の外に','いない']],
 ['taste-geopolitics-fractality',['味覚地政学の','フラクタル性']],
 ['results-demand-choices',['結果は','選択を要求する']],
])
function mountShelf(){
 paper.className='bookshelf'
 paper.querySelector('small').textContent='USAGI.NETWORK　 /　 ATRIUM'
 paper.querySelector('section').setAttribute('aria-label','Usagi の随筆')
 for(const row of paper.querySelectorAll('.row')){
  const slug=row.pathname.split('/')[2]
  const title=row.querySelector('strong')
  row.setAttribute('aria-label',title.textContent+'、'+row.querySelector('time').textContent+'、'+row.querySelector('span').textContent)
  if(row.classList.contains('private')){
   row.querySelector('b').remove()
   row.style.setProperty('--spine',String(210+parseInt(slug.slice(-4),16)%122))
   const count=[...title.textContent].length
   if(count>22)title.classList.add('long')
   const stamp=document.createElementNS('http://www.w3.org/2000/svg','svg')
   stamp.setAttribute('viewBox','-100 -100 200 200')
   stamp.setAttribute('aria-hidden','true')
   const points=[...slug.slice(-13)].map((s,i)=>{
    const r=35+parseInt(s,16)*3,a=Math.PI*(2*i/13-.5)
    return [Math.round(r*Math.cos(a)),Math.round(r*Math.sin(a))]
   })
   stamp.innerHTML='<g stroke="currentColor" stroke-width="1.5" fill="none"><circle r="95"/><circle r="87" stroke-dasharray="2 6"/><polygon points="'+points.map((_,i)=>points[i*5%13]).join(' ')+'"/></g><g fill="currentColor">'+points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3"/>').join('')+'<path d="M0 -19Q3 -3 14 0Q3 3 0 19Q-3 3 -14 0Q-3 -3 0 -19"/></g>'
   title.append(stamp)
   row.style.setProperty('--letters',Math.max(6.6,Math.min(11,Math.sqrt(10800/[...title.textContent].length)))+'cqw')
   continue
  }
  if(slug==='results-demand-choices')title.classList.add('teaBinding')
  const lines=bindings.get(slug)
  if(lines){
   if(!title.classList.contains('teaBinding'))row.style.setProperty('--panel',[...bindings.keys()].indexOf(slug)*25+'%')
   if(lines.join('')===title.textContent)title.replaceChildren(...lines.map(line=>{
    const phrase=document.createElement('em')
    phrase.textContent=line
    return phrase
   }))
  }else row.classList.add('unbound')
  row.querySelector('b').remove()
 }
 markShelf()
 if(site)installBookCards()
}
const lampKey='atrium.nightPaper'
let nightReading=false
try{nightReading=localStorage.getItem(lampKey)==='on'}catch{/* Reading remains available without storage. */}
const wideBook=matchMedia('(min-width: 1040px)')
function fitContents(){
 const contents=paper.querySelector('.contents')
 if(!contents)return
 const edition=paper.querySelector('.edition')
 if(edition){
  if(wideBook.matches)edition.after(contents)
  else edition.before(contents)
 }
 contents.open=wideBook.matches
}
wideBook.addEventListener('change',fitContents)
function openVolume(){
 paper.className='volume'
 const article=paper.querySelector('article')
 const flyleaf=document.createElement('div')
 flyleaf.className='flyleaf'
 flyleaf.innerHTML='<details class="contents"><summary>目次</summary><ol></ol></details>'
 const list=flyleaf.querySelector('ol')
 const back=article.querySelector('a')
 back.textContent=article.classList.contains('private')?'← 私の本へ':'← 書棚へ'
 const tools=document.createElement('div')
 tools.className='bookTools'
 const lamp=document.createElement('button')
 lamp.type='button'
 lamp.textContent='☾ 夜間表示'
 function setLamp(){
  reader.classList.toggle('nightPaper',nightReading)
  sheet.host.classList.toggle('nightPaper',nightReading)
  lamp.ariaPressed=String(nightReading)
 }
 lamp.onclick=()=>{
  nightReading=!nightReading;setLamp()
  try{localStorage.setItem(lampKey,nightReading?'on':'off')}
  catch{
   const note=$('#readerNote')
   clearTimeout(note.dismiss)
   note.textContent='夜間表示の設定はこのタブでのみ有効です。'
   note.hidden=false;note.dismiss=setTimeout(()=>note.hidden=true,3800)
  }
 }
 setLamp()
 const skip=document.createElement('button')
 skip.className='skipText'
 skip.textContent='本文へ'
 skip.onclick=()=>{
  const first=article.querySelector('.text').firstElementChild
  if(first){first.tabIndex=-1;first.focus({preventScroll:true});first.scrollIntoView()}
 }
 tools.append(back,lamp,skip)
 if(article.classList.contains('private')){
  const drop=document.createElement('button'),note=document.createElement('p')
  note.setAttribute('role','status')
  drop.className='removeBook'
  drop.textContent='この本を書棚から外す'
  drop.onclick=async()=>{
   if(!confirm('書庫の「'+article.querySelector('h1').textContent+'」と栞を削除しますか？ tty2 の原稿には影響しません。'))return
   const path=loadedPath
   drop.disabled=true
   try{
    await leafRequest('UNBIND',path)
    if(loadedPath===path)turnPage('#/essay/')
   }catch(e){drop.disabled=false;note.textContent=e.message}
  }
  article.append(drop,note)
 }
 flyleaf.prepend(tools)
 const footnotes=article.querySelector('#footnote-label')
 if(footnotes)footnotes.textContent='脚注'
 const headings=article.querySelectorAll('.text h2')
 headings.forEach((heading,i)=>{
  if(!heading.id)heading.id='chapter-'+(i+1)
  const entry=document.createElement('li'),link=document.createElement('a')
  link.href='#'+heading.id
  link.textContent=heading.textContent
  link.onclick=e=>{if(!wideBook.matches&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)flyleaf.querySelector('details').open=false}
  entry.append(link)
  list.append(entry)
 })
 if(!headings.length)flyleaf.querySelector('details').remove()
 const front=article.querySelector('.teaFront')
 if(front){
  article.classList.add('teaVolume')
  front.onerror=()=>front.remove()
  if(front.complete&&!front.naturalWidth)front.remove()
  const finish=document.createElement('button')
  finish.className='teaFinish'
  finish.type='button'
  finish.textContent='本を閉じる　✦'
  finish.setAttribute('aria-haspopup','dialog')
  const jacket=document.createElement('dialog')
  jacket.className='teaBack'
  jacket.setAttribute('aria-label','結果は選択を要求する　裏表紙')
  jacket.innerHTML='<img src="/essay/results-demand-choices/back.png" width="1200" height="630" alt="雪の朝、天文書庫の円窓の下。結晶のそばの紅茶に銀河が浮かぶ。"><div><button type="button">もう一度開く</button><a href="/essay/">書棚へ戻す　→</a></div>'
  article.querySelector('p').classList.add('teaSubtitle')
  libraryLanguage.pair(jacket.querySelector('button').firstChild,'もう一度開く','Reopen')
  const localize=()=>{
   const suffix=libraryLanguage.isEnglish()?'-en.png':'.png'
   front.src='/essay/results-demand-choices/cover'+suffix
   jacket.querySelector('img').src='/essay/results-demand-choices/back'+suffix
  }
  localize()
  const observer=new MutationObserver(localize)
  observer.observe(article,{attributes:true,attributeFilter:['lang']})
  finish.onclick=()=>jacket.showModal()
  jacket.oncancel=e=>e.stopPropagation()
  jacket.onclose=()=>{if(finish.isConnected)finish.focus({preventScroll:true})}
  jacket.querySelector('button').onclick=()=>jacket.close()
  jacket.querySelector('a').onclick=()=>jacket.close()
  article.querySelector('.text hr').before(finish)
  article.append(jacket)
 }
 if(site)installEditionTools(article,flyleaf)
 paper.prepend(flyleaf)
 fitContents()
 const title=article.querySelector('h1')
 title.tabIndex=-1;title.id='volumeTitle'
 article.setAttribute('aria-labelledby',title.id)
 const lines=bindings.get(loadedPath.split('/')[2])
 if(lines&&!article.hasAttribute('data-translated')&&lines.join('')===title.textContent){
  title.replaceChildren(...lines.map(line=>{
   const phrase=document.createElement('span')
   phrase.textContent=line
   return phrase
  }))
 }
}
