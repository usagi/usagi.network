// The guest owns the file. A lossless boundary state plus a beat locates the
// current observation without using rounded frame samples as initial values.
let resumePoint=null,sessionHeld=false,sessionTouched=false
let saveTimer,lastWrite=-Infinity,lastSession=''
function touchSession(){
 sessionTouched=sessionHeld=true
 clearTimeout(saveTimer)
 saveTimer=setTimeout(saveSession,220)
}
function sessionState(){
 if(!sessionTouched||!score||$('#open').disabled)return
 const beat=position()
 const state={version:1,stellar,gear,systemId,beat,speed,vol,voices:voices.map(Boolean),background:continuing(),
  radius:+$('#radius').value,scale:$('#scale').selectedIndex,velocity:+$('#velocity').value,
  angle:+$('#angle').value,style:$('#style').selectedIndex,volume:+$('#volume').value}
 if(stellar){
  const page=pages.get(Math.floor(beat/32))
  if(!page)return
  Object.assign(state,{seed:page.reverse?page.end:page.start,reverse:!!page.reverse,entry:page.entry,zoom:page.viewScale})
 }
 return state
}
function saveSession(){
 const state=sessionState()
 if(!state)return
 const value=JSON.stringify(state)
 lastWrite=ac?.currentTime??0
 if(value===lastSession)return
 lastSession=value
 worker.postMessage({machine:'CHECKPOINT',value})
}
function validSession(s){
 const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
 const flag=x=>typeof x==='boolean'
 return s?.version===1&&flag(s.stellar)&&flag(s.background)&&ratios.includes(s.gear)&&
  int(s.systemId,0,2)&&int(s.speed,40,144)&&int(s.vol,1,100)&&int(s.volume,0,100)&&
  int(s.radius,10,100)&&int(s.scale,0,$('#scale').length-1)&&int(s.velocity,80,105)&&int(s.angle,0,355)&&s.angle%5===0&&
  int(s.style,0,2)&&Array.isArray(s.voices)&&s.voices.length===2&&s.voices.every(flag)&&
  Number.isFinite(s.beat)&&Math.abs(s.beat)<Number.MAX_SAFE_INTEGER/32&&
  (!s.stellar||(typeof s.seed==='string'&&s.seed.length===(s.systemId===1?256:192)&&/^[0-9a-f]+$/.test(s.seed)&&
   flag(s.reverse)&&Number.isFinite(s.zoom)&&s.zoom>0&&int(s.entry?.lastMelody,0,127)&&int(s.entry?.lastBass,0,127)))
}
function sessionNotice(message){
 const notice=$('#sessionError')
 notice.textContent=message
 notice.hidden=!message
 $('#hint').hidden=!!message
}
function receiveSession(data){
 if(data.error){
  lastSession=''
  sessionNotice(data.unavailable?'円窓は保存できません。'+data.error:data.machine==='RESTORE'?'前回の円窓を読み込めません。':'円窓の状態を保存できません。')
 }
 if(data.machine==='CHECKPOINT'){
  if(!data.error)sessionNotice('')
  return
 }
 if(job)return
 if(data.value&&!sessionTouched){
  let s
  try{s=JSON.parse(data.value)}catch{ s=null }
  if(validSession(s)){
   sessionHeld=true
   resumePoint={...s,id:job+1}
   gear=s.gear;systemId=s.systemId;stellar=s.stellar;speed=s.speed;vol=s.vol
   for(const key of ['radius','velocity','angle','volume'])$('#'+key).value=s[key]
   $('#tempo').value=speed
   for(const key of ['scale','style'])$('#'+key).selectedIndex=s[key]
   for(const el of instrument.querySelectorAll('input'))slider(el)
   voices.splice(0,2,...s.voices)
   parts.forEach((b,i)=>b.setAttribute('aria-pressed',voices[i]))
   background.ariaChecked=String(site?.deck?.enabled??s.background)
   volume()
  }else sessionNotice('保存された円窓の状態を読み取れません。初期設定で開きます。')
 }
 switchMachine(stellar)
}
window.addEventListener('pagehide',saveSession)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSession()})

