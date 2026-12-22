import {screenings} from './screening.js'
let ticket=0
export function mount(root,reader,worker,go){
 const control=new AbortController(),{signal}=control
 screenings(root,signal)
 const get=q=>root.querySelector(q),all=q=>[...root.querySelectorAll(q)]
 const wing=get('.wing'),pieces=all('.exhibit'),rows=all('.film')
 const languages=get('.profileLang')
 let language=document.documentElement.lang
 if(languages){
  languages.hidden=false
  function choose(lang){
   language=lang
   for(const span of all('.dossier span[lang]'))span.hidden=span.lang!==lang
   for(const b of languages.children)b.setAttribute('aria-pressed',String(b.lang===lang))
  }
  for(const b of languages.children)b.onclick=()=>libraryLanguage.change(b.lang)
  choose(language)
  window.addEventListener("librarylanguage",()=>choose(document.documentElement.lang),{signal})
 }
 const viewer=document.createElement('dialog')
 viewer.className='inspection'
 viewer.innerHTML='<div class="rail"><button aria-label="前の作品">←</button><strong aria-live="polite" aria-atomic="true"></strong><button aria-label="次の作品">→</button><button aria-label="画像を拡大" aria-pressed="false">拡大</button><button aria-label="閉じる">閉じる ×</button></div><div class="mount" tabindex="0" autofocus role="group" aria-label="作品"><img alt="" draggable="false"><p role="status"></p></div>'
 wing.append(viewer)
 const [prev,next,zoom,close]=viewer.querySelectorAll('button')
 const image=viewer.querySelector('img'),mount=get('.mount')
 let number=0,opener,present
 function size(large,point){
  const rect=image.getBoundingClientRect()
  const side=Math.min(rect.width,rect.height)
  const x=point&&side?(point.clientX-rect.left-rect.width/2)/side+.5:.5
  const y=point&&side?(point.clientY-rect.top-rect.height/2)/side+.5:.5
  viewer.classList.toggle('large',large)
  zoom.ariaPressed=String(large)
  zoom.textContent=large?'全体':'拡大'
  zoom.ariaLabel=large?'全体を表示':'画像を拡大'
  mount.ariaDescription=large?'矢印キーで画像を移動。Enter で全体を表示。':'左右キーで前後の作品へ。Enter で拡大。'
  mount.scrollTop=large?mount.scrollHeight*y-mount.clientHeight/2:0
  mount.scrollLeft=large?mount.scrollWidth*x-mount.clientWidth/2:0
 }
 function view(src,title){
  viewer.ariaLabel=title
  get('.inspection strong').textContent=title
  image.alt=title;image.hidden=true;zoom.disabled=true
  get('.mount p').textContent='読み込み中…'
  image.onload=()=>{image.hidden=false;zoom.disabled=false;get('.mount p').textContent=''}
  image.onerror=()=>{get('.mount p').textContent='画像を取得できませんでした。'}
  image.referrerPolicy='no-referrer'
  image.src=src
  size(false)
  if(!viewer.open)viewer.showModal()
 }
 function show(i){
  number=(i+pieces.length)%pieces.length
  present(number)
  const piece=pieces[number]
  view(piece.href,(number+1)+' / '+pieces.length+'　'+piece.querySelector('img').alt)
 }
 prev.hidden=next.hidden=!pieces.length
 prev.onclick=()=>show(number-1);next.onclick=()=>show(number+1)
 const large=()=>viewer.classList.contains('large')
 zoom.onclick=()=>{size(!large());mount.focus({preventScroll:true})}
 // Touch browsers can suppress click immediately after a swipe. Resolve
 // both actions on release and ignore any compatibility click for that tap.
 let touch,handled=false
 mount.onpointerdown=e=>{
  handled=false
  touch=e.isPrimary&&e.pointerType==='touch'?e:null
 }
 mount.onpointercancel=()=>{touch=null}
 mount.onpointerup=e=>{
  if(touch?.pointerId!==e.pointerId)return
  const dx=e.clientX-touch.clientX,dy=e.clientY-touch.clientY
  touch=null
  handled=true
  if(Math.hypot(dx,dy)<10&&e.target===image)size(!large(),e)
  else if(!large()&&Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.6)show(number+(dx<0?1:-1))
 }
 image.onclick=e=>{if(!handled)size(!large(),e)}
 close.onclick=()=>viewer.close()
 viewer.onclose=()=>opener?.focus({preventScroll:true})
 viewer.onkeydown=e=>{
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
  if(e.key==='Enter'&&e.target===mount){
   e.preventDefault()
   if(!e.repeat&&!zoom.disabled)zoom.click()
   return
  }
  if(!pieces.length||large())return
  const index={ArrowLeft:number-1,ArrowRight:number+1,Home:0,End:pieces.length-1}[e.key]
  if(!Number.isInteger(index))return
  e.preventDefault()
  show(index)
  mount.focus({preventScroll:true})
 }
 const art=pieces.length>0
 const slides=art?pieces:all('.film.framed')
 let slide=0
 if(slides.length){
  const vista=get('.vista'),label=get('.vista p')
  label.setAttribute('aria-live','polite')
  const mount=document.createElement(art?'button':'a')
  mount.className=art?'easel':'projection'
  const artImage=new Image()
  artImage.alt=''
  mount.append(artImage)
  if(art){
   mount.ariaLabel='額の作品を開く'
   mount.onclick=()=>{opener=mount;show(slide)}
  }else{
   mount.target='_blank';mount.rel='noopener'
  }
  const steps=document.createElement('div')
  steps.className='advance'
  const noun=art?'作品':'クリップ'
  steps.innerHTML='<button aria-label="前の'+noun+'">❮</button><output></output><button aria-label="次の'+noun+'">❯</button>'
  const action=document.createElement(art?'button':'a')
  action.textContent=art?'作品を開く　→':'Twitch で観る　↗'
  action.className='inspectAction'
  if(art)action.onclick=()=>{opener=action;show(slide)}
  else{action.target='_blank';action.rel='noopener'}
  steps.append(action)
  label.after(steps)
  vista.append(mount)
  present=n=>{
   slide=(n+slides.length)%slides.length
   const item=slides[slide]
   const src=item.querySelector('img')
   const link=item.querySelector('a')
   artImage.src=src.src
   label.textContent=art?src.alt:link.firstChild.textContent.trim()
   if(!art){
    const source=link.hostname.includes('youtube')?'YouTube':'Twitch'
    action.textContent=source+' で観る　↗'
    mount.href=action.href=link.href
    mount.dataset.screen=label.textContent
    mount.ariaLabel=label.textContent+' を映写室で再生（'+source+'）'
   }
   steps.querySelector('output').textContent=String(slide+1).padStart(2,'0')+'　/　'+String(slides.length).padStart(2,'0')
   for(const s of slides)s.classList.toggle('onStage',item===s)
  }
  steps.firstChild.onclick=()=>present(slide-1)
  steps.children[2].onclick=()=>present(slide+1)
  present(history.state?.bench?.slide||0)
  for(const [i,item] of slides.entries()){
   if(art)continue
   const still=item.querySelector('.still')
   still.hidden=false
   still.onclick=()=>{
    present(i)
    reader.scrollTop=0
    mount.focus({preventScroll:true})
   }
  }
 }
 root.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.origin!==location.origin)return
  if(a.dataset.movie)return
  if(a.dataset.piece!==undefined){e.preventDefault();opener=a;show(+a.dataset.piece)}
  else if(!a.hasAttribute('download')){e.preventDefault();go(a.pathname+a.hash)}
 },{signal})
 const search=get('input[type=search]'),note=get('.collection output')
 let timer,active
 function result(data){
  if(active!==data.lookup)return
  const ids=new Set(data.matches?.split(' ')||[])
  for(const row of rows)row.hidden=!!search.value.trim()&&!data.error&&!ids.has(row.id)
  for(const section of all('.collection section'))section.hidden=!!search.value.trim()&&!data.error&&!section.querySelector('.film:not([hidden])')
  note.textContent=data.error?'検索を利用できません。'+data.error:search.value.trim()?(rows.filter(r=>!r.hidden).length+all('.featureFilm:not([hidden])').length)+' 件':''
 }
 if(search){
  search.hidden=false
  search.oninput=()=>{
   clearTimeout(timer)
   const bill=get('.doubleBill')
   if(bill){
    const words=search.value.toLowerCase().trim().split(/\s+/)
    for(const film of bill.querySelectorAll('.featureFilm'))film.hidden=!words.every(w=>film.textContent.toLowerCase().includes(w))
    bill.hidden=!bill.querySelector('.featureFilm:not([hidden])')
   }
   active=++ticket
   const query=search.value.trim().replace(/\s+/g,' ')
   if(!query)return result({lookup:active})
   note.textContent='目録を検索中…'
   timer=setTimeout(()=>worker.postMessage({lookup:active,archiveIndex:true,query}),130)
  }
 }
 function select(){
  const id=location.hash.slice(1)
  const target=id&&get('#'+CSS.escape(id))
  if(search){
   const query=history.state?.bench?.query||''
   if(search.value!==query){search.value=query;search.oninput()}
  }
  if(target){
   if(target.closest('.doubleBill')&&search?.value){search.value='';search.oninput()}
   target.scrollIntoView({block:target.classList.contains('featureFilm')?'center':'start'})
   if(target.classList.contains('featureFilm'))target.querySelector('a').focus({preventScroll:true})
  }
 }
 return {select,result,snapshot:()=>({query:search?.value,slide,language}),close(){
  control.abort();clearTimeout(timer);opener=null;viewer.close();viewer.remove()
 }}
}
