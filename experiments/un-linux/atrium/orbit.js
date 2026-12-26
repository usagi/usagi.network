// One observation window = 32 beats, sampled at 24 points per beat.
const systemNames=['三重星','二組の連星','正三角形']
const colors=['#ffcb70','#99edff','#e0afff','#ff9cb2']
const inkColors=['#995419','#096275','#623882','#a93360']
const progressions=[
 [],
 ['D','G','A7','D','D','G','A7','D'],
 ['D','A','Bm','F♯m','G','D','G','A7']
]
const chords={D:[50,54,57],A:[45,49,52],A7:[45,49,52,55],Bm:[47,50,54],'F♯m':[42,45,49],G:[43,47,50]}
const degrees=[0,2,4,5,7,9,11]
function nearest(target,candidates){
 return candidates.reduce((a,b)=>Math.abs(a-target)<=Math.abs(b-target)?a:b)
}
function arrange(s,style,angle,previous){
 s.style=style;s.angle=angle;s.events=[]
 const phi=angle*T/360,cos=Math.cos(phi),sin=Math.sin(phi)
 const range=Math.max(...s.frames.flat().map(([x,y])=>Math.hypot(x,y)))
 const vmax=Math.max(...s.frames.flat().map(p=>p[2]))
 // Inner pair separation is a second, faster motion than the outer orbit.
 const sep=Math.max(...s.frames.map(([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1])))
 function read(beat){
  const row=s.frames[Math.round(beat*24)]
  const [a,b]=row,outer=row.at(-1)
  const lead=((b[0]-a[0])*sin+(b[1]-a[1])*cos)/sep
  const bass=(outer[0]*cos-outer[1]*sin)/range
  return {lead,bass,accent:Math.round(57+30*b[2]/vmax),pan:a[0]/range*.58}
 }
 const emit=(...e)=>s.events.push(e)
 let prev=previous?.lastMelody??69,prevBass=previous?.lastBass??45
 s.entry={lastMelody:prev,lastBass:prevBass}
 const diatonic=Array.from({length:21},(_,i)=>50+degrees[i%7]+12*Math.floor(i/7))
 for(let bar=0;bar<8;bar++){
  const chord=chords[progressions[style][bar]]
  const phraseEnd=bar===3||bar===7
  for(let step=0;step<8;step++){
   const beat=bar*4+step/2
   const {lead,bass,accent,pan}=read(beat)
   if(!style){
    if(step%2===0)emit(beat,0,Math.round(47+bass*10),-pan,.9,72)
    emit(beat,1,Math.round(72+lead*12),pan,.46,accent)
    continue
   }
   // The end of each four-bar phrase has a literal rest in both parts.
   if(phraseEnd&&step>=6)continue
   const strong=step%4===0
   const finalTonic=style===1&&phraseEnd
   if(style===1){
    // Full root, third and fifth as a broken chord, then a softer reply.
    if(step===0)emit(beat,0,chord[0]-12,-.24,phraseEnd?2.5:3.6,76)
    if([1,3,5,7].includes(step)){
     const slot=step===1?1:step===3?2:step===5?chord.length-1:(bass>0?1:0)
     emit(beat,0,chord[slot]+(step===5&&chord.length===3?12:0),-.16,.46,step===1?61:54)
    }
   }else{
    // Broken triads over the canon ground bass, with inversions above the root.
    const inner=step%4
    if(step===0)emit(beat,0,chord[0]-12,-.25,phraseEnd?2.5:3.75,70)
    const key=chord[inner===0?0:inner===2?1:2]
    const pitch=nearest(prevBass*.55+(.45*(55+4*bass)),[key,key+12,key+24].filter(v=>v<=67))
    prevBass=pitch
    emit(beat,0,pitch,-.18,.44,inner===0?56:44)
    if(step===2&&chord.length===4)emit(beat,0,chord[3],-.1,.8,49)
   }
   // Keep the eight-bar arc; vary the interior rhythm with orbital speed.
   if(phraseEnd&&step>=(finalTonic?3:5))continue
   if(!strong&&((step%2&&accent<74)||step===7||step===3&&bar%2===0))continue
   const notes=chord.flatMap(k=>[k+12,k+24,k+36]).filter(k=>k>=60&&k<=86)
   const target=.72*(72+lead*11)+.28*prev
   let pitch=nearest(target,strong||step===2?notes:diatonic)
   if(finalTonic&&step===2)pitch=nearest(prev,[62,74])
   if(style===2&&bar===7&&step===4)pitch=73
   const dur=finalTonic&&step===2?1.72:step===6?.78:strong?.68:.4
   emit(beat,1,pitch,pan,dur,accent+(strong?5:-5))
   prev=pitch
  }
 }
 s.lastMelody=prev;s.lastBass=prevBass
 s.events.sort((a,b)=>a[0]-b[0])
 // Leave a little articulation between consecutive melody notes.
 let next=32
 for(let i=s.events.length-1;i>=0;i--){
  const e=s.events[i]
  if(e[1]===1){e[4]=Math.min(e[4],next-e[0]-.025);next=e[0]}
 }
}
// Adjacent eight-bar pages share an exact position/velocity checkpoint.
// The audio clock is absolute; only harmony and page-local note offsets repeat.
const pages=new Map(),pendingPages=new Set()
function voicePage(s){
 arrange(s,$('#style').selectedIndex,+$('#angle').value,pages.get(s.index-1)??s.entry)
}
function preparePage(s,index){
 s.index=index
 voicePage(s)
 pages.set(index,s)
}
function prefetch(){
 if(!score.frames||score.generation!==job)return
 for(const i of pages.keys())if(Math.abs(i-score.index)>1)pages.delete(i)
 for(const step of [1,-1]){
  const index=score.index+step
  if(pages.has(index)||pendingPages.has(index))continue
  pendingPages.add(index)
  worker.postMessage({id:job,index,orbit:true,args:[score.system,score.speed,
   step>0?'+':'-',step>0?score.end:score.start]})
 }
}
function receivePage(page,index){
 pendingPages.delete(index)
 if(!score.frames||Math.abs(index-score.index)!==1)return
 page.generation=job
 page.reverse=index<score.index
 page.viewScale=score.viewScale
 preparePage(page,index)
}
function usePage(beat){
 const index=Math.floor(beat/32)
 if(index===score.index)return
 const next=pages.get(index)
 if(!next)return
 score=next
 if(!document.hidden&&!reader.open){
  setupOrbit(score)
  strips()
 }
 prefetch()
}
let trails,paths,prevTrails,prevPaths
// Both the instrument and the notebook use the first observation as the camera.
function orbitScale(s){
 return 155/Math.max(...s.frames.flat().map(([x,y])=>Math.hypot(x,y)))
}
function projectStar([x,y],scale){
 const r=Math.hypot(x,y)*scale
 const k=scale*(r<=155?1:(155+17*Math.tanh((r-155)/17))/r)
 return [x*k,-y*k]
}
function projectOrbit(page,scale){
 return page.masses.map((_,i)=>page.frames.map(row=>projectStar(row[i],scale)))
}
function setupOrbit(s){
 s.viewScale??=orbitScale(s)
 function pathOf(track){
  const path=new Path2D()
  for(const p of track)path.lineTo(...p)
  return path
 }
 trails=projectOrbit(s,s.viewScale)
 paths=trails.map(pathOf)
 pattern=new Path2D()
 for(const path of paths)pattern.addPath(path)
 const prev=pages.get(s.index-1)
 prevTrails=prev?projectOrbit(prev,s.viewScale):null
 prevPaths=prevTrails?.map(pathOf)
}
function skyGeometry(){return {trails,paths,prevTrails,prevPaths}}
function locate(i,a,{trails,prevTrails}=skyGeometry()){
 const track=a<0&&prevTrails?prevTrails[i]:trails[i],k=Math.min(track.length-1,mod(a/(T*8),1)*(track.length-1)),j=Math.min(Math.floor(k),track.length-2)
 return track[j].map((v,d)=>v+(track[j+1][d]-v)*(k-j))
}
function drawOrbit(angle=theta,system=score,sky=skyGeometry()){
 const {trails,paths,prevTrails,prevPaths}=sky
 const opacity=c.globalAlpha
 const axis=system.angle*T/360
 c.save();c.rotate(axis)
 c.setLineDash([2,5]);ink(circle(161),'#c1beff88',1)
 c.strokeStyle='#ffdf9580';c.beginPath();c.moveTo(-171,0);c.lineTo(171,0);c.stroke()
 c.setLineDash([]);star(169,0,8,au);c.restore()
 const stars=trails.map((_,i)=>locate(i,angle,sky))
 const web=new Path2D()
 stars.forEach(([x,y],i)=>{for(const p of stars.slice(0,i)){web.moveTo(x,y);web.lineTo(...p)}})
 ink(web,'#edefff48',.8)
 c.globalCompositeOperation='lighter'
 paths.forEach((path,i)=>{
  const col=colors[i]
  const blend=prevPaths?Math.min(1,angle/T):1
  if(blend<1){
   c.globalAlpha=opacity*(1-blend)
   ink(prevPaths[i],col+'1c',3.2);ink(prevPaths[i],col+'82',.92)
  }
  c.globalAlpha=opacity*blend
  ink(path,col+'1c',3.2);ink(path,col+'82',.92)
  c.globalAlpha=opacity
  const tail=new Path2D()
  for(let j=34;j>=0;j--){
   const a=angle-j*T/96
   if(a>=0||prevTrails)tail.lineTo(...locate(i,a,sky))
  }
  ink(tail,col+'4c',5);ink(tail,col,1.75)
 })
 stars.forEach(([x,y],i)=>{
  const col=colors[i],size=5+system.masses[i]*5
  glow(x,y,size*3.5,col+'c0');glow(x,y,size*1.5,col+'fb')
  star(x,y,size*2.4,col);dot(x,y,size*.5,iv)
 })
 star(0,0,5,iv)
}
function orbitSVG(){
 return trails.map((track,i)=>'<polyline stroke="'+inkColors[i]+'" stroke-width="1.25" points="'+track.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')+'"/>').join('')
}
