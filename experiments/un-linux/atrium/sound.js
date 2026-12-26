// The AudioContext clock drives both the two voices and the visible gear.
let ac,master,send,scope,attackDisplay
const voices=[true,true],sources=new Set()
function audioBus(ac){
  const master=ac.createGain(),send=ac.createGain(),scope=ac.createAnalyser()
  master.connect(scope).connect(ac.destination)
  const delay=ac.createDelay(1),feedback=ac.createGain(),filter=ac.createBiquadFilter()
  delay.delayTime.value=.39;feedback.gain.value=.24;filter.frequency.value=2700
  send.gain.value=.21
  send.connect(delay).connect(filter).connect(master)
  filter.connect(feedback).connect(delay)
  return {ac,master,send,scope}
}
function unlock(){
 if(!ac){
  ;({ac,master,send,scope}=audioBus(new AudioContext()))
  volume()
 }
 if(ac.state!=='running')ac.resume().catch(problem)
}
let readingGain=1,fadeGain=1
function volume(){
 const level=Number($('#volume').value)
 if(master)master.gain.setTargetAtTime(musicActive?0:readingGain*fadeGain*level/100,ac.currentTime,.012)
 $('#mute').textContent=level?'♫':'×'
 $('#mute').ariaLabel=level?'消音':'消音解除'
}
function quiet(onlyFuture=false){
 attackDisplay?.clear(onlyFuture)
 if(!ac)return
 for(const g of sources){
  if(onlyFuture&&g.startTime<=ac.currentTime)continue
  g.gain.cancelScheduledValues(ac.currentTime)
  g.gain.setTargetAtTime(0,ac.currentTime,.012)
 }
}
function chime(event,at,recorded=false,absolute=event[0]){
 if(!recorded&&!voices[event[1]])return
 const onset=synth({ac,master,send},event,at,speed,true)
 if(!recorded)attackDisplay?.strike(event,onset,absolute)
}
function synth({ac,master,send},[beat,voice,note,pan,duration,velocity=82,soft=false],at,bpm,live){

 const t=Math.max(ac.currentTime,at),base=440*2**((note-69)/12)
 const node=ac.createGain(),p=ac.createStereoPanner()
 // Match the longer sustain to the original nocturne at the same volume.
 node.gain.value=velocity/82*(soft ? .78 : 1)
 p.pan.value=pan
 node.connect(p);p.connect(master);p.connect(send)
 node.startTime=t
 if(live)sources.add(node)
 const partials=soft
  ?(voice?[[1,.143,3.4],[2,.024,1.6],[3,.006,.68]]:[[1,.141,4.6],[2,.041,2.3],[3,.009,.88]])
  :voice?[[1,.131,1.75],[2.006,.037,.77],[3.99,.012,.29]]:[[1,.158,2.3],[2,.062,1.35],[3,.017,.54]]
 for(const [ratio,amp,life] of partials){
  const osc=ac.createOscillator(),env=ac.createGain()
  osc.frequency.value=base*ratio
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(amp,t+(soft ? (voice ? .043 : .068) : .009))
  let tail=life
  if(duration){
   // Keep the fundamental audible through the written gate; shed the upper partials first.
   const gate=Math.min(duration*60/bpm,life*.8)
   tail=gate+(soft ? .45 : voice ? .18 : .14)
   const decay=soft ? (ratio===1 ? .88 : 2.7) : (ratio===1 ? 2.8 : 6)
   env.gain.exponentialRampToValueAtTime(amp*Math.exp(-gate*decay),t+gate)
  }
  env.gain.exponentialRampToValueAtTime(.00005,t+tail)
  osc.connect(env).connect(node)
  if(live&&ratio===1)osc.onended=()=>{sources.delete(node);node.disconnect();p.disconnect()}
  osc.start(t);osc.stop(t+tail+.02)
 }
 return t
}
function cross(first,end,callback){
 const length=score.bars?32:score.turns*4
 const lo=Math.min(first,end),hi=Math.max(first,end)
 for(let j=Math.floor(lo/length);j<=Math.floor(hi/length);j++){
  const page=score.frames?pages.get(j):score.bars?phraseAt(j*32):score
  if(!page)return Math.max(lo,j*length)
  for(const e of page.events){
   const b=e[0]+j*length
   if(b>=lo&&b<hi)callback(e,b)
  }
 }
}
let playing=false,anchor=0,origin=0,cursor=0,timer
function position(){return playing?anchor+(ac.currentTime-origin)*speed/60:anchor}
function schedule(){
 if(!playing)return
 const t=position()
 if(ac.currentTime-lastWrite>=5)saveSession()
 // rAF may stop completely in a background tab. Advance the score from
 // the audio clock and cover coalesced timers with a longer lookahead.
 if(score.frames)usePage(t)
 const end=t+(document.hidden?4:.135)*speed/60
 const from=Math.max(cursor,t-.025)
 if(from<end){
  trackWindow(from)
  cursor=cross(from,end,(e,b)=>{
   if(voices[e[1]])rememberNote(e,b)
   chime(e,origin+(b-anchor)*60/speed,false,b)
  })??end
 }
}
function runScheduler(){
 clearInterval(timer)
 schedule()
 timer=setInterval(schedule,document.hidden?500:25)
}
function start(){
 site?.deck?.intent()
 useInstrument();endReplay();unlock()
 touchSession()
 playing=true
 origin=ac.currentTime;cursor=anchor
 runScheduler()
 $('#play').textContent='Ⅱ　休止'
 syncLibrary()
 animate()
}
function stop(){
 const wasPlaying=playing
 anchor=position()
 playing=false;clearInterval(timer);quiet()
 if(wasPlaying){trimFuture(anchor);saveSession()}
 $('#play').textContent='▶　演奏'
 syncLibrary()
 redraw()
}
function resync(keepRinging=false){
 if(!playing)return
 quiet(keepRinging)
 anchor=position();trimFuture(anchor);origin=ac.currentTime;cursor=anchor;schedule()
}

// Use the live instrument's synth and echo graph for a deterministic stereo render.
async function renderWave(s,bpm,enabled){
 const rate=44100,seconds=noteTime(s,4*s.turns,bpm)+3
 const bus=audioBus(new OfflineAudioContext(2,Math.ceil(rate*seconds),rate))
 for(const e of s.events)if(enabled[e[1]])synth(bus,e,noteTime(s,e[0],bpm),noteTempo(s,e[0],bpm),false)
 const buffer=await bus.ac.startRendering()
 const channels=[buffer.getChannelData(0),buffer.getChannelData(1)]
 let peak=0
 for(const samples of channels)for(const v of samples)peak=Math.max(peak,Math.abs(v))
 if(!peak)throw Error('音声が空です')
 const info=waveLicense(),pcm=buffer.length*4
 const bytes=new Uint8Array(44+pcm+info.length),view=new DataView(bytes.buffer)
 const tag=(i,s)=>bytes.set(new TextEncoder().encode(s),i)
 const u32=(i,n)=>view.setUint32(i,n,true),u16=(i,n)=>view.setUint16(i,n,true)
 tag(0,'RIFF');u32(4,bytes.length-8);tag(8,'WAVEfmt ');u32(16,16)
 u16(20,1);u16(22,2);u32(24,rate);u32(28,rate*4);u16(32,4);u16(34,16)
 tag(36,'data');u32(40,pcm)
 bytes.set(info,44+pcm)
 for(let i=0;i<buffer.length;i++)for(let ch=0;ch<2;ch++)
  view.setInt16(44+i*4+ch*2,Math.round(28500*channels[ch][i]/peak),true)
 return bytes
}
