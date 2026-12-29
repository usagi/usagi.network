// 48 kHz mono. Neither the input nor the score leaves the browser.
const sr=48000,tau=2*Math.PI
const engine=WebAssembly.instantiateStreaming(fetch(new URL('atelier.wasm',self.location))).then(({instance})=>instance.exports)
function hum(){
 const a=new Float32Array(sr*7)
 let at=.2
 for(const [key,len] of [[57,.51],[64,.32],[62,.75],[61,.44],[57,.31],[59,.63],[54,.49],[61,.39],[59,.43],[57,.96]]){
  let phase=0
  for(let i=0;i<sr*len;i++){
   const t=i/sr
   phase+=tau*440*2**((key-69+.11*Math.sin(tau*4.7*t)-.55*Math.exp(-t*31))/12)/sr
   a[Math.round(at*sr)+i]=Math.min(1,t/.048,(len-t)/.09)*(.29*Math.sin(phase)+.126*Math.sin(2*phase)+.042*Math.sin(3*phase)+.012*Math.sin(5*phase))
  }
  at+=len+.084
 }
 return a
}
function keys(notes,n){
 const a=new Float32Array(n)
 for(const [start,end,key,force] of notes){
  const f=440*2**((key-69)/12),len=(end-start)/100+.22
  for(let i=0;i<len*sr&&start*480+i<n;i++){
   const t=i/sr,p=t*tau*f
   a[start*480+i]+=(.17+force*.0012)*Math.min(1,t/.009,(len-t)/.22)*Math.exp(-1.85*t)*(Math.sin(p)+.35*Math.exp(-6*t)*Math.sin(2*p)+.15*Math.exp(-10*t)*Math.sin(4*p))
  }
 }
 return a
}
onmessage=async({data:{kind,samples}})=>{
 try{
  const w=await engine,a=samples||hum(),ptr=w.reserve(a.length)
  new Float32Array(w.memory.buffer,ptr,a.length).set(a)
  if(kind==='tone'){
   const channels=[a]
   for(const mode of [1,2,3]){
    const out=w.tone(mode)
    const b=new Float32Array(w.memory.buffer,out,a.length).slice()
    if(mode===3){channels.push(b);continue}
    let x=0,y=0,max=0
    for(let i=0;i<a.length;i++){x+=a[i]*a[i];y+=b[i]*b[i];max=Math.max(max,Math.abs(b[i]))}
    const gain=Math.min(.94/max,Math.sqrt(x/Math.max(y,1e-12)))
    for(let i=0;i<b.length;i++)b[i]*=gain
    channels.push(b)
   }
   postMessage({channels})
  }else{
   const count=w.transcribe(),buf=new Uint32Array(w.memory.buffer,w.score(),count*4)
   const notes=Array.from({length:count},(_,i)=>Array.from(buf.subarray(i*4,i*4+4)))
   const midi=new Uint8Array(w.memory.buffer,w.midi(),w.bytes()).slice()
   postMessage({channels:[a,keys(notes,a.length)],notes,midi})
  }
 }catch(e){postMessage({error:e.message})}
}
