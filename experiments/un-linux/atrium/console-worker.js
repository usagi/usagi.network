// Each login has a fresh kernel. The only disk here belongs to this reader's tty2.
import {createKernel} from '/kernel/web.mjs'
let shell,vm,starting=false,drain,persistent=false,closing=false,ended=false
let timer,serial=Promise.resolve(),status={type:'exit'}
async function diskFor(name){
 const disk={kind:'data',template:'bundled',backend:'idb',name:'atrium-tty2-'+name}
 if(!globalThis.indexedDB)throw Error('端末の保存領域を利用できません。')
 if(!navigator.locks)throw Error('端末の保存用ロックが利用できません。')
 const acquired=await new Promise((resolve,reject)=>{
  navigator.locks.request(disk.name,{ifAvailable:true},lock=>{
   resolve(!!lock)
   if(lock)return new Promise(()=>{}) // Released when this Worker is terminated.
  }).catch(reject)
 })
 if(!acquired)throw Error('別のタブで tty2 を使用中です。そちらでログアウトしてから再度ログインしてください。')
 return disk
}
function save(){
 if(!persistent)return Promise.resolve(true)
 const run=async()=>{
  postMessage({type:'saving'})
  try{
   if(!await vm.sync({timeout:5000}))throw Error('書き込みを確認できません。')
   postMessage({type:'saved'})
   return true
  }catch(error){
   postMessage({type:'unsaved',message:error.message})
   return false
  }
 }
 serial=serial.then(run)
 return serial
}
function checkpoint(delay){
 if(!persistent||closing||!shell)return
 clearTimeout(timer)
 timer=setTimeout(()=>save(),delay)
}
async function logout(){
 if(closing)return
 closing=true
 clearTimeout(timer)
 postMessage({type:'closing'})
 if(!await save()){
  closing=false
  postMessage({type:'retry',ended})
  return
 }
 await vm.stop()
 postMessage({type:'end',status})
}
async function login({name,cols,rows,remember}){
 if(starting||!/^user-[0-9a-f]{13}$/.test(name))throw Error('invalid login')
 starting=true
 persistent=remember===true
 const response=await fetch('console.sh')
 if(!response.ok)throw Error('console.sh '+response.status)
 const script=(await response.text()).replaceAll('\r\n','\n')
 const disks=persistent?[await diskFor(name)]:[]
 try{
  vm=await createKernel({memoryMiB:48,disks})
 }catch(error){
  throw Error((persistent?'端末の保存領域を開けません。':'端末を起動できません。')+error.message)
 }
 const boot=await vm.exec('/bin/sh',['-s','--',name,persistent?'persistent':'temporary'],{input:new TextEncoder().encode(script)})
 if(boot.exitCode!==0)throw Error(boot.stderr||'terminal setup failed')
 if(persistent&&!vm.kernel.block.disks[0]?.persistent)throw Error('端末の保存領域を利用できないためログインを中止しました。')
 if(!await save())throw Error('端末ホームの保存を確認できないためログインを中止しました。')
 shell=await vm.spawn('/bin/su',['-',name],{cols,rows})
 postMessage({type:'ready'})
 // Flush on a prompt, before forwarding it. Markers can span PTY chunks.
 const marker='\x1b]777;atrium:sync\x07',decoder=new TextDecoder()
 let tail=''
 for await(const chunk of shell.output){
  if(persistent&&!closing){
   const text=tail+decoder.decode(chunk,{stream:true})
   tail=text.slice(1-marker.length)
   if(text.includes(marker)){
    clearTimeout(timer)
    await save()
    checkpoint(750) // Include asynchronous proofreading.
   }
  }
  await new Promise(resolve=>{drain=resolve;postMessage({type:'data',chunk})})
 }
 status=await shell.ended
 ended=true
 if(!closing)await logout()
}
function fail(e){if(!closing)postMessage({type:'error',message:e.message||String(e)})}
onmessage=({data})=>{
 switch(data.type){
  case 'login':login(data).catch(fail);break
  case 'drained':drain?.();drain=null;break
  case 'write':
   if(!closing&&!ended){shell?.write(data.bytes).catch(fail);checkpoint(900)}
   break
  case 'size':if(!closing&&!ended)shell?.resize(data.cols,data.rows);break
  case 'sync':checkpoint(0);break
  case 'logout':logout().catch(e=>postMessage({type:'error',message:e.message}));break
 }
}
