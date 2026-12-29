attackDisplay=noteLights
const gearHint=$('#hint').textContent
const ratios=[50,48,32,45,42,72]
const studyReturn=site&&history.state?.studyInstrument
if(studyReturn)history.replaceState({...history.state,studyInstrument:null},'')
const query=new URLSearchParams(studyReturn?.draft||location.search)
function param(key,min,max,fallback){
 const v=Number(query.get(key))
 return query.has(key)&&Number.isInteger(v)&&v>=min&&v<=max?v:fallback
}
let stellar=query.has('orbit'),systemId=param('orbit',0,2,0)
$('#velocity').value=param('v',80,105,94)
$('#angle').value=Math.round(param('axis',0,355,0)/5)*5
$('#style').selectedIndex=param('style',0,2,1)
let gear=ratios.find(i=>i===Number(query.get('gear')))||50
let speed=param('bpm',40,144,80)
let score,job=0,anim=0,lastTime=0,drag=null,requested=0
$('#radius').value=param('pen',10,100,79)
$('#tempo').value=speed
$('#scale').selectedIndex=param('scale',0,$('#scale').length-1,query.has('gear')?0:4)
if(/^[01]{2}$/.test(query.get('voices')))voices.splice(0,2,...query.get('voices').split('').map(Number))
function problem(err){
 if(playing)stop()
 $('#hint').textContent='起動・演奏エラー　'+err
 $('#play').textContent='再読込'
 $('#play').disabled=false
 $('#play').onclick=()=>location.reload()
}
const worker=site?site.worker:new Worker('worker.js',{type:'module'})
worker.onerror=e=>problem(e.message)
if(!site)worker.postMessage({playback:'RESTORE'})
function requestScore(){
 clearTimeout(requested)
 const id=++job
 const seed=resumePoint?.id===id&&stellar?[resumePoint.reverse?"-":"+",resumePoint.seed]:[]
 $('#open').disabled=true
 requested=setTimeout(()=>worker.postMessage({id,orbit:stellar,args:stellar?[systemId,+$('#velocity').value,...seed]:[gear,+$('#radius').value,$('#scale').selectedIndex]}),45)
}
function switchMachine(isOrbit){
 stellar=isOrbit
 $('#gears').setAttribute('aria-pressed',!stellar)
 $('#stars').setAttribute('aria-pressed',stellar)
 $('#gearing').hidden=$('#scale').hidden=stellar
 $('#stellar').hidden=$('#style').hidden=!stellar
 const touch=matchMedia('(pointer:coarse)').matches
 $('#hint').textContent=stellar
  ?(touch?'円窓を指で回して演奏。聴取角はスライダーで変更。':'ドラッグで手回し。ホイールで聴取角を変更。')
  :(touch?'ペンの軌跡の高低が旋律に響く。円窓を指で回して演奏できる。':gearHint)
 if(stellar)pickSystem(systemId)
 else choose(gear)
}
function pickSystem(i){
 systemId=i
 ;[...$('#systems').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 requestScore()
}
function cycle(){
 touchSession()
 if(stellar)pickSystem((systemId+1)%3)
 else choose(ratios[(ratios.indexOf(gear)+1)%ratios.length])
}
function revoice(){
 if(!score?.frames)return
 for(const i of [...pages.keys()].sort((a,b)=>a-b))voicePage(pages.get(i))
 strips();resync(true);redraw()
}
$('#stars').onclick=()=>switchMachine(true)
$('#gears').onclick=()=>switchMachine(false)
;[...$('#systems').children].forEach((b,i)=>b.onclick=()=>pickSystem(i))
$('#velocity').oninput=e=>{slider(e.target);requestScore()}
$('#angle').oninput=e=>{slider(e.target);revoice()}
$('#style').onchange=revoice
function thumb(teeth){
 const r=teeth/120
 const parts=[]
 const turns=teeth/gcd(teeth,120)
 for(let j=0;j<turns*100;j++){
  const a=j*T/100,b=-a*(120-teeth)/teeth
  parts.push([(1-r)*Math.cos(a)+.84*r*Math.cos(b),(1-r)*Math.sin(a)+.84*r*Math.sin(b)].map(v=>v.toFixed(3)).join(','))
 }
 return '<svg viewBox="-1.24 -1.24 2.48 2.48" aria-hidden="true"><polygon points="'+parts.join(' ')+'" stroke="currentColor" stroke-width=".053" stroke-linejoin="round" fill="none"/></svg>'
}
for(const n of ratios){
 const b=document.createElement('button')
 b.innerHTML=thumb(n);b.title=n+' 歯　／　公転 '+n/gcd(n,120)+' : 自転 '+(120-n)/gcd(n,120)
 b.ariaLabel=b.title
 b.onclick=()=>choose(n)
 $('#variants').append(b)
}
function choose(value){
 gear=value
 for(const [i,b] of [...$('#variants').children].entries())b.setAttribute('aria-pressed',ratios[i]===gear)
 $('#teeth').textContent='120 : '+gear
 requestScore()
}
function slider(el){
 el.style.setProperty('--fill',(el.value-el.min)/(el.max-el.min)*100+'%')
 $('#factor').textContent=$('#velocity').value+' %'
 $('#degrees').textContent=$('#angle').value+'°'
 $('#ecc').textContent=$('#radius').value+' %'
 $('#bpm').textContent=$('#tempo').value+' bpm'
}
for(const el of document.querySelectorAll('input[type=range]'))slider(el)
$('#radius').oninput=e=>{slider(e.target);requestScore()}
$('#tempo').oninput=e=>{
 const p=position();speed=Number(e.target.value)
 if(playing){anchor=p;origin=ac.currentTime;resync()}
 slider(e.target)
}
// The comparison is opt-in. Keep the everyday controls and saved default intact.
const study=site&&query.get('study')==='1'
const compareKeys=[]
if(study){
 const caption=$('#instrument .caption')
 for(const [i,name] of ['小夜曲','舟歌','こだま'].entries()){
  const key=document.createElement('button')
  key.textContent=name
  key.ariaLabel=$('#scale').options[i+4].textContent
  key.onclick=()=>{
   if(!stellar&&$('#scale').selectedIndex===i+4)return
   $('#scale').selectedIndex=i+4
   touchSession()
   switchMachine(false)
  }
  compareKeys.push(key)
 }
 caption.classList.add('readings')
 caption.replaceChildren(...compareKeys)
}
$('#scale').onchange=requestScore
let vol=42
$('#volume').oninput=e=>{slider(e.target);volume()}
$('#mute').onclick=()=>{
 const el=$('#volume')
 if(+el.value){vol=+el.value;el.value=0}else el.value=vol
 slider(el);volume()
}
const lanes=[$('#bass'),$('#treble')]
const parts=[$('#low'),$('#high')]
parts.forEach((b,v)=>{
 b.setAttribute('aria-pressed',voices[v])
 b.onclick=()=>{voices[v]=!voices[v];b.setAttribute('aria-pressed',voices[v]);resync();redraw()}
})
worker.onmessage=({data})=>{
 if(data.archive)return receiveLeaf(data)
 if(data.machine)return receiveSession(data)
 if(data.playback)return receivePlayback(data)
 if(data.bookmark)return receiveMarks(data)
 if(data.transport)return applyMusic(data)
 if(data.reader)return site?site.receive(data):displayPage(data)
 if(data.id!==job)return
 if(data.error)return problem(data.error)
 if(data.index!==undefined){receivePage(data.score,data.index);return}
 pages.clear();pendingPages.clear();phrases.clear()
 const old=score,previousPath=pattern,geometry=old?.frames?skyGeometry():wheelGeometry()
 score=data.score
 const resume=resumePoint?.id===job?resumePoint:null
 resumePoint=null
 if(score.frames){
  score.generation=job
  if(resume){score.viewScale=resume.zoom;score.entry=resume.entry;score.reverse=resume.reverse}
  preparePage(score,resume?Math.floor(resume.beat/32):0)
 }else score.nocturne=$('#scale').selectedIndex===3
 compareKeys.forEach((key,i)=>key.setAttribute('aria-pressed',!score.frames&&$('#scale').selectedIndex===i+4))
 if(!score.frames){
  const info=score.reading===5?'三連の舟歌。ペンを外へ寄せると旋律が高く、細かくなる。':
   score.reading===6?'一小節後に低い声が応える。ペンを外へ寄せると音が増える。':
   study?'同じ歯車で三つの曲を比較。↤ で冒頭から聴き直せる。':gearHint
  if(score.reading||old?.reading||study)$('#hint').textContent=info
 }
 configure(score)
 noteLights.clear()
 beginTransfer(old,previousPath,geometry)
 site?.setRing?.(!!score.frames)
 if(score.frames)prefetch()
 const compare=study&&old?.bars&&score.bars
 if(score.frames||!old||(!compare&&old.n!==score.n)||score.system!==old.system){
  resetHistory();anchor=0
  if(playing)origin=ac.currentTime
 }
 $('#open').disabled=false
 $('#play').disabled=false
 if(!old)$('#play').textContent='▶　演奏'
 if(site&&!study&&!old&&!resume&&!score.frames&&score.n===site.idle.n)anchor=theta*4/T
 if(resume){
  anchor=resume.beat
  $('#play').textContent='▶　再開'
  syncLibrary()
 }
 if(sessionTouched)saveSession()
 $('#pid').textContent='UN/Linux　·　un-orrery　·　PID '+data.pid
 // Retain already sounding notes when moving the pen or comparing readings.
 const legato=compare||(score.reading&&old?.bars&&score.n===old.n)
 strips();resync(!!legato);redraw();syncClock()
 site?.deck?.ready()
 if(motion.matches&&playing)paint()
}
// The guest supplies one complete gear cycle. Reconstruct each variation
// directly from its absolute phrase number, including after a seek or restart.
const phrases=new Map()
function phraseAt(beat){
 if(!score.bars)return score
 const index=Math.floor(beat/32)
 if(phrases.has(index))return phrases.get(index)
 const count=score.bars/8,lap=Math.floor(index/count)
 const slot=mod(index,count),start=slot*32
 const events=score.events.filter(([b])=>b>=start&&b<start+32).map(([b,...note])=>[b-start,...note])
 // Keep the original theme immediately on either side of the origin.
 const variation=lap<0?-lap-1:lap
 const notes=!variation?events:score.reading?develop(events,variation,slot):arrangeSerenade(events,variation,slot,count)
 const phrase={...score,index,events:notes,turns:8,variation}
 if(phrases.size===3)phrases.delete(phrases.keys().next().value)
 phrases.set(index,phrase)
 return phrase
}
// Rephrase only interior notes. Answers follow the same edit one octave below.
function develop(events,lap,slot){
 const echo=score.reading===6
 for(let bar=0;bar<6;bar+=echo?2:1){
  const line=events.filter(e=>e[1]&&Math.floor(e[0]/4)===bar)
  const drift=lap*Math.SQRT2+slot*1.73+bar*1.2
  const from=line.map(e=>e[2])
  for(const [i,note] of line.entries()){
   if(i===1&&Math.sin(drift)>.05)note[2]=from.at(-1)
   else if(i===line.length-1&&Math.cos(drift)<-.28)note[2]=from[0]
   if(i===1&&line.length>2&&Math.cos(drift)>.78)note[4]=0
   note[5]+=Math.round(5*Math.sin(drift+i*.7))
   if(echo){
    const reply=events.find(e=>e[1]===0&&e[2]===from[i]-12&&Math.abs(e[0]-note[0]-4)<.00001)
    if(reply){reply[2]=note[2]-12;reply[4]=note[4];reply[5]=note[5]-9}
   }
  }
 }
 return events.filter(e=>e[4]>0)
}
function arrangeSerenade(events,variation,slot,count){
 // Slowly drifting contours across the cycle. Keep the bass line, first
 // downbeat, four-bar rests and the final dominant-tonic gesture intact.
 const phase=variation+slot/count
 const swell=Math.sin(phase*Math.SQRT2)
 const lift=Math.sin(phase*Math.sqrt(3)+slot)
 const reply=(variation+slot)%3
 for(const e of events){
  const [beat,voice,pitch]=e
  const bar=Math.floor(beat/4),step=beat%4
  e[5]+=Math.round(3*Math.sin(beat*Math.PI/16+phase)+2*swell)
  if(!voice){
   // Change just the return of the arpeggio, using notes of this chord.
   if(step===2.5&&bar!==6&&Math.sin(phase*1.17+bar)>.25){
    const pair=events.filter(n=>!n[1]&&(n[0]===4*bar+.5||n[0]===4*bar+1))
    e[2]=pair.find(n=>n[2]!==pitch)[2]
   }
   continue
  }
  // Let the second bar answer on time, slightly later, or with a held note.
  if(bar===1){
   if(reply===1&&step===2){e[0]+=.5;e[4]=.96}
   if(reply===2)e[4]=step===0?3.15:0
  }
  if(bar===5&&step===2&&lift>.2)e[2]=pitch===69?66:69
  if((bar===0||bar===2||bar===4)&&step===1.5){
   const before=events.find(n=>n[1]&&Math.floor(n[0]/4)===bar)
   const after=events.find(n=>n[1]&&n[0]===beat+.5)
   // A quiet passing note or a breath in the same half-beat.
   if(Math.cos(phase*1.31+bar)<-.55){
    e[4]=0
   }else{
    const middle=(before[2]+after[2])/2
    const passing=[64,66,67,69,71,73,74].filter(n=>n!==before[2]&&n!==after[2])
    e[2]=nearest(middle+lift*1.8,passing)
   }
  }
 }
 return events.filter(e=>e[4]>0)
}
let stripIndex
function strips(){
 const detailed=!!score.reading||!!(study&&score.bars)
 for(const lane of lanes)lane.classList.toggle('notation',detailed)
 if(score.frames||score.bars){
  const section=phraseAt(position())
  stripIndex=section.index
  parts[0].textContent=score.reading===6?'低音と応答':score.bars||score.style?'伴奏':'低声'
  parts[1].textContent=score.bars||score.style?'旋律':'高声'
  lanes.forEach((lane,v)=>{
   if(detailed){
    const bars=Array.from({length:8},(_,i)=>'<path d="M'+i*40+' 0v28" stroke="currentColor" opacity=".22"/>')
    const notes=section.events.filter(e=>e[1]===v).map(([beat,,pitch,,length,level])=>{
     const y=v?24-(pitch-61)*1.17:25-(pitch-30)*.68
     return '<rect x="'+(10*beat)+'" y="'+y+'" width="'+Math.max(2,length*9.6)+'" height="3.6" rx="1.8" fill="currentColor" opacity="'+(level/65)+'"/>'
    })
    lane.innerHTML='<svg aria-hidden="true" viewBox="0 0 320 28" preserveAspectRatio="none">'+bars.join('')+notes.join('')+'</svg><i></i>'
    return
   }
   const hits=new Set(section.events.filter(e=>e[1]===v).map(e=>e[0]))
   lane.innerHTML=Array.from({length:32},(_,i)=>'<i class="'+(hits.has(i)||hits.has(i+.5)?'':'rest')+'"></i>').join('')
  })
  return
 }
 ;[score.turns,score.spins].forEach((number,v)=>{
  parts[v].textContent=['公転','自転'][v]+'　'+number
  lanes[v].innerHTML='<i></i>'.repeat(number*4)
 })
}
function redraw(){
 if(!score||document.hidden||reader.open)return
 const beat=position()
 showCapture(beat)
 if(score.bars&&stripIndex!==Math.floor(beat/32))strips()
 if(score.frames){
  usePage(beat)
  const bar=Math.floor(mod(beat,32)/4)
  const label='第 '+(Math.floor(beat/4)+1)+' 小節　·　'+(bar+1)+' / 8'
  if($('#measure').textContent!==label)$('#measure').textContent=label
  const name=progressions[score.style][bar]||'半音階'
  if($('#chord').textContent!==name)$('#chord').textContent=name
 }
 theta=mod(beat,4*score.turns)*T/4;elapsed=(score.frames?beat*T/4:theta)*.8
 if(!motion.matches||!playing||drag)paint()
 lanes.forEach((lane,v)=>{
  if(lane.classList.contains('notation')){
   lane.lastElementChild.style.left=mod(beat,32)*3.125+'%'
   return
  }
  const notes=lane.children
  const index=Math.floor(mod(beat/(4*(score.bars?8:score.turns)),1)*notes.length)
  for(let i=0;i<notes.length;i++)notes[i].classList.toggle('on',i===index&&voices[v])
 })
}
function animate(t=0){
 cancelAnimationFrame(anim)
 if(!playing||document.hidden||reader.open)return
 if(t-lastTime>=32){redraw();lastTime=t}
 anim=requestAnimationFrame(animate)
}
let pendingResize=false
function resize(){
 if(reader.open){pendingResize=true;return}
 pendingResize=false
 const w=Math.min(3200,Math.ceil(c.canvas.clientWidth*Math.min(devicePixelRatio,2)/2)*2)
 c.canvas.width=w;c.canvas.height=w/2
 if(!score||document.hidden||(motion.matches&&playing))paint()
 if(score)redraw()
}
new ResizeObserver(resize).observe($('figure'))
$('#play').onclick=()=>playing?stop():start()
$('#home').onclick=()=>{
 resetHistory()
 if(score?.frames&&score.index!==0){requestScore();return}
 anchor=0
 if(playing){origin=ac.currentTime;resync()}
 redraw()
}
let manual=[],takeStart=0,keyTime=-Infinity
function hand(delta){
 resetHistory()
 touchSession()
 useInstrument()
 const before=anchor
 anchor+=delta*4/T
 if(score.frames&&!pages.has(Math.floor(anchor/32))){anchor=before;return}
 const hits=[]
 cross(before,anchor,(e,b)=>hits.push([e,b]))
 hits.sort((a,b)=>Math.sign(delta)*(a[1]-b[1]))
 for(const [e,b] of hits){
  if(!voices[e[1]])continue
  const t=ac.currentTime
  chime(e,t,false,b)
  if(!manual.length)takeStart=t
  if(manual.length<4096)manual.push([t-takeStart,...e.slice(1)])
 }
 if(manual.length)$('#hint').textContent='次に手で回すと録り直し。自動演奏では直前の最大8小節を残せる。'
 redraw()
}
const dial=$('#dial')
dial.addEventListener('wheel',e=>{
 if(!stellar||instrument.hidden||e.ctrlKey||!e.deltaY)return
 e.preventDefault()
 const angle=$('#angle')
 angle.value=mod(+angle.value+Math.sign(e.deltaY)*5,360)
 slider(angle);revoice();touchSession()
},{passive:false})
const library=$('#library'), instrument=$('#instrument')
const background=$('#background'),libraryPlay=$('#libraryPlay')
function continuing(){return background.ariaChecked==='true'}
function syncLibrary(){
 const audible=musicActive?!recording.paused:playing
 const controls=musicActive||continuing()&&(playing||!libraryPlay.hidden)
 libraryPlay.hidden=!controls
 if(audible||!musicActive)libraryPlay.textContent=audible?'Ⅱ　休止':'▶　再開'
 if(musicActive&&!audible){
  const name=document.createElement('b')
  name.textContent=$('#songTitle').textContent
  libraryPlay.replaceChildren('▶　',name,'　'+songClock(recording.currentTime)+' から')
 }
 libraryPlay.title=musicActive?$('#songTitle').textContent:'円窓の演奏'
 $('.invitation span').hidden=controls
 $('#enter').textContent=controls&&!musicActive?'✧　演奏画面へ':sessionHeld?'✧　円窓の続きへ':'✧　円窓を奏でる'
 for(const link of library.querySelectorAll('nav a:not(#essays,#music)')){
  if(audible&&controls&&!site?.space(link.pathname)){
   link.target='_blank'
   link.rel='noopener'
   link.title='演奏を続けて新しいタブで開く'
  }else{
   for(const attr of ['target','rel','title'])link.removeAttribute(attr)
  }
 }
 syncReadingSound()
 site?.deck?.changed()
 syncClock()
}
libraryPlay.onclick=()=>musicActive?musicCommand('TOGGLE'):$('#play').click()
let ambient=0,previousTick=0
function syncClock(){
 cancelAnimationFrame(ambient)
 previousTick=0
 if(!sessionHeld&&!reader.open&&!$('#consoleRoom').open&&(score||site?.idle)&&!playing&&libraryPlay.hidden&&instrument.hidden&&!motion.matches&&!document.hidden)ambient=requestAnimationFrame(tick)
}
function tick(t){
 if(playing)return
 if(!previousTick||t-previousTick>=40){
  if(previousTick)anchor+=Math.min(100,t-previousTick)*.00035*4/T
  previousTick=t
  if(score)redraw()
  else{theta=anchor*T/4;elapsed=theta*.8;paint()}
 }
 ambient=requestAnimationFrame(tick)
}
function showInstrument(visible){
 if(!visible){endTransfer();noteLights.clear()}
 if(site&&visible){site.rememberShelf('/#music-box');site.machine()}
 if(!visible&&playing&&!continuing())stop()
 instrument.hidden=!visible
 library.hidden=visible
 document.title=visible?'星を綴る機械　｜　USAGI.NETWORK':'USAGI.NETWORK　｜　Dr.USAGI'
 dial.ariaLabel=visible?'円窓を手回しする。左右キーで回転、押すと機構の設定を変更':'円窓を回して演奏を始める'
 dial.title=visible?'ドラッグで手回し　／　クリックで設定を変更':'円窓をドラッグして手回し'
 syncClock()
}
function enter(){
 if(!instrument.hidden)return
 history.pushState({fromLibrary:true},'','#music-box')
 showInstrument(true)
 site?.deck?.sync()
}
function leave(){
 if(drag||folio.open||instrument.hidden)return
 if(history.state?.fromLibrary)history.back()
 else{
  history.replaceState(null,'',location.pathname)
  showInstrument(false)
  dial.focus({preventScroll:true})
 }
}
function restore(){
 if(folio.open)folio.close()
 if(site&&musicPending&&!musicActive&&loadedPath==='/music/'&&location.pathname!=='/music/'){
  musicPending=''
  worker.postMessage({transport:++transportId,cmd:'PAUSE'})
 }
 site?.deck?.close()
 if(site)site.navigate()
 if(site?.space(location.pathname)||pageHash().startsWith('#/essay/')||pageHash()==='#/music/'){ 
  readPage()
  site?.deck?.sync()
  return
 }
 if(reader.open){
  stopLights()
  narration.close()
  reader.close()
  if(score?.frames){setupOrbit(score);strips()}
  if(pendingResize)resize()
  else redraw()
  if(playing)animate()
 }
 showInstrument(location.hash==='#music-box'||/\b(gear|orbit)=/.test(location.search))
 site?.deck?.sync()
}
window.addEventListener('popstate',()=>{$('#consoleRoom').close();if(site)site.turn();else restore();if(!reader.open)dial.focus({preventScroll:true})})
$('#enter').onclick=()=>{
 enter()
 if(dial.getBoundingClientRect().top<0)scrollTo({top:0,behavior:'instant'})
 $('#return').focus({preventScroll:true})
}
$('#return').onclick=leave
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!reader.open&&!document.querySelector('dialog[open]'))leave()})
restore()
function bearing(e){
 const box=dial.getBoundingClientRect()
 return Math.atan2(e.clientY-box.top-box.height/2,e.clientX-box.left-box.width/2)
}
dial.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 const entering=instrument.hidden
 enter()
 if(!score)return
 unlock()
 keyTime=-Infinity
 drag={base:bearing(e),distance:0,resume:playing,id:e.pointerId,previous:manual,entering}
 manual=[]
 if(!entering)stop()
 dial.setPointerCapture(e.pointerId)
}
dial.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const a=bearing(e),delta=Math.atan2(Math.sin(a-drag.base),Math.cos(a-drag.base))
 if(playing&&Math.abs(delta)<.04)return
 if(playing)stop()
 drag.distance+=Math.abs(delta)
 drag.base=a;hand(delta)
}
dial.onlostpointercapture=()=>{
 const resume=drag?.resume
 if(drag&&(!manual.length||drag.distance<.04))manual=drag.previous
 if(drag&&!drag.entering&&drag.distance<.04)cycle()
 drag=null;if(resume&&!playing)start();else if(score)showCapture(position())
}
dial.onclick=e=>{
 if(e.detail!==0)return
 if(instrument.hidden)enter()
 else if(score)cycle()
}
dial.onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft'].includes(e.key))return
 e.preventDefault();enter()
 if(!score)return
 unlock();if(playing)stop()
 if(ac.currentTime-keyTime>3)manual=[]
 keyTime=ac.currentTime
 hand(e.key==='ArrowRight'?T/8:-T/8)
}
background.onclick=()=>{
 background.ariaChecked=continuing()?'false':'true'
 site?.deck?.preference()
 syncLibrary()
}
document.onvisibilitychange=()=>{
 if(document.hidden){
  endTransfer();noteLights.clear()
  cancelAnimationFrame(anim)
  endReplay()
  if(playing&&!continuing())stop()
  else if(playing)runScheduler()
 }else if(score){
  if(playing)runScheduler()
  if(score.frames){setupOrbit(score);strips()}
  redraw()
  if(playing)animate()
 }
 syncClock()
}
motion.onchange=()=>{endTransfer();noteLights.clear();if(score)paint();syncClock()}
instrument.addEventListener('click',e=>{
 if(e.target.closest('#stars,#gears,#systems button,#variants button,#low,#high,#home,#mute,#background'))touchSession()
})
instrument.addEventListener('change',touchSession)
instrument.addEventListener('input',touchSession)
if(studyReturn?.state&&validSession(studyReturn.state))receiveSession({machine:'RESTORE',value:JSON.stringify(studyReturn.state)})
else if(['gear','orbit','pen','scale','v','axis','style','voices','bpm'].some(k=>query.has(k)))switchMachine(stellar)
else if(!site)worker.postMessage({machine:'RESTORE'})
