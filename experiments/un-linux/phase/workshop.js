import {screenings} from './screening.js'
// Each strand belongs to the product with the same catalogue index.
function projection(canvas,signal,count){
 const ctx=canvas.getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const palette=['#ffcf77','#85ecff','#ccabff','#ffadbf','#8beacd','#ffbd87']
 const strands=Array.from({length:count},(_,j)=>{
  const points=new Float32Array(27*Math.ceil(1440/count))
  for(let i=0;i<points.length;i+=3){
   const t=i/points.length*2*Math.PI,s=i/3%9
   const phi=3*t+j*1.62/count+.045*s+.14*Math.sin(7*t+j)
   const tube=.37+.035*Math.cos(9*t+j*4)+.0016*s*s,r=.83+tube*Math.cos(phi)
   points[i]=r*Math.cos(2*t);points[i+1]=r*Math.sin(2*t);points[i+2]=tube*Math.sin(phi)
  }
  return points
 })
 let active=0,time=0,frame,last=0,visible=false
 function paint(){
  const w=canvas.width,h=canvas.height,scale=Math.min(w*.32,h*.43)
  const angle=.35+.32*Math.sin(time*.35),tilt=.4+.26*Math.cos(time*.38)
  const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(tilt),v=Math.sin(tilt)
  ctx.clearRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  for(let j=0;j<count;j++){
   const p=strands[j],lit=active===j
   ctx.fillStyle=palette[j%palette.length]
   for(let i=0;i<p.length;i+=3){
    const x=p[i]*c-p[i+1]*s,y=p[i]*s+p[i+1]*c,z=y*u+p[i+2]*v
    const k=scale/(1.1-.18*z),b=y*v-p[i+2]*u
    const size=Math.max(.9,(1.2+z*.49)*scale/(lit?95:160))
    ctx.globalAlpha=Math.min(1,(lit ? .77 : .225)+.18*z)
    ctx.fillRect(w*.5+(x*.92+b*.38)*k,h*.5+(b*.92-x*.38)*k,size,size)
   }
  }
 }
 function tick(now){
  if(now-last>=42){time+=Math.min(.1,(now-last)/1000);last=now;paint()}
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame)
  if(visible&&!document.hidden&&!reduce.matches)frame=requestAnimationFrame(tick)
  else if(visible)paint()
 }
 const resize=new ResizeObserver(()=>{
  const ratio=Math.min(2,devicePixelRatio)
  canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio)
  paint()
 })
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
 resize.observe(canvas);io.observe(canvas)
 reduce.addEventListener('change',sync,{signal})
 document.addEventListener('visibilitychange',sync,{signal})
 signal.addEventListener('abort',()=>{io.disconnect();resize.disconnect();cancelAnimationFrame(frame)})
 return i=>{active=i;paint()}
}

const colors=['#ffda85','#ff997a','#7eedee','#ff87ad','#9bc0ff','#c59bff','#adeda3']
const tau=2*Math.PI,inner=120,outer=319,twist=1.32
// One stable position per dictionary record in both the atlas and ELES.
function starAt(i,count){
 const t=(i*.61803398875)%1,r=Math.sqrt(inner**2+t*(outer**2-inner**2)),a=i/count*tau+t*twist-2
 return {x:480+r*Math.cos(a),y:370+r*Math.sin(a),r:1.5+((i+1)%7)*.22}
}

function lexicon(root,reader,signal){
 const box=root.querySelector('.dictionary-specimen')
 const fields=[...root.querySelectorAll('.dictionary-field')]
 const panel=document.createElement('div')
 panel.className='starIndex'
 panel.innerHTML=`<canvas width="960" height="740" aria-hidden="true"></canvas>
 <div class="starCaption">語彙星図　 /　星を選んで分野を絞る</div>
 <label>辞書を引く<input type="search" placeholder="読み・表記で検索" maxlength="100"></label>
 <div class="domains"></div><div class="matches" role="status"></div>
 <ol></ol><div class="turn"><button>‹ 前へ</button><button>次へ ›</button></div>`
 const chart=panel.querySelector('canvas'),ctx=chart.getContext('2d')
 if(!ctx)return
 const input=panel.querySelector('input'),list=panel.querySelector('ol'),status=panel.querySelector('.matches')
 const [prev,next]=panel.querySelectorAll('button')
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
 const names=fields.map(el=>el.querySelector('h3').textContent)
 const stored=history.state?.bench?.lex
 let group=stored?.group??-1,offset=stored?.offset||0
 input.value=stored?.word||''
 const snapshot=()=>({word:input.value,group,offset})
 const buttons=['全分野',...names].map((name,i)=>{
  const button=document.createElement('button')
  button.textContent=name
  button.style.setProperty('--field',colors[i-1]||'#ffefd1')
  button.onclick=()=>{group=group===i-1?-1:i-1;offset=0;render()}
  panel.querySelector('.domains').append(button)
  return button
 })
 let stars=[]
 const size=5
 const stops=[]
 function sector(e){
  const rect=chart.getBoundingClientRect()
  const x=(e.clientX-rect.left)*chart.width/rect.width-480
  const y=(e.clientY-rect.top)*chart.height/rect.height-370
  const t=(x*x+y*y-inner**2)/(outer**2-inner**2)
  if(t<0||t>1)return -1
  const phase=(Math.atan2(y,x)-t*twist+2+tau)/tau%1
  return stops.findIndex(end=>phase<end)
 }
 let hover=-1
 function point(g){
  if(hover===g)return
  hover=g
  chart.style.cursor=g<0?'':'pointer'
  buttons.forEach((b,i)=>b.classList.toggle('pointed',g>=0&&i===g+1))
  panel.querySelector('.starCaption').textContent=g<0?(group<0?'語彙星図　 /　星を選んで分野を絞る':names[group]+'　 /　もう一度選んで全分野へ'):names[g]+'　 /　'+(g===group?'全分野に戻る':'この分野を選ぶ')
 }
 chart.onpointermove=e=>point(sector(e))
 chart.onpointerleave=()=>point(-1)
 chart.onclick=e=>{
  const g=sector(e)
  if(g<0)return
  const top=chart.getBoundingClientRect().top
  buttons[g+1].click()
  reader.scrollTop+=chart.getBoundingClientRect().top-top
  point(-1)
  if(e.pointerType==='mouse')point(g)
 }
 function render(){
  panel.querySelector('.starCaption').textContent=group<0?'語彙星図　 /　星を選んで分野を絞る':names[group]+'　 /　もう一度選んで全分野へ'
  const words=normalize(input.value).trim().split(/\s+/).filter(Boolean)
  const filtered=group>=0||words.length>0
  const results=[]
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group+1)))
  ctx.clearRect(0,0,960,740)
  ctx.strokeStyle='#e3caff55'
  for(const r of [98,112,326,337,356]){
   ctx.beginPath();ctx.arc(480,370,r,0,Math.PI*2);ctx.stroke()
  }
  for(const star of stars){
   const {g,x,y,key}=star
   const hit=(group<0||g===group)&&words.every(w=>key.includes(w))
   if(hit)results.push(star)
   ctx.globalAlpha=hit?1:.11
   ctx.fillStyle=colors[g]
   ctx.beginPath();ctx.arc(x,y,hit&&filtered?4:star.r,0,Math.PI*2);ctx.fill()
  }
  ctx.globalAlpha=1;ctx.fillStyle='#fff0ce';ctx.textAlign='center';ctx.font='54px Georgia'
  ctx.fillText(results.length.toLocaleString('ja-JP'),480,377)
  ctx.font='23px serif';ctx.fillText(group<0?'全分野':names[group],480,419)
  if(offset>=results.length)offset=0
  const end=Math.min(offset+size,results.length)
  status.textContent=!filtered?'':results.length?results.length.toLocaleString('ja-JP')+' 語　 /　'+(offset+1)+' – '+end:'一致する語がありません'
  list.replaceChildren()
  if(filtered)for(const {row,g} of results.slice(offset,end)){
   const li=document.createElement('li')
   for(const [tag,value] of [['b',row[1]],['span',row[0]],['small',row[2]+' · '+names[g]]]){
    const el=document.createElement(tag);el.textContent=value;li.append(el)
   }
   list.append(li)
  }
  prev.parentNode.hidden=!filtered||results.length<=size
  prev.disabled=!offset;next.disabled=end>=results.length
 }
 input.oninput=()=>{offset=0;render()}
 prev.onclick=()=>{offset-=size;render()}
 next.onclick=()=>{offset+=size;render()}
 fetch('/vocabulary.json',{signal}).then(async res=>{
  if(!res.ok)throw Error('HTTP '+res.status)
  const groups=await res.json()
  if(signal.aborted)return
  const count=groups.reduce((n,rows)=>n+rows.length,0)
  let i=0
  for(const [g,rows] of groups.entries()){
   if(rows.length!==Number(fields[g].dataset.entryCount))throw Error('分野別語数が一致しません')
   for(const row of rows){
    stars.push({row,g,key:normalize(row[0]+' '+row[1]),...starAt(i++,count)})
   }
   stops.push(i/count)
  }
  render()
  box.before(panel)
  panel.after(box)
  box.classList.add('withStars')
  if(stored&&history.state?.scroll!=null)reader.scrollTop=history.state.scroll
  for(const [g,field] of fields.entries()){
   const b=document.createElement('button')
   b.textContent='この分野を引く　↑'
   b.onclick=()=>{input.value='';group=g;offset=0;render();input.focus({preventScroll:true});input.scrollIntoView({block:'center'})}
   field.append(b)
  }
 }).catch(e=>{
  if(!signal.aborted)box.append('語彙星図を開けません。'+e.message)
 })
 return snapshot
}


let lookupSerial=0
export function mount(root,reader,worker,go){
 const abort=new AbortController(),signal=abort.signal
 const exhibit=setupExhibit(root,reader,signal,go)
 if(exhibit?.special)return {ready:exhibit.ready,select:exhibit.select,snapshot:exhibit.snapshot,close:()=>abort.abort()}
 screenings(root,signal)
 const one=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
 const links=all('.tool'),plates=all('.plate')
 const light=one('.benchHero canvas')?projection(one('.benchHero canvas'),signal,links.length):null
 const listing=plates.length>1
 const lex=one('.dictionary-specimen')?lexicon(root,reader,signal):null
 const compare=document.createElement('button')
 compare.className='compare'
 let comparing=false
 function view(value){
  comparing=value
  compare.textContent=value?'個別に見る':'製品を見比べる'
  compare.setAttribute('aria-pressed',String(value))
  one('.bench').classList.toggle('comparing',value)
 }
 if(listing){
  one('aside .serial').append(compare)
  view(!!history.state?.bench?.comparing)
  const specs=all('.plate li')
  for(const item of specs){
   const term=item.textContent
   if(!specs.some(other=>other!==item&&other.textContent===term))continue
   const button=document.createElement('button')
   button.textContent=term
   button.setAttribute('aria-label',term+' で製品を絞り込む')
   button.onclick=()=>{
    search.value=search.value===term?'':term
    search.oninput()
    search.focus({preventScroll:true})
    one('.bench').scrollIntoView({block:'start'})
   }
   item.replaceChildren(button)
  }
  compare.onclick=()=>{view(!comparing);filter()}
 }
 root.querySelector('.atelier').classList.toggle('detailPage',plates.length===1)
 const search=one('.lookup input'),note=one('output')
 const hint=document.createElement('div')
 hint.className='termNote'
 if(search)note.after(hint)
 function describe(){
  const term=search.value.trim().toUpperCase()
  hint.textContent=term==='UNMF/Z'?'UNMF/Z は U.N. アプリ間で顔や体の動きを渡す形式です。':
   ['VMC','VMC/UDP','VMC/OSC'].includes(term)?'VMC はアバターの姿勢や表情をアプリ間で送受信するための通信規格です。':
   term==='WAIDAYO'?'Waidayo の表情は「Sub Send Motion」から U.N. Motion の VMC 入力へ送れます。':
   term==='IFACIALMOCAP'?'iFacialMocap は iPhone などで捉えた顔の動きを送るアプリです。':''
 }
 for(const serial of all('.plate .serial')){
  const jump=document.createElement('button')
  jump.className='toIndex'
  jump.textContent='↑ 製品索引'
  jump.onclick=()=>{
   if(!listing&&exhibit)return go('/software/#apps')
   if(listing&&!comparing&&section==='apps'&&!search.value){go('/software/#apps',{});return}
   if(!one('.bench aside'))return go('/software/#apps')
   const index=one('.bench aside')
   reader.scrollTop+=index.getBoundingClientRect().top-(one('.concourse')||reader.querySelector('.readingBar')).getBoundingClientRect().bottom-12
   const target=one('.tool[aria-current]:not([hidden])')||search
   target.focus({preventScroll:true})
  }
  serial.append(jump)
 }
 const gallery=document.createElement('dialog')
 gallery.className='loupe'
 gallery.innerHTML='<button type="button" aria-label="拡大を閉じる">閉じる　×</button><img alt="">'
 root.querySelector('.atelier').append(gallery)
 const frames=all('.samples .glass')
 const picture=gallery.querySelector('img')
 let frame=-1
 function display(link){
  const sample=link.closest('.samples')
  picture.src=link.href
  picture.alt=sample?sample.closest('.feature').querySelector('h3').textContent+'　'+([...sample.querySelectorAll('.glass')].indexOf(link)+1)+' / '+sample.querySelectorAll('.glass').length:link.querySelector('img').alt
  gallery.ariaLabel=picture.alt
  frame=frames.indexOf(link)
 }
 gallery.onclick=()=>gallery.close()
 if(frames.length){
  const strip=document.createElement('div')
  strip.innerHTML='<button>‹ 前の作例</button><span aria-live="polite"></span><button>次の作例 ›</button>'
  strip.className='frameStrip'
  gallery.prepend(strip)
  function advance(delta){
   display(frames[(frame+delta+frames.length)%frames.length])
   strip.querySelector('span').textContent=picture.alt
  }
  strip.onclick=e=>{e.stopPropagation();if(e.target.matches('button'))advance(e.target===strip.firstChild?-1:1)}
  gallery.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return
   if(e.key==='ArrowRight')advance(1)
   if(e.key==='ArrowLeft')advance(-1)
  }
 }
 const tabs=all('[data-section]')
 const entries=links.map(a=>a.querySelector('[data-group]').dataset)
 const groupFor=key=>entries[links.findIndex(a=>a.dataset.tool===key)]?.group
 const lab=one('.elesLab')
 let loading=false
 async function startLab(){
  if(loading||signal.aborted)return
  loading=true
  lab.hidden=false
  lab.textContent='検索式の実験卓を準備しています…'
  try{
   const {mountLab}=await import('/eles-lab.js')
   if(signal.aborted)return
   await mountLab(lab,links.map((a,i)=>({
    key:a.dataset.tool,query:entries[i].query,title:a.querySelector('b').textContent,no:a.querySelector('i').textContent
   })),signal,{colors,starAt})
  }catch(error){
   if(signal.aborted)return
   console.warn('ELES',error)
   loading=false
   const retry=document.createElement('button')
   retry.textContent='もう一度開く'
   retry.onclick=startLab
   lab.replaceChildren('実験卓を開けませんでした。　',retry)
  }
 }
 let selected='',section='apps'
 let ticket,delay,query
 function result(data){
  if(!ticket||data.lookup!==ticket||signal.aborted||search.value!==query)return
  clearTimeout(delay)
  ticket=0
  if(data.error)console.warn('un-software search',data.error)
  filter(data.error?null:new Set(data.matches.split(' ')))
 }
 function lookup(){
  clearTimeout(delay)
  ticket=0
  query=search.value
  const text=query.trim().replace(/\s+/g,' ')
  if(!text||text.length>80||text.includes('\0'))return filter()
  ticket=++lookupSerial
  const lookup=ticket
  delay=setTimeout(()=>{
   delay=setTimeout(()=>result({lookup,error:'Lookup timeout'}),150)
   worker.postMessage({lookup,query:text})
  },65)
 }
 signal.addEventListener('abort',()=>clearTimeout(delay),{once:true})
 function filter(matches){
  if(!matches){clearTimeout(delay);ticket=0}
  const term=search.value.trim().toLowerCase()
  const words=term?term.split(/\s+/):[]
  describe()
  tabs.forEach(a=>{
   if(!term&&a.dataset.section===section)a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
  })
  for(const b of all('.plate li button'))b.setAttribute('aria-pressed',String(b.textContent===search.value))
  links.forEach((a,i)=>{
   const label=a.textContent.toLowerCase()
   a.hidden=term?!(matches?.has(a.dataset.tool)||words.every(w=>label.includes(w)||(!matches||window.libraryLanguage.isEnglish())&&entries[i].query.includes(w))):entries[i].group!==section
  })
  const shown=links.filter(a=>!a.hidden)
  one('aside .serial small').textContent=term?'全展示':shown.length+' 件'
  note.textContent=!shown.length?'該当する製品はありません':term?shown.length+' 件':''
  if(listing&&shown.length&&!shown.some(a=>a.dataset.tool===selected))selected=shown[0].dataset.tool
  const browse=listing&&!comparing&&section==='apps'&&['','#apps'].includes(location.hash)
  one('.bench').classList.toggle('browse',!!browse)
  choose(selected)
  if(browse)for(const a of links)a.removeAttribute('aria-current')
 }
 function snapshot(){return {...exhibit?.snapshot(),query:search?.value||'',selected,section,comparing,lex:lex?.()}}
 function choose(key){
  const index=links.findIndex(a=>a.dataset.tool===key)
  if(index<0)return
  selected=key
  links.forEach((a,i)=>{
   if(i===index)a.setAttribute('aria-current',listing?'location':'page')
   else a.removeAttribute('aria-current')
  })
  if(listing)plates.forEach((el,i)=>el.hidden=links[i].hidden||(!comparing&&el.id!==key))
  if(lab&&!comparing&&key==='eles'&&!lab.closest('.plate').hidden)startLab()
  light?.(index)
 }
 function select(){
  let id=location.hash.slice(1)
  try{id=decodeURIComponent(id)}catch{return}
  if(exhibit?.select())return
  if(!links.length){
   const el=root.querySelector('#'+CSS.escape(id||'none'))
   if(el)el.scrollIntoView()
   return
  }
  const saved=history.state?.bench
  if(listing)view(!!saved?.comparing)
  const department=tabs.find(a=>a.dataset.section===id)
  const key=plates.find(p=>p.id===(saved?.selected||id))?.id||plates[0].id
  section=saved?.section||department?.dataset.section||groupFor(key)
  selected=department&&!saved?links[entries.findIndex(e=>e.group===section)].dataset.tool:key
  search.value=saved?.query||''
  filter()
  if(department&&history.state?.scroll==null){
   const bar=one('.departments')
   reader.scrollTop+=bar.getBoundingClientRect().top-(one('.concourse')||reader.querySelector('.readingBar')).getBoundingClientRect().bottom
   department.focus({preventScroll:true})
   return
  }
  if((history.state?.showProduct||listing&&id===key)&&history.state?.scroll==null){
   if(comparing){one('#'+CSS.escape(key)).scrollIntoView({block:'center'});return}
   const pane=one('.plates')
   reader.scrollTop+=pane.getBoundingClientRect().top-(one('.concourse')||reader.querySelector('.readingBar')).getBoundingClientRect().bottom-18
   const title=pane.querySelector('.plate:not([hidden]) h2')
   if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
  }
 }
 if(search){
  search.parentElement.hidden=false
  search.placeholder='全展示を検索'
  search.setAttribute('aria-label','製品名・用途・技術で全展示を検索')
  search.oninput=lookup
 }
 for(const el of all('.terms')){
  const button=el.querySelector('button')
  const key='usn:terms-accepted'
  function state(){try{return JSON.parse(sessionStorage.getItem(key))||{}}catch{return {}}}
  function allow(){
   const a=document.createElement('a')
   a.textContent='ダウンロード　↓';a.href=el.dataset.file;a.download=''
   a.className='btn';button.replaceWith(a)
  }
  button.hidden=false
  if(state()[el.dataset.item]===true)allow()
  button.onclick=()=>{
   try{sessionStorage.setItem(key,JSON.stringify({...state(),[el.dataset.item]:true}))}catch{/* in this document only */}
   allow()
  }
 }
 root.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(e.defaultPrevented||!a||a.protocol==='unpm:'||a.hasAttribute('download')||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||a.origin!==location.origin)return
  if(a.pathname.includes('/terms/'))return
  if(a.classList.contains('glass')){
   e.preventDefault()
   display(a)
   if(frames.length)gallery.querySelector('.frameStrip span').textContent=picture.alt
   gallery.showModal()
  }else if(a.pathname.startsWith('/software/')||['/dictionary/','/beatsaber/'].includes(a.pathname)){
   e.preventDefault()
   go(a.pathname+a.hash,{showProduct:(a.pathname==='/software/'&&!!a.hash)})
  }
 },{signal})
 for(const a of all('a[href]')){
  if(a.protocol==='https:'&&a.origin!==location.origin){a.target='_blank';a.rel='noopener'}
 }
 return {select,snapshot,result,close(){abort.abort();gallery.close();gallery.remove()}}
}
