import {HolisticLandmarker} from 'vision'
const local=name=>new URL(name,self.location.href).href
const point=p=>[1-p.x,p.y,p.visibility??1]
let bytes=0
async function download(name){
 const response=await fetch(local(name),{mode:'same-origin',redirect:'error'})
 if(!response.ok)throw Error(name+' unavailable')
 const reader=response.body.getReader(),chunks=[]
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  chunks.push(value);bytes+=value.length
  self.postMessage({bytes})
 }
 return new Blob(chunks,{type:'application/wasm'})
}
async function open(){
 const [wasm,modelFile]=await Promise.all(['vision_wasm_internal.wasm','holistic_landmarker.task'].map(download))
 const wasmUrl=URL.createObjectURL(wasm)
 const model=await HolisticLandmarker.createFromOptions({
  wasmLoaderPath:local('vision_wasm_internal.js'),wasmBinaryPath:wasmUrl
 },{baseOptions:{modelAssetBuffer:new Uint8Array(await modelFile.arrayBuffer())},runningMode:'VIDEO',outputFaceBlendshapes:true})
 URL.revokeObjectURL(wasmUrl)
 self.onmessage=({data:frame})=>{
  try{
   const r=model.detectForVideo(frame,performance.now())
   const face=r.faceLandmarks[0],pose=r.poseLandmarks[0]
   const head=face?[33,263,1].map(i=>point(face[i])):null
   const scores=r.faceBlendshapes[0]?.categories
   const expression=scores?Object.fromEntries(scores.filter(c=>/^(eyeBlink(Left|Right)|jawOpen|mouthSmile(Left|Right))$/.test(c.categoryName)).map(c=>[c.categoryName,c.score])):null
   self.postMessage({head,expression,arms:pose?[11,12,13,14,15,16].map(i=>point(pose[i])):null,
    hands:[r.leftHandLandmarks[0],r.rightHandLandmarks[0]].map(h=>h?.map(point))})
  }catch(e){self.postMessage({error:e.message})}
  finally{frame.close()}
 }
 self.postMessage({ready:true})
}
open().catch(e=>self.postMessage({error:e.message}))
