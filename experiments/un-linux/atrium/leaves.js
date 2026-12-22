// Keep scheduled notes until their last complete measure drops out of reach.
// Re-scheduling cancels the unheard future, including the hidden-tab lookahead.
let heard=[],changes=[],firstBeat=null
function resetHistory(){
 heard=[];changes=[];firstBeat=null
}
function trimFuture(beat){
 heard=heard.filter(e=>e[0]<beat)
 changes=changes.filter(e=>e[0]<beat)
}
function trackWindow(from){
 firstBeat??=Math.floor(from/4)*4
 if(changes.at(-1)?.[1]!==speed)changes.push([from,speed])
 if(from-firstBeat>52){
  firstBeat=Math.floor(from/4)*4-48
  heard=heard.filter(e=>e[0]>=firstBeat)
  while(changes.length>1&&changes[1][0]<=firstBeat)changes.shift()
 }
}
function rememberNote(e,b){
 heard.push([b,...e.slice(1)])
}
function noteTempo(s,beat,bpm){
 return s.tempos?.findLast(([b])=>b<=beat)?.[1]??bpm
}
function noteTime(s,beat,bpm){
 let seconds=0,last=0
 for(const [b,value] of s.tempos??[]){
  if(b>beat)break
  seconds+=(b-last)*60/bpm
  last=b;bpm=value
 }
 return seconds+(beat-last)*60/bpm
}
function completed(beat){
 const end=Math.floor(beat/4)*4
 if(firstBeat===null||end<=firstBeat)return null
 const start=Math.max(firstBeat,end-32)
 return {start,end,first:start/4+1,turns:(end-start)/4}
}
function handOnly(){return manual.length&&!playing&&firstBeat===null}
function showCapture(beat){
 const range=completed(beat),button=$('#capture'),inside=$('#folioCapture')
 const title=range?caption(range)+'を手稿に残す':'自動演奏で弾き終えた小節を最大8小節まで残す'
 const label=handOnly()?'♫ 手回しを聴き返す':range?'✎ 直前'+range.turns+'小節を残す':'✎ 自動演奏を採譜'
 if(button.textContent!==label)button.textContent=label
 const tip=handOnly()?'直前の手回しを開いて試聴・MIDI保存':title
 if(button.title!==tip)button.title=tip
 if(!folio.open||$('#currentPage').hidden)return
 inside.disabled=!range
 const text=range?'✎ '+title:'自動演奏のあとで採譜'
 if(inside.textContent!==text)inside.textContent=text
 scoreProgress(beat)
}
function recentLeaf(){
 const range=completed(position())
 if(!range)throw Error('自動演奏でひと小節弾き終えると残せます。')
 const {start,end}=range
 const events=heard.filter(([b])=>b>=start&&b<end).map(([b,...rest])=>[b-start,...rest]).sort((a,b)=>a[0]-b[0])
 if(!events.length)throw Error('直近の小節に発音した音符がありません。')
 const tempos=[[0,changes.findLast(([b])=>b<=start)?.[1]??changes[0]?.[1]??speed]]
 for(const [b,value] of changes)if(b>start&&b<end&&value!==tempos.at(-1)[1])tempos.push([b-start,value])
 return {version:1,kind:score.frames?'orbit':'gear',setting:score.frames?score.system:score.n,
  first:start/4+1,turns:(end-start)/4,tempos,events,gates:[.66,score.frames ? .66 : .66*score.turns/score.spins]}
}
const leafRequests=new Map()
let leafTicket=0
function leafRequest(archive,value=''){
 return new Promise((resolve,reject)=>{
  const ticket=++leafTicket
  leafRequests.set(ticket,{resolve,reject})
  worker.postMessage({archive,ticket,value})
 })
}
function receiveLeaf({ticket,value,error}){
 const req=leafRequests.get(ticket)
 leafRequests.delete(ticket)
 if(error)req.reject(Error(error))
 else req.resolve(value)
}
function caption(s){return '第'+s.first+(s.turns>1?'〜'+(s.first+s.turns-1):'')+'小節'}
let capturing=false
async function captureLeaf(){
 if(capturing)return
 capturing=true
 const note=site?.deck?.captureNotice()|| (reader.open?$('#readerNote'):folio.open?$('#folioNote'):$('#captureNote'))
 clearTimeout(note.dismiss)
 note.hidden=false
 try{
  const s=recentLeaf()
  const id=Date.now().toString().padStart(13,'0')+(s.kind==='orbit'?1:0)+crypto.randomUUID().replaceAll('-','')
  note.textContent='手稿に記録中…'
  await leafRequest('WRITELEAF',id+' '+JSON.stringify(s))
  note.textContent=caption(s)+'を「残した手稿」に保存しました。'
 }catch(e){note.textContent=e.message}
 finally{capturing=false;note.dismiss=setTimeout(()=>{note.hidden=true},5500)}
}
for(const id of ['readingCapture','folioCapture'])$('#'+id).onclick=captureLeaf
$('#capture').onclick=()=>{
 if(!handOnly())return captureLeaf()
 openBook()
 if(folio.open)$('#replay').focus()
}
const leafStatus=$('#leafStatus'),hear=$('#hearLeaf')
let selectedLeaf,selectedId,leafTimer,loadTicket=0
let previewButton,previewLabel,previewTick
function stopLeaf(){
 if(!leafTimer)return
 clearInterval(leafTimer);leafTimer=null
 quiet()
 previewButton.textContent=previewLabel
 previewTick?.(-1)
}
function tabState(active){
 for(const [tab,panel] of [['liveTab','currentPage'],['archiveTab','collection'],['arrangeTab','arrangement']]){
  $('#'+panel).hidden=panel!==active
  $('#'+tab).setAttribute('aria-pressed',panel===active)
 }
 folio.scrollTop=0
}
function showCurrentLeaf(){
 loadTicket++;stopLeaf();tabState('currentPage')
 if(folio.open)showCapture(position())
}
$('#liveTab').onclick=showCurrentLeaf
$('#archiveTab').onclick=()=>openCollection()
function leafDate(id){
 return new Date(Number(id.slice(0,13))).toLocaleString('ja-JP',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'})
}
// Draw only visible entries. A single pending read per row also serves selection.
const readingLeaves=new WeakMap()
function readPart(button){
 if(readingLeaves.has(button))return readingLeaves.get(button)
 const task=leafRequest('READLEAF',button.dataset.id).then(value=>{
  const s=JSON.parse(value)
  checkLeaf(s)
  if(button.isConnected&&!button.querySelector('svg')){
   const chart=document.createElementNS('http://www.w3.org/2000/svg','svg')
   chart.setAttribute('viewBox','0 0 100 32')
   chart.setAttribute('aria-hidden','true')
   chart.innerHTML=s.events.map(([b,v,k])=>'<circle cx="'+(2+96*b/(4*s.turns))+'" cy="'+Math.max(2,Math.min(30,16+(60-k)*.53))+'" r="1.55" fill="currentColor" opacity="'+(v?1:.52)+'"/>').join('')
   button.append(chart)
   button.title=caption(s)+' · '+s.tempos[0][1]+' bpm'
  }
  return s
 }).finally(()=>readingLeaves.delete(button))
 readingLeaves.set(button,task)
 return task
}
const thumbnails=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting&&target.isConnected){
  thumbnails.unobserve(target)
  readPart(target).catch(e=>target.title=e.message)
 }
},{root:$('#leafList')})
async function openCollection(){
 endReplay();tabState('collection')
 const ticket=++loadTicket,list=$('#leafList')
 $('#leafPage').hidden=true
 thumbnails.disconnect()
 list.replaceChildren()
 leafStatus.textContent='手稿を開いています…'
 try{
  const value=await leafRequest('LEAVES')
  if(ticket!==loadTicket)return
  if(!value){leafStatus.textContent='自動演奏で1小節以上弾いたら、✎ で直前の最大8小節を残せます。';return}
  for(const id of value.trim().split('\n')){
   const button=document.createElement('button')
   button.dataset.id=id
   const legend=document.createElement('span')
   legend.textContent=(id[13]==='1'?'多重連星':'歯車')
   const date=document.createElement('small')
   date.textContent=leafDate(id)
   legend.append(date);button.append(legend)
   button.onclick=()=>selectLeaf(button)
   list.append(button)
   thumbnails.observe(button)
  }
  await selectLeaf(list.firstElementChild)
 }catch(e){if(ticket===loadTicket)leafStatus.textContent=e.message}
}
function checkLeaf(s){
 const between=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
 if(s.version!==1||!Number.isInteger(s.first)||!Number.isInteger(s.turns)||!between(s.turns,1,8)||
  !['gear','orbit'].includes(s.kind)||!Number.isInteger(s.setting)||
  !Array.isArray(s.gates)||s.gates.length!==2||!s.gates.every(g=>between(g,.01,2))||
  !Array.isArray(s.tempos)||s.tempos[0]?.[0]!==0||!s.tempos.every(([b,v],i)=>between(v,40,144)&&between(b,0,4*s.turns)&&(!i||s.tempos[i-1][0]<b))||
  !Array.isArray(s.events)||!s.events.length||!s.events.every(([b,v,k,p,d,l=82],i)=>between(b,0,4*s.turns)&&(!i||s.events[i-1][0]<=b)&&
   (v===0||v===1)&&Number.isInteger(k)&&between(k,0,127)&&between(p,-1,1)&&(d==null||between(d,.001,4))&&between(l,1,127)))throw Error('手稿を読み取れません。')
}
async function selectLeaf(button){
 stopLeaf()
 const ticket=++loadTicket
 $('#appendStatus').textContent=''
 selectedId=button.dataset.id
 selectedLeaf=null
 $('#leafPage').hidden=true
 $('#confirmErase').hidden=true;$('#eraseLeaf').hidden=false
 for(const el of $('#leafList').children)el.setAttribute('aria-pressed',el===button)
 leafStatus.textContent='読み込み中…'
 try{
  const s=await readPart(button)
  if(ticket!==loadTicket)return
  selectedLeaf=s
  leafStatus.textContent=''
  $('#leafTitle').textContent=(s.kind==='orbit'?'多重連星 · '+systemNames[s.setting]:'歯車 · 120 : '+s.setting)
  $('#leafInfo').textContent=caption(s)+'　·　'+s.tempos[0][1]+' bpm'+(s.tempos.length>1?' 〜':'')+'　·　'+s.events.length+' 音'
  $('#leafRoll').innerHTML=Array.from({length:s.turns},(_,i)=>'<path d="M'+i*360/s.turns+' 0v110" stroke="#ae814d55"/>').join('')+
   s.events.map(([b,v,k])=>'<circle cx="'+(4+352*b/(4*s.turns))+'" cy="'+(103-(k-28)*1.63)+'" r="2.5" fill="'+(v?'#4a428e':'#975333')+'"/>').join('')
  $('#leafPage').hidden=false
 }catch(e){if(ticket===loadTicket)leafStatus.textContent=e.message}
}
hear.onclick=()=>playManuscript(selectedLeaf,hear)
function playManuscript(s,button,tick){
 if(leafTimer){stopLeaf();return}
 previewButton=button;previewLabel=button.textContent;previewTick=tick
 useInstrument();unlock();stop()
 const epoch=ac.currentTime+.04,bpm=s.tempos[0][1]
 const end=noteTime(s,s.turns*4,bpm)+2
 let i=0
 button.textContent='■　停止'
 function queue(){
  const t=ac.currentTime-epoch
  tick?.(Math.max(0,t))
  while(i<s.events.length){
   const e=s.events[i],at=noteTime(s,e[0],bpm)
   if(at>t+(document.hidden?4:.16))break
   synth({ac,master,send},e,epoch+at,noteTempo(s,e[0],bpm),true)
   i++
  }
  if(t>end)stopLeaf()
 }
 leafTimer=setInterval(queue,30);queue()
}
function leafName(){return 'Atrium-'+selectedLeaf.kind+'-'+selectedId.slice(0,13)+'-bar'+selectedLeaf.first}
$('#leafMidi').onclick=()=>saveFile(midi(null,selectedLeaf,selectedLeaf.tempos[0][1],[true,true]),'audio/midi','mid',leafName())
$('#leafWav').onclick=async()=>{
 const s=selectedLeaf,name=leafName(),button=$('#leafWav')
 button.disabled=true;button.textContent='録音中…'
 try{saveFile(await renderWave(s,s.tempos[0][1],[true,true]),'audio/wav','wav',name)}
 catch(e){leafStatus.textContent=e.message}
 finally{button.disabled=false;button.textContent='WAV 保存'}
}
$('#eraseLeaf').onclick=()=>{$('#confirmErase').hidden=false;$('#eraseLeaf').hidden=true;$('#keepLeaf').focus()}
$('#keepLeaf').onclick=()=>{$('#confirmErase').hidden=true;$('#eraseLeaf').hidden=false;$('#eraseLeaf').focus()}
$('#deleteLeaf').onclick=async()=>{
 stopLeaf()
 $('#deleteLeaf').disabled=true
 try{await leafRequest('REMOVELEAF',selectedId);if(!$('#collection').hidden)await openCollection()}
 catch(e){leafStatus.textContent=e.message}
 finally{$('#deleteLeaf').disabled=false}
}

