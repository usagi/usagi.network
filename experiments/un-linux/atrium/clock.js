const c=$('figure canvas').getContext('2d'),T=Math.PI*2,X=1296,Y=277,N=120,R=185,au='#ffcc73',iv='#fff1c2',ice='#99f5ff'
let n,r,arm,cycles,theta=0,pattern,pinion,carrier,elapsed=0,points
const mod=(x,y)=>(x%y+y)%y
const gcd=(a,b)=>b?gcd(b,a%b):a
const xy=(r,t)=>[r*Math.cos(t),r*Math.sin(t)]
function ink(p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
function fill(p,col){c.fillStyle=col;c.fill(p,'evenodd')}
function circle(r){const p=new Path2D;p.arc(0,0,r,0,T);return p}
function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.fill()}
function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)
}
const spark=new Path2D('M0 -1Q.035 -.05 .83 0Q.035 .05 0 1Q-.035 .05 -.83 0Q-.035 -.05 0 -1')
function star(x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);fill(spark,col);c.restore()
}
function wheelPath(z,rad,internal=false){
 const p=new Path2D(),s=internal?-1:1
 for(let i=0;i<z;i++){
  for(const [d,h] of [[-.5,-3.5],[-.33,-3.5],[-.24,.25],[-.14,3],[.14,3],[.24,.25],[.33,-3.5]]){
   const a=T*(i+d+(internal?.5:0))/z
   p.lineTo(...xy(rad+s*h,a))
  }
 }
 p.closePath();p.addPath(circle(rad-s*7.5));return p
}
function metal(R){
 let g=c.createLinearGradient(-R,-R,R,R)
 for(const [i,col] of ['#8e5526','#ffe7a2','#b57033','#fff0b8','#e5a056','#8a4e27','#ffd789'].entries())g.addColorStop(i/6,col)
 return g
}
const rim=wheelPath(N,R,true)
function configure(score){
 if(score.frames){setupOrbit(score);return}
 n=score.n;r=R*n/N;arm=r*score.e/100;cycles=score.turns;points=score.points
 pinion=wheelPath(n,r);carrier=new Path2D()
 for(let i=0;i<6;i++){
  let a=T*i/6
  carrier.moveTo(...xy(8,a-.24));carrier.lineTo(...xy(r-7,a-.065))
  carrier.lineTo(...xy(r-7,a+.065));carrier.lineTo(...xy(8,a+.24));carrier.closePath()
 }
 pattern=new Path2D()
 for(const [x,y] of points)pattern.lineTo(x,y)
 pattern.closePath()
}
function pen(a){
 if(score?.frames)return locate(0,a)
 return gearPen(a)
}
function gearPen(a,{cycles,points}=wheelGeometry()){
 const t=mod(a/(T*cycles),1)*points.length,i=Math.floor(t),u=t-i
 const p=points[i%points.length],q=points[(i+1)%points.length]
 return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]
}
function jewel(x,y,s){
 c.save();c.translate(x,y)
 dot(0,0,s+2,'#261841');dot(0,0,s+1,metal(s))
 const g=c.createRadialGradient(-s*.38,-s*.55,.15,0,0,s)
 g.addColorStop(0,'#ffffea');g.addColorStop(.27,'#78dfef');g.addColorStop(.64,'#3b5194');g.addColorStop(1,'#211237')
 dot(0,0,s-.65,g)
 c.restore()
}
function mechanism(){
 c.save();c.translate(X,Y)
 glow(0,0,195,'#674ad45c');glow(0,0,112,'#0f80c14a')
 c.save();c.translate(0,2);fill(rim,'#562f2b');c.restore();fill(rim,metal(R));ink(rim,'#ffd289',.47)
 ink(circle(190.5),'#643f30',.92)
 for(let i=0;i<120;i++){
  const [x,y]=xy(189,i*T/120)
  dot(x,y,i%5?.61:1.55,i%5?'#64462f':'#fff1a8')
  if(i%10===0)jewel(x,y,2.5)
 }
 for(let d of [42,92,142,172])ink(circle(d),'#ccc1ee49',.66)
 for(let j=0;j<118;j++){
  const a=j*2.4,d=177*Math.sqrt(j/119)
  dot(...xy(d,a),.4+(j%6)*.115,j%3?'#fff2d68a':'#d494f289')
 }
 if(!score&&!site?.idle){glow(0,0,76,'#f297479c');star(0,0,24,au);c.restore();return}
 if(transit)drawTransfer()
 else if(score?.frames)drawOrbit()
 else drawGear(theta,pattern)
 noteLights.draw()
 c.restore()
}
function wheelGeometry(){return {n,r,arm,pinion,carrier,cycles,points}}
function drawGear(theta,pattern,wheel=wheelGeometry()){
 const {n,r,arm,pinion,carrier}=wheel
 c.save();c.rotate(theta);c.translate(R-r,0);c.rotate(-N*theta/n)
 fill(circle(r-5),'#0d124f49')
 c.save();c.rotate(N*theta/n-theta);c.translate(0,2);c.rotate(theta-N*theta/n)
 fill(pinion,'#472244');c.restore()
 fill(pinion,metal(r));ink(pinion,'#ffdc86',.65)
 ink(circle(r-10),au,1);ink(circle(r-15),'#d0a569aa',.53)
 fill(carrier,metal(r));ink(carrier,'#633d39',.75)
 for(let j=0;j<6;j++){
  const a=T*j/6
  jewel(...xy(r-9,a),2.25)
  c.save();c.rotate(a)
  const petal=new Path2D()
  petal.moveTo(12,0);petal.quadraticCurveTo(r*.55,3,...xy(r-10,Math.PI/6));petal.quadraticCurveTo(r*.24,r*.45,12,0)
  ink(petal,'#ffce8399',.85)
  c.restore()
 }
 ink(circle(14),au,1);jewel(0,0,9);star(arm,0,8,au)
 c.restore()
 c.globalCompositeOperation='lighter'
 c.save()
 for(let i=-3;i<=3;i++){
  c.save();c.rotate(i*.012);c.scale(1-Math.abs(i)*.012,1-Math.abs(i)*.012)
  if(i===0){ink(pattern,'#4764ed38',5);ink(pattern,'#89e6ffcb',1.25)}
  else ink(pattern,i<0?'#69acff56':'#eba2fd61',.69)
  c.restore()
 }
 c.restore()
 for(let i=0;i<N/gcd(n,N);i++){
  const [x,y]=xy(R-r+arm,i*T/(N/gcd(n,N)))
  star(x,y,5,iv);dot(x,y,1.35,ice)
 }
 const tail=new Path2D()
 for(let i=100;i>=0;i--)tail.lineTo(...gearPen(theta-i*.005,wheel))
 ink(tail,'#ffb74960',4.3);ink(tail,iv,1.55)
 let [x,y]=gearPen(theta,wheel)
 glow(x,y,32,'#ff9d28c9');dot(x,y,4,iv);star(x,y,18,iv)
 glow(0,0,37,'#f297479c');star(0,0,18,au);dot(0,0,2,iv)
}
// The brass wheel and orbit retain their own coordinates. Only the light
// travels between them. Phase 0 = the wheel, phase 1 = the stars.
let transit=null,transferFrame=0
function endTransfer(){
 cancelAnimationFrame(transferFrame)
 transit=null
}
function beginTransfer(previous,previousPath,geometry){
 if(previous&&!!previous.frames===!!score.frames){
  endTransfer()
  if(motion.matches||document.hidden||reader.open||instrument.hidden)return
  if(score.frames?previous.system===score.system:previous.n===score.n)return
  transit=reshape(previous,previousPath,geometry)
  scheduleTransfer()
  return
 }
 const from=transit&&!transit.reshape?transit.phase:Number(!!previous?.frames)
 endTransfer()
 if(!previous||motion.matches||document.hidden||reader.open||instrument.hidden)return
 const to=Number(!!score.frames)
 if(from===to)return
 const dust=[]
 // Sample the actual engraved rim, six spokes and the live hypotrochoid.
 for(let j=0;j<3*n+144;j++){
  const u=j*.618033989%1
  const v=j*.754877666%1
  const point=j<3*n?xy(j<n?r:r-9-(j%2)*5,T*(j%n)/n):j<3*n+72?
   xy(9+u*(r-15),T*(j%6)/6):gearPen(T*cycles*(j-3*n-72)/72)
  dust.push({point,fixed:j>=3*n+72,delay:.22*v+.09*u,
   starId:Math.floor(u*trails.length),bend:(.35+v*.65)*(j%2?1:-1),
   size:.44+.84*u,bright:j%11===0})
 }
 transit={from,to,phase:from,start:performance.now(),duration:1450*Math.abs(to-from),
  sky:to?score:previous,skyPath:to?pattern:previousPath,gearPath:to?previousPath:pattern,
  outgoing:theta,dust}
 scheduleTransfer()
}
function scheduleTransfer(){
 function step(){
  if(!transit)return
  if(reader.open||instrument.hidden||motion.matches||document.hidden){endTransfer();return}
  // During playback the score's existing redraw loop paints the effect.
  if(!playing)paint()
  if(transit)transferFrame=requestAnimationFrame(step)
 }
 transferFrame=requestAnimationFrame(step)
}
function smoothLight(x){
 x=Math.min(1,Math.max(0,x))
 return x*x*(3-2*x)
}
function drawTransfer(){
 const t=transit
 const fraction=Math.min(1,(performance.now()-t.start)/t.duration)
 const phase=t.phase=t.from+(t.to-t.from)*fraction
 if(t.reshape){drawReshape(t,phase);if(fraction===1)endTransfer();return}
 const ga=t.to?t.outgoing:theta,sa=t.to?theta:t.outgoing
 c.save()
 c.globalAlpha=1-smoothLight(phase/.48)
 if(c.globalAlpha)drawGear(ga,t.gearPath)
 c.restore()
 c.save()
 c.globalAlpha=smoothLight((phase-.36)/.64)
 if(c.globalAlpha)drawOrbit(sa,t.sky)
 c.restore()
 if(fraction===1){endTransfer();return}
 const stars=trails.map((_,i)=>locate(i,sa))
 const [ox,oy]=xy(R-r,ga),b=ga*(1-N/n),co=Math.cos(b),si=Math.sin(b)
 c.save()
 c.clip(circle(R-2))
 c.globalCompositeOperation='lighter'
 // Sweep over the brass in tooth order, reversed when rebuilding.
 const front=phase/.38
 if(front<1){
  for(let i=0;i<n;i++){
   const intensity=1-Math.abs(front*1.25-i/n-.125)*8
   if(intensity<=0)continue
   const [x,y]=xy(r+2,b+T*i/n)
   c.globalAlpha=intensity*smoothLight((1-front)*5)*smoothLight(front*6)
   glow(ox+x,oy+y,12,'#ffb442a0');star(ox+x,oy+y,6,iv)
  }
 }
 // A tangential bow in each flight preserves the sense of rotation.
 // Flight heads fade just before contact, keeping the stellar cores coloured.
 for(const grain of t.dust){
  const {point:[px,py],fixed,starId,delay}=grain
  const u=(phase-delay)/.69
  if(u<=0||u>=1)continue
  const x=fixed?px:ox+co*px-si*py,y=fixed?py:oy+si*px+co*py
  const [a,d]=stars[starId],dx=a-x,dy=d-y
  const tint=u<.3+delay?(fixed?ice:au):colors[starId]
  flight(x,y,dx,dy,u,tint,grain,t.to?-1:1)
 }
 for(let i=0;i<stars.length;i++){
  const flare=Math.sin(Math.PI*smoothLight((phase-.45-.045*i)/.4))
  if(flare>.01){
   c.globalAlpha=flare
   glow(...stars[i],36,colors[i]+'80')
   star(...stars[i],15,colors[i])
  }
 }
 c.restore()
}

function flight(x,y,dx,dy,u,tint,{bend,size,bright,spread=0,azimuth=0},direction=-1){
  const k=smoothLight(u),sweep=2.2*bend*k*(1-k)
  // Overlapping stellar rays fan out at mid-flight and meet at the exact target.
  const sx=spread&&spread*Math.cos(azimuth),sy=spread&&spread*Math.sin(azimuth)
  const fan=4*k*(1-k)
  const hx=x+dx*k-dy*sweep+sx*fan,hy=y+dy*k+dx*sweep+sy*fan
  const fade=spread ? .72*smoothLight(u*3)*smoothLight((1-u)*3):smoothLight(u*6)*smoothLight((1-u)*4)
  const tail=smoothLight(u+direction*(bright?.14:.033)),arc=2.2*bend*tail*(1-tail)
  c.globalAlpha=.32*fade
  c.beginPath();c.moveTo(x+dx*tail-dy*arc+sx*4*tail*(1-tail),y+dy*tail+dx*arc+sy*4*tail*(1-tail))
  if(bright){
   // The short Bézier segment ends tangent to the luminous head.
   const length=(k-tail)*.5,normal=2.2*bend*(1-2*k)
   c.quadraticCurveTo(hx-length*(dx-dy*normal+sx*4*(1-2*k)),hy-length*(dy+dx*normal+sy*4*(1-2*k)),hx,hy)
   c.globalAlpha=.075*fade;c.strokeStyle=tint;c.lineWidth=5;c.stroke()
   c.globalAlpha=.58*fade
  }else c.lineTo(hx,hy)
  c.lineWidth=size;c.strokeStyle=tint;c.stroke()
  c.globalAlpha=.7*fade
  if(bright){glow(hx,hy,14,tint+'85');star(hx,hy,6*size,iv)}
  else dot(hx,hy,1.24*size,tint)
}

// Keep the outgoing geometry for one transition only. No score or clock writes.
function wheelSeat(wheel,angle){
 const spin=angle*(1-N/wheel.n),co=Math.cos(spin),si=Math.sin(spin)
 const [cx,cy]=xy(R-wheel.r,angle)
 return ([x,y])=>[cx+x*co-y*si,cy+y*co+x*si]
}
function reshape(previous,previousPath,old){
 const sky=!!score.frames,dust=[]
 const next=sky?null:wheelGeometry(),seat=sky?null:wheelSeat(old,theta)
 const count=sky?Math.max(old.trails.length,trails.length):Math.max(n,old.n)
 for(let j=0;j<(sky?count*76:count*3+132);j++){
  const v=j*.618033989%1,w=j*.754877666%1
  const grain={bright:j%13===0,size:.58+w*.74,bend:(j%2?1:-1)*(.22+.44*v),delay:w*.21}
  if(sky){
   // Preserve the shared stars. The extra star borrows light from all three.
   const i=j%count,slot=Math.floor(j/count)
   const src=i<old.trails.length?i:slot%old.trails.length
   grain.dst=i<trails.length?i:slot%trails.length
   grain.offset=slot<44?T*8*slot/44:0
   grain.start=locate(src,theta+grain.offset,old)
   grain.tint=colors[i]
   grain.core=slot===44&&i<Math.min(old.trails.length,trails.length)
   grain.delay=grain.core?0:.19*w+.08*i/count
   grain.bend=(slot%2?1:-1)*(.12+.54*v)
   if(grain.core)grain.bend=.28
   else if(slot>=44){
    grain.azimuth=T*v
    grain.spread=9+25*w
   }
  }else{
   const rim=j<3*count
   const sample=wheel=>rim?xy(wheel.r-7*Math.floor(j/count),T*Math.floor(j%count*wheel.n/count)/wheel.n):
    gearPen(T*wheel.cycles*(j-3*count)/132,wheel)
   grain.start=rim?seat(sample(old)):sample(old)
   grain.end=sample(next)
   grain.rim=rim
   grain.tint=rim?au:ice
   grain.delay=rim?.25*(j%count)/count:.12+.14*w
   if(rim)grain.bend=.28+.3*v
  }
  dust.push(grain)
 }
 return {reshape:true,from:0,to:1,phase:0,start:performance.now(),duration:sky?1280:970,
  old,previous,outgoing:theta,gearPath:previousPath,skyPath:pattern,next,dust}
}
function drawReshape(t,phase){
 const sky=!!score.frames
 c.save()
 c.globalAlpha=1-smoothLight(phase/.55)
 if(c.globalAlpha){
  if(sky)drawOrbit(t.outgoing,t.previous,t.old)
  else drawGear(t.outgoing,t.gearPath,t.old)
 }
 c.restore()
 c.save()
 c.globalAlpha=smoothLight((phase-.39)/.61)
 if(c.globalAlpha){
  if(sky)drawOrbit()
  else drawGear(theta,pattern)
 }
 c.restore()
 if(phase===1)return
 const seat=sky?null:wheelSeat(t.next,theta)
 c.save()
 c.clip(circle(R-2));c.globalCompositeOperation='lighter'
 for(const g of t.dust){
  const u=g.core?phase:(phase-g.delay)/.73
  if(u<=0||u>=1)continue
  const [x,y]=g.start
  const [a,b]=sky?locate(g.dst,theta+g.offset):g.rim?seat(g.end):g.end
  const dx=a-x,dy=b-y
  if(g.core){
   const k=smoothLight(u),bow=2.2*g.bend*k*(1-k)
   const px=x+dx*k-dy*bow,py=y+dy*k+dx*bow
   c.globalAlpha=Math.sin(Math.PI*u)
   glow(px,py,28,g.tint+'b0');star(px,py,16,g.tint);dot(px,py,3,iv)
  }else flight(x,y,dx,dy,u,g.tint,g)
 }
 c.restore()
}
// Visible attacks use the same time base as the synth. No visual clock
// advances the score, and neither exported audio nor replay enters this queue.
const noteLights=(()=>{
 const notes=[],limit=16
 let frame=0
 function clear(futureOnly=false){
  if(futureOnly){
   for(let i=notes.length-1;i>=0;i--)if(notes[i].at>ac.currentTime)notes.splice(i,1)
   return
  }
  notes.length=0
  cancelAnimationFrame(frame);frame=0
 }
 function visible(){
  return !motion.matches&&!document.hidden&&!reader.open&&!instrument.hidden&&!musicActive&&Number($('#volume').value)>0
 }
 function handFrame(){
  frame=0
  if(playing||!notes.length)return
  if(!visible()){clear();return}
  paint()
  if(notes.length)frame=requestAnimationFrame(handFrame)
 }
 function strike([beat,voice,key,,gate,velocity=82,soft=false],at,absolute){
  if(!visible()||transit||!velocity)return
  const pitch=Math.max(0,Math.min(1,(key-36)/52))
  const force=Math.min(1,velocity/90)*(soft?.83:1)
  const life=.62+.32*Math.min(1,(gate||.5)*60/speed)
  const seed=key*2.4+absolute*1.7
  const origins=[]
  if(score.frames){
   const page=pages.get(Math.floor(absolute/32))
   const row=page?.frames[Math.round(beat*24)]
   if(!row)return
   // The tune reads the separation of the inner pair, the bass the outer star.
   for(const i of voice?[0,1]:[row.length-1]){
    const [x,y]=projectStar(row[i],page.viewScale)
    origins.push({x,y,color:colors[i],side:i===0?-1:1})
   }
  }else{
   const [x,y]=gearPen(absolute*T/4)
   origins.push({x,y,color:voice?ice:au,side:voice?1:-1})
  }
  if(notes.length===limit)notes.shift()
  notes.push({origins,pitch,force,life,at,seed})
  if(!playing&&!frame)frame=requestAnimationFrame(handFrame)
 }
 function draw(){
  if(!notes.length)return
  if(!visible()){clear();return}
  const now=ac.currentTime
  let load=0
  for(let i=notes.length-1;i>=0;i--){
   const note=notes[i],age=now-note.at
   if(age>=note.life)notes.splice(i,1)
   else if(age>=0)load+=(1-age/note.life)*note.origins.length
  }
  if(!load)return
  c.save();c.clip(circle(R-3));c.globalCompositeOperation='lighter'
  const gain=1/Math.sqrt(Math.max(1,load*.63))
  const small=c.canvas.getBoundingClientRect().width<930
  for(const {origins,pitch,force,life,at,seed} of notes){
   const t=(now-at)/life
   if(t<0)continue
   const amount=gain*Math.sqrt(force)*smoothLight(t*7)*(1-smoothLight((t-.23)/.77))
   const travel=1-(1-t)**2
   for(const {x,y,color,side} of origins){
    const count=origins.length>1?2:force>.72?4:3
    for(let i=0;i<count;i++){
     const a=seed+i*2.4
     const reach=(28+17*force)*(1-i*.13)
     const dx=side*reach*(.7+.64*Math.cos(a)),dy=reach*(.62-1.42*pitch+.55*Math.sin(a))
     const px=x+dx*travel+4*Math.sin(t*4)*Math.sin(a)
     const py=y+dy*travel+13*t*t
     c.globalAlpha=amount*(i?.65:1)
     if(i===0){
      const lag=Math.max(0,t-.12),trail=1-(1-lag)**2
      c.beginPath()
      c.moveTo(x+dx*trail+4*Math.sin(lag*4)*Math.sin(a),y+dy*trail+13*lag*lag)
      c.lineTo(px,py);c.strokeStyle=color+'75';c.lineWidth=small?1.9:1;c.stroke()
      glow(px,py,small?13:10,color+'87')
      star(px,py,(small?8:6)-pitch,color)
      dot(px,py,small?2.2:1.36,iv)
     }else dot(px,py,(small?2.3:1.55)-.38*pitch,color)
    }
   }
  }
  c.restore()
 }
 return {strike,clear,draw}
})()


const motion=matchMedia('(prefers-reduced-motion:reduce)')

function paint(){
 const scale=c.canvas.width/1774;c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,1774,887)
 if(!score&&site?.idle&&!pattern)configure(site.idle)
 mechanism()
 if(!score&&!site?.idle)return
 c.save();c.translate(1295,559);c.scale(.69,.067);c.globalCompositeOperation='lighter'
 if(transit){
  c.globalAlpha=1-transit.phase;ink(transit.gearPath,'#ffdd9675',2.8)
  c.globalAlpha=transit.phase;ink(transit.skyPath,'#ffdd9675',2.8)
  c.globalAlpha=.32;glow(0,0,118,'#ffdda388')
 }else{ink(pattern,'#ffdd9675',2.8);glow(...pen(theta),40,'#fff0bacc')}
 c.restore()
 c.save();c.translate(1413,757);c.transform(.305,.031,-.31,.167,0,0)
 ink(pattern,'#512e4cb5',1.93);ink(circle(181),'#71407996',2.4);c.restore()
 c.save();c.globalCompositeOperation='lighter'
 const lights=[[1296,25],[1068,276],[1528,277],[1296,496],[839,101],[951,245],[690,660],[868,622],[1255,672],[1620,597],[1013,353],[1296,561],[714,770],[942,105]]
 lights.forEach(([x,y],i)=>{
  let k=.5+.5*Math.cos(elapsed*.9+i*47)
  glow(x,y,19+k*21,'#ffb35449');star(x,y,5+k*11,'#ffd991ad')
 })
 for(let j=0;j<185;j++){
  let v=(j*.618034+elapsed*(.006+.003*(j%6)))%1
  let x=562+v*748,y=488+66*Math.cos(9*v)+54*Math.cos(j*840+v*5)+34*Math.sin(v*16)
  if(Math.hypot(x-X,y-Y)<208)continue
  c.globalAlpha=Math.sin(Math.PI*v)*(.5+.5*Math.sin(j*3+elapsed))
  let w=j%7===0?4:1.65
  c.save();c.translate(x,y);c.rotate(j*3+v*9);c.fillStyle=j%3?ice:au;c.fillRect(-w/2,-w/2,w,w);c.restore()
 }
 c.restore()
}


