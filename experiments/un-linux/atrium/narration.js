// The manuscript stays on this device. Never fall back to an unspecified voice.
const narration=(()=>{
 const synth=window.speechSynthesis,box=$('#narrator'),toggle=$('#listen'),desk=$('#voiceDesk')
 const state=$('#voiceState'),speaker=$('#speaker'),pace=$('#pace'),hold=$('#holdVoice')
 let voices=[],queue,current,utterance,paused=false
 function refresh(){
  const old=speaker.value
  voices=(synth?.getVoices()||[]).filter(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===(paper.querySelector('article')?.lang||'ja'))
  speaker.replaceChildren(...voices.map(v=>new Option(v.name.replace(/^Microsoft | - Japanese.*$/g,''),v.voiceURI)))
  if(voices.some(v=>v.voiceURI===old))speaker.value=old
  for(const el of desk.querySelectorAll('.voiceActions button,select'))el.disabled=!voices.length
  if(!queue)state.textContent=voices.length?'':'このブラウザーで端末内の日本語音声を利用できません。'
 }
 synth?.addEventListener('voiceschanged',refresh)
 function panel(show){
  desk.hidden=!show
  toggle.setAttribute('aria-expanded',String(show))
  if(show){
   refresh()
   $('#fromMark').hidden=!markBlocks()[readMark(loadedPath)?.index]
  }
 }
 toggle.onclick=()=>{closeMarkMenu();panel(desk.hidden)}
 reader.addEventListener('click',e=>{if(!e.composedPath().includes(box))panel(false)})
 reader.addEventListener('keydown',e=>{
  if(!desk.hidden&&e.key==='Escape'){e.preventDefault();e.stopPropagation();panel(false);toggle.focus()}
 })
 function mix(on){
  const gain=on ? .32 : 1
  if(gain===readingGain)return
  readingGain=gain
  setRecordLevel(recordLevel)
  volume()
 }
 function silence(){
  if(utterance){utterance=null;synth.cancel()}
 }
 function stop(note=''){
  silence()
  queue=current=null
  paused=false
  CSS.highlights?.delete('narrated')
  mix(false)
  box.classList.remove('active')
  $('#voiceMode').textContent=''
  state.textContent=note
 }
 // Keep the original DOM, anchors and selections intact, even for a single long paragraph.
 function* sentences(blocks,index,offset){
  for(let i=index;i<blocks.length;i++){
   const block=blocks[i],walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT)
   const nodes=[]
   let text='',node
   while(node=walker.nextNode()){
    if(node.parentElement.closest('sup,rt,rp,script,style,[aria-hidden="true"],.footnote-backref'))continue
    nodes.push({node,start:text.length})
    text+=node.data
   }
   const rect=block.getBoundingClientRect()
   const edge=i===index&&offset>0?rect.top+rect.height*offset:-Infinity
   let n=0
   for(const m of text.matchAll(/[^\s][^。！？!?\n]{0,89}[。！？!?」』”]*/gu)){
    const start=m.index,end=start+m[0].length,r=document.createRange()
    while(nodes[n+1]?.start<=start)n++
    r.setStart(nodes[n].node,start-nodes[n].start)
    while(nodes[n+1]?.start<end)n++
    r.setEnd(nodes[n].node,end-nodes[n].start)
    if(edge!==-Infinity&&r.getBoundingClientRect().bottom<=edge)continue
    yield {range:r,text:m[0]}
   }
  }
 }
 function speak(){
  silence()
  if(!current)return stop('最後まで読みました。')
  const voice=voices[speaker.selectedIndex]
  if(!voice)return stop('日本語音声が利用できません。')
  const u=utterance=new SpeechSynthesisUtterance(current.text)
  u.voice=voice;u.lang=voice.lang;u.rate=Number(pace.value)
  u.onstart=()=>{
   if(utterance!==u)return
   mix(true)
   state.textContent='朗読中'
   const r=current.range,b=r.getBoundingClientRect(),edge=readingEdge()
   if(b.top<edge-1||b.bottom>innerHeight-24)reader.scrollTop+=b.top-edge
   if(CSS.highlights)CSS.highlights.set('narrated',new Highlight(r))
  }
  u.onend=()=>{
   if(utterance!==u)return
   utterance=null
   current=queue.next().value
   speak()
  }
  u.onerror=e=>{
   if(utterance!==u)return
   stop('朗読できませんでした（'+e.error+'）')
   panel(true)
  }
  synth.speak(u)
 }
 function start(mark){
  if(!mark)return panel(true)
  panel(false);toggle.focus({preventScroll:true})
  queue=sentences(markBlocks(),mark.index,mark.start?0:mark.offset)
  current=queue.next().value
  box.classList.add('active')
  $('#voiceMode').textContent='中'
  hold.textContent='一時停止'
  speak()
 }
 $('#fromStart').onclick=()=>start({index:0,start:true})
 $('#fromMark').onclick=()=>start(readMark(loadedPath))
 $('#fromHere').onclick=()=>{
  const blocks=markBlocks(),edge=readingEdge()
  const index=blocks.findIndex(el=>el.getBoundingClientRect().bottom>edge)
  if(index<0){state.textContent='本文を表示してください。';return}
  const b=blocks[index].getBoundingClientRect()
  start({index,offset:(edge-b.top)/b.height})
 }
 hold.onclick=()=>{
  paused=!paused
  hold.textContent=paused?'再開':'一時停止'
  $('#voiceMode').textContent=paused?'休止':'中'
  if(paused){silence();mix(false);state.textContent='この文の先頭から再開します。'}
  else{panel(false);toggle.focus({preventScroll:true});speak()}
 }
 speaker.onchange=pace.onchange=()=>{if(queue&&!paused)speak()}
 $('#endVoice').onclick=()=>{stop();panel(false);toggle.focus({preventScroll:true})}
 window.addEventListener('librarylanguage',()=>{if(!box.hidden){stop();refresh()}})
 window.addEventListener('pagehide',()=>stop())
 return {
  open(){box.hidden=false;refresh()},
  close(){stop();panel(false);box.hidden=true}
 }
})()
