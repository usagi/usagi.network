import {stage} from './stage.js'
export function mount(root,signal,reader){
 const all=selector=>[...root.querySelectorAll(selector)]
 let shots=[]
 const dialog=root.querySelector('dialog'),image=dialog.querySelector('img')
 let index=0
 function show(i){
  index=(i+shots.length)%shots.length
  const img=shots[index].querySelector('img')
  image.src=img.src;image.alt=img.alt
  dialog.ariaLabel=img.alt
  dialog.querySelector('footer span').textContent=(shots.length>1?(index+1)+' / '+shots.length+'　':'')+img.alt
 }
 const zoom=dialog.querySelector('[data-zoom]')
 function magnify(on){
  dialog.classList.toggle('magnified',on)
  zoom.setAttribute('aria-pressed',String(on))
  zoom.textContent=on?(english?'Fit':'全体'):(english?'Zoom':'拡大')
 }
 zoom.onclick=()=>magnify(!dialog.classList.contains('magnified'))
 all('.shot').forEach(btn=>btn.onclick=()=>{
  shots=[...btn.closest('.prints').querySelectorAll('.shot')]
  dialog.querySelectorAll('[data-step]').forEach(b=>b.hidden=shots.length===1)
  dialog.classList.toggle('wiring',!!btn.closest('#flow,#behind'))
  zoom.hidden=!btn.closest('#flow,#behind')
  magnify(false)
  show(shots.indexOf(btn))
  dialog.showModal()
  dialog.querySelector('.detailPane').scrollTo(0,0)
 })
 dialog.onclick=e=>{
  const step=e.target.closest('[data-step]')
  if(step)show(index+Number(step.dataset.step))
  else if(e.target===dialog||e.target.matches('dialog>button'))dialog.close()
 }
 dialog.onkeydown=e=>{
  if(shots.length>1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
   e.preventDefault();e.stopPropagation();show(index+(e.key==='ArrowLeft'?-1:1))
  }
 }
 signal.addEventListener('abort',()=>dialog.close(),{once:true})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Settle only near a chapter boundary, never swallow a wheel step.
 if(reader){
  const nav=root.querySelector('nav'),chapters=all('section:not(#top)')
  let wheelDistance=0
  const reset=()=>{wheelDistance=0}
  reader.addEventListener('wheel',e=>{
   if(!e.ctrlKey&&!dialog.open&&Math.abs(e.deltaY)>Math.abs(e.deltaX))wheelDistance+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  },{signal,passive:true})
  for(const name of ['pointerdown','keydown'])reader.addEventListener(name,reset,{signal})
  root.addEventListener('leavechapter',reset,{signal})
  reader.addEventListener('scrollend',()=>{
   const travel=wheelDistance
   reset()
   if(reduced.matches||dialog.open||innerWidth<=960||Math.abs(travel)<48)return
   const edge=parseFloat(getComputedStyle(nav).top)+nav.offsetHeight
   const next=chapters.find(el=>Math.abs(el.getBoundingClientRect().top-edge)<=46)
   if(!next)return
   const gap=next.getBoundingClientRect().top-edge
   if(Math.abs(gap)>1&&next.offsetHeight<=innerHeight-edge+1)reader.scrollBy({top:gap,behavior:'smooth'})
  },{signal})
 }
 function project(frame,mode){
  frame.style.visibility='hidden'
  frame.onload=()=>{if(!signal.aborted)frame.style.visibility='visible'}
  frame.srcdoc=stage.replace('__MODE__',mode+'.'+frame.dataset.preview.split('.')[1])
 }
 for(const frame of all('iframe[data-preview]:not([hidden])'))project(frame,frame.dataset.preview.split('.')[0])
 const looks=all('[data-look]')
 for(const btn of looks)btn.onclick=()=>{
  for(const option of looks)option.setAttribute('aria-pressed',String(option===btn))
  project(root.querySelector('#obs iframe'),btn.dataset.look)
 }
 const english=root.querySelector('#top iframe').dataset.preview.endsWith('.en')
 const observed=new Map()
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.intersectionRatio>=.52){
   observer.unobserve(e.target)
   if(!signal.aborted)observed.get(e.target)()
  }
 },{threshold:[.52]})
 const enter=(el,fn)=>{observed.set(el,fn);observer.observe(el)}
 signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
 function animateGame(air,step){
  const bunny=air.querySelector('.runner'),spark=air.querySelector('.sparks')
  for(const a of air.getAnimations({subtree:true}))if(a.id==='quest')a.cancel()
  spark.replaceChildren()
  air.dataset.take=step
  const motion=(el,frames,duration,delay=0)=>el.animate(frames,{id:'quest',duration,delay,fill:'both'})
  const pos=(x,y,r=0)=>({transform:'translate('+x+'px,'+y+'px) rotate('+r+'deg)'})
  const stop=step===0,light=step===2
  const end=stop?189:light?384:347
  const when=stop?620:light?450:1190
  const caption=air.querySelector('.subtitle')
  if(caption){
   const guide=air.querySelector('.guide')
   const jump=step!==0
   guide.classList.toggle('jump',jump)
   if(!reduced.matches){
    const frames=Array.from({length:48},(_,i)=>({
     backgroundPosition:(i%8)*100/7+'% '+Math.floor(i/8)*20+'%',easing:'steps(1,end)'
    }))
    motion(guide,frames,3525)
   }
   const who=document.createElement('b')
   who.textContent=english?'AI co-host　':'AI 共演者　'
   const line=english?['Doctor. A running start might help.','…Nicely done, Doctor.','Look up. You lit a star.']:['ドクター。助走を忘れているぞ。','……今のは、よく届いたな。','見上げてみろ。星が灯ったぞ。']
   caption.replaceChildren(who,line[step])
  }
  if(reduced.matches){
   bunny.style.transform=pos(end,stop?223:182).transform
   return
  }
  if(stop||light){
   const x=stop?97:347,y=stop?223:182
   motion(bunny,[pos(x,y),pos(x+24,y-6,8),pos(x+36,y),pos((x+end)/2+18,y-7,8),pos(end,y,12),pos(end-2,y+2,-7),pos(end,y)],when)
  }else{
   const frames=[pos(189,223),pos(146,216,-12),pos(108,223,-4),pos(146,214,10),pos(193,223,10)]
   frames.forEach((a,k)=>a.offset=k*.09)
   for(let i=1;i<=24;i++){
    const t=i/24
    frames.push({...pos(193+154*t,223-41*t-342*t*(1-t),-24+42*t),offset:.36+.6*t})
   }
   frames.push({...pos(347,185,8),offset:.98},pos(347,182))
   motion(bunny,frames,when)
  }
  motion(bunny.querySelector('.head'),[{transform:'rotate(0)'},{transform:stop?'rotate(27deg) translate(3px,1px)':'rotate(-18deg)'},{transform:'rotate(0)'}],940,when)
  motion(bunny.querySelector('.scarf'),Array.from({length:15},(_,i)=>({transform:'rotate('+(i%2?11:-5)+'deg)'})),when+450)
  if(caption)motion(caption,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],190,when+160)
  if(light)motion(air.querySelector('.beacon'),[{opacity:0},{opacity:1}],470,when)
  for(let n=0;n<(light?28:9);n++){
   const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
   dot.setAttribute('r',1+n%3)
   dot.setAttribute('fill',n%2?'#fff5ce':'#ffba76')
   spark.append(dot)
   const x=stop?202:light?411:343,y=stop?241:light?130:198
   const dx=stop?13+n*2:Math.sin(n*7)*67
   motion(dot,[{...pos(x,y),opacity:0},{...pos(x+dx*.43,y-(light?52:9)),opacity:1},{...pos(x+dx,y+(stop?96:light?-130:14)),opacity:0}],light?950:550,when-100+n*23)
  }
 }
 const game=root.querySelector('.quest .air'),actions=all('[data-play]')
 function play(step){
  actions.forEach((b,i)=>b.setAttribute('aria-pressed',String(step===i)))
  animateGame(game,step)
 }
 enter(game,()=>play(0))
 for(const btn of actions)btn.onclick=()=>{observer.unobserve(game);play(Number(btn.dataset.play))}
 // Offline samples use the same fields as UNC.start({onEvent}).
 const custom=all('[data-custom]'),windowArt=root.querySelector('.orrery')
 const nativeAlert=root.querySelector('#custom iframe')
 function showDesign(btn){
  const design=btn.dataset.custom
  custom.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  nativeAlert.hidden=design!=='native'
  windowArt.hidden=!nativeAlert.hidden
  windowArt.replaceChildren()
  if(!nativeAlert.hidden){project(nativeAlert,'cheer');return}
  nativeAlert.removeAttribute('srcdoc')
  const carrot=design==='carrot'
  windowArt.classList.toggle('carrot',carrot)
  // A stylised hare with its ears to the left and hind legs extended.
  const lepus=[[25,112],[48,78],[50,18],[69,66],[96,12],[90,78],[113,93],[158,69],[201,77],[218,106],[238,93],[222,128],[183,145],[154,164],[217,175],[154,179],[122,145],[91,145],[43,171],[18,166],[79,123],[48,125]]
  const count=carrot?24:lepus.length
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 260 260')
  svg.setAttribute('aria-hidden','true')
  const points=[]
  for(let n=0;n<count;n++){
   const angle=Math.PI*2*n/count-Math.PI/2
   const r=104
   const [x,y]=carrot?[130+r*Math.cos(angle),130+r*Math.sin(angle)]:lepus[n]
   points.push(x+','+y)
   const star=document.createElementNS(svg.namespaceURI,'path')
   star.setAttribute('transform','translate('+x+' '+y+') scale('+(!carrot&&[1,5,7,11,15].includes(n)?1.48:n%3?.65:1.25)+')')
   star.setAttribute('d','M0 -10L2 -2L8 0L2 2L0 10L-2 2L-8 0L-2 -2Z')
   star.setAttribute('fill',n%2?'#a7fffc':'#ffe7a4')
   svg.append(star)
   if(!reduced.matches)star.animate([{opacity:0},{opacity:1}],{delay:n*900/count,duration:340,fill:'backwards'})
  }
  const path=document.createElementNS(svg.namespaceURI,'polygon')
  path.setAttribute('points',points.join(' '))
  path.setAttribute('fill','none')
  path.setAttribute('stroke','#ffdf9aaa')
  path.setAttribute('pathLength',1)
  svg.prepend(path)
  if(!carrot)svg.insertAdjacentHTML('beforeend',`<g stroke="#b5edff" fill="none" opacity=".7">
   <path d="M48 78L90 78L79 123L113 93L122 145L158 69L183 145L218 106M122 145H183"/>
   <circle cx="58" cy="97" r="4" fill="#fff3c1"/></g>`)
  const name=document.createElement('b'),label=document.createElement('span')
  name.textContent=english?'Yuki':'ゆき'
  label.textContent='100 BITS'
  if(carrot){
   svg.insertAdjacentHTML('beforeend',`<g class="relic" transform="translate(130 110) rotate(21)">
    <defs><linearGradient id="carrotGold"><stop stop-color="#fff7bd"/><stop offset=".4" stop-color="#ffd26b"/><stop offset=".85" stop-color="#ed8644"/><stop offset="1" stop-color="#ffdb87"/></linearGradient></defs>
    <g stroke="#ffde97" stroke-width="1.2" fill="none"><circle r="62"/><circle r="69" stroke-dasharray="1 4"/><ellipse rx="93" ry="26" transform="rotate(-46)"/></g>
    <path fill="#a6f5ca" stroke="#ffedb9" d="M0 -16Q-42 -40 -26 -48Q-14 -50 -5 -30Q-15 -73 0 -68Q12 -67 6 -36Q32 -69 29 -47Q27 -34 0 -16"/>
    <path fill="url(#carrotGold)" stroke="#fff4c9" stroke-width="2" d="M-22 -8C-22 -30 24 -30 22 -8Q16 34 0 61Q-18 38 -22 -8Z"/><path stroke="#bd6434" stroke-width="2" d="M-21 -4h15M20 6H5M-14 21h10M10 33H3"/></g>`)
  }
  windowArt.replaceChildren(svg,name,label)
  path.style.strokeDasharray='1'
  if(!reduced.matches)path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1080})
 }
 enter(windowArt,()=>showDesign(custom[1]))
 custom.forEach(btn=>btn.onclick=()=>{observer.unobserve(windowArt);showDesign(btn)})

 const player=root.querySelector('.playout'),movie=player.querySelector('video')
 const message=player.querySelector('[role=status]'),studio=root.querySelector('#obs .studio')
 const skins=all('[data-skin]'),cues=all('[data-cue]')
 const mark=(options,active)=>options.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===active)))
 let cue=1,skin=0,generation=0
 function stopMovie(){
  generation++
  movie.pause()
  message.textContent=''
  movie.onloadedmetadata=movie.ontimeupdate=movie.onerror=null
 }
 function playCue(){
  stopMovie()
  const token=generation,src=skin===2?movie.dataset.beam:movie.dataset.events
  const fail=()=>{if(token===generation)message.textContent=english?'Could not play. Select a scene to retry.':'再生できませんでした。もう一度場面を選んでください。'}
  movie.onerror=fail
  if(movie.getAttribute('src')!==src||movie.error){
   movie.preload='auto'
   movie.src=src
  }
  const start=()=>{
   if(token!==generation)return
   movie.currentTime=cue*4
   movie.ontimeupdate=()=>{
    if(!movie.seeking&&movie.currentTime>=cue*4+3.65)movie.pause()
   }
   movie.play().then(()=>{if(token===generation)message.textContent=''}).catch(fail)
  }
  message.textContent=english?'Loading…':'読み込み中…'
  if(movie.readyState>=1)start()
  else movie.onloadedmetadata=start
 }
 cues.forEach(btn=>btn.onclick=()=>{cue=Number(btn.dataset.cue);mark(cues,btn);playCue()})
 skins.forEach((btn,i)=>btn.onclick=()=>{
  mark(skins,btn)
  skin=i
  player.hidden=i===0
  studio.hidden=i!==0
  if(i===0){
   stopMovie()
   project(studio.querySelector('iframe'),studio.querySelector('[aria-pressed=true]').dataset.look)
  }else playCue()
 })
 enter(studio,()=>{if(!studio.hidden&&!reduced.matches)project(studio.querySelector('iframe'),studio.querySelector('[aria-pressed=true]').dataset.look)})
 const inView=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)stopMovie()

  }
 })
 inView.observe(player.parentElement)
 root.addEventListener('leavechapter',stopMovie,{signal})
 signal.addEventListener('abort',()=>{inView.disconnect();stopMovie()},{once:true})
 const steps=all('[data-moment]'),routes=all('.logImage g')
 let timers=[]
 function stopTrace(){timers.forEach(clearTimeout);timers=[]}
 function highlight(i){
  mark(steps,steps[i])
  routes.forEach((path,k)=>path.classList.toggle('active',i===k))
 }
 function trace(){
  stopTrace()
  highlight(0)
  if(!reduced.matches)timers=[400,1900,2600].map((ms,i)=>setTimeout(()=>highlight(i+1),ms))
 }
 const log=root.querySelector('.logImage')
 enter(log,trace)
 steps.forEach((btn,i)=>btn.onclick=()=>{
  observer.unobserve(log)
  stopTrace();highlight(i)
 })
 root.addEventListener('leavechapter',stopTrace,{signal})
 signal.addEventListener('abort',stopTrace,{once:true})
 const live=root.querySelector('#top iframe'),events=all('[data-event]')
 const opener=live.closest('.air'),host=opener.querySelector('video'),welcome=opener.querySelector('.receipt')
 let greeting=0
 function pauseWelcome(){greeting++;host.pause()}
 function welcomeEvent(btn,auto=false){
  pauseWelcome()
  const token=greeting
  mark(events,btn)
  const wave=btn.dataset.event==='wave'
  live.hidden=wave
  welcome.hidden=!wave
  opener.dataset.take=btn.dataset.event==='chat'?0:1
  if(!wave){
   host.currentTime=0
   project(live,btn.dataset.event)
   return
  }
  live.removeAttribute('srcdoc')
  welcome.textContent=english?'✦ Points　Yuki　Wave to me!':'✦ チャネポ交換　ゆき　手を振って！'
  if(auto&&reduced.matches){host.poster='/software/un-connect/wave-action.jpg';return}
  if(!host.hasAttribute('src')||host.error)host.src=host.dataset.film
  host.currentTime=0
  host.play().catch(()=>{if(token===greeting)welcome.textContent=english?'Could not play. Try again.':'再生できません。もう一度お試しください。'})
 }
 enter(opener,()=>welcomeEvent(events[0],true))
 for(const btn of events)btn.onclick=()=>{observer.unobserve(opener);welcomeEvent(btn)}
 root.addEventListener('leavechapter',pauseWelcome,{signal})
 signal.addEventListener('abort',pauseWelcome,{once:true})
 for(const demo of all('[data-demo]')){
  const buttons=demo.querySelectorAll('[data-scene]')
  const scenes=demo.querySelectorAll('.scene')
  let timers=[]
  function select(btn){
   const air=demo.querySelector('.air')
   if(demo.dataset.demo==='mic'&&btn.dataset.scene==='2')animateGame(air,1)
   else if(demo.dataset.demo==='mic')animateGame(air,0)
   buttons.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(b===btn))
    scenes[i].hidden=b!==btn
   })
  }
  function replay(){
   select(buttons[0])
   if(!reduced.matches)timers=[1,2].map(i=>setTimeout(()=>select(buttons[i]),i*1120))
  }
  const cancel=()=>timers.forEach(clearTimeout)
  signal.addEventListener('abort',cancel,{once:true})
  if(demo.dataset.demo==='mic')enter(demo,replay)
  for(const btn of buttons)btn.onclick=()=>{
   observer.unobserve(demo)
   cancel()
   if(btn===buttons[0]&&demo.dataset.demo==='mic')replay()
   else select(btn)
  }
 }
 const listen=root.querySelector('[data-say]')
 const speech=window.speechSynthesis
 if(listen&&speech){
  const en=root.querySelector('#top iframe').dataset.preview.endsWith('.en')
  const note=root.querySelector('[data-voice-note]')
  const voice=()=>speech.getVoices().find(v=>v.localService&&v.lang.startsWith(en?'en':'ja'))
  function available(){
   listen.hidden=!voice()
   note.textContent=listen.hidden?(en?'Pronunciation example':'読み分けの例'):(en?'Browser preview · Not an engine sample':'読み方の例です。各製品の試聴ではありません。')
  }
  available()
  speech.addEventListener('voiceschanged',available,{signal})
  listen.onclick=()=>{
   const v=voice()
   if(!v)return
   const line=new SpeechSynthesisUtterance(root.querySelector('#speech .scene:not([hidden]) strong span').textContent)
   line.voice=v;line.lang=v.lang
   listen.disabled=true
   line.onend=()=>{listen.disabled=false}
   line.onerror=()=>{listen.disabled=false;note.textContent=en?'Voice unavailable':'音声を再生できませんでした'}
   speech.speak(line)
  }
 }
 const pointStage=root.querySelector('#points .air')
 const exchange=all('[data-exchange]'),takes=all('#points [data-film]'),receipt=pointStage.querySelector('.receipt')
 let selected=0,sequence=0
 function pauseTakes(){
  sequence++
  takes.forEach(v=>v.pause())
 }
 function redeem(i,automatic=false){
  selected=i
  pauseTakes()
  const token=sequence,v=takes[i]
  mark(exchange,exchange[i])
  takes.forEach((el,k)=>el.hidden=k!==i)
  const title=document.createElement('b')
  title.textContent=english?'✦ Points　':'✦ チャネポ交換　'
  receipt.replaceChildren(title,(english?'Yuki　':'ゆき　')+exchange[i].firstChild.textContent)
  if(automatic&&reduced.matches){v.poster='/software/un-connect/wave-action.jpg';return}
  if(!v.hasAttribute('src')||v.error)v.src=v.dataset.film
  v.currentTime=0
  v.play().catch(()=>{if(token===sequence)receipt.textContent=english?'Select the reward to retry.':'もう一度報酬を選んでください。'})
 }
 enter(pointStage,()=>redeem(0,true))
 exchange.forEach((btn,i)=>btn.onclick=()=>{observer.unobserve(pointStage);redeem(i)})
 const offpoints=new IntersectionObserver(entries=>{
  for(const entry of entries)if(!entry.isIntersecting){
   if(entry.target===opener)pauseWelcome()
   else pauseTakes()
  }
 })
 offpoints.observe(opener)
 offpoints.observe(pointStage)
 signal.addEventListener('abort',()=>{offpoints.disconnect();pauseTakes()},{once:true})
 root.addEventListener('leavechapter',pauseTakes,{signal})
 const desk=root.querySelector('.rewardDesk')
 const buttons=all('[data-reward]'),films=all('.rewardFilm video')
 const status=desk.querySelector('[role=status]')
 root.querySelector('[data-diagram]').onclick=()=>root.querySelector('#flow .shot').click()
 let serial=0
 const halt=()=>{
  serial++
  films.forEach(v=>v.pause())
  status.textContent=''
  desk.classList.remove('sending')
 }
 let visible=false, preview=false
 const offstage=new IntersectionObserver(entries=>{
  const entry=entries.at(-1)
  if(!entry.isIntersecting){visible=false;preview=false;halt()}
  else if(!visible&&entry.intersectionRatio>=.45){
   visible=true
   if(!reduced.matches&&!preview){preview=true;playReward(selected)}else if(reduced.matches){displayReward(selected)}
  }
 },{threshold:[0,.45]})
 offstage.observe(desk)
 signal.addEventListener('abort',()=>{offstage.disconnect();halt()},{once:true})
 root.addEventListener('leavechapter',halt,{signal})
 buttons.forEach((button,index)=>button.onclick=()=>{visible=true;preview=false;playReward(index)})
 function displayReward(index){
  selected=index
  const button=buttons[index]
  mark(buttons,button)
  desk.dataset.selected=button.dataset.reward
  films.forEach((v,i)=>{v.hidden=i!==index})
 }
 function playReward(index){
  halt()
  displayReward(index)
  const ticket=serial,film=films[index]
  if(!film.hasAttribute('src')||film.error)film.src=film.dataset.src
  film.currentTime=0
  desk.getBoundingClientRect()
  desk.classList.add('sending')
  status.textContent=''
  film.play().then(()=>{
   if(ticket!==serial)return
   setTimeout(()=>{if(ticket===serial)status.textContent=''},700)
  }).catch(()=>{
   if(ticket===serial)status.textContent=english?'Could not play. Try again.':'再生できませんでした。もう一度お試しください。'
  })
 }
 const presets=all('[data-preset]')
 presets.forEach((btn,i)=>btn.onclick=()=>{
  for(const b of presets)b.setAttribute('aria-pressed',String(btn===b))
  all('.devices b').forEach((b,k)=>{
   b.dataset.active=String(!k||i===1)
   b.textContent=k?(i===1?b.dataset.on:b.dataset.off):(i?b.dataset.stay:b.dataset.on)
  })
 })
}
