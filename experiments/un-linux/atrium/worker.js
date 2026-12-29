import {createKernel} from '/kernel/web.mjs';
import {install,launch} from '/guest.js';
// Hold an exclusive Web Lock until this worker exits. Two kernels cannot
// safely share a writable ext4 disk, even with serialized IndexedDB writes.
const disk={kind:'data',template:'bundled',backend:'idb',name:'atrium-home'};
async function connectHome(){
 if(!globalThis.indexedDB)throw Error('保存領域を利用できません');
 if(!navigator.locks)throw Error('保存用のロックを取得できません');
 let release
 const owner=await new Promise((resolve,reject)=>{
  navigator.locks.request(disk.name,{ifAvailable:true},lock=>{
   resolve(!!lock);
   if(lock)return new Promise(done=>{release=done});
  }).catch(reject);
 });
 if(!owner)throw Error('別のタブで書庫を開いています。保存は元のタブで。こちらを使うには元のタブを閉じて再読み込みしてください。');
 let vm
 try{
  vm=await createKernel({memoryMiB:64,disks:[disk]});
  const result=await vm.exec('sh',['-ec',`
  grep -q ' /data ext4 rw,' /proc/mounts
  test "$HOME" = /root
  mkdir -p /data/home/root
  chmod 700 /data/home/root
  mount -o bind /data/home/root /root
  grep -q ' /root ext4 rw,' /proc/mounts
 `]);
  if(result.exitCode!==0)throw Error('ホームをマウントできません')
  // unkernel can attach an in-memory snapshot on IDB failure. sync()
  // succeeds on that disk too, so check the device before any app writes.
  if(!vm.kernel.block.disks[0]?.persistent)throw Error('書庫の保存領域を開けません。')
  return vm
 }catch(error){
  // A failed first load must not lock this tab out of its own HOME on retry.
  if(vm)await vm.stop()
  release()
  throw error
 }
}
async function boot(){
 let vm,homeError;
 try{vm=await connectHome();}
 catch(e){
  homeError=(e.message||String(e));
  console.warn('Atrium home:',homeError);
  vm=await createKernel({memoryMiB:64});
 }
 return {vm,homeError};
}
let app,books,music,proc,catalog,archiveIndex;
async function instrument(vm){
 if(!proc)proc=await openApp(vm,'un-orrery','un-orrery')
 return proc
}
// The local phase build pins the guest binaries and their route table together.
const integrity={}
async function resource(name,url){
 const hash=integrity[name]
 if(!hash)return fetch(url)
 try{return await fetch(url,{integrity:hash})}
 catch{return fetch(url,{integrity:hash,cache:'reload'})}
}
async function openApp(vm,name,url='/'+name){
 const r=await resource(name,url);
 if(!r.ok)throw Error(name+' '+r.status);
 await install(vm,name,new Uint8Array(await r.arrayBuffer()));
 return launch(vm,name);
}
async function openLibrary(vm){
 const routes=await (await resource('routes','/routes.json')).json();
 return {routes,essay:await openApp(vm,'un-essay')};
}
let marks;
async function requestMark(cmd,arg){
 const reply=await books.essay.request(cmd,arg);
 if(reply.startsWith('ERROR '))throw Error(reply);
 return reply;
}
async function save(vm,cmd,path,mark){
 const arg=mark?[path,mark.index,mark.offset,mark.start].join('\t'):path;
 const reply=await requestMark(cmd,arg);
 if(reply==='EXISTS')return;
 if(reply!=='OK'||!await vm.sync())throw Error('保存の完了を確認できません');
}
async function loadMarks(vm,legacy){
 if(marks)return;
 for(const [path,value] of Object.entries(legacy||{})){
  if(Object.hasOwn(books.routes,path)&&path.startsWith('/essay/')&&path!=='/essay/')
   await save(vm,'IMPORT',path,value);
 }
 marks=JSON.parse(await requestMark('MARKS'));
}
let chain=Promise.resolve();
onmessage=({data})=>{
 chain=chain.then(async()=>{
  const {vm,homeError}=await (app??=boot().catch(e=>{app=null;throw e}));
  if(data.exhibition){
   const index=catalog??=await openApp(vm,'un-software')
   const html=await index.request('OPEN',data.path)
   if(!html.startsWith('<'))throw Error('Unknown exhibition')
   postMessage({exhibition:data.exhibition,path:data.path,html,pid:index.pid})
   return
  }
  if(data.lookup){
   const index=data.archiveIndex?(archiveIndex??=await openApp(vm,'un-archive')):(catalog??=await openApp(vm,'un-software'))
   const matches=await index.request('FIND',data.query)
   postMessage({lookup:data.lookup,archiveIndex:data.archiveIndex,matches,pid:index.pid})
   return
  }
  if(data.warm){
   if(data.warm==='workshop')catalog??=await openApp(vm,'un-software')
   postMessage({warm:data.warm});return
  }
  if(data.archive){
   if(homeError)throw Error(homeError)
   if(['BIND','UNBIND'].includes(data.archive)){
    books??=await openLibrary(vm)
    const value=await requestMark(data.archive,data.value)
    if(!await vm.sync())throw Error('書棚の保存を確認できません。もう一度お試しください。')
    marks=undefined
    postMessage({archive:data.archive,ticket:data.ticket,value})
    return
   }
   const target=['PRESS','ALBUM','DISC','DROP'].includes(data.archive)?(music??=await openApp(vm,'un-music')):await instrument(vm)
   const value=await target.request(data.archive,data.value)
   if(value.startsWith('ERROR '))throw Error(value)
   if(['WRITELEAF','REMOVELEAF','WRITESONG','PRESS','DROP'].includes(data.archive)&&(value!=='OK'||!await vm.sync()))throw Error('手稿の同期を確認できません')
   postMessage({archive:data.archive,ticket:data.ticket,value})
   return
  }
  if(data.machine){
   if(homeError){postMessage({machine:data.machine,unavailable:true,error:homeError});return;}
   const value=await (await instrument(vm)).request(data.machine,data.value);
   if(value.startsWith('ERROR '))throw Error(value);
   if(data.machine==='CHECKPOINT'&&(value!=='OK'||!await vm.sync()))throw Error('円窓の保存を確認できません');
   postMessage({machine:data.machine,value});
   return;
  }
  if(data.playback){
   music??=await openApp(vm,'un-music');
   if(homeError){postMessage({playback:data.playback,error:homeError,unavailable:true});return;}
   const reply=await music.request(data.playback,data.value);
   if(reply.startsWith('ERROR '))throw Error(reply);
   if(data.playback==='CHECKPOINT'&&(reply!=='OK'||!await vm.sync()))throw Error('音楽の保存を確認できません');
   postMessage({playback:data.playback,value:reply});
   return;
  }
  if(data.bookmark){
   if(homeError)throw Error(homeError);
   books??=await openLibrary(vm);
   await loadMarks(vm,data.legacy);
   await save(vm,data.mark?'MARK':'UNMARK',data.path,data.mark);
   marks=JSON.parse(await requestMark('MARKS'));
   postMessage({bookmark:true,marks,path:data.path,removed:!data.mark});
   return;
  }
  if(data.transport){
   music??=await openApp(vm,'un-music');
   const state=await music.request(data.cmd,data.arg);
   if(state.startsWith('ERROR '))throw Error(state)
   postMessage({transport:data.transport,state});
   return;
  }
  if(data.reader){
   if(data.path==='/music/'){
    music??=await openApp(vm,'un-music');
    const html=await music.request('OPEN',data.path);
    if(html.startsWith('ERROR '))throw Error(html)
    postMessage({reader:data.reader,html,title:'Music',pid:music.pid});
    return;
   }
   books??=await openLibrary(vm);
   const {routes,essay}=books;
   if(!data.path.startsWith('/essay/')||(!Object.hasOwn(routes,data.path)&&!/^\/essay\/private-[0-9]{13}[a-f0-9]{32}\/$/.test(data.path)))throw Error('随筆が見つかりません');
   const html=await essay.request('OPEN',data.path);
   if(html.startsWith('ERROR '))throw Error(html.slice(6))
   // Drain the title datagram sent by un-essay on every OPEN.
   const title=music?await music.request('READING'):routes[data.path]?.title||'私の本';
   let markError=homeError;
   if(!markError){
    try{await loadMarks(vm,data.legacy);}
    catch(e){markError=(e.message||String(e));}
   }
   postMessage({reader:data.reader,html,title,pid:essay.pid,marks,markError});
   return;
  }
  await instrument(vm);
  const score=JSON.parse(await proc.request(data.orbit?'ORBIT':'SCORE',data.args.join(' ')));
  if(!score)throw Error('Invalid configuration');
  postMessage({id:data.id,index:data.index,score,pid:proc.pid});
 }).catch(e=>postMessage({exhibition:data.exhibition,lookup:data.lookup,archiveIndex:data.archiveIndex,warm:data.warm,archive:data.archive,ticket:data.ticket,machine:data.machine,playback:data.playback,bookmark:data.bookmark,path:data.path,transport:data.transport,reader:data.reader,id:data.id,error:(e.message||String(e))}));
};

