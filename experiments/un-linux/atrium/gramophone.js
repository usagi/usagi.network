function mountNotes(discs){
 const booklet=document.createElement('dialog')
 booklet.className='liner'
 booklet.innerHTML='<div class="linerBar"><span>LINER NOTES</span><button autofocus>閉じる　×</button></div><div class="spreadNote"><div></div><p tabindex="0"></p></div>'
 const spread=booklet.querySelector('.spreadNote')
 booklet.querySelector('button').onclick=()=>booklet.close()
 for(const work of discs.querySelectorAll('.press')){
  const takes=[...work.querySelectorAll('.take')]
  if(takes.length<2)continue
  const picker=document.createElement('select')
  picker.className='takePicker'
  picker.ariaLabel=work.querySelector('strong').textContent+' の録音'
  takes.forEach((take,i)=>picker.add(new Option(take.dataset.edition,String(i))))
  picker.onchange=()=>takes.forEach((take,i)=>take.hidden=i!==picker.selectedIndex)
  picker.onchange()
  work.append(picker)
 }
 for(const album of discs.querySelectorAll('.take')){
  const link=album.querySelector('.recordLink'),details=album.querySelector('details')
  const notes=document.createElement('button')
  notes.className='openNotes'
  notes.textContent='✧　ライナーノーツ'
  notes.ariaLabel=link.querySelector('strong').textContent+' のライナーノーツ'
  notes.setAttribute('aria-haspopup','dialog')
  notes.onclick=()=>{
   const jacket=link.cloneNode(true)
   jacket.querySelector('img')?.setAttribute('loading','eager')
   const action=document.createElement('span')
   action.textContent='SoundCloud で聴く　↗'
   action.className='listenAt'
   jacket.append(action)
   spread.firstChild.replaceChildren(jacket)
   spread.lastChild.textContent=details.querySelector('p').textContent
   booklet.ariaLabel=notes.ariaLabel
   booklet.showModal()
   booklet.scrollTop=spread.lastChild.scrollTop=0
  }
  details.replaceWith(notes)
 }
 discs.append(booklet)
}
function mountGramophone(){
 paper.featuredTrack=null
 const cover=paper.querySelector('.cover')
 cover.querySelector('small').textContent='USAGI.NETWORK　 /　 ATRIUM'
 cover.querySelector('p').textContent='今月の推薦盤'
 const stage=document.createElement('div')
 stage.className='scene'
 stage.innerHTML=`<button class="platter" aria-label="レコードを再生"></button>
 <svg viewBox="0 0 1536 1024" aria-hidden="true">
 <defs>
 <linearGradient id="brass" x2="0" y2="1">
 <stop stop-color="#633111"/><stop offset=".16" stop-color="#ffe5a9"/><stop offset=".32" stop-color="#c3762f"/><stop offset=".62" stop-color="#78350e"/><stop offset=".85" stop-color="#ffbc52"/><stop offset="1" stop-color="#503015"/>
 </linearGradient>
 <radialGradient id="cap" cx=".35" cy=".2" r=".8">
 <stop stop-color="#fff9c0"/><stop offset=".22" stop-color="#edaa56"/><stop offset=".58" stop-color="#783105"/><stop offset=".88" stop-color="#fdab47"/><stop offset="1" stop-color="#47200d"/>
 </radialGradient>
 </defs>
 <g transform="translate(1100 626) scale(1 .19)">
 <g class="wax">
 <circle r="78" fill="var(--label)" stroke="#f8c478" stroke-width="4"/>
 <circle r="66" fill="none" stroke="#fff4c9" stroke-width="2"/>
 <path fill="#ffdda0" d="M0 -63L6 -17 21 -25 14 -9 49 0 14 8 21 23 6 16 0 46 -6 16 -23 24 -14 8 -48 0 -14 -8 -21 -25 -6 -17Z"/>
 </g></g>
 <path d="M1094 627V617Q1100 609 1106 617V627Z" fill="url(#cap)"/>
 <g fill="url(#cap)" stroke="#58250d" stroke-width="2">
 <ellipse cx="1384" cy="663" rx="32" ry="10"/><path d="M1363 659V608H1405V659Q1385 671 1363 659Z"/>
 <ellipse cx="1384" cy="608" rx="25" ry="11"/></g>
 <g class="arm">
 <path d="M1384 607Q1350 583 1320 611L1280 627" stroke="#341c13" stroke-width="21" fill="none"/>
 <path d="M1384 607Q1350 583 1320 611L1280 627" stroke="url(#brass)" stroke-width="17" fill="none"/>
 <path d="M1384 601Q1348 578 1317 606L1278 621" stroke="#ffe2a1" stroke-width="2" fill="none"/>
 <g class="pickup" transform="translate(1276 623)"><path d="M0 16L-6 33" stroke="#ffe6ab" stroke-width="3"/>
 <circle r="24" fill="url(#cap)" stroke="#572006" stroke-width="2"/>
 <circle r="17" fill="#402540" stroke="#ffcb68" stroke-width="2"/>
 <path fill="#ffd795" d="M0 -15L4 -4 14 0 4 4 0 15 -4 4 -14 0 -4 -4Z"/></g></g>
 <ellipse cx="1384" cy="604" rx="17" ry="10" fill="url(#cap)"/>
 <g class="stardust"></g>
 </svg>`
 paper.prepend(stage)
 for(const row of paper.querySelectorAll('.song')){
  const personal=row.classList.contains('personal')
  const id=personal?row.dataset.track:row.dataset.disc||row.pathname.split('/').pop().split('.')[0]
  row.dataset.disc=id
  if(site?.editions&&!personal){
   row.id='record-'+id
   if(row.id===location.hash.slice(1))paper.featuredTrack=row.dataset.track
  }
  row.setAttribute('role','button')
  row.onkeydown=e=>{if(e.key===' '){e.preventDefault();row.click()}}
  const sleeve=document.createElement('div')
  sleeve.className='sleeve'
  if(personal){
   row.style.setProperty('--label','hsl('+(parseInt(id.slice(-4),16)%360)+' 46% 34%)')
   row.title=row.querySelector('strong').textContent
   sleeve.append(recordJacket(id))
  }
  else{
   const image=new Image()
   image.src=site?.editions?'/films/'+id+'-cover.webp':'/atrium/'+id+'.webp'
   image.alt=''
   sleeve.append(image)
  }
  row.prepend(sleeve)
 }
 installRack()
 const deck=document.createElement('div')
 deck.className='deck'
 deck.innerHTML=`<div class="tune"><strong></strong><span></span></div>
 <div class="transport"><button aria-label="前の曲">❮</button><button class="spin"></button><button aria-label="次の曲">❯</button></div>
 <div class="groove"><output></output><input aria-label="レコードの再生位置" type="range" min="0" max="1" step=".1"><output></output></div>`
 if(site?.editions){
  const bar=document.createElement('div')
  bar.className='editions'
  bar.innerHTML='<div role="group" aria-label="収録版"><button>歌入り</button><button>インスト</button></div><a>映写室で観る　→</a>'
  bar.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>chooseEdition(i===1))
  const movie=bar.querySelector('a')
  movie.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
   e.preventDefault()
   site.go(movie.pathname+movie.hash)
  }
  deck.append(bar)
  if(typeof mountPress==="function")mountPress(deck)
  paper.querySelector('section').addEventListener('click',()=>{paper.featuredTrack=null},true)
  deck.querySelector('.transport').addEventListener('click',e=>{if(!e.target.closest('.spin'))paper.featuredTrack=null},true)
  const date=new Date()
  if(date.getMonth()===0&&date.getDate()<=10)cover.querySelector('p').textContent='正月の一枚　／　春の七草'
 }
 paper.append(deck)
 const discs=sheet.querySelector('.publicDiscs')
 if(site&&discs){
  mountNotes(discs)
  const jump=document.createElement('button')
  jump.className='toDiscs'
  jump.textContent='音盤目録　'+discs.querySelectorAll('.press').length+' 作品　↓'
  jump.onclick=()=>{discs.focus({preventScroll:true});discs.scrollIntoView()}
  paper.append(jump)
  const back=document.createElement('button')
  back.className='toPlayer'
  back.textContent='↑　蓄音機に戻る'
  back.onclick=()=>{
   reader.scrollTop=0
   spin.focus({preventScroll:true})
  }
  discs.append(back)
 }
 const [prev,spin,next]=deck.querySelectorAll('button')
 const play=()=> (paper.querySelector('.song[data-track="'+paper.featuredTrack+'"]')||paper.querySelector('.song.selected')||paper.activeShelf?.[0]||paper.querySelector('.song')).click()
 stage.querySelector('button').onclick=spin.onclick=play
 prev.onclick=()=> (paper.querySelector('.selected')?musicCommand('PREV'):paper.querySelector('.song:last-child').click())
 next.onclick=()=>musicCommand('NEXT')
 deck.querySelector('input').onchange=checkpoint
 deck.querySelector('input').oninput=e=>{recording.currentTime=+e.target.value;updateTime()}
}
function syncGramophone(){
 if(!paper.querySelector('.deck'))return
 const current=paper.querySelector('.song[data-track="'+(paper.featuredTrack??recording.dataset.track)+'"]')||paper.querySelector('.song')
 const editions=paper.querySelector('.editions')
 if(editions){
  editions.hidden=current.classList.contains('personal')
  if(typeof refreshPress==='function')refreshPress(current)
  editions.querySelectorAll('button').forEach((button,i)=>{
   button.ariaPressed=String(take===i)
   button.disabled=!!musicPending
  })
  const movie=editions.querySelector('a')
  movie.hidden=!site.movies.includes(current.dataset.disc)
  movie.href=movie.hidden?'/stream/':'/stream/#mv-'+current.dataset.disc
  movie.ariaLabel=current.querySelector('strong').textContent+'の映像を映写室で選ぶ'
 }
 const pending=preparing&&paper.querySelector('.song[data-track="'+preparing+'"]')
 for(const control of paper.querySelectorAll('.platter,.spin,.deck input'))control.disabled=!!pending
 if(pending){
  paper.pickShelf?.(pending)
  paper.querySelector('.tune strong').textContent=pending.querySelector('strong').textContent
  paper.querySelector('.tune span').textContent='盤を載せています…'
  paper.classList.remove('running')
  return
 }
 const running=musicActive&&current.dataset.track===recording.dataset.track&&!recording.paused&&!recording.ended
 if(paper.dataset.disc!==current.dataset.disc){
  paper.dataset.disc=current.dataset.disc
  paper.pickShelf?.(current)
 }
 paper.style.setProperty('--label',current.classList.contains('personal')?current.style.getPropertyValue('--label'):'')
 paper.classList.toggle('running',running)
 alignRecord()
 syncLights()
 paper.querySelector('.tune strong').textContent=current.querySelector('strong').textContent
 paper.querySelector('.tune span').textContent=current.querySelector('span').textContent
 const spin=paper.querySelector('.spin')
 spin.textContent=running?'Ⅱ':'▶'
 spin.title=spin.ariaLabel=paper.querySelector('.platter').ariaLabel=running?'レコードを休止':current.dataset.track===recording.dataset.track&&recording.currentTime?songClock(recording.currentTime)+' から再開':'レコードを再生'
 for(const row of paper.querySelectorAll('.song')){
  const active=running&&row===current
  row.ariaPressed=String(active)
  row.ariaLabel=row.querySelector('strong').textContent+(active?'を休止':'を再生')
 }
 syncNeedle()
}
function syncNeedle(){
 const seek=paper.querySelector('.groove input')
 if(!seek)return
 const preview=paper.featuredTrack!=null&&paper.featuredTrack!==recording.dataset.track
 seek.disabled=preview||songSeek.disabled||!recording.src
 seek.max=preview?1:songSeek.max
 seek.value=preview?0:songSeek.value
 seek.previousElementSibling.textContent=preview?'0:00':$('#songTime').textContent||'0:00'
 seek.nextElementSibling.textContent=preview?'–:––':$('#songDuration').textContent||'–:––'
 const progress=seek.value/seek.max
 seek.style.setProperty('--fill',progress*100+'%')
 // Project the fixed-length arm onto the tilted platter. Lift the pickup on pause.
 const angle=2+progress*.4
 const x=1384+277*Math.cos(angle)+6
 const y=608+277*Math.sin(angle)*.19-33
 needleX=x-6;needleY=y+33
 const arm=paper.querySelector('.arm')
 arm.querySelector('.pickup').setAttribute('transform','translate('+x+' '+y+')')
 const bend='Q'+(x+74)+' '+(y-40)+' '+(x+44)+' '+(y-12)
 const pipe='M1384 607'+bend+'L'+x+' '+y
 const [rim,tube,glint]=arm.children
 rim.setAttribute('d',pipe)
 tube.setAttribute('d',pipe)
 glint.setAttribute('d',pipe)
 glint.setAttribute('transform','translate(0 -6)')
}

function alignRecord(){
 const rotation=paper.querySelector('.wax')?.getAnimations()[0]
 if(rotation)rotation.currentTime=recording.currentTime*1000
}
recording.addEventListener('seeked',alignRecord)
recording.addEventListener('waiting',()=>paper.classList.remove('running'))
recording.addEventListener('playing',syncGramophone)

// The stylus is the emitter, not the rotating label. Coordinates are in the illustration's viewBox.
let needleX,needleY,lightTimer
function stopLights(){
 clearTimeout(lightTimer)
 paper.querySelector('.stardust')?.replaceChildren()
}
function syncLights(){
 stopLights()
 const layer=paper.querySelector('.stardust')
 const cues=pulses[recording.dataset.track]
 if(!layer||!cues||!reader.open||document.hidden||motion.matches||recording.paused||recording.seeking||recording.readyState<3)return
 let i=cues.findIndex(frame=>frame*.02>=recording.currentTime)
 if(i<0)return
 function scheduleLight(){
  const now=recording.currentTime
  while(i<cues.length&&cues[i]*.02<=now){
   if(now-cues[i]*.02<.08&&recording.volume>0&&!recording.muted)emitDust(layer,i)
   i++
  }
  if(i<cues.length)lightTimer=setTimeout(scheduleLight,Math.max(20,(cues[i]*.02-now)*1000))
 }
 scheduleLight()
}
function emitDust(layer,beat){
 for(let n=0;n<4;n++){
  const mote=document.createElementNS('http://www.w3.org/2000/svg','path')
  const phase=beat*2.4+n*1.8
  const drift=39*Math.sin(phase)-37, rise=86+42*Math.cos(phase*.57)+n*11
  const size=n===0?1.16:.46+n*.11
  mote.setAttribute('d','M0 -10 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -1 0 -10')
  mote.setAttribute('fill',n===2?'#ffd18a':'#fff3b6')
  layer.append(mote)
  const at=(x,y,s)=>'translate('+(needleX+x)+'px,'+(needleY+y)+'px) scale('+s+')'
  const flight=mote.animate([
   {transform:at(0,0,.15),opacity:0},
   {transform:at(drift*.28,-rise*.24,size),opacity:1,offset:.18},
   {transform:at(drift*.9-9,-rise*.67,size*.71),opacity:.82,offset:.6},
   {transform:at(drift,-rise,.06),opacity:0}
  ],{duration:1120+n*130,delay:n*34,easing:'ease-out'})
  flight.onfinish=()=>mote.remove()
 }
}
for(const event of ['seeking','pause','waiting','ended','emptied'])recording.addEventListener(event,stopLights)
recording.addEventListener('seeked',syncLights)
document.addEventListener('visibilitychange',syncLights)
motion.addEventListener('change',syncLights)

// A small guilloche sleeve cut from each pressing's permanent identifier.
function recordJacket(id){
 const seed=parseInt(id.slice(-8),16)
 const petals=5+seed%9,tilt=(seed>>>8)%36,hue=(seed>>>16)%360
 const face=document.createElement('div')
 face.className='jacket'
 face.style.setProperty('--hue',hue)
 const paths=Array.from({length:petals*2},(_,i)=>'<ellipse cx="100" cy="100" rx="76" ry="'+(19+seed%29)+'" transform="rotate('+(tilt+i*90/petals)+' 100 100)"/>').join('')
 face.innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true">
 <g fill="none" stroke="#ffdea3">
 <path d="M7 7H193V193H7Z M10 10H190V190H10Z" stroke-width=".6"/>
 <circle cx="100" cy="100" r="81" stroke-dasharray="1 2"/>
 <g opacity=".73" stroke-width=".65">${paths}</g>
 <circle cx="100" cy="100" r="25" fill="#211731"/><circle cx="100" cy="100" r="29" stroke-width=".5"/>
 <path fill="#ffdf9a" d="M100 80 Q102 98 117 100 Q102 102 100 120 Q98 102 83 100 Q98 98 100 80"/>
 <path d="m17 17 7 0 -7 7z M183 17h-7l7 7z M17 183h7l-7-7z M183 183h-7l7-7z"/>
 </g></svg>`
 return face
}
function installRack(){
 const list=paper.querySelector('section')
 const rows=[...list.querySelectorAll('.song')]
 const mine=rows.filter(row=>row.classList.contains('personal'))
 paper.pickShelf=null
 paper.activeShelf=null
 if(!mine.length)return
 const originals=rows.filter(row=>!row.classList.contains('personal'))
 const rack=document.createElement('div')
 rack.className='rack'
 rack.innerHTML='<button>収録曲</button><button>私のレコード</button><button aria-label="前の棚">‹</button><output></output><button aria-label="次の棚">›</button>'
 const [studio,local,back,next]=rack.querySelectorAll('button')
 const total=Math.ceil(mine.length/2)
 let page=0
 function show(n){
  page=n
  studio.ariaPressed=String(!n);local.ariaPressed=String(!!n)
  studio.hidden=!originals.length
  back.disabled=n===(originals.length?0:1);next.disabled=n===total
  rack.querySelector('output').textContent=n?(n+' / '+total):'✧'
  const visible=n?mine.slice((n-1)*2,n*2):originals
  paper.activeShelf=visible
  for(const row of rows){
   row.hidden=!visible.includes(row)
   row.style.order=visible.indexOf(row)
  }
 }
 studio.onclick=()=>show(0);local.onclick=()=>show(1)
 back.onclick=()=>show(page-1);next.onclick=()=>show(page+1)
 list.before(rack)
 paper.pickShelf=row=>show(row?.classList.contains('personal')?1+Math.floor(mine.indexOf(row)/2):originals.length?0:1)
 paper.pickShelf(rows.find(row=>row.dataset.track===recording.dataset.track)||originals[0])
}
