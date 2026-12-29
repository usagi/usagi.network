const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
function draw(canvas,p){
 const c=canvas.getContext('2d')
 c.setTransform(2,0,0,2,360,0)
 c.clearRect(-180,0,360,310)
 c.strokeStyle='#b3daf6';c.fillStyle='#ddfaff';c.lineWidth=1.15
 function line(...pts){
  c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.stroke()
 }
 function point(x,y,r=2){
  c.shadowColor='#97dcff';c.shadowBlur=10
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.shadowBlur=0
 }
 line([-45,192],[0,184],[45,192]);line([0,184],[0,149]);point(0,184)
 for(const s of [-1,1]){
  const i=s>0?1:0
  const a=p.elbow[i],b=p.wrist[i]
  const x=s*(45+Math.sin(a)*44),y=192+Math.cos(a)*44
  const u=x+s*Math.sin(b)*53,v=y+Math.cos(b)*53
  line([s*32,270],[s*45,192],[x,y],[u,v])
  point(s*45,192,3);point(x,y);point(u,v,3)
  c.save();c.translate(u,v)
  if(p.hands?.[i]){
   const h=p.hands[i],scale=clamp(36/Math.max(.01,Math.hypot(h[0][0]-h[12][0],h[0][1]-h[12][1])),60,520)
   for(let j=1;j<=17;j+=4){
    const pts=h.slice(j,j+4).map(([a,b])=>[(a-h[0][0])*scale,(b-h[0][1])*scale])
    line([0,0],...pts);point(...pts[3])
   }
  }else{
   c.rotate(s*(Math.PI-b))
   for(let k=-2;k<=2;k++){line([0,0],[k*6,-16],[k*11,-31+Math.abs(k)*2]);point(k*11,-31+Math.abs(k)*2,1.8)}
  }
  c.restore()
 }
 c.save();c.translate(0,119);c.rotate(-p.tilt)
 for(const s of [-1,1]){
  c.beginPath();c.ellipse(s*17,-54,9,34,s*.15,0,2*Math.PI);c.stroke()
  line([s*15,-30],[s*19,-73]);point(s*22,-87)
 }
 c.beginPath();c.arc(0,0,32,0,Math.PI*2);c.fillStyle='#233453';c.fill();c.stroke()
 c.translate(p.turn*15,0)
 if(p.open>.04){
  c.beginPath();c.ellipse(0,12+4*p.open,4+3*p.smile,7*p.open,0,0,Math.PI*2);c.fillStyle='#ff9dab';c.fill()
 }
 for(const s of [-1,1]){
  c.fillStyle='#ffbbc7';point(s*19,8,3)
  c.fillStyle='#efffff';c.shadowBlur=14
  c.save();c.scale(1,1-.94*(p.blink?.[s>0?1:0]??0))
  c.beginPath()
  for(let k=0;k<8;k++){
   const r=k%2?2:7
   c.lineTo(s*12+Math.cos(k*Math.PI/4)*r,Math.sin(k*Math.PI/4)*r)
  }
  c.fill();c.restore();c.shadowBlur=0
  c.beginPath();c.moveTo(0,11);c.quadraticCurveTo(s*4,18,s*(8+p.smile*4),11-p.smile*6);c.stroke()
  point(s*29,-13,1.6)
 }
 c.restore()
}
const rest=()=>({turn:0,tilt:0,elbow:[.52,.52],wrist:[2.79,2.79],reach:[1.8,1.8]})
function estimate(data,ratio,prev){
 const p=rest(),h=data.head,a=data.arms
 if(h){
  const f=data.expression
  if(f){
   const level=(x,base,gain)=>clamp(((x??0)-base)*gain,0,1)
   p.blink=[f.eyeBlinkLeft,f.eyeBlinkRight].map(v=>level(v,.12,1.55))
   p.open=level(f.jawOpen,.025,2)
   p.smile=level((f.mouthSmileLeft+f.mouthSmileRight)/2,.1,1.5)
  }
  const span=Math.max(.001,Math.abs(h[0][0]-h[1][0]))
  p.turn=clamp((h[2][0]-(h[0][0]+h[1][0])/2)/span*1.5,-.68,.68)
  p.tilt=clamp(-Math.atan2(h[0][1]-h[1][1],span*ratio),-.66,.66)
 }
 if(a){
  if(!h)p.tilt=clamp(Math.atan2(a[0][1]-a[1][1],Math.abs(a[1][0]-a[0][0])*ratio),-.5,.5)
  for(let i=0;i<2;i++){
   const angle=(u,v)=>Math.atan2(Math.abs(u[0]-v[0])*ratio,v[1]-u[1])
   p.elbow[i]=a[i+2][2]>.42?angle(a[i],a[i+2]):.3
   p.wrist[i]=a[i+4][2]>.42?angle(a[i+2],a[i+4]):.25
   p.reach[i]=a[i+4][2]>.42?clamp(angle(a[i],a[i+4]),.18,2.68):p.elbow[i]
  }
 }else {p.elbow=[.3,.3];p.wrist=[.2,.2];p.reach=[.3,.3]}
 p.hands=data.hands
 for(const k of ['tilt','turn'])p[k]=.55*p[k]+.45*prev[k]
 for(const k of ['elbow','wrist','reach'])p[k]=p[k].map((v,i)=>.55*v+.45*prev[k][i])
 return p
}
function setupReels(root,signal,t){
 const all=s=>Array.from(root.querySelectorAll(s)), $=s=>root.querySelector(s)
 const films=all('video'), main=$('.film video'), watch=$('.watch'), signs=all('[data-sign]')
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)e.target.pause()}))
 for(const v of films){
  observer.observe(v)
  v.onplay=()=>films.forEach(other=>{if(other!==v)other.pause()})
 }
 signal.addEventListener('abort',()=>{observer.disconnect();films.forEach(v=>v.pause())},{once:true})
 const play=v=>v.play().catch(e=>{
  if(e.name==='AbortError'||signal.aborted)return
  v.controls=true
  v.parentElement.querySelector('.failure')?.remove()
  const label=document.createElement('p')
  label.className='failure';label.setAttribute('role','status')
  label.textContent=t('映像を再生できません。','The video could not be played.')
  v.after(label)
 })
 function select(buttons,i){buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))}
 // Each gesture occupies three seconds. Freeze only explicit selections.
 let pose=null
 function run(i,hold=false){
  pose=hold?i:null
  watch.hidden=true
  main.controls=true
  main.currentTime=i*3
  select(signs,i)
  play(main)
 }
 watch.onclick=()=>run(0)
 signs.forEach((b,i)=>b.onclick=()=>run(i,true))
 main.ontimeupdate=()=>{
  const i=Math.min(4,Math.floor(main.currentTime/3))
  select(signs,i)
  if(pose===null||main.seeking)return
  if(i!==pose){pose=null;return}
  if(main.currentTime<i*3+1.1)return
  pose=null
  main.pause()
  main.currentTime=i*3+1.28
  watch.hidden=false
  watch.textContent=t('▶　通して見る','▶　Watch all')
 }
 main.onended=()=>{main.controls=false;watch.hidden=false;watch.textContent=t('▶　もう一度','▶　Replay')}
 const curve=$('.curve')
 curve.onclick=()=>{
  const on=curve.getAttribute('aria-pressed')!=='true'
  curve.setAttribute('aria-pressed',String(on))
  curve.querySelector('span').textContent=on?t('補正の模式図 · 元に戻す','Illustration · Reset'):t('補正の模式図 · 重ねる','Illustration · Overlay')
 }
 for(const button of all('.detailFilm')){
  const v=button.querySelector('video'),label=button.querySelector('span'),start=+button.dataset.from,old=label.textContent
  button.onclick=()=>{
   if(!v.paused)return v.pause()
   v.currentTime=start;play(v)
  }
  v.onplaying=()=>label.textContent=t('Ⅱ　停止','Ⅱ　Stop')
  v.onpause=()=>label.textContent=old
  v.ontimeupdate=()=>{if(v.currentTime>=start+2.8&&!v.paused){v.pause();v.currentTime=start+1.55}}
 }
 const inputs=all('[data-input]')
 inputs.forEach((b,i)=>b.onclick=()=>{
  select(inputs,i)
  for(const n of all('[data-panel],[data-guide]'))n.hidden=+(n.dataset.panel??n.dataset.guide)!==i
 })
 const clip=$('.cut video'),toggle=$('.playclip'),loop=$('.trim input'),idle=toggle.textContent
 const [a,b]=all('.cut input[type=range]'),ruler=$('.ruler')
 let id=0
 function range(){
  for(const el of [a,b])el.nextElementSibling.textContent=(+el.value).toFixed(1)+' s'
  ruler.style.setProperty('--in',a.value/15*100+'%')
  ruler.style.setProperty('--out',b.value/15*100+'%')
 }
 function tick(){
  if(clip.paused||signal.aborted)return
  if(clip.currentTime>=+b.value){
   if(loop.checked)clip.currentTime=+a.value
   else{clip.pause();return}
  }
  ruler.style.setProperty('--pos',clip.currentTime/15*100+'%')
  id=requestAnimationFrame(tick)
 }
 function preview(time){
  clip.pause()
  if(clip.readyState===0&&clip.networkState!==2)clip.preload='auto'
  clip.currentTime=time
  ruler.style.setProperty('--pos',time/15*100+'%')
  range()
 }
 a.oninput=()=>{if(+a.value>=+b.value-.5)b.value=+a.value+.5;preview(+a.value)}
 b.oninput=()=>{if(+b.value<=+a.value+.5)a.value=+b.value-.5;preview(+b.value-.05)}
 all('[data-mark]').forEach((el,i)=>el.onclick=()=>{a.value=i*3;b.value=i*3+3;preview(i*3);play(clip)})
 clip.onplaying=()=>{cancelAnimationFrame(id);toggle.textContent=t('一時停止','Pause');tick()}
 clip.onpause=()=>{cancelAnimationFrame(id);toggle.textContent=idle}
 clip.onended=()=>{if(loop.checked&&clip.isConnected&&!signal.aborted){clip.currentTime=+a.value;play(clip)}}
 toggle.onclick=()=>{
  if(!clip.paused)return clip.pause()
  if(clip.currentTime<+a.value||clip.currentTime>=+b.value-.05)clip.currentTime=+a.value
  play(clip)
 }
 signal.addEventListener('abort',()=>cancelAnimationFrame(id),{once:true})
 range()
}
export function mount(root,signal){
 const $=s=>root.querySelector(s),en=$('[lang]').lang==='en',t=(j,e)=>en?e:j
 setupReels(root,signal,t)
 const dialog=$('dialog')
 for(const button of root.querySelectorAll('.photo'))button.onclick=()=>{
  const img=button.querySelector('img'),full=dialog.querySelector('img')
  full.src=img.src;full.alt=img.alt;dialog.showModal()
 }
 dialog.onclick=()=>dialog.close()
 const camera=$('.camera'),sample=$('.example'),status=$('.status'),meter=$('.meter'),bar=$('progress'),output=$('output')
 const label=camera.textContent,idle=status.textContent
 let job,drive,pose=rest(),example=0
 const display=p=>{pose=p;draw($('.stars'),p);drive?.(p)}
 display(pose)
 $('.control').hidden=false
 const stage=$('.duo')
 let loaded=false
 const visibility=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting){stop();return}
  if(!loaded){
   loaded=true
   import('/software/un-avatar/puppet.js').then(m=>{
    if(!signal.aborted){drive=m.mount(root,signal,{follow:true,yaw:0});drive(pose)}
   }).catch(e=>{console.warn('3D unavailable',e);$('.stage').hidden=true;stage.classList.add('solo')})
  }
 })
 visibility.observe(stage)
 function stop(message=idle){
  if(job){
   const j=job;job=null
   clearTimeout(j.timer);clearTimeout(j.timeout)
   j.worker?.terminate()
   j.stream?.getTracks().forEach(track=>track.stop())
   j.video.pause();j.video.srcObject=null
  }
  cancelAnimationFrame(example);example=0
  sample.disabled=false;meter.hidden=true;camera.textContent=label;status.textContent=message
  display(rest())
 }
 sample.onclick=()=>{
  if(job)return
  cancelAnimationFrame(example)
  const start=performance.now()
  status.textContent=t('見本を再生中 · カメラはオフです。','Demo · Camera off.')
  function wave(now){
   const u=(now-start)/1000
   if(u>2.6)return stop()
   const p=rest()
   p.smile=Math.sin(Math.PI*u/2.6)
   p.blink=[0,clamp(1-Math.abs(u-1.2)*4,0,1)]
   p.open=.65*Math.max(0,Math.sin(5*u))
   p.wrist[1]=2.46+.52*Math.sin(10*u);p.reach[1]=2.09+.48*Math.sin(10*u);p.tilt=.2*Math.sin(3*u)
   p.wrist[0]=p.elbow[0]=p.reach[0]=.26;display(p)
   example=requestAnimationFrame(wave)
  }
  example=requestAnimationFrame(wave)
 }
 camera.onclick=()=>{
  if(job)return stop()
  stop()
  if(!navigator.mediaDevices?.getUserMedia||!window.createImageBitmap||!window.OffscreenCanvas)return stop(t('この環境では見本でお試しください。','Camera demo unavailable. Try the wave demo.'))
  const j=job={video:document.createElement('video')}
  j.video.muted=true;j.video.playsInline=true
  const fail=e=>{
   if(job!==j)return
   console.warn('Web motion:',e.name||e.message)
   stop(e.name==='NotAllowedError'?t('カメラは許可されていません。見本でも試せます。','Camera permission denied. Try the demo.'):t('Web体験を開始できません。カメラとブラウザーをご確認ください。','Check camera availability and browser support.'))
  }
  sample.disabled=true;meter.hidden=false;bar.value=0;output.textContent='0 / 24.8 MB'
  status.textContent=t('Web体験を準備中 · 読み込み後にカメラの許可を求めます。','Preparing the web demo · Camera permission follows the download.')
  camera.textContent=t('取り消す','Cancel')
  try{j.worker=new Worker('/software/un-motion/camera.js')}catch(e){return fail(e)}
  j.worker.onerror=fail
  const timeout=()=>{clearTimeout(j.timeout);j.timeout=setTimeout(()=>fail(Error('timeout')),30000)}
  timeout()
  async function capture(){
   if(j!==job)return
   try{
    const frame=await createImageBitmap(j.video)
    if(j!==job){frame.close();return}
    j.worker.postMessage(frame,[frame]);timeout()
   }catch(e){fail(e)}
  }
  j.worker.onmessage=async({data})=>{
   if(j!==job)return
   if(data.error)return fail(Error(data.error))
   if(data.bytes){
    timeout();bar.value=data.bytes
    output.textContent=(data.bytes/1e6).toFixed(1)+' / 24.8 MB'
    if(data.bytes>=bar.max)status.textContent=t('Web体験を準備中 · 動きの検出を初期化しています。','Preparing the web demo · Starting motion detection.')
    return
   }
   clearTimeout(j.timeout)
   if(data.ready){
    meter.hidden=true;status.textContent=t('カメラの許可を待っています。','Waiting for camera permission.')
    try{
     const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:24},facingMode:'user'}})
     if(j!==job){stream.getTracks().forEach(track=>track.stop());return}
     j.stream=stream;j.video.srcObject=stream
     stream.getVideoTracks()[0].onended=()=>{if(job===j)stop()}
     camera.textContent=t('カメラを停止','Stop camera')
     await j.video.play()
     capture()
    }catch(e){fail(e)}
   }else{
    const message=data.expression?t('表情を追跡中 · 手を振ったり、ウインクしてみてください。','Tracking expressions · Try waving or winking.'):data.arms?t('体を追跡中 · 表情は正面から、少し近づいてみてください。','Tracking body · Face the camera and move closer for expressions.'):t('カメラはオンです。少し離れて肩まで映してください。','Camera on. Step back to include your shoulders.')
    if(status.textContent!==message)status.textContent=message
    display(estimate(data,j.video.videoWidth/j.video.videoHeight,pose))
    j.timer=setTimeout(capture,35)
   }
  }
 }
 const halt=()=>stop()
 root.addEventListener('leavechapter',halt,{signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal})
 window.addEventListener('pagehide',halt,{signal})
 signal.addEventListener('abort',()=>{visibility.disconnect();stop();dialog.close()},{once:true})
}
