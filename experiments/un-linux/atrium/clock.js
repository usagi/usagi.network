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
 if(score?.frames){drawOrbit();c.restore();return}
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
 for(let i=100;i>=0;i--)tail.lineTo(...pen(theta-i*.005))
 ink(tail,'#ffb74960',4.3);ink(tail,iv,1.55)
 let [x,y]=pen(theta)
 glow(x,y,32,'#ff9d28c9');dot(x,y,4,iv);star(x,y,18,iv)
 glow(0,0,37,'#f297479c');star(0,0,18,au);dot(0,0,2,iv)
 c.restore()
}
const motion=matchMedia('(prefers-reduced-motion:reduce)')

function paint(){
 const scale=c.canvas.width/1774;c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,1774,887)
 if(!score&&site?.idle&&!pattern)configure(site.idle)
 mechanism()
 if(!score&&!site?.idle)return
 c.save();c.translate(1295,559);c.scale(.69,.067);c.globalCompositeOperation='lighter'
 ink(pattern,'#ffdd9675',2.8);glow(...pen(theta),40,'#fff0bacc');c.restore()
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


