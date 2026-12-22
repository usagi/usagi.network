const T=2*Math.PI
;(()=>{
const $=s=>document.querySelector(s)
const back=$('#back')
const arrival=performance.getEntriesByType('navigation')[0]?.type
let trip
try{
 const pending=JSON.parse(sessionStorage.getItem('atrium.studyTrip'))
 sessionStorage.removeItem('atrium.studyTrip')
 const age=performance.timeOrigin-pending?.time
 if(arrival==='navigate'&&pending&&document.referrer.startsWith(location.origin+'/')&&age>=-1&&age<15000){
  trip=pending
 }
}catch{/* Direct visits always retain the ordinary links. */}
if(trip&&history.length>1){
 const circle=$('header a:last-child')
 const button=trip.from==='円窓'?circle:back
 button.hidden=false
 button.textContent='← '+trip.from+'に戻る'
 button.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  pause()
  history.back()
 }
 const home=$('header a[href="/"]')
 if(trip.from==='書庫')home.hidden=true
 else if(trip.held)home.addEventListener('click',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
  pause()
  // The guest owns the music and its position. Only route the paused source.
  try{sessionStorage.setItem('atrium.studyHome',JSON.stringify({source:trip.held,time:Date.now()}))}catch{}
 })
 $('#held').hidden=!trip.paused
 const chapter=$('#stellarChapter')
 const sample=Number.isInteger(trip.skyStyle)&&['direct','tonal','canon'][trip.skyStyle]
 if(trip.from==='円窓'&&sample&&!location.hash){
  chapter.hidden=false
  chapter.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   // Keep the return button one history step away from the instrument.
   location.replace(chapter.href)
   if(!current&&!waiting&&selected==='raw'&&offset===0){
    selected=sample
    if(clips?.[selected])show()
   }
  }
 }
}
function rememberChapter(){
 const edge=$('aside').getBoundingClientRect()
 const cursor=(edge.width>innerWidth*.55?edge.bottom:0)+innerHeight*.25
 const chapter=[...document.querySelectorAll('article section[id]')].reverse().find(s=>s.getBoundingClientRect().top<=cursor)
 try{localStorage.setItem('atrium.lastShelf.v1',location.pathname+(chapter?'#'+chapter.id:''))}catch{}
}
window.addEventListener('pagehide',rememberChapter)
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberChapter()})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let traces=[],markers=[],camera
const carrier=$('#carrier'),arm=carrier.querySelector('line')
const names={axis:'T–S–D–T · 90°',raw:'短調五音',night:'夜想曲・五音',original:'小夜曲 · 50歯',old48:'小夜曲 · 48歯',boat:'舟歌 · 50歯 / 79%',slow:'舟歌 · 48歯',inner:'舟歌 · 50歯 / 20%',echo:'星のこだま',direct:'三重星 · 直写',tonal:'T–S–D–T · 1〜8',canon:'三重星 · カノン',later:'T–S–D–T · 9〜16'}
const buttons=[...document.querySelectorAll('[data-id]')]
const seek=$('#seek'),toggle=$('#toggle'),level=$('#level'),notice=$('#notice')
let clips,selected='raw',context,bus,current,offset=0,epoch=0,frame,ticket=0,waiting=false
const duration=24
const cache=new Map()
function render(events){
 const audio=audioBus(new OfflineAudioContext(2,44100*duration,44100))
 for(const e of events)synth(audio,e,e[0]*.75,80,false)
 return audio.ac.startRendering().then(buffer=>{
  let energy=0,peak=0
  for(let c=0;c<2;c++){
   const x=buffer.getChannelData(c)
   for(let i=0;i<x.length;i++){
    x[i]*=Math.min(1,i/220,(x.length-1-i)/660)
    energy+=x[i]*x[i];peak=Math.max(peak,Math.abs(x[i]))
   }
  }
  if(!energy||!Number.isFinite(energy))throw Error('無効な波形')
  const gain=Math.min(.94/peak,.09/Math.sqrt(energy/(2*buffer.length)))
  for(let c=0;c<2;c++){
   const x=buffer.getChannelData(c)
   for(let i=0;i<x.length;i++)x[i]*=gain
  }
  return buffer
 })
}
const pos=()=>current?((context.currentTime-epoch)%duration+duration)%duration:offset
function drawPosition(t){
 const s=clips[selected]
 markers.forEach((dot,i)=>{
  const points=traces[i]
  const j=s.frames?t*32:(t*40)%points.length
  const a=Math.floor(j),b=(a+1)%points.length
  const [x,y]=points[a].map((p,k)=>p+(points[b][k]-p)*(j-a))
  dot.setAttribute('transform','translate('+x+' '+y+')')
  if(!s.frames){
   const angle=t*T/3,r=185*(1-s.n/120)
   const cx=r*Math.cos(angle),cy=r*Math.sin(angle)
   carrier.setAttribute('transform','translate('+cx+' '+cy+')')
   arm.setAttribute('x2',x-cx);arm.setAttribute('y2',y-cy)
  }
 })
}
function tick(){
 cancelAnimationFrame(frame)
 const t=pos()
 seek.value=t/.75
 if(!current||!reduced.matches)drawPosition(t)
 $('#roll i').style.left=t/duration*100+'%'
 const bar=(selected==='later'?9:1)+Math.floor(t/3),beat=1+Math.floor(t/.75)%4
 const text=window.libraryLanguage?.isEnglish()?'Bar '+bar+' · Beat '+beat:bar+' 小節　'+beat+' 拍'
 if($('#measure').textContent!==text)$('#measure').textContent=text
 if(current)frame=requestAnimationFrame(tick)
}
window.addEventListener('librarylanguage',()=>{if(!current)tick()})
function show(){
 const s=clips[selected]
 $('#name').textContent=names[selected]
 for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.id===selected)
 const colors=['#ebbb72','#94e7e9','#c5a5ff']
 const line=(points,i)=>'<polyline stroke="'+colors[i]+'" points="'+points.map(p=>p.join(',')).join(' ')+'"/>'
 const art=$('.art')
 art.classList.toggle('sky',!!s.frames)
 carrier.style.display=s.frames?'none':''
 const direction=s.frames?'＋Y 上 · 反時計回り':'＋Y 下 · 時計回り'
 $('#orientation').textContent=direction
 art.ariaLabel=names[selected]+'。右が＋X。'+direction
 traces=s.frames?projectOrbit(s,camera):[s.points]
 $('#drawing').innerHTML=traces.map(line).join('')+traces.map((_,i)=>'<circle r="5" fill="'+colors[i]+'"/>').join('')
 markers=[...document.querySelectorAll('#drawing circle')]
 drawPosition(pos())
 $('#roll svg').innerHTML=Array.from({length:8},(_,i)=>'<path d="M'+80*i+' 0v128" stroke="#c9abd747"/>').join('')+
 s.events.map(([t,v,n,,d])=>'<rect x="'+20*t+'" y="'+(118-(n-28)*1.9)+'" width="'+Math.max(3,20*(d||.27)-1)+'" height="5" rx="2" fill="'+colors[v]+'"/>').join('')
 if(selected==='original'||selected==='old48'){
  for(const [time,voice,pitch] of s.events)if(voice&&(time===10||time===18)){
   $('#roll svg').insertAdjacentHTML('beforeend','<ellipse cx="'+(time*20+13)+'" cy="'+(120-(pitch-28)*1.9)+'" rx="20" ry="12" stroke="#fff2d2" stroke-width="2" fill="none"/>')
  }
 }
}
function fade(){
 if(!current)return
 current.gain.gain.setTargetAtTime(0,context.currentTime,.006)
 current.src.stop(context.currentTime+.05)
 current=null
}
function pause(){
 if(!clips?.[selected])return
 ++ticket;waiting=false
 offset=pos();fade();tick()
 toggle.textContent='▶ 演奏';notice.textContent='80 BPM　·　8小節を反復'
}
function begin(buffer){
 const t=pos()
 fade()
 const src=context.createBufferSource(),gain=context.createGain()
 src.buffer=buffer;src.loop=true;src.connect(gain).connect(bus)
 const now=context.currentTime
 epoch=now-t
 gain.gain.value=0;gain.gain.setTargetAtTime(1,now,.006)
 src.start(now,t)
 current={src,gain}
 toggle.textContent='Ⅱ 休止'
 tick()
}
function prepare(id){
 if(!cache.has(id)){
  if(cache.size>=3)cache.delete(cache.keys().next().value)
  cache.set(id,render(clips[id].events).catch(e=>{cache.delete(id);throw e}))
 }
 return cache.get(id)
}
async function listen(id,group,beat){
 const token=++ticket
 waiting=true;notice.textContent='音を準備中…';toggle.textContent='■ 取消'
 try{
  if(!context){
   context=new AudioContext()
   bus=context.createGain();bus.connect(context.destination)
   bus.gain.value=level.value/100
  }
  await context.resume()
  if(token!==ticket)return
  const buffer=await prepare(id)
  if(token!==ticket)return
  if(beat!=null){fade();offset=beat*.75}
  waiting=false;selected=id;show();begin(buffer)
  if(group)for(const b of group.children){
   if(b.dataset.id!==id)prepare(b.dataset.id).catch(console.warn)
  }
  notice.textContent='80 BPM　·　8小節を反復'
 }catch(error){
  cache.delete(id)
  if(token===ticket){pause();notice.textContent='演奏できません。'+error.message}
 }
}
function move(t){
 offset=t
 if(current){const b=current.src.buffer;fade();begin(b)}
 else tick()
}
toggle.onclick=()=>current||waiting?pause():listen(selected)
level.oninput=()=>bus?.gain.setTargetAtTime(level.value/100,context.currentTime,.01)
seek.oninput=()=>move(+seek.value*.75)
$('#rewind').onclick=()=>move(0)
window.addEventListener('pagehide',pause)
const cues=[...document.querySelectorAll('[data-cue]')]
for(const b of cues){
 b.disabled=true
 b.onclick=()=>listen(selected==='old48'?'old48':'original',document.querySelector('[data-id="old48"]').parentElement,+b.dataset.cue)
}
for(const b of buttons){b.disabled=true;b.onclick=()=>listen(b.dataset.id,b.parentElement)}
const retryScore=$('#retryScore')
retryScore.onclick=()=>loadScores(true)
function loadScores(retrying=false){
 retryScore.disabled=true
 notice.textContent='譜面を準備中…'
 return fetch('scores.json',{signal:AbortSignal.timeout(20000)}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(({samples,sky,later})=>{
  clips=samples
  camera=orbitScale(sky)
  for(const [style,id] of ['direct','tonal','canon'].entries()){
   const s={...sky}
   arrange(s,style,0)
   clips[id]=s
  }
  clips.axis={...sky}
  arrange(clips.axis,1,90)
  arrange(later,1,0,clips.tonal)
  clips.later=later
  const count=id=>clips[id].events.filter(e=>e[1]).length
  $('#counts').textContent='この八小節で旋律は内側の'+count('inner')+'音から、外側の'+count('boat')+'音に増える。'
  $('#drift').textContent='観測点での初期エネルギーに対する相対誤差の最大値は、前半が '+sky.drift.toExponential(3)+'、後半が '+later.drift.toExponential(3)+'。'
  show();pause()
  prepare(selected).catch(console.warn)
  for(const el of [...buttons,...cues,toggle,seek,$('#rewind')])el.disabled=false
  if(retrying)toggle.focus({preventScroll:true})
  retryScore.hidden=true
 }).catch(error=>{
  console.warn(error)
  notice.textContent='譜面を開けません。本文はそのまま読めます。'
  retryScore.hidden=retryScore.disabled=false
 })
}
loadScores()
})()
