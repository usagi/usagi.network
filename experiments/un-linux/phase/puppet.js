import * as T from 'three'
export function mount(root,signal,state={}){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,30)
 const canvas=renderer.domElement
 const sphere=new T.SphereGeometry(1,36,24)
 const basic=color=>new T.MeshBasicMaterial({color})
 const satin=(color,metalness=0,roughness=.6)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const ivory=satin(0xfff4ed),pink=satin(0xfab9be),ink=satin(0x292039),coat=satin(0x363575),silk=satin(0x7264b0),gold=satin(0xffbd57,.32,.29),star=basic(0xffecaf),white=basic(0xffffff),teal=satin(0x22acbe)
 function put(parent,o,x=0,y=0,z=0){parent.add(o);o.position.set(x,y,z);return o}
 const group=(p,...pos)=>put(p,new T.Group(),...pos)
 const mesh=(p,g,m,...pos)=>put(p,new T.Mesh(g,m),...pos)
 function ball(p,m,x,y,z,w,h,d){const a=mesh(p,sphere,m,x,y,z);a.scale.set(w,h,d);return a}
 function wire(p,m,r,pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),22,r,8),m)}
 function flare(p,x,y,z,r){
  const o=group(p,x,y,z)
  for(let i=0;i<2;i++)mesh(o,new T.OctahedronGeometry(r),star).scale.set(i?.22:.8,i?1.17:.22,.24)
  return o
 }
 const actor=group(scene),body=group(actor,0,-.94),head=group(body,0,1.04)
 const ears=[],eyes=[],arms=[],lips=[]
 const jaw=ball(head,basic(0x7c3547),0,-.223,.707,.061,.001,.014)
 jaw.visible=false
 const face=new T.SphereGeometry(1,64,48),pos=face.attributes.position
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),cheek=Math.exp(-((y+.34)**2)*6)
  pos.setXYZ(i,pos.getX(i)*(.739+.087*cheek),y*.648+.05,pos.getZ(i)*.681+.059*cheek)
 }
 face.computeVertexNormals()
 mesh(head,face,ivory)
 for(const side of [-1,1]){
  const ear=group(head,side*.31,.49,-.09)
  ears.push(ear)
  ball(ear,ink,0,.68,0,.19,.745,.134)
  ball(ear,ivory,0,.58,.006,.204,.68,.144)
  ball(ear,pink,0,.637,.058,.137,.539,.095)
  ball(ear,ivory,0,.22,.06,.155,.21,.106)
  const eye=group(head,side*.341,-.032,.658);eyes.push(eye)
  eye.rotation.y=side*.41
  ball(eye,ink,0,0,0,.098,.129,.045)
  ball(eye,teal,0,-.063,.011,.076,.059,.037)
  ball(eye,white,-.028,.052,.045,.032,.033,.012)
  ball(eye,white,.026,-.054,.046,.014,.014,.006)
  ball(head,pink,side*.466,-.175,.569,.104,.042,.03).rotation.y=side*.51
  const lip=group(head,0,-.17,.721);lips.push(lip)
  wire(lip,ink,.01,[[0,0,0],[side*.036,-.046,-.007],[side*.078,-.033,-.01]])
  const arm=group(body,side*.386,.35,0);arms.push(arm)
  ball(arm,coat,0,-.25,0,.167,.31,.18)
  ball(arm,gold,0,-.441,0,.173,.062,.184)
  ball(arm,ivory,0,-.55,0,.148,.179,.153)
  ball(actor,ivory,side*.245,-1.59,.095,.223,.22,.32)
 }
 ball(head,ink,0,-.14,.72,.05,.032,.016)
 // Brass ear cuff and a suspended star.
 const cuff=mesh(ears[0],new T.TorusGeometry(.203,.021,10,50),gold,0,.733,0)
 cuff.rotation.x=1.37;cuff.scale.y=.75
 wire(ears[0],gold,.009,[[-.19,.72,.03],[-.24,.64,.05],[-.24,.51,.08]])
 flare(ears[0],-.24,.435,.08,.089)
 ball(body,ivory,0,-.16,0,.398,.51,.325)
 ball(body,ivory,0,-.39,-.51,.233,.228,.245)
 const mantle=mesh(body,new T.CylinderGeometry(.343,.633,1,64),coat,0,-.084,0)
 mantle.scale.z=.82
 for(const [height,radius,mat,size] of [[-.567,.627,gold,.025],[-.498,.617,silk,.035],[.37,.36,gold,.032]]){
  const hem=mesh(body,new T.TorusGeometry(radius,size,10,64),mat,0,height,0)
  hem.rotation.x=Math.PI/2;hem.scale.y=.82
 }
 for(let i=0;i<16;i++)flare(body,.6*Math.sin(i*.3927),-.37,.49*Math.cos(i*.3927),i%2?.027:.046)
 for(const s of [-1,1]){
  ball(body,silk,.202*s,.358,.244,.32,.118,.232).rotation.z=s*.32
  wire(body,gold,.014,[[0,.21,.392],[s*.108,-.07,.42],[s*.278,-.554,.472]])
 }
 const rose=group(body),fern=group(body)
 rose.visible=fern.visible=false
 for(const s of [-1,1]){
  ball(rose,silk,s*.191,.273,.431,.21,.124,.092).rotation.z=s*.24
  ball(rose,silk,s*.115,.054,.435,.074,.235,.036).rotation.z=s*.35
  for(let i=0;i<4;i++)ball(fern,silk,s*(.15+.064*i),.16-i*.115,.365,.106,.185,.115).rotation.z=-s*.76
 }
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10
  ball(rose,silk,.577*Math.cos(a),-.535,.469*Math.sin(a),.107,.112,.104)
 }
 const pin=group(body,0,.284,.485)
 ball(pin,gold,0,0,0,.132,.142,.048);ball(pin,teal,0,0,.026,.103,.117,.048)
 flare(pin,0,0,.085,.071)
 const light=(color,value,...xyz)=>put(scene,new T.DirectionalLight(color,value),...xyz)
 scene.add(new T.HemisphereLight(0xfff8ef,0xb4a5ff,1.65))
 light(0xffead2,2.04,-4,6,5);light(0xb8ecff,2.75,4,2,-3);light(0xffb4ad,2,-5,1,-2)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let yaw=state.yaw??-.22,target=yaw,x=0,y=0,zoom=1,act='',start=0,last=0,frame=0,drag,active
 let pose
 const stages=[...root.querySelectorAll('.stage')]
 const wake=()=>{if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0
  if(!active||document.hidden)return
  const still=reduced.matches,dt=Math.min(60,now-last)
  if(!still&&dt<32){wake();return}
  last=now
  const t=still?0:now/1000,u=Math.min(1,(now-start)/1300)
  const power=still?1:Math.sin(Math.PI*u)**2, gesture=name=>act===name?power:0
  const wave=gesture('wave'),nod=gesture('nod')
  const speed=still?1:1-Math.exp(-dt/98),diff=target-yaw
  yaw+=diff*speed;actor.rotation.y=yaw
  body.position.y=-.94+.022*Math.sin(t*2.1)
  body.rotation.x=nod*.31
  head.rotation.y+=(x*.48-head.rotation.y)*speed
  head.rotation.x+=(-y*.24+nod*.36-head.rotation.x)*speed
  head.rotation.z=.046*Math.sin(t*1.37)+gesture('wink')*.16
  for(let i=0;i<2;i++){
   const s=2*i-1
   ears[i].rotation.z=-s*(i?.18:.33)+Math.sin(t*2.1+i)*.032+Math.max(-.25,Math.min(.25,diff))*.86+wave*.1
   ears[i].rotation.x=-.12+nod*.36+.052*Math.cos(t*2+i)
   arms[i].rotation.z=s*(.35+.025*Math.sin(t*2.1)+(i?wave*(1.89+.38*Math.sin(22*u)):0))
   arms[i].rotation.x=-.3-i*wave*.32
   const smile=pose?.smile??0
   lips[i].rotation.z=(i?1:-1)*smile*.56
   lips[i].scale.x=1+.35*smile
   eyes[i].scale.y=pose?.blink?1-.94*pose.blink[i]:1-.94*Math.max(i?gesture('wink'):0,still?0:Math.max(0,1-Math.abs(t%5-3)*11))
  }
  jaw.visible=pose?.open>.04
  if(jaw.visible){
   jaw.scale.y=.085*pose.open
   jaw.scale.x=.048+.04*pose.smile
   jaw.position.y=-.204-.045*pose.open
  }
  if(pose){
   head.rotation.z=pose.tilt
   head.rotation.y=pose.turn
   arms[0].rotation.z=-pose.reach[0]
   arms[1].rotation.z=pose.reach[1]
  }
  const k=active.dataset.view==='frame'?zoom:0
  const h=[2.13,1.42,.89][k],w=h*canvas.clientWidth/Math.max(1,canvas.clientHeight)
  Object.assign(camera,{left:-w,right:w,top:h,bottom:-h})
  camera.position.set(0,[.11,.285,.134][k],8);camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  if(!still)wake()
 }
 function resize(){
  if(!active)return
  const port=active.querySelector('.port')
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(Math.max(1,port.clientWidth),Math.max(1,port.clientHeight),false)
  wake()
 }
 const sizes=new ResizeObserver(resize),visible=new Map()
 const observer=new IntersectionObserver(entries=>{
  for(const item of entries)visible.set(item.target,item.intersectionRatio)
  const next=stages.filter(s=>visible.get(s)>0).sort((a,b)=>visible.get(b)-visible.get(a))[0]
  if(next===active)return
  sizes.disconnect()
  active=next;drag=null;x=y=0
  if(!active)return
  const port=active.querySelector('.port')
  port.append(canvas);sizes.observe(port);resize()
 },{threshold:[0,.1,.25,.4,.5,.6,.75,.9,1]})
 for(const stage of stages){
  stage.querySelector('.tools')?.removeAttribute('inert')
  observer.observe(stage)
 }
 if(!state.follow)canvas.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,angle:target};canvas.setPointerCapture(e.pointerId)}
 if(!state.follow)canvas.onpointermove=e=>{
  if(drag){target=drag.angle+(e.clientX-drag.x)*6/canvas.clientWidth}
  else{x=e.offsetX*2/canvas.clientWidth-1;y=1-e.offsetY*2/canvas.clientHeight}
  wake()
 }
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onpointerleave=()=>{x=y=0;wake()}
 root.addEventListener('click',e=>{
  const b=e.target.closest('.tools button')
  if(!b)return
  const d=b.dataset
  if(d.turn)target+=Number(d.turn)*Math.PI/4
  if(d.act){
   act=d.act;start=performance.now()
   if(act==='reset'){target=x=y=0}
   if(reduced.matches&&act!=='reset')setTimeout(()=>{if(!signal.aborted&&act===d.act){act='';wake()}},800)
  }
  if(d.coat||d.zoom){
   for(const other of b.parentElement.children)other.setAttribute('aria-pressed',String(other===b))
   if(d.coat){rose.visible=d.coat==="1";fern.visible=d.coat==="2";coat.color.set([0x363575,0x912e53,0x16605a][d.coat]);silk.color.set([0x7264b0,0xda6381,0x459f8a][d.coat])}
   else zoom=Number(d.zoom)
  }
  if('pin' in d||'bg' in d){
   const on=b.getAttribute('aria-pressed')!=='true'
   b.setAttribute('aria-pressed',String(on))
   if('pin' in d)pin.visible=on
   else b.closest('.stage').classList.toggle('alpha',on)
  }
  wake()
 },{signal})
 if(state.buttons)for(const selector of state.buttons)root.querySelector(selector)?.click()
 document.addEventListener('visibilitychange',wake,{signal})
 reduced.addEventListener('change',wake,{signal})
 signal.addEventListener('abort',()=>{
  state.yaw=target
  state.buttons=['coat','zoom','pin','bg'].flatMap(key=>{
   const attr='data-'+key
   const selected=root.querySelector('['+attr+'][aria-pressed=true]')
   if(key==='pin'||key==='bg')return !!selected===(key==='bg')?['['+attr+']']:[]
   return selected?['['+attr+'="'+selected.getAttribute(attr)+'"]']:[]
  })
  observer.disconnect();sizes.disconnect();cancelAnimationFrame(frame)
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  renderer.dispose();renderer.forceContextLoss()
 },{once:true})
 return value=>{pose=value;wake()}
}
