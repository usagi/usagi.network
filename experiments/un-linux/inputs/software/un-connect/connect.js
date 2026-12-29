import {stage} from './stage.js'
export function mount(root,signal){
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
  dialog.classList.toggle('wiring',!!btn.closest('#flow'))
  zoom.hidden=!btn.closest('#flow')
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
 import('/software/un-avatar/puppet.js').then(m=>{
  if(!signal.aborted)m.mount(root,signal,{follow:true})
 }).catch(e=>console.warn('Connect preview: static avatar',e))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function project(frame,mode){
  frame.style.visibility='hidden'
  frame.onload=()=>{if(!signal.aborted)frame.style.visibility='visible'}
  frame.srcdoc=stage.replace('__MODE__',mode+'.'+frame.dataset.preview.split('.')[1])
 }
 for(const frame of all('iframe[data-preview]'))project(frame,frame.dataset.preview.split('.')[0])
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
 function run(air,step){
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
  if(caption)caption.textContent=(english?['Maybe get a running start?','Oof! By the tips of your toes!','Look! The light reached the stars.']:['そこ、助走いるんじゃない？','わっ、今の足先ぎりぎり！','見て！ 星まで光が届いたよ。'])[step]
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
  if(caption)motion(air.querySelector('.talent'),[{transform:'none'},{transform:light?'translateY(-6%) rotate(4deg)':'rotate(-7deg) translateY(3%)'},{transform:'none'}],690,when+100)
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
  run(game,step)
 }
 enter(game,()=>play(0))
 for(const btn of actions)btn.onclick=()=>{observer.unobserve(game);play(Number(btn.dataset.play))}
 // Offline samples use the same fields as UNC.start({onEvent}).
 const custom=all('[data-custom]'),windowArt=root.querySelector('.orrery')
 const examples={
  raid:{type:'raid',amount:24,who:english?'Hoshizora':'ほしぞら'},
  gift:{type:'gift',amount:5,who:english?'Tsukimi':'つきみ'},
  cheer:{type:'cheer',amount:500,who:english?'Mizutama':'みずたま'}
 }
 function onEvent({type,amount,who}){
  const count=type==='cheer'?Math.min(60,amount/10):amount
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 260 260')
  svg.setAttribute('aria-hidden','true')
  const points=[]
  for(let n=0;n<count;n++){
   const angle=Math.PI*2*n/count-Math.PI/2
   const r=type==='cheer'?82+n%5*6:102
   const x=130+r*Math.cos(angle),y=130+r*Math.sin(angle)
   points.push(x+','+y)
   const star=document.createElementNS(svg.namespaceURI,'path')
   star.setAttribute('transform','translate('+x+' '+y+') scale('+(type==='gift'?2.1:n%3?.65:1.25)+')')
   star.setAttribute('d','M0 -10L2 -2L8 0L2 2L0 10L-2 2L-8 0L-2 -2Z')
   star.setAttribute('fill',n%2?'#a7fffc':'#ffe7a4')
   svg.append(star)
   if(!reduced.matches)star.animate([{opacity:0},{opacity:1}],{delay:n*900/count,duration:340,fill:'backwards'})
  }
  const path=document.createElementNS(svg.namespaceURI,'polygon')
  path.setAttribute('points',(type==='gift'?[0,2,4,1,3].map(i=>points[i]):points).join(' '))
  path.setAttribute('fill','none')
  path.setAttribute('stroke','#ffdf9aaa')
  path.setAttribute('pathLength',1)
  svg.prepend(path)
  const name=document.createElement('b'),label=document.createElement('span')
  name.textContent=who
  label.textContent=amount+' '+({raid:'RAID',gift:'GIFT SUBS',cheer:'BITS'})[type]
  windowArt.replaceChildren(svg,name,label)
  path.style.strokeDasharray='1'
  if(!reduced.matches)path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1080})
 }
 enter(windowArt,()=>onEvent(examples.raid))
 custom.forEach(btn=>btn.onclick=()=>{
  observer.unobserve(windowArt)
  custom.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  onEvent(examples[btn.dataset.custom])
 })
 const studio=root.querySelector('#obs iframe')
 enter(studio,()=>project(studio,root.querySelector('[data-look][aria-pressed=true]').dataset.look))
 const live=root.querySelector('#top iframe'),events=all('[data-take]')
 for(const btn of events)btn.onclick=()=>{
  for(const b of events)b.setAttribute('aria-pressed',String(b===btn))
  live.closest('.air').dataset.take=btn.dataset.take
  project(live,btn.dataset.event)
 }
 for(const demo of all('[data-demo]')){
  const buttons=demo.querySelectorAll('[data-scene]')
  const scenes=demo.querySelectorAll('.scene')
  let timers=[]
  function select(btn){
   const air=demo.querySelector('.air')
   if(demo.dataset.demo==='mic'&&btn.dataset.scene==='2')run(air,1)
   else if(demo.dataset.demo==='mic')run(air,0)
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
   if(!reduced.matches&&!preview){preview=true;run(0)}
  }
 },{threshold:[0,.45]})
 offstage.observe(desk)
 signal.addEventListener('abort',()=>{offstage.disconnect();halt()},{once:true})
 root.addEventListener('leavechapter',halt,{signal})
 buttons.forEach((button,index)=>button.onclick=()=>{visible=true;preview=false;run(index)})
 function run(index){
  const button=buttons[index]
  halt()
  const ticket=serial,film=films[index]
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  desk.dataset.selected=button.dataset.reward
  film.onended=()=>{
   if(ticket===serial&&preview&&!index&&!reduced.matches)run(1)
  }
  films.forEach((v,i)=>{v.hidden=i!==index})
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
