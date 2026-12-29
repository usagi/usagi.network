// Mono PCM in memory only. No microphone signal is routed to the speakers.
class Take extends AudioWorkletProcessor {
 constructor(options){
  super()
  this.send=options.processorOptions?.stream
  this.sent=0
  this.data=new Float32Array(sampleRate*12)
  this.n=0
  this.next=0
  this.port.onmessage=()=>this.finish()
 }
 finish(){
  if(!this.data)return
  const samples=this.data.slice(0,this.n)
  this.data=null
  this.port.postMessage({samples},[samples.buffer])
 }
 process(inputs){
  if(!this.data)return false
  const x=inputs[0]?.[0]
  if(!x)return true
  const n=Math.min(x.length,this.data.length-this.n)
  this.data.set(x.subarray(0,n),this.n)
  this.n+=n
  if(this.n>=this.next){
   let peak=0
   for(let i=Math.max(0,this.n-2400);i<this.n;i++)peak=Math.max(peak,Math.abs(this.data[i]))
   const end=this.n-this.n%480
   const chunk=this.send&&end>this.sent?this.data.slice(this.sent,end):null
   this.sent=end
   this.port.postMessage({time:this.n/sampleRate,peak,chunk},chunk?[chunk.buffer]:[])
   this.next=this.n+sampleRate/20
  }
  if(this.n===this.data.length)this.finish()
  return !!this.data
 }
}
registerProcessor('atelier-take',Take)
