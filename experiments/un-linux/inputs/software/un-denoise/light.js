export function mount(root,reader,signal,bar){
const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
const dial=$('canvas'),ctx=dial.getContext('2d'),tau=Math.PI*2
function sky(){
 const w=dial.clientWidth,h=dial.clientHeight,d=Math.min(devicePixelRatio,2),narrow=w<=800
 dial.width=w*d;dial.height=h*d
 let seed=1976
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const r=narrow?Math.min(w*.34,176):Math.min(w*.212,h*.405)
 const X=narrow?w/2:w*.725,Y=narrow?h-Math.min(w*.42,198)-61:h*.49
 ctx.setTransform(d,0,0,d,0,0)
 const line=(pts,color,width=1)=>{
 ctx.beginPath();for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1])
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 function glow(x,y,rgb,R,p){
 const g=ctx.createRadialGradient(x,y,0,x,y,R)
 g.addColorStop(0,'rgba('+rgb+','+p+')');g.addColorStop(1,'rgba('+rgb+',0)')
 ctx.fillStyle=g;ctx.fillRect(x-R,y-R,R*2,R*2)}
 function star(x,y,s){
 glow(x,y,'255,180,85',s*2,.42)
 ctx.beginPath()
 for(let i=0;i<8;i++){const a=i*tau/8,k=i%2?.18:1;ctx.lineTo(x+Math.cos(a)*s*k,y+Math.sin(a)*s*k*1.45)}
 ctx.fillStyle='#fff3ca';ctx.fill()}
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<240;i++){
 const x=rnd()*w,y=Y+(x-X)*-.43+(rnd()+rnd()-1)*r
 glow(x,y,i%3?'65,124,193':'204,92,139',r*(.02+rnd()*.35),.045)}
 for(let i=0;i<w*h/420;i++){
 const x=rnd()*w,y=rnd()*h,k=rnd()**5*1.45+.35
 ctx.fillStyle='rgba(215,226,255,'+(.07+rnd()*.66)+')';ctx.fillRect(x,y,k,k)
 if(k>1.76)star(x,y,rnd()*3+1)}
 ctx.translate(X,Y);ctx.scale(r/300,r/300)
 const polar=(a,R)=>[R*Math.cos(a),R*Math.sin(a)]
 function ring(R,c,b=1,a=0,end=tau){ctx.strokeStyle=c;ctx.lineWidth=b;ctx.beginPath();ctx.arc(0,0,R,a,end);ctx.stroke()}
 for(const [R,b] of [[314,.4],[301,1.8],[296,.6],[271,.7],[266,2],[260,.5],[201,.4],[147,.4],[84,.3]])ring(R,'#e2ad697d',b)
 for(let i=0;i<360;i++){
 const a=tau*i/360
 line([...polar(a,294),...polar(a,i%15?i%5?289:283:274)],i%5?'#e9c38285':'#ffd682',i%5?.7:1.5)
 if(i%45===0)star(...polar(a,301),i%90?5:10)}
 for(let i=0;i<12;i++)ring(307,'#ffd99c95',1.3,i*tau/12+.07,i*tau/12+.44)
 ctx.save();ctx.rotate(-.45);ctx.scale(1,.36);ring(380,'#efc69299',1.8);ring(391,'#efc69245');star(...polar(2.62,380),9);ctx.restore()
 ctx.save();ctx.rotate(.93);ctx.scale(1,.48);ring(333,'#8de6ef70',1.3);ctx.restore()
 const wave=ctx.createLinearGradient(-480,0,470,0)
 for(const [i,c] of [[0,'#ff966600'],[.23,'#ff986e'],[.48,'#ffe1a6'],[.54,'#7af4ff'],[.83,'#45cbff'],[1,'#87cbff00']])wave.addColorStop(i,c)
 for(let j=0;j<104;j++){
 const q=j/103-.5,pts=[]
 for(let x=-480;x<=480;x+=2){
 const a=Math.exp(-((x/231)**2)),b=1+Math.sin(x*.022)*.28
 const y=(17+137*a*b)*Math.sin(x*.031+q*4.7)*Math.cos(x*.008-q*2.3)+Math.sin(x*.016+q*7)*26+q*31
 pts.push(x,y-x*.125)
 if(rnd()<.047){ctx.fillStyle=x<0?'#ffa3588a':'#72eaff85';ctx.fillRect(x,y-x*.125+(rnd()-.5)*55,rnd()*2,1.2)}
 }
 ctx.globalAlpha=.12+.2*Math.abs(q);line(pts,wave,.83);ctx.globalAlpha=1}
 for(let i=0;i<140;i++){
 const a=rnd()*tau,R=40+rnd()*216
 star(...polar(a,R),rnd()**6*4+.45)}
 for(const [x,y,s] of [[-120,-164,6],[165,-113,8],[-212,79,9],[106,180,5],[0,0,19]])star(x,y,s)
 glow(0,0,'72,187,252',120,.46)
}
const resize=new ResizeObserver(sky);resize.observe(dial)
const dialog=$('dialog')
for(const a of all('.figure'))a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault();$('dialog img').src=a.href;$('dialog img').alt=a.firstElementChild.alt;dialog.showModal()
}
const pixel=$('.pixel'),pan=$('.pan')
function scaleView(large){
 pixel.setAttribute('aria-pressed',String(large))
 pan.classList.toggle('nativeSize',large)
 pan.scrollTo(0,0)
}
pixel.onclick=()=>scaleView(!pan.classList.contains('nativeSize'))
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('.dismiss'))dialog.close()}
dialog.onclose=()=>scaleView(false)
const en=root.querySelector('[lang]').lang==='en'
let audio
signal.addEventListener('abort',()=>{resize.disconnect();dialog.close();audio?.close()},{once:true})
for(const desk of all('.desk'))install(desk)
function install(desk){
 const $=s=>desk.querySelector(s),kind=desk.dataset.kind
 const play=$('#play,.player'),slider=$('input'),select=[...desk.querySelectorAll('[data-mode]')]
 const setting=$('.setting'),roll=$('.roll')
 let notes=[],file,finished=false,recordedTrace
const chart=$('.signals'),needle=$('.signals i')
function showTrace(){
 if(!chart)return
 const c=$('.signals canvas'),ctx=c.getContext('2d')
 ctx.clearRect(0,0,c.width,c.height)
 const values=recordedTrace||JSON.parse(chart.dataset.peaks)
 for(let row=0;row<2;row++){
  ctx.fillStyle=row?'#93f3ea':'#ffda9a'
  ctx.globalAlpha=row===mode?1:.44
  const mid=49+row*102
  ctx.fillRect(0,mid,1200,1)
  values[row].forEach((h,j)=>ctx.fillRect(j*4,mid-h,2.6,h*2+1))
 }
}
 const describe=()=>{
  if(setting)setting.textContent=(en?'Listen · ':'試聴　')+(en?['No processing','Formant +2.4 st · Clarity +4 dB','Formant −2.4 st · Warmth +5 dB','Level loud phrases · 100%']:['加工なし','フォルマント +2.4 半音　明瞭感 +4 dB','フォルマント −2.4 半音　温かみ +5 dB','音量を安定させる　100%'])[mode]
 }
 function drawScore(s){
  if(!roll)return
  $('.roll i').style.left=100*s/buffer.duration+'%'
  let n=0,label=''
  for(const note of notes){
   if(s>=note.start)n++
   const on=s>=note.start&&s<note.end
   if(on)label=note.name
   note.el.className=on?'on':finished||s>=note.end?'past':''
  }
  const text=(finished?notes.length:n)+(en?' notes':' 音')+'　'+label
  if($('.takeaway span').textContent!==text)$('.takeaway span').textContent=text
 }
 async function prepare(input){
  let raw
  if(!input&&desk.dataset.src){
   const r=await fetch(desk.dataset.src,{signal})
   if(!r.ok)throw Error('Audio '+r.status)
   raw=await audio.decodeAudioData(await r.arrayBuffer())
  }
  if(!kind)return raw
  const result=await new Promise((resolve,reject)=>{
   const w=new Worker('/software/un-denoise/instrument.js',{type:'module'})
   const stop=()=>{w.terminate();signal.removeEventListener('abort',cancel)}
   const cancel=()=>{stop();reject(new Error('Closed'))}
   if(signal.aborted)return cancel()
   signal.addEventListener('abort',cancel)
   w.onerror=e=>{stop();reject(Error(e.message))}
   w.onmessage=({data})=>{stop();if(data.error)reject(Error(data.error));else resolve(data)}
   w.postMessage({kind,samples:input||raw?.getChannelData(0)})
  })
  const b=audio.createBuffer(result.channels.length,result.channels[0].length,48000)
  result.channels.forEach((a,i)=>b.copyToChannel(a,i))
  if(roll){
   if(!result.notes.length)throw Error('Empty score')
   const keys=result.notes.map(n=>n[2]),lo=Math.min(...keys),hi=Math.max(...keys)
   notes=result.notes.map(([a,z,key])=>{
    const start=a/100,end=z/100,el=document.createElement('b')
    el.style.left=100*start/b.duration+'%'
    el.style.width=100*(end-start)/b.duration+'%'
    el.style.bottom=7+(key-lo)*81/Math.max(1,hi-lo)+'%'
    roll.append(el)
    return {start,end,el,name:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','B♭','B'][key%12]+(Math.floor(key/12)-1)}
   })
   file=URL.createObjectURL(new Blob([result.midi],{type:'audio/midi'}))
   $('.takeaway a').href=file;$('.takeaway a').hidden=false
  }
  return b
 }

let gains,mode=0,source,buffer,at,offset=0,frame
function position(){return source?Math.min(buffer.duration,audio.currentTime-at):offset}
function paint(){
 let s=position();drawScore(s);if(needle){needle.style.left=100*s/buffer.duration+'%';slider.style.setProperty('--played',needle.style.left)}slider.value=1000*s/buffer.duration
 $('output').textContent='0:'+String(Math.floor(s)).padStart(2,'0')
 if(source)frame=requestAnimationFrame(paint)
}
select.forEach((b,i)=>b.onclick=()=>{
 if(kind==='tone'){
  for(const view of desk.closest('section').querySelectorAll('[data-panel]'))
   view.hidden=(view.dataset.panel==='volume')!==(i===3)
 }
 mode=i;showTrace();describe();if(buffer)waveform();select.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
 gains?.forEach((g,j)=>g.gain.setTargetAtTime(i===j?.68:0,audio.currentTime,.006))
})
function pause(){
 if(!source)return
 offset=position();source.onended=null;source.stop();source.disconnect();source=null
 cancelAnimationFrame(frame);play.removeAttribute("data-running");play.textContent=play.dataset.play
}
function start(){
 if(offset>=buffer.duration)offset=0
 source=audio.createBufferSource();source.buffer=buffer;source.connect(split)
 source.onended=()=>{pause();finished=true;offset=0;paint()}
 at=audio.currentTime-offset;source.start(0,offset);play.setAttribute("data-running","");play.textContent=play.dataset.pause;paint()
}
let generation=0,split
slider.disabled=true
slider.oninput=()=>{
 const running=!!source;pause();offset=slider.value/1000*buffer.duration
 if(running&&offset<buffer.duration)start();else paint()
}
const tr=(ja,eng)=>en?eng:ja
const mic=$('.mic'),discard=$('.discard'),status=$('[role=status]'),meter=$('meter'),clock=$('.duration')
const recordLabel=mic?.textContent,hint=$('.hint'),sampleHint=hint?.textContent
let take,personal=false,processing=false
function denoiser(){
 const job=new Worker('/software/un-denoise/suppress.js',{type:'module'})
 let sent=0,progress=0,total=0,settle,closed=false
 const reply=new Promise(resolve=>settle=resolve)
 const stop=value=>{
  if(closed)return
  closed=true
  job.terminate()
  signal.removeEventListener('abort',abort)
  settle(value)
 }
 const abort=()=>stop(null)
 signal.addEventListener('abort',abort,{once:true})
 function update(){
  if(total&&processing)status.textContent=tr('雑音を除去中','Removing noise')+' · '+Math.floor(progress*100/total)+'%'
 }
 job.onerror=abort
 job.onmessage=({data})=>{
  if(data.done){progress=data.done;update()}
  else stop(data.clean||null)
 }
 return {
  abort,
  push(chunk){
   if(!chunk||closed)return
   sent+=chunk.length
   job.postMessage({chunk},[chunk.buffer])
  },
  async finish(a){
   total=a.length
   if(!closed){
    update()
    const chunk=a.slice(sent)
    job.postMessage({chunk,last:true},[chunk.buffer])
   }
   const clean=await reply
   if(!clean||clean.length!==a.length)throw Error('Noise reduction unavailable')
   const b=audio.createBuffer(2,a.length,48000)
   b.copyToChannel(a,0);b.copyToChannel(clean,1)
   return b
  }
 }
}
function trace(b){
 const channels=[b.getChannelData(0),b.getChannelData(1)]
 let peak=.001
 const values=channels.map(c=>Array.from({length:300},(_,i)=>{
  let h=0
  for(let j=Math.floor(i*c.length/300);j<Math.floor((i+1)*c.length/300);j++)h=Math.max(h,Math.abs(c[j]))
  peak=Math.max(peak,h)
  return h
 }))
 return values.map(row=>row.map(x=>Math.round(43*(x/peak)**.72)))
}
function clearBuffer(){
 pause()
 buffer=null;offset=0;finished=false
 slider.disabled=true;slider.value=0;slider.style.backgroundImage=''
 $('output').textContent='0:00'
 notes=[]
 if(file){URL.revokeObjectURL(file);file=null}
 if(roll){
  roll.querySelectorAll('b').forEach(el=>el.remove())
  $('.roll i').style.left='0'
  const a=$('.takeaway a');a.hidden=true;a.removeAttribute('href')
  $('.takeaway span').textContent=tr('再生すると採譜します','Play to transcribe')
 }
}
function release(keep=false){
 const t=take
 if(!t)return
 take=null
 if(!keep)t.pipe?.abort()
 clearTimeout(t.timeout)
 t.stream?.getTracks().forEach(track=>track.stop())
 t.input?.disconnect()
 if(t.node){t.node.disconnect();t.node.port.close()}
 meter.hidden=true;meter.value=0;clock.textContent=''
 mic.textContent=recordLabel;mic.removeAttribute('data-live')
 play.disabled=false;discard.hidden=!personal
 slider.disabled=!buffer
}
function stopCapture(){
 if(!take)return
 release()
 status.textContent=tr('録音を取り消しました。','Recording cancelled.')
}
function clearTake(){
 clearBuffer()
 if(chart){recordedTrace=null;needle.style.left='0';slider.style.removeProperty('--played');chart.classList.remove('canSeek');showTrace()}
 personal=false;discard.hidden=true;hint.textContent=sampleHint
 status.textContent=''
}
if(chart)chart.onclick=e=>{
 if(!buffer)return
 const rect=chart.getBoundingClientRect()
 slider.value=1000*(e.clientX-rect.left)/rect.width
 slider.oninput()
}
function shareAudio(){
 audio??=new AudioContext({sampleRate:48000})
 if(!split){
  split=audio.createChannelSplitter(select.length)
  gains=select.map((_,i)=>{const g=audio.createGain();g.gain.value=mode===i?.68:0;split.connect(g,i);g.connect(audio.destination);return g})
 }
 return audio.resume()
}
async function received(t,{data}){
 if(t!==take)return
 if(!data.samples){
  t.pipe?.push(data.chunk)
  meter.value=Math.min(1,data.peak*2)
  clock.textContent=data.time.toFixed(1)+' / 12 s'
  return
 }
 release(true)
 const a=data.samples
 if(a.length<19200||!a.some(x=>Math.abs(x)>.001)){
  t.pipe?.abort()
  status.textContent=tr('声を確認できません。少し長めに録音してください。','No clear input. Try a longer recording.')
  return
 }
 clearTake()
 processing=true;play.disabled=mic.disabled=true
 status.textContent=tr('ブラウザー内で処理中…','Processing locally…')
 try{
  const next=t.pipe?await t.pipe.finish(a):await prepare(a)
  if(signal.aborted)return
  buffer=next;personal=true;discard.hidden=false;slider.disabled=false
  if(chart){recordedTrace=trace(buffer);showTrace()}
  hint.textContent=chart?tr('録音した声で加工前と雑音除去を切り替えられます。','Switch between your original and cleaned recording.'):roll?tr('録音した鼻歌と鍵盤の音を切り替えられます。','Compare your hum with the notes.')
    :tr('録音した声で効果を切り替えられます。','Switch effects on your recording.')
  finished=true;waveform();paint()
  status.textContent=tr('録音を使っています。','Using your recording.')
 }catch(e){
  if(!signal.aborted)status.textContent=chart?tr('雑音を除去できませんでした。録音は破棄しました。','Noise reduction failed. Recording discarded.'):e.message==='Empty score'?tr('音程を検出できません。単音をゆっくり歌ってください。','No notes detected. Hum one note at a time.'):tr('処理できませんでした。','Could not process recording.')
 }finally{processing=false;play.disabled=mic.disabled=false}
}
let moduleReady
if(mic){
 root.addEventListener('leavechapter',stopCapture,{signal})
 discard.onclick=clearTake
 mic.onclick=async()=>{
  if(take){
   if(take.finishing)return
   if(!take.node)return stopCapture()
   take.finishing=true
   take.node.port.postMessage('stop')
   take.stream.getTracks().forEach(track=>track.stop())
   return
  }
  if(processing)return
  window.atriumSite.deck.quietForScreen()
  const t=take={}
  play.disabled=slider.disabled=true;discard.hidden=true
  mic.textContent=tr('取り消す','Cancel')
  status.textContent=tr('マイクの許可を待っています…','Waiting for microphone permission…')
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)throw Error('unsupported')
   await shareAudio()
   if(t!==take)return
   moduleReady??=audio.audioWorklet.addModule('/software/un-denoise/capture.js').catch(e=>{moduleReady=null;throw e})
   await moduleReady
   if(t!==take)return
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,autoGainControl:false,noiseSuppression:false,echoCancellation:false}})
   if(t!==take){stream.getTracks().forEach(track=>track.stop());return}
   t.stream=stream
   stream.getAudioTracks()[0].onended=()=>{if(t===take)stopCapture()}
   t.input=audio.createMediaStreamSource(stream)
   if(chart)t.pipe=denoiser()
   t.node=new AudioWorkletNode(audio,'atelier-take',{channelCount:1,channelCountMode:'explicit',processorOptions:{stream:!!chart}})
   t.node.port.onmessage=e=>received(t,e)
   t.input.connect(t.node).connect(audio.destination)
   t.timeout=setTimeout(()=>{if(t===take)stopCapture()},13000)
   mic.dataset.live='';mic.textContent=tr('録音を停止','Stop recording')
   meter.hidden=false
   status.textContent=chart?tr('録音中 · 話しながらキーを打ってみてください。','Recording · try typing while speaking.'):roll?tr('録音中 · 単音でゆっくり歌ってください。','Recording · hum one note at a time.'):tr('録音中 · いつもの声と、少し強めの声で。','Recording · alternate normal and louder phrases.')
  }catch(e){
   if(t!==take)return
   release()
   status.textContent=e.name==='NotAllowedError'?tr('マイクは許可されていません。サンプルでも試せます。','Microphone permission denied. Try the sample.'):tr('マイクを開始できません。入力機器と対応ブラウザーをご確認ください。','Microphone unavailable. Check your device and browser.')
  }
 }
}


play.onclick=async()=>{
 if(source)return pause()
 window.atriumSite.deck.quietForScreen()
 const ticket=++generation
 play.disabled=true
 if(mic)mic.disabled=true
 if(!personal)status.textContent=''
 try{
 await shareAudio()
 if(!buffer){
 play.textContent='…'
 buffer=await prepare()
 slider.disabled=false;waveform()
 }
 if(ticket===generation&&!signal.aborted&&!document.hidden&&desk.getBoundingClientRect().bottom>0&&desk.getBoundingClientRect().top<innerHeight)start()
 }catch(e){if(signal.aborted)return;console.warn(e);status.textContent=document.documentElement.lang==='ja'?'試聴音源を再生できませんでした。':'Could not play the sample.'}
 finally{if(mic)mic.disabled=false;play.disabled=false;if(!source)play.textContent=play.dataset.play}
}
addEventListener('pagehide',()=>{stopCapture();pause();if(personal)clearTake()},{signal})
addEventListener('atriumintent',()=>{generation++;stopCapture();pause()},{signal})
document.addEventListener('visibilitychange',()=>{if(document.hidden){generation++;stopCapture();pause()}},{signal})
const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting){stopCapture();pause()}});observer.observe(desk)

function waveform(){
 if(chart){chart.classList.add('canSeek');return}
 const samples=buffer.getChannelData(mode), bars=168,step=Math.floor(samples.length/bars)
 const c=document.createElement('canvas')
 c.width=840;c.height=124
 const pen=c.getContext('2d')
 pen.fillStyle=mode?'#8cebf2':'#ffd590'
 for(let i=0;i<bars;i++){
  let peak=0
  for(let k=i*step;k<(i+1)*step;k++)peak=Math.max(peak,Math.abs(samples[k]))
  const h=1+peak*94;pen.fillRect(i*5,62-h,3,h*2)
 }
 slider.style.backgroundImage='url('+c.toDataURL()+')'
}


describe();showTrace()
signal.addEventListener('abort',()=>{observer.disconnect();release();pause();if(file)URL.revokeObjectURL(file)},{once:true})
}
}
