// The guest owns both positions. Only remember which transport the visitor wants.
site.deck=(()=>{
 const key='atrium.bgm.v1'
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 let enabled=typeof saved?.enabled==='boolean'?saved.enabled:undefined
 const explicitScore=['gear','orbit','pen','scale','v','axis','style','voices','bpm'].some(k=>query.has(k))
 let pending=enabled&&saved.running===true&&!explicitScore&&!document.hidden?saved.source:null
 let wantMachine=false,restoring=false,fadeTimer,clock,blocked=false
 const dock=document.createElement('div'),panel=document.createElement('dialog')
 dock.id='baton'
 dock.setAttribute('role','group')
 dock.ariaLabel='演奏操作'
 dock.innerHTML=`<button id="scoreKey" aria-haspopup="dialog" aria-controls="consoleScore">
 <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><circle cx="20" cy="20" r="14"/>
 <g class="armillary"><ellipse cx="20" cy="20" rx="8" ry="16" transform="rotate(36 20 20)"/><ellipse cx="20" cy="20" rx="15" ry="7" transform="rotate(23 20 20)"/>
 <path d="M20 11Q21 19 28 20Q21 21 20 29Q19 21 12 20Q19 19 20 11" fill="currentColor"/></g>
 <g class="grooves"><circle cx="20" cy="20" r="11"/><circle cx="20" cy="20" r="6" fill="currentColor"/><circle cx="20" cy="20" r="1.6" fill="#20182c"/></g></svg>
 <span></span><b>⌄</b></button><button id="batonPlay"></button>`
 panel.id='consoleScore'
 panel.setAttribute('aria-labelledby','scoreHeading')
 panel.innerHTML=`<div class="deckHead"><strong id="scoreHeading">演奏操作盤</strong><svg aria-hidden="true" viewBox="0 0 144 36"><path d="M2 18H142M19 18Q68 -12 125 18Q68 48 19 18Z"/><circle cx="72" cy="18" r="14"/><path fill="currentColor" d="M72 6Q73 17 82 18Q73 19 72 30Q71 19 62 18Q71 17 72 6Z"/><circle cx="43" cy="10" r="2.5" fill="currentColor"/><circle cx="101" cy="26" r="2.5" fill="currentColor"/></svg><button aria-label="操作盤を閉じる" autofocus>×</button></div>
 <div class="sources">
 <button id="chooseSky"><span>円窓</span><strong></strong><small></small><b></b></button>
 <button id="chooseDisc"><span>蓄音機</span><strong></strong><small></small><b></b></button></div>
 <div id="deckDetail"></div>
 <label class="deckLevel">音量<output></output></label>
 <label class="deckKeep"><input type="checkbox" role="switch" class="un-switch un-slide">BGMとして演奏</label>
 <p id="keepNote">ほかのページや別タブでも演奏を続けます。演奏中に閉じると、次回は続きから静かに再開します。</p>
 <div role="status" id="deckNotice"></div><div role="status" id="deckCapture" hidden></div>`
 document.body.append(dock,panel)
 const sky=$('#chooseSky'),disc=$('#chooseDisc'),button=$('#batonPlay'),opener=$('#scoreKey')
 const level=$('#readingVolume'),keep=panel.querySelector('input'),notice=$('#deckNotice')
 if(!getComputedStyle(keep).getPropertyValue('--un-button-height'))keep.classList.remove('un-switch','un-slide')
 keep.setAttribute('aria-describedby','keepNote')
 $('.deckLevel').insertBefore(level,$('.deckLevel output'))
 $('#deckDetail').append($('#trackBar'),$('#readingCapture'))

 level.classList.add('un-range')
 songSeek.classList.add('un-range')
 background.firstChild.nodeValue='BGMとして演奏'
 background.title=background.ariaDescription=$('#keepNote').textContent
 if(enabled!==undefined)background.ariaChecked=String(enabled)

 keep.onchange=()=>background.click()
 function preference(){
  enabled=continuing()
  intent()
  if(score)touchSession()
 }
 function audible(){return musicActive?!recording.paused:playing}
 function persist(){
  if(enabled===undefined||pending||restoring||blocked)return
  if(enabled&&!score&&!recording.dataset.id)return
  const source=musicActive?'disc':'sky'
  const value={enabled,source,running:enabled&&audible(),hasRecord:!!recording.dataset.id}
  try{localStorage.setItem(key,JSON.stringify(value))}catch{notice.textContent='このブラウザーでは次回の演奏設定を保存できません。'}
 }
 function progress(){
  const range=score&&completed(position())
  $('#readingCapture').textContent=range?'✎　直前の'+range.turns+'小節を手稿に残す':'✎　自動演奏を採譜'
  sky.querySelector('small').textContent=score?'第 '+(Math.floor(position()/4)+1)+' 小節':''
  disc.querySelector('small').textContent=recording.dataset.id?songClock(recording.currentTime):''
 }
 function updateLevel(){
  level.value=musicActive?Math.round(recordLevel*100):$('#volume').value
  slider(level)
  $('.deckLevel output').textContent=level.value+'%'
 }
 level.addEventListener('input',()=>{updateLevel();if(!musicActive)touchSession()})
 $('#volume').addEventListener('input',updateLevel)
 function sync(){
  const parent=reader.open?$('.readingBar'):document.body
  if(dock.parentNode!==parent)parent.append(dock)
  const active=audible(),title=stellar?'多重連星 · '+systemNames[systemId]:$('#scale').selectedOptions[0].textContent
  document.body.classList.toggle('studyWillPause',active)
  const track=$('#songTitle').textContent
  dock.hidden=!(musicActive||playing||sessionHeld||recording.dataset.id)
  dock.classList.toggle('needsAction',blocked)
  dock.classList.toggle('disc',musicActive)
  dock.classList.toggle('active',active)
  const name=musicActive?track:title
  opener.querySelector('span').textContent=name
  opener.ariaLabel=opener.title='演奏操作盤　'+(musicActive?'蓄音機':'円窓')+'　'+name
  button.textContent=active?'Ⅱ':blocked?'▶ 再開':'▶'
  button.title=button.ariaLabel=active?'休止':'再開'
  button.disabled=!musicActive&&(!score||$('#play').disabled)
  sky.querySelector('strong').textContent=score?title:wantMachine?'準備中…':'星を綴る機械'
  disc.querySelector('strong').textContent=track||'音盤室で選ぶ'
  for(const row of [sky,disc]){
   const selected=(row===disc)===musicActive
   row.setAttribute('aria-current',String(selected))
   row.querySelector('b').textContent=row===disc&&!recording.dataset.id?'→':selected&&active?'Ⅱ 休止':'▶ '+(row===sky&&!sessionHeld?'演奏':'再開')
  }
  keep.checked=continuing()
  $('#readingCapture').hidden=musicActive||!score
  $('#trackBar').hidden=!musicActive
  updateLevel()
  progress()
 }
 function close(){panel.close()}
 opener.onclick=()=>{
  sync()
  panel.showModal()
  clearInterval(clock)
  clock=setInterval(progress,500)
 }
 panel.onclose=()=>clearInterval(clock)
 panel.querySelector('.deckHead button').onclick=close
 panel.onclick=e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 }
 function captureNotice(){return panel.open?$('#deckCapture'):null}
 function chooseMachine(){
  intent()
  if(!score||$('#play').disabled){
   wantMachine=true
   unlock()
   site.machine()
   sync()
  }else if(playing)stop()
  else start()
 }
 sky.onclick=chooseMachine
 disc.onclick=()=>{
  intent()
  if(!recording.dataset.id){close();site.go('/music/');return}
  musicCommand('TOGGLE')
 }
 button.onclick=()=>musicActive?disc.click():sky.click()
 function intent(){
  window.dispatchEvent(new Event('atriumintent'))
  if(restoring)return
  pending=null
  wantMachine=false
  blocked=false
  notice.textContent=''
  if(fadeGain===0)gain(1)
 }
 function denied(){
  blocked=true
  gain(1)
  notice.textContent='再開を押すと、前回の続きから演奏します。'
  sync()
 }
 function gain(value){fadeGain=value;setRecordLevel(recordLevel);volume()}
 function fade(){
  clearInterval(fadeTimer)
  const t=performance.now()
  fadeTimer=setInterval(()=>{
   const x=Math.min(1,(performance.now()-t)/3000)
   gain(x)
   if(x===1)clearInterval(fadeTimer)
  },40)
 }
 async function resume(source){
  if(pending!==source||document.hidden)return
  if(source==='sky'){
   unlock()
   if(ac.state!=='running')await new Promise(resolve=>setTimeout(resolve,200))
   if(pending!==source||document.hidden)return
   if(ac.state!=='running'){pending=null;denied();return}
  }
  pending=null
  restoring=true
  try{
   gain(0)
   if(source==='sky'){start();fade()}
   else musicCommand('TOGGLE')
  }finally{restoring=false}
  sync()
 }
 function ready(){
  sync()
  if(wantMachine){wantMachine=false;start()}
  else if(sessionHeld)resume('sky')
 }
 function discReady(){if(musicActive)resume('disc')}
 recording.addEventListener('playing',()=>{if(!fadeGain)fade()})
 window.addEventListener('pagehide',persist)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})
 function changed(){
  sync()
  if(!pending&&(playing||musicActive||sessionHeld||enabled!==undefined))persist()
 }
 function studyHome(){
  try{
   const value=sessionStorage.getItem('atrium.studyHome')
   if(!value)return
   sessionStorage.removeItem('atrium.studyHome')
   if(location.pathname!=='/'||location.search||location.hash||
      performance.getEntriesByType('navigation')[0]?.type!=='navigate'||
      !document.referrer.startsWith(location.origin+'/music-box/notes/'))return
   const {source,time}=JSON.parse(value)
   // Measure until navigation started, not until the guest finished loading.
   const age=performance.timeOrigin-time
   if(age>=-1&&age<15000&&(source==='disc'||source==='sky'))return source
  }catch{/* Without session storage, ordinary history navigation still works. */}
 }
 function init(){
  sync()
  // Returning from a listening study can land in any room, even with BGM off.
  const held=studyHome()||history.state?.studyAudio
  if(held){
   history.replaceState({...history.state,studyAudio:null},'')
   pending=null
   if(held==='disc')site.restoreDisc()
   else if(held==='sky')site.machine()
   return
  }
  if(explicitScore)return
  if(enabled&&saved.source==='sky')site.machine()
  if(enabled&&(saved.source==='disc'||saved.hasRecord))site.restoreDisc()
 }
 function quietForScreen(){
  intent()
  if(playing)stop()
  endReplay()
  if(musicActive||musicPending||preparing){
   recording.pause()
   checkpoint()
   musicCommand('PAUSE')
  }
  changed()
 }
 return {quietForScreen,sync,changed,init,preference,ready,discReady,intent,close,denied,captureNotice,get enabled(){return enabled},keepMachine:()=>enabled&&saved?.source==='sky'}
})()
site.deck.init()
