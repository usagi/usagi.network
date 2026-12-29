// Run the same 480-sample hops as the desktop CLI. One worker per take.
const limit=48000*12
let engine,ptr,done=0
async function open(){
 const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))
 const url=simd?'./clean-simd.wasm':'./clean.wasm'
 const response=await fetch(new URL(url,self.location),{mode:'same-origin',redirect:'error'})
 if(!response.ok)throw Error('DPDFNet2 unavailable')
 engine=(await WebAssembly.instantiateStreaming(response)).instance.exports
 ptr=engine.init(limit)
 if(!ptr)throw Error('Model rejected')
}
let queue=Promise.resolve()
onmessage=({data:{chunk,last}})=>{
 queue=queue.then(async()=>{
  if(!engine)await open()
  if(done+chunk.length>limit||(!last&&chunk.length%480))throw Error('Invalid block size')
  const n=done+chunk.length
  new Float32Array(engine.memory.buffer,ptr+4*done,chunk.length).set(chunk)
  const end=last?Math.ceil(n/480)*480+engine.delay():n
  if(!engine.run(done,end))throw Error('Inference failed')
  done=end
  if(last){
   const clean=new Float32Array(engine.memory.buffer,ptr+4*engine.delay(),n).slice()
   postMessage({clean},[clean.buffer])
  }else postMessage({done})
 }).catch(e=>{postMessage({error:e.message});close()})
}
