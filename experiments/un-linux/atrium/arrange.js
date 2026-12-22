// One local working score. Repetitions share immutable copies of the source leaves.
let order=[],copies=new Map(),draftReady=false,loadingDraft,revision=0
const sequence=$('#sequence'),songSave=$('#songSave'),songError=$('#songError')
async function ensureDraft(){
 if(draftReady)return
 if(!loadingDraft)loadingDraft=(async()=>{
  const data=await leafRequest('READSONG')
  if(data){
   const saved=decodeSong(data)
   order=saved.order;copies=saved.copies
   recordName.value=saved.title
  }
  draftReady=true
 })()
 try{await loadingDraft}finally{loadingDraft=null}
}
function saveDraft(){
 const request=++revision
 const data=JSON.stringify({version:1,title:encodeURIComponent(recordName.value),order,copies:Object.fromEntries(copies)})
 songSave.textContent='曲を保存中…'
 leafRequest('WRITESONG',data).then(()=>{
  if(request===revision)songSave.textContent='編集中の曲を下書きに保存しました。'
 }).catch(e=>{
  if(request!==revision)return
  const message='曲を保存できませんでした。'+e.message
  songSave.textContent=message
  $('#appendStatus').textContent=message
 })
}
// Times are absolute beats. Keep original note durations and MIDI-only gates
// separate so the raw gears retain their ungated timbre in the audio renderer.
function assemble(ids=order,parts=copies){
 const s={turns:0,tempos:[],events:[],starts:[]}
 for(const id of ids){
  const part=parts.get(id),base=s.turns*4
  s.starts.push(base)
  for(const [beat,bpm] of part.tempos){
   if(s.tempos.at(-1)?.[1]!==bpm)s.tempos.push([base+beat,bpm])
  }
  for(const event of part.events){
   const e=event.slice()
   e[0]+=base
   if(e[4]==null)e[7]=Math.min(part.gates[e[1]],part.turns*4-event[0])
   s.events.push(e)
  }
  s.turns+=part.turns
 }
 return s
}
function editOrder(i,op){
 stopLeaf()
 const id=order[i]
 let focus=i
 if(op==='remove'){
  order.splice(i,1)
  if(!order.includes(id))copies.delete(id)
  focus=Math.min(i,order.length-1)
 }else if(op==='repeat'){
  order.splice(i+1,0,id);focus++
 }else{
  focus+=op==='up'?-1:1
  if(focus<0||focus>=order.length)return
  order.splice(focus,0,...order.splice(i,1))
 }
 drawOrder()
 const row=sequence.children[focus]
 if(row){
  const button=row.querySelector('[data-op="'+op+'"]')
  ;(button.disabled?row.querySelector('[data-op="repeat"]'):button).focus()
 }else $('#chooseLeaf').focus()
 saveDraft()
}
function drawOrder(){
 $('#pressNote').textContent=''
 $('#replaceSong').hidden=true
 const s=assemble(),bpm=s.tempos[0]?.[1]
 const seconds=noteTime(s,s.turns*4,bpm??80)
 $('#arranged').hidden=order.length===0
 $('#songSummary').textContent=order.length?order.length+' 篇　·　'+s.turns+' 小節　·　'+songClock(Math.round(seconds)):'手稿を並べて一曲に'
 $('#songGuide').hidden=!!order.length
 sequence.replaceChildren()
 songError.textContent=''
 order.forEach((id,i)=>{
  const part=copies.get(id),row=document.createElement('li')
  const title=document.createElement('strong'),detail=document.createElement('small')
  title.textContent=String(i+1).padStart(2,'0')+'　'+(part.kind==='gear'?'歯車 '+part.setting+'歯':systemNames[part.setting])+'　'+caption(part)
  detail.textContent=leafDate(id)+'　'+part.tempos[0][1]+' bpm'
  row.append(title,detail)
  const buttons=document.createElement('div')
  for(const [op,label,name] of [['up','↑','前へ'],['down','↓','後ろへ'],['repeat','繰り返す','繰り返す'],['remove','外す','曲から外す']]){
   const b=document.createElement('button')
   b.type='button';b.dataset.op=op;b.textContent=label
   b.ariaLabel=(i+1)+'番を'+name;b.title=name
   b.disabled=(op==='up'&&i===0)||(op==='down'&&i===order.length-1)
   b.onclick=()=>editOrder(i,op)
   buttons.append(b)
  }
  row.append(buttons);sequence.append(row)
 })
 if(!s.turns)return
 const x=b=>3+354*b/(s.turns*4)
 const lines=s.starts.map(b=>'<path d="M'+x(b)+' 0v110" stroke="#ae814d77"/>')
 for(const voice of [0,1]){
  const d=s.events.filter(e=>e[1]===voice).map(([b,,key])=>'M'+x(b).toFixed(2)+' '+(103-(key-28)*1.63).toFixed(1)+'h.1').join('')
  lines.push('<path d="'+d+'" stroke="'+(voice?'#4a428e':'#975333')+'" stroke-linecap="round" stroke-width="3"/>')
 }
 $('#songRoll').innerHTML=lines.join('')+'<path id="playhead" d="M0 0v110" stroke="#972716" stroke-width="2" visibility="hidden"/>'
 const starts=s.starts.map(b=>noteTime(s,b,bpm))
 let current=-1
 $('#hearSong').onclick=()=>playManuscript(s,$('#hearSong'),time=>{
  const index=starts.findLastIndex(t=>t<=time)
  if(index!==current){
   sequence.children[current]?.removeAttribute('aria-current')
   sequence.children[index]?.setAttribute('aria-current','true')
   current=index
  }
  const head=$('#playhead')
  head.setAttribute('visibility',time<0?'hidden':'visible')
  let beat=0,elapsed=0,rate=bpm
  for(const [b,value] of s.tempos){
   const delta=(b-beat)*60/rate
   if(elapsed+delta>time)break
   elapsed+=delta;beat=b;rate=value
  }
  head.setAttribute('transform','translate('+x(Math.min(s.turns*4,beat+(time-elapsed)*rate/60))+' 0)')
 })
 const name=()=>'Atrium-'+(recordName.value.trim().replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/[. ]+$/,'')||s.turns+'bars')
 $('#songMidi').onclick=()=>saveFile(midi(null,s,bpm,[true,true]),'audio/midi','mid',name())
 $('#songWav').onclick=async()=>{
  const button=$('#songWav')
  button.disabled=true;button.textContent='録音中…'
  try{saveFile(await renderWave(s,bpm,[true,true]),'audio/wav','wav',name())}
  catch(e){songError.textContent='WAV を作成できません。'+e.message}
  finally{button.disabled=false;button.textContent='WAV 保存'}
 }
}
$('#appendLeaf').onclick=async()=>{
 const id=selectedId,part=selectedLeaf,status=$('#appendStatus')
 try{
  await ensureDraft()
  copies.set(id,part);order.push(id)
  status.textContent='曲の'+order.length+'番目に加えました。'
  saveDraft()
 }catch(e){status.textContent='曲を開けません。'+e.message}
}
$('#chooseLeaf').onclick=()=>openCollection()
$('#arrangeTab').onclick=async()=>{
 endReplay();tabState('arrangement')
 const ticket=++loadTicket
 try{
  await ensureDraft()
  if(ticket===loadTicket){drawOrder();if($('#pressings').open)listRecords()}
 }catch(e){songError.textContent='曲を開けません。'+e.message}
}


// A pressing is a separate immutable score, even if the same title is reused.
let albumChanged=false,albumTicket=0,showPressing=false
function decodeSong(data){
 const saved=JSON.parse(data)
 if(saved.version!==1||!Array.isArray(saved.order))throw Error('未対応の曲データです。')
 const parts=new Map()
 for(const id of new Set(saved.order)){
  if(!/^[0-9]{13}[01][a-f0-9]{32}$/.test(id))throw Error('曲の手稿番号が不正です。')
  checkLeaf(saved.copies[id])
  parts.set(id,saved.copies[id])
 }
 return {order:saved.order,copies:parts,title:decodeURIComponent(saved.title??'')}
}
const recordName=$('#recordName'),pressNote=$('#pressNote')
recordName.onchange=()=>{if(draftReady&&order.length)saveDraft()}
$('#pressRecord').onsubmit=async e=>{
 e.preventDefault()
 const title=recordName.value.trim()
 if(!title||/[\x00-\x1f\x7f-\x9f]/.test(title)){
  pressNote.textContent='空白以外の文字で曲名を付けてください。';recordName.focus();return
 }
 if(!order.length)return
 const id='r'+String(Date.now()).padStart(13,'0')+crypto.randomUUID().replaceAll('-','')
 const data=JSON.stringify({version:1,order,copies:Object.fromEntries(copies)})
 const button=$('#pressRecord button')
 button.disabled=true
 pressNote.textContent='レコードを保存中…'
 try{
  await leafRequest('PRESS',[id,title,assemble().turns,data].join('\t'))
  albumChanged=true
  pressNote.textContent='「'+title+'」を Music に加えました。'
  const visit=document.createElement('button')
  visit.textContent='蓄音機へ →'
  visit.onclick=()=>{showPressing=id;folio.close();turnPage('#/music/')}
  pressNote.append(visit)
  if($('#pressings').open)listRecords()
 }catch(err){pressNote.textContent='レコードを保存できません。'+err.message}
 finally{button.disabled=false}
}
function askSong(message,run){
 const panel=$('#replaceSong')
 panel.hidden=false;panel.querySelector('p').textContent=message
 $('#cancelSong').onclick=()=>panel.hidden=true
 $('#confirmSong').onclick=async()=>{
  panel.hidden=true
  try{await run()}catch(e){songError.textContent=e.message}
 }
 $('#cancelSong').focus()
}
function replaceDraft(title,saved){
 stopLeaf()
 order=saved.order;copies=saved.copies
 recordName.value=title
 $('#pressings').open=false
 drawOrder();saveDraft()
}
$('#freshSong').onclick=()=>{
 if(order.length)askSong('編集中の曲を空にします。保存済みのレコードと手稿は残ります。',()=>replaceDraft('',{order:[],copies:new Map()}))
}
$('#pressings').ontoggle=()=>{if($('#pressings').open)listRecords()}
async function listRecords(){
 const ticket=++albumTicket,list=$('#catalog')
 list.textContent='読み込み中…'
 try{
  const contents=await leafRequest('ALBUM')
  if(ticket!==albumTicket)return
  list.textContent=contents?'':'まだレコードがありません。'
  for(const line of contents?contents.split('\n'):[]){
   const [id,title,edition]=line.split('\t')
   const row=document.createElement('div'),name=document.createElement('strong'),when=document.createElement('small')
   name.textContent=title;when.textContent=leafDate(id.slice(1))+'　'+edition.split(' · ').at(-1)
   const edit=document.createElement('button'),drop=document.createElement('button')
   edit.textContent='曲を開く';drop.textContent='削除'
   edit.onclick=()=>{
    const load=async()=>replaceDraft(title,decodeSong(await leafRequest('DISC',id)))
    if(order.length)askSong('編集中の曲を「'+title+'」に置き換えます。未保存の変更は失われます。',load)
    else load().catch(e=>songError.textContent=e.message)
   }
   drop.onclick=()=>askSong('レコード「'+title+'」を削除します。元の手稿と編集中の曲は残ります。',async()=>{
    if(recording.dataset.id===id)throw Error('蓄音機で別の曲を選んでから削除してください。')
    await leafRequest('DROP',id)
    albumChanged=true;await listRecords()
   })
   row.append(name,when,edit,drop);list.append(row)
  }
 }catch(e){list.textContent=e.message}
}

