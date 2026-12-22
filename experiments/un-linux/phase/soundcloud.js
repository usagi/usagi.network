const recordsSC={
 'horizon-of-recognition':['horizon-of-recognition'],
 hotaru:['hotaru-no-hikari-unjk2026-vocal','hotaru-no-hikari-unjk2026-karaoke','hotaru-no-hikari-unjk2026-violin'],
 nanakusa:['chun-noqi-cao-bachppycore-edition-1','chun-noqi-cao-bachppycore-edition-karaoke-2','chun-noqi-cao-bachppycore-edition-tenoralt-sax-3']
}
const trackURL=(id,i)=>recordsSC[id]?'https://soundcloud.com/usagi-network/'+(recordsSC[id][i]??recordsSC[id][0]):''
const pressModal=document.createElement('dialog')
pressModal.style.cssText='width:min(512px,88vw);padding:12px;border:1px solid #cdab74;border-radius:20px;background:#191325;color:#ffdfab;max-height:90dvh'
pressModal.innerHTML='<button style="padding:10px;color:inherit;background:none;border:none;cursor:pointer">×　蓄音機に戻る</button><div></div>'
document.body.append(pressModal)
pressModal.firstChild.onclick=()=>pressModal.close()
const slotSC=pressModal.lastChild
pressModal.onclose=()=>{pressModal.firstChild.textContent="×　蓄音機に戻る";}
function mountPress(deck){
 const strip=document.createElement('div')
 strip.className='pressChoice'
 strip.style.cssText='grid-column:1/-1;display:flex;align-items:center;gap:2px 12px;flex-wrap:wrap;border-top:1px solid #dfb67c44;padding-top:9px;font-size:14px'
 strip.innerHTML='<span>再生</span><button>SoundCloud ↗</button><button>NuSound で聴く</button><span role="status"></span>'
 const third=document.createElement('button')
 deck.querySelector('.editions div').append(third)
 third.onclick=()=>chooseEdition(false,2)
 const [sc,nu]=strip.querySelectorAll('button')
 nu.textContent='NuSound ↗'
 for(const x of [sc,nu])x.style.cssText='width:auto;height:auto;min-height:38px;white-space:nowrap;font:inherit;color:inherit;background:none;border:0;border-bottom:1px solid #dfb67c77;padding:6px 0;cursor:pointer'
 sc.onclick=()=>{
  if(recording.src!==trackURL(strip.dataset.disc,take)||!recording.frame){
   window.open(trackURL(strip.dataset.disc,take),'_blank','noopener');return
  }
  pressModal.showModal()
 }
 nu.onclick=()=>{
  if(playing)stop()
  endReplay()
  recording.pause()
  if(musicActive||musicPending)musicCommand('PAUSE')
  const album=strip.dataset.disc==='hotaru'?'scef408WiTwM':'LYwqINr2OWIv'
  window.open('https://nusound.app/albums/'+album,'_blank','noopener')
 }
 deck.append(strip)
}
function refreshPress(current){
 const el=paper.querySelector('.pressChoice')
 el.dataset.disc=current.dataset.disc
 const single=recordsSC[el.dataset.disc]?.length===1
 paper.querySelector('.editions').hidden=single||current.classList.contains('personal')
 el.querySelectorAll('button')[1].hidden=single
 const target=trackURL(el.dataset.disc,take)
 if(target&&!recording.failedWarm&&!recording.frame&&!navigator.connection?.saveData){
  const warm=()=>{
   if(el.isConnected&&reader.open&&document.visibilityState==='visible'&&!recording.frame&&
      (!recording.src||recording.src===target)&&trackURL(el.dataset.disc,take)===target)recording.prepare(target)
  }
  if(document.readyState==='complete')warm()
  else window.addEventListener('load',warm,{once:true})
 }
 el.style.display=recordsSC[el.dataset.disc]?'flex':'none'
 paper.querySelector('.editions div button:last-child').textContent=el.dataset.disc==='hotaru'?'Violin':'Sax'
 el.querySelector('button').textContent=recording.frame&&recording.src===trackURL(el.dataset.disc,take)?'SoundCloud　操作盤':'SoundCloud ↗'
 el.lastChild.textContent=recording.waiting?'接続中…':''
 if(recording.waiting)el.querySelector('button').textContent='SoundCloud'
 el.querySelector('button').title='蓄音機では SoundCloud から再生します'
}
let widgetAPI
function loadSC(){
 if(!widgetAPI)widgetAPI=new Promise((ok,fail)=>{
 const js=document.createElement('script')
 js.src='https://w.soundcloud.com/player/api.js'
 js.onload=()=>window.SC?.Widget?ok(window.SC.Widget):js.onerror()
 js.onerror=()=>{widgetAPI=null;fail(Error('SoundCloud に接続できません'))}
 document.head.append(js)
 })
 return widgetAPI
}
class PressPlayer extends EventTarget{
 dataset={};paused=true;ended=false;readyState=0;seeking=false;time=0;duration=0;level=.42;url='';generation=0
 emit(name){this['on'+name]?.();this.dispatchEvent(new Event(name))}
 get volume(){return this.level}
 set volume(v){this.level=v;if(this.local)this.local.volume=v;this.widget?.setVolume(v*100);this.emit('volumechange')}
 get currentTime(){return this.local?.currentTime??this.time}
 set currentTime(t){
  this.time=t
  if(this.local){this.local.currentTime=t;return}
  if(!this.widget)return
  this.seeking=true;this.emit('seeking');this.widget.seekTo(Math.round(t*1000))
  clearTimeout(this.seekTimer)
  this.seekTimer=setTimeout(()=>this.finishSeek(),1500)
 }
 finishSeek(){clearTimeout(this.seekTimer);this.seeking=false;this.emit('seeked');this.emit('timeupdate')}
 get src(){return this.url}
 set src(url){
  this.pause();this.generation++;this.url=url
  clearTimeout(this.seekTimer)
  if(this.target!==url)this.release()
  this.local=null
  this.time=this.duration=this.readyState=0;this.seeking=this.ended=false;this.error=null
  this.emit('emptied')
  if(url.startsWith('blob:')){
   const a=this.local=new Audio()
   for(const k of ['loadedmetadata','durationchange','playing','pause','seeked','seeking','timeupdate','waiting','ended','error'])a.addEventListener(k,()=>{
    if(a!==this.local)return
    for(const key of ['duration','paused','readyState','seeking','ended','error'])this[key]=a[key]
    this.emit(k)
   })
   a.volume=this.level;a.src=url
  }else{
   this.duration=this.dataset.id==='horizon-of-recognition'?98:(this.dataset.id==='hotaru'?8577391:8287303)/48000
   const g=this.generation
   queueMicrotask(()=>{if(g===this.generation)this.emit('loadedmetadata')})
  }
 }
 pause(){
  this.want=false;this.local?.pause();this.widget?.pause()
  this.cancel?.();this.accept=this.fail=this.cancel=this.waiting=null
  if(!this.paused){this.paused=true;this.emit('pause')}
 }
 release(){
  this.frame?.remove()
  this.frame=this.widget=null
  this.target=''
 }
 prepare(url){
  if(this.target===url)return
  this.release()
  this.target=url
  const f=this.frame=document.createElement('iframe')
    f.title='SoundCloud';f.allow='autoplay'
    f.style.cssText='width:100%;height:180px;border:0'
    f.src='https://w.soundcloud.com/player/?auto_play=false&show_related=false&url='+encodeURIComponent(url)
    slotSC.replaceChildren(f)
  const failed=e=>{
   if(this.frame!==f)return
   this.failedWarm=true
   this.release()
   if(paper.querySelector('.pressChoice'))syncGramophone()
   if(this.fail)this.fail(e)
   else if(this.want){this.pause();this.error=e;this.emit('error')}
  }
  loadSC().then(W=>{
   if(this.frame!==f)return
    const w=W(f)
    const live=()=>this.frame===f
    const bind=(k,fn)=>w.bind(W.Events[k],e=>{if(live())fn(e)})
    bind('READY',()=>{
     this.failedWarm=false
     this.widget=w
     w.setVolume(this.level*100)
     w.getDuration(ms=>{if(live()&&this.src===url&&ms){this.duration=ms/1000;this.emit('durationchange')}})
     if(this.want&&this.src===url)w.play()
    })
    let first=true,from=null
    bind('PLAY',()=>{
     if(this.src!==url||(!this.want&&(!pressModal.open||slotSC.hidden))){w.pause();return}
     this.want=true
     if(first&&this.time>.05){from=this.time;this.currentTime=this.time}
     first=false
    })
    bind('PLAY_PROGRESS',e=>{
     if(!this.want||!Number.isFinite(e.currentPosition))return
     if(first||(from!==null&&e.currentPosition<=from*1000+12))return
     if(this.seeking&&Math.abs(e.currentPosition/1000-this.time)>1)return
     from=null;this.time=e.currentPosition/1000
     if(this.seeking)this.finishSeek()
     if(this.paused&&this.time>0){this.paused=false;this.readyState=4;this.emit('playing');this.accept?.();syncLibrary()}
     this.emit('timeupdate')
    })
    bind('PAUSE',()=>{if(!this.paused&&!this.seeking){this.paused=true;this.emit('pause');markSong();syncLibrary()}})
    bind('FINISH',()=>{this.want=false;this.paused=this.ended=true;this.emit('ended')})
    bind('ERROR',()=>{failed(Error('SoundCloud で再生できません'))})
  }).catch(failed)
 }
 async play(){
  if(this.local)return this.local.play()
  if(this.waiting)return this.waiting
  this.want=true;this.ended=false
  const g=this.generation
  const task=new Promise((ok,fail)=>{
   const timer=setTimeout(()=>reject(Error('SoundCloud の応答がありません。公式プレイヤーを確認してください。')),17000)
   const reject=e=>{clearTimeout(timer);fail(e)}
   this.cancel=()=>reject(new DOMException('停止','AbortError'))
   this.accept=()=>{clearTimeout(timer);ok()}
   this.fail=reject
   this.prepare(this.src)
   this.widget?.play()
  })
  this.waiting=task;syncGramophone()
  try{await task}catch(e){
   if(g===this.generation&&e.name!=='AbortError'){this.failedWarm=true;this.want=false;this.widget?.pause();this.release()}
   throw e
  }finally{if(this.waiting===task){this.waiting=this.cancel=this.accept=this.fail=null;syncGramophone()}}
 }
}
