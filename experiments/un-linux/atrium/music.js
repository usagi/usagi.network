const recording=typeof PressPlayer==='function'?new PressPlayer():new Audio(),songSeek=$('#songSeek')
let recordLevel=.42
function setRecordLevel(value){
 recordLevel=value
 recording.volume=value*readingGain*fadeGain
}
setRecordLevel(recordLevel)
// The edition is a listening preference. The Linux record ID and its time stay unchanged.
const editionKey='atrium.instrumental.v1'
let instrumental=false
if(site?.editions)try{instrumental=localStorage.getItem(editionKey)==='1'}catch{}
let take=instrumental?1:0
function studioSource(id){return recording instanceof Audio? '/audio/'+id+(instrumental?'-inst':'')+(site?.lossless?'.flac':'.mp3'):trackURL(id,take)}
function chooseEdition(value,variant=value?1:0){
 if(take===variant||musicPending)return
 take=variant
 instrumental=value
 try{localStorage.setItem(editionKey,value?'1':'0')}catch{
  $('#musicError').hidden=false
  $('#musicError').textContent='この回の試聴にだけ反映しました。'
 }
 const id=recording.dataset.id
 if((id==='hotaru'||id==='nanakusa')&&(paper.featuredTrack==null||recording.dataset.track===paper.featuredTrack)){
  const resume=!recording.paused
  const t=positionPending?pendingSeconds:recording.currentTime
  checkpoint()
  recording.pause()
  setDiscSource(studioSource(id),t)
  if(resume){
   const token=transportId
   recording.play().catch(e=>{
    if(token===transportId&&e.name!=='AbortError'){musicCommand('PAUSE');musicError(e.message)}
   })
  }
 }
 markSong()
}
let pendingSeconds=0
let discUrl='',preparing=''
let transportId=0,musicActive=false,musicPending='',advance=false
function musicCommand(cmd,arg=''){
 site?.deck?.intent()
 musicPending=cmd
 if(preparing){preparing='';$('#musicError').hidden=true;syncGramophone()}
 worker.postMessage({transport:++transportId,cmd,arg})
}
function useInstrument(){
 if(!musicActive&&(!musicPending||musicPending==='PAUSE'))return
 advance=false
 recording.pause()
 checkpoint()
 musicActive=false
 musicCommand('PAUSE')
 volume()
 markSong()
 syncLibrary()
}
function markSong(){
 $('#trackBar').hidden=!musicActive
 syncGramophone()
 for(const row of paper.querySelectorAll('.song')){
  const selected=row.dataset.track===recording.dataset.track
  row.classList.toggle('selected',selected)
  row.querySelector('b').textContent=selected&&!recording.paused?'Ⅱ':'▶'
 }
}
function musicError(message){
 $('#musicError').textContent='再生できません　'+message
 $('#musicError').hidden=false
}
async function applyMusic(data){
 // A queued response must never restart a track after a return to the instrument.
 if(data.transport!==transportId)return
 const cue=musicPending==='CUE'
 musicPending=''
 if(data.error)return musicError(data.error)
 const [index,id,title,edition,play]=data.state.split('\t')
 advance=play==='true'
 if(!advance&&!cue){
  recording.pause()
  markSong()
  syncLibrary()
  return
 }
 $('#musicError').hidden=true
 if(playing)stop()
 endReplay()
 musicActive=true
 volume()
 try{
  if(cue||recording.dataset.track!==index){
   recording.pause()
   if(!await loadRecord(index,id,title,edition))return
  }
  if(data.transport!==transportId)return
  if(advance&&site?.editions&&(id==='hotaru'||id==='nanakusa')&&!recording.src.endsWith(studioSource(id))){
   setDiscSource(studioSource(id),positionPending?pendingSeconds:recording.currentTime)
  }
  if(advance)await recording.play()
  else{
   checkpoint()
   const label=paper.querySelector('.wax circle')
   if(label&&!motion.matches)label.animate([{fill:'#ffe6a3'},{fill:'var(--label)'}],{duration:640,easing:'ease-out'})
  }
 }
 catch(error){
  if(data.transport!==transportId)return
  musicCommand('PAUSE')
  if(site?.deck&&error.name==='NotAllowedError')site.deck.denied()
  else musicError(error.message)
 }
 markSong()
 syncLibrary()
}
function songClock(t){
 return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
}
function updateTime(){
 const duration=Number.isFinite(recording.duration)?recording.duration:0
 $('#songTime').textContent=songClock(recording.currentTime)
 $('#songDuration').textContent=duration?songClock(duration):'–:––'
 songSeek.disabled=!duration
 songSeek.max=duration||1
 songSeek.value=recording.currentTime
 songSeek.style.setProperty('--fill',songSeek.value/songSeek.max*100+'%')
 syncNeedle()
 if(!recording.paused&&Math.abs(recording.currentTime-lastPosition)>=5)checkpoint()
}
songSeek.oninput=()=>{recording.currentTime=+songSeek.value;updateTime()}
recording.ontimeupdate=recording.ondurationchange=updateTime
recording.onended=()=>{if(advance&&musicActive&&!musicPending)musicCommand('ENDED')}
recording.onerror=()=>{
 if(!musicActive)return
 musicError(recording.error.message)
 musicCommand('PAUSE')
}
$('#previousTrack').onclick=()=>musicCommand('PREV')
$('#nextTrack').onclick=()=>musicCommand('NEXT')

// Restoring the needle only loads metadata. The host separately checks BGM consent.
let playbackUnavailable=false
let lastPosition=0,lastSent='',saveDelay,positionPending=false
async function loadRecord(index,id,title,edition,seconds=0){
 const request=transportId
 let url=studioSource(id)
 if(index===id){
  preparing=id
  syncGramophone()
  $('#musicError').hidden=false
  $('#musicError').textContent='「'+title+'」の音を準備しています…'
  try{
   const saved=decodeSong(await leafRequest('DISC',id))
   if(request!==transportId)return false
   const s=assemble(saved.order,saved.copies)
   const wave=await renderWave(s,s.tempos[0][1],[true,true])
   if(request!==transportId)return false
   url=URL.createObjectURL(new Blob([wave],{type:'audio/wav'}))
   pulses[index]=s.events.filter(e=>e[1]).map(e=>Math.round(noteTime(s,e[0],s.tempos[0][1])*50))
  }finally{
   if(request===transportId){preparing='';$('#musicError').hidden=true;syncGramophone()}
  }
 }
 if(discUrl){
  URL.revokeObjectURL(discUrl)
  delete pulses[recording.dataset.track]
 }
 discUrl=index===id?url:''

 recording.dataset.track=index
 recording.dataset.id=id
 $('#songTitle').textContent=title
 $('#songTitle').title=edition
 setDiscSource(url,seconds)
 return true
}
function setDiscSource(url,seconds){
 pendingSeconds=seconds
 recording.preload='metadata'
 positionPending=seconds>0
 recording.onloadedmetadata=()=>{
  if(seconds>0)recording.currentTime=seconds<recording.duration?seconds:0
  positionPending=false
  updateTime()
  if(recording.paused)syncLibrary()
  site?.deck?.discReady()
 }
 recording.src=url
 updateTime()
}
async function receivePlayback(data){
 const status=$('#playbackError')
 if(data.unavailable)playbackUnavailable=true
 if(data.error){
  status.textContent=data.unavailable?'再生位置は保存できません。'+data.error:data.playback==='RESTORE'?'前回の再生情報を読み込めません。':'再生位置を保存できません。'
  status.hidden=false
  console.warn(data.error)
  lastSent=''
  return
 }
 status.hidden=true
 if(data.playback!=='RESTORE'||!data.value||transportId)return
 const inactive=playing||site?.deck?.keepMachine()
 const [index,id,title,edition,millis,level]=data.value.split('\t')
 lastSent=[id,millis,level].join('\t')
 lastPosition=Number(millis)/1000
 setRecordLevel(Number(level)/100)
 musicActive=!inactive
 volume()
 try{
  if(!await loadRecord(index,id,title,edition,Number(millis)/1000))return
 }catch(e){musicActive=false;volume();musicError(e.message);return}
 markSong()
 syncLibrary()
}
function checkpoint(){
 clearTimeout(saveDelay)
 if(preparing||playbackUnavailable||!musicActive||!recording.dataset.id||positionPending||recording.error||recording.ended)return
 const ms=Math.round(recording.currentTime*1000)
 const value=[recording.dataset.id,ms,Math.round(recordLevel*100)].join('\t')
 if(value===lastSent)return
 lastSent=value
 lastPosition=recording.currentTime
 worker.postMessage({playback:'CHECKPOINT',value})
}
function saveShortly(){
 clearTimeout(saveDelay)
 saveDelay=setTimeout(checkpoint,250)
}
recording.addEventListener('playing',checkpoint)
recording.addEventListener('playing',markSong)
recording.addEventListener('pause',checkpoint)
recording.addEventListener('seeked',()=>{
 if(recording.paused&&musicActive)syncLibrary()
 saveShortly()
})
recording.addEventListener('volumechange',()=>{if(musicActive)saveShortly()})
for(const input of [songSeek,$('#readingVolume'),$('#volume')])input.addEventListener('change',checkpoint)
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()})
window.addEventListener('pagehide',checkpoint)
