export async function install(vm,name,bytes){
 const result=await vm.exec('sh',['-c','cat >/tmp/'+name+' && chmod 755 /tmp/'+name],{input:bytes});
 if(result.exitCode!==0)throw Error(result.stderr||name+' install failed');
}

export async function launch(vm,name){
 const p=await vm.spawn('/tmp/'+name,[],{pty:false});
 new Response(p.stderr).text().then(s=>{if(s)console.error(name,s)});
 const writer=p.stdin.getWriter(),reader=p.stdout.pipeThrough(new TextDecoderStream()).getReader();
 // Worker serializes commands, one response per request.
 async function request(cmd,arg=''){
  await writer.write(new TextEncoder().encode(cmd+'\t'+arg+'\n'));
  let out='';
  while(!out.endsWith('\0')){
   const {done,value}=await reader.read();
   if(done)throw Error(name+' exited');
   out+=value;
  }
  return out.slice(0,-1);
 }
 return {request,pid:await request('PID')};
}
