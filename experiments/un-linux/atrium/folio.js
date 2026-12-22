const folio=$('#folio')
const gearRules=$('#rules').textContent
let leaf
function manuscript(){
 if(score.frames)return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-180 -180 360 360" fill="none"><title>'+systemNames[score.system]+' · '+score.speed+'%</title><circle r="174" stroke="#aa8860"/>'+orbitSVG()+'</svg>'
 const line=score.points.map(p=>p.join(',')).join(' ')
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-205 -205 410 410" fill="none"><title>USAGI.NETWORK · 120:'+score.n+' · '+score.e+'%</title><circle r="196" stroke="#b68b61"/><circle r="190" stroke="#b68b61" stroke-dasharray="1 4"/><polygon points="'+line+'" stroke="#503569" stroke-width="1.5" stroke-linejoin="round"/><circle r="3" fill="#ac692b"/></svg>'
}
let pageBeat
function scoreProgress(beat){
 if(!leaf)return
 const length=leaf.turns*4,offset=beat-pageBeat
 const x=4+352*Math.max(0,Math.min(1,offset/length))
 $('#futureNotes').setAttribute('x',x)
 $('#futureNotes').setAttribute('width',360-x)
 $('#scoreNeedle').setAttribute('x1',x)
 $('#scoreNeedle').setAttribute('x2',x)
 const label=offset>=length?'演奏は次の譜面へ進みました':offset<0?'演奏はこの譜面の手前です':
  (playing?'演奏中':'現在位置')+'　·　第'+(Math.floor(beat/4)+1)+'小節'
 if($('#scorePosition').textContent!==label)$('#scorePosition').textContent=label
}
function openBook(){
 if(!score||$('#open').disabled)return
 showCurrentLeaf()
 const beat=position()
 leaf=phraseAt(beat)
 pageBeat=score.frames||score.bars?leaf.index*32:Math.floor(beat/(leaf.turns*4))*leaf.turns*4
 const diagram=manuscript()
 $('#svg').onclick=()=>saveFile(diagram,'image/svg+xml','svg')
 $('#take').hidden=!manual.length
 if(manual.length)$('#length').textContent=manual.length+' 音 · '+manual.at(-1)[0].toFixed(1)+' 秒'
 $('#drawing').innerHTML=diagram
 $('#method').textContent=score.frames?$('#style').selectedOptions[0].textContent:'二声のからくり'
 $('#rules').textContent=gearRules
 if(score.bars){
  $('#method').textContent=$('#scale').selectedOptions[0].textContent
  $('#rules').textContent='公転一周を一小節として、ペンの高さで旋律を、左右の振れで伴奏を変える。四小節ごとに息をつき、同じ和声の上で旋律と伴奏を少しずつ変奏する。'
 }
 if(score.reading===5)$('#rules').textContent='一公転を四拍、各拍を三つに分ける。自転と公転の比から旋律の出だしを決め、ペンの高さを和音の音に寄せる。左右の振れで伴奏の返しを早めたり遅らせたりする。'
 if(score.reading===6)$('#rules').textContent='自転と公転の比で問いのリズムを選ぶ。最初の六小節では、ペンが描く旋律を一小節遅れて一オクターブ下でなぞる。最後の二小節は追いかけず、二声で着地する。'
 if(!score.frames&&score.nocturne){
  $('#method').textContent='夜想曲 · 五音'
  $('#rules').textContent='二つの軸の接点はそのままに、公転ごとに和音を替える。ペンの左右で分散和音の音を選び、上下で五音の旋律を描く。強拍の近くでは和音に寄せ、最後は音を短くして次の周回へ。'
 }
 if(score.frames){
  const s=score
  $('#formula').textContent=systemNames[s.system]+'　初速 '+s.speed+' %　聴取角 '+s.angle+'°'
  $('#explain').textContent='第 '+(s.index*8+1)+'〜'+(s.index*8+8)+' 小節を採譜。'+(s.style?progressions[s.style].join(' → '):'和声補正なし。低声は毎拍、高声は半拍ごとに半音単位で読む。')
  $('#rules').textContent='金と水色の星の相対位置を旋律に、外側の星の位置を低声の素材にする。'+(s.style?'強拍を和音に寄せ、4・8小節目に休符を置く。':'')+'天体はそのまま進み、MIDI・WAV はこの譜面の8小節。'+(s.system===2?' 正三角形は三回対称を維持。':'')
 }else{
 $('#formula').textContent='120 : '+score.n+'　·　偏心率 '+score.e+' %'
 $('#explain').textContent='小歯車が公転 '+score.turns+' 回、自転 '+score.spins+' 回で一つの図を閉じる。'+(score.turns*240/speed).toFixed(1)+' 秒の旋律。'
 }
 if(score.bars)$('#explain').textContent=(leaf.variation?'変奏 '+leaf.variation:'主題')+'　·　'+score.bars+'小節ごとに変奏。第'+(leaf.index*8+1)+'〜'+(leaf.index*8+8)+'小節の譜面。'
 $('#roll').ariaLabel=score.bars||score.frames?'8小節の旋律と低声':'公転と自転の二声'
 $('#roll').innerHTML=Array.from({length:leaf.turns},(_,i)=>'<path d="M'+i*360/leaf.turns+' 0v110" stroke="#ae814d55"/>').join('')+
 leaf.events.map(([beat,v,key])=>'<circle cx="'+(4+352*beat/(4*leaf.turns))+'" cy="'+(score.frames||score.bars?103-(key-28)*1.63:102-(key-38)*2)+'" r="2.5" fill="'+(v?'#4a428e':'#975333')+'" opacity="'+(voices[v]?1:.18)+'"/>').join('')
 $('#status').textContent=score.frames?'G=1 · m=('+score.masses.map(m=>+m.toFixed(3)).join(', ')+') · Δt='+ (score.time/score.steps).toPrecision(3)+' · 観測点の最大 |ΔE/E₀| '+score.drift.toExponential(2)+'　この8小節で観測した、初期エネルギーからの相対的なずれ。小さくても個々の星の位置の精度までは保証しない。':''
 $('#roll').insertAdjacentHTML('beforeend','<rect id="futureNotes" y="0" height="110" fill="#f8e9c7" opacity=".57"/><line id="scoreNeedle" y1="0" y2="110" stroke="#ae5f1c" stroke-width="1.6"/>')
 folio.showModal()
 showCapture(beat)
}
function baseName(){
 const score=leaf
 return 'Atrium-'+(score.frames?['orbit',score.system,score.speed,score.angle,score.style,'bar'+(score.index*8+1)].join('-'):'120-'+score.n+'-'+score.e+(score.bars?(score.reading===5?'-barcarolle-bar':score.reading===6?'-echo-bar':'-serenade-bar')+(score.index*8+1):''))+'-'+speed
}
function saveFile(data,type,ext,name=baseName()){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type}))
 a.download=name+'.'+ext
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function midi(take=null,score=leaf,bpm=speed,enabled=voices){
 // SMF type 0, one channel per voice. Preserve the full period, including final rests.
 const word=n=>[n>>8&255,n&255],long=n=>[...word(n>>16),...word(n)]
 function vlq(t){
  const bytes=[t&127]
  while((t>>=7)>0)bytes.unshift(128|t&127)
  return bytes
 }
 const tempo=take?1000000:Math.round(60000000/bpm),ppq=960
 const track=[]
 for(const [type,text] of [[2,musicNotice],[1,musicEnglish]]){
  const bytes=licenseEncoder.encode(text)
  track.push(0,255,type,...vlq(bytes.length),...bytes)
 }
 track.push(0,255,81,3,...long(tempo).slice(1),0,192,46,0,193,10)
 const ev=[]
 for(const [beat,value] of score.tempos?.slice(1)??[])ev.push([Math.round(beat*ppq),255,81,3,...long(Math.round(60000000/value)).slice(1)])
 const pending=new Map()
 for(const [beat,v,key,pan,duration,velocity=82,,gate] of take||score.events){
  if(!take&&!enabled[v])continue
  const tick=Math.round(beat*ppq)
  const off=[tick+(take?360:Math.round(ppq*(duration??gate??score.gates?.[v]??.66*(v?score.turns/score.spins:1)))),128+v,key,0]
  if(!take)off[0]=Math.min(off[0],score.turns*4*ppq)
  const id=128*v+key
  if(pending.has(id))pending.get(id)[0]=Math.min(pending.get(id)[0],tick)
  pending.set(id,off)
  ev.push([tick,144+v,key,velocity],off)
 }
 let last=0
 for(const [tick,...bytes] of ev.sort((a,b)=>a[0]-b[0])){
  track.push(...vlq(tick-last),...bytes);last=tick
 }
 track.push(...vlq(take?0:4*score.turns*ppq-last),255,47,0)
 return new Uint8Array([77,84,104,100,...long(6),...word(0),...word(1),...word(ppq),77,84,114,107,...long(track.length),...track])
}

$('#midi').onclick=()=>{
 if(voices.some(Boolean))saveFile(midi(),'audio/midi','mid')
 else $('#status').textContent='少なくとも一方の声部を有効にしてね。'
}
$('#link').onclick=async()=>{
 const url=new URL(location.href)
 url.search=new URLSearchParams({...(score.frames?{orbit:score.system,v:score.speed,axis:score.angle,style:score.style}:{gear:score.n,pen:score.e,scale:$('#scale').selectedIndex}),bpm:speed,voices:voices.map(Number).join('')})
 try{await navigator.clipboard.writeText(url.href);$('#status').textContent=leaf.frames?'初期条件のリンクをコピーした。第1小節から始まる。':'この端末用のリンクをコピーした。'}
 catch{$('#status').textContent=url.href}
}
let audition
function endReplay(){
 stopLeaf()
 if(!audition)return
 clearInterval(audition);audition=null;quiet()
 $('#replay').textContent='▶ 聴き返す'
}
$('#replay').onclick=()=>{
 if(audition)return endReplay()
 useInstrument();unlock();stop()
 $('#replay').textContent='■ 停止'
 const epoch=ac.currentTime
 let index=0
 function queueNotes(){
  const t=ac.currentTime-epoch
  while(index<manual.length&&manual[index][0]<t+.13){
   const e=manual[index++];chime(e,epoch+e[0],true)
  }
  if(t>manual.at(-1)[0]+2.4)endReplay()
 }
 audition=setInterval(queueNotes,25);queueNotes()
}
folio.onclose=()=>{endReplay();showCurrentLeaf()}
$('#takeMidi').onclick=()=>saveFile(midi(manual),'audio/midi','hand.mid')
$('#open').onclick=$('#book').onclick=()=>site&&!score?enter():openBook()
$('#close').onclick=()=>folio.close()
folio.onclick=e=>{if(e.target===folio&&e.clientX!==0&&!document.elementsFromPoint(e.clientX,e.clientY).some(x=>x.closest('.spread'))) {
 const b=folio.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)folio.close()
}}
$('#wav').onclick=async()=>{
 const button=$('#wav'),status=$('#status')
 if(!voices.some(Boolean)){status.textContent='声部を一つ以上有効にしてね。';return}
 button.disabled=true;button.textContent='録音中…'
 const name=baseName()
 try{saveFile(await renderWave(leaf,speed,voices.slice()),'audio/wav','wav',name)}
 catch(e){status.textContent=e.message}
 finally{button.disabled=false;button.textContent='譜面を WAV 保存'}
}
