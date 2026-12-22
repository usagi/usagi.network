// The local name selects the dedicated tty2 disk. No host account is used.
;(()=>{
 const room=$('#consoleRoom'),display=$('#terminal'),welcome=$('#welcome'),sign=$('#signIn'),fault=$('#ttyFault')
 const state=document.createElement('span')
 state.id='ttyState'
 state.setAttribute('role','status')
 room.querySelector('.switchboard strong').after(state)
 let name='',session=null,remember=false
 function identify(){
  const key='atrium.tty2.reader'
  const random=()=> 'user-'+Array.from(crypto.getRandomValues(new Uint8Array(7)),x=>x.toString(16).padStart(2,'0')).join('').slice(0,13)
  try{
   let id=localStorage.getItem(key)
   if(!/^user-[0-9a-f]{13}$/.test(id)){id=random();localStorage.setItem(key,id)}
   remember=true
   $('#identityNote').textContent='このブラウザーに端末名とホームを保存します。書庫とは別の領域です。サイトデータを消すと失われます。'
   return id
  }catch{
   $('#identityNote').textContent='一時的な端末です。保存できないため、閉じるとファイルが消えます。'
   return random()
  }
 }
 function focus(){
  if(!room.open||$('#bindDesk').open)return
  if(session?.ready){fit(session);session.term.focus()}
  else if(session)$('#glass').focus({preventScroll:true})
  else sign.focus({preventScroll:true})
 }
 // The reader's thirteen digits also set the radii of thirteen stars.
 function drawSeal(id){
  const digits=[...id.slice(5)].map(d=>parseInt(d,16))
  const points=digits.map((d,i)=>{
   const angle=i*Math.PI*2/13-Math.PI/2
   return [(38+d*3.5)*Math.cos(angle),(38+d*3.5)*Math.sin(angle)]
  })
  const trace=points.map((_,i)=>points[i*5%13].join(',')).join(' ')
  const stars=points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(1+digits[i]/9)+'"/>').join('')
  $('#seal').innerHTML='<g fill="none" stroke="currentColor" stroke-width=".65"><circle r="108"/><circle r="102" stroke-width="4" stroke-dasharray=".75 4.18"/><circle r="95"/><polygon points="'+trace+'" opacity=".65"/><polygon points="'+points.join(' ')+'" opacity=".35"/></g><g fill="currentColor">'+stars+'<path d="M0 -17Q2 -2 13 0Q2 2 0 17Q-2 2 -13 0Q-2 -2 0 -17"/></g>'
 }
 function toggle(){
  if(room.open){room.close();return}
  if(folio.open||document.querySelector('dialog[open]:not(#reader)')||sheet.querySelector('dialog[open]'))return
  if(!name){name=identify();$('#identity').textContent=name;drawSeal(name)}
  room.showModal()
  syncClock()
  focus()
 }
 $('#deskStar').onclick=$('#ttySwitch').onclick=$('#backDisplay').onclick=toggle
 window.addEventListener('keydown',e=>{
  if($('#bindDesk').open)return
  if(e.key==='F2'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   if(e.isComposing||e.defaultPrevented)return
   e.preventDefault();e.stopPropagation()
   if(!e.repeat)toggle()
  }
 },true)
 room.oncancel=e=>{if(session)e.preventDefault()} // Esc belongs to vi and other guest applications.
 const sync=()=>{if(session?.ready)session.worker.postMessage({type:'sync'})}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sync()})
 room.onclose=()=>{sync();if(!reader.open&&instrument.hidden)$('#ttySwitch').focus({preventScroll:true});syncClock()}
 function controls(ready){
  display.inert=!ready
  state.textContent=!session?'':ready?'入力可':session.retry?'保存待ち':session.closing?'保存中':'起動中…'
  for(const key of room.querySelectorAll('[data-key]'))key.disabled=!ready
  $('#logOut').disabled=!session||session.closing
  $('#logOut').textContent=session?.retry?'保存を再試行':session?.closing?'保存中…':'ログアウト'
  $('#spoken').hidden=!ready
  sign.disabled=!!session
  sign.textContent=session?'起動中…':'ログイン　↵'
 }
 const proof=$('#proofNote')
 proof.querySelector('button').onclick=()=>{proof.hidden=true;focus()}
 function finish(s,error=''){
  if(s!==session)return
  clearTimeout(s.saveNotice)
  proof.hidden=true
  $('#diskNote').hidden=true
  $('#screenNotice').hidden=true
  session=null
  s.observer?.disconnect()
  s.worker?.terminate()
  s.term?.dispose()
  display.replaceChildren()
  display.hidden=true
  welcome.hidden=false
  $('.bootline').hidden=false
  $('#deskStar').hidden=true
  controls(false)
  fault.textContent=error
  if(!error)room.close()
  else focus()
 }
 $('#logOut').onclick=()=>{
  if(!session)return
  if(session.closing)return
  if(!session.ready&&!session.retry)return finish(session)
  $('#logOut').disabled=true
  session.worker.postMessage({type:'logout'})
 }
 function send(bytes){
  if(session?.ready)session.worker.postMessage({type:'write',bytes})
 }
 const keys={Tab:'\t',ArrowUp:'\x1b[A',ArrowDown:'\x1b[B',interrupt:'\x03',escape:'\x1b',enter:'\r'}
 for(const key of room.querySelectorAll('[data-key]')){
  key.onclick=()=>{send(keys[key.dataset.key]);focus()}
 }
 function fit(s){
  if(!s?.fit||!room.open||display.hidden)return
  const size=display.clientWidth<540?13:display.clientWidth<900?15:17
  if(s.term.options.fontSize!==size)s.term.options.fontSize=size
  s.fit.fit()
 }
 $('#spoken').onclick=()=>{
  if(!session?.ready)return
  const options=session.term.options
  options.screenReaderMode=!options.screenReaderMode
  $('#spoken').ariaPressed=String(options.screenReaderMode)
  const notice=$('#screenNotice')
  notice.textContent=options.screenReaderMode?'端末の行と新しい出力を支援ソフトに渡します。音声はスクリーンリーダー側で再生します。':'スクリーンリーダー用の端末表示を解除しました。'
  notice.hidden=false
  clearTimeout(notice.dismiss)
  notice.dismiss=setTimeout(()=>notice.hidden=true,5200)
  focus()
 }
 sign.onclick=async()=>{
  if(session)return
  const s=session={}
  $('#spoken').ariaPressed='false'
  fault.textContent=''
  controls(false)
  focus()
  try{
   const [{Terminal},{FitAddon}]=await Promise.all([import('./xterm.mjs'),import('./addon-fit.mjs')])
   if(s!==session)return
   const term=s.term=new Terminal({
    fontFamily:'Consolas,"Yu Gothic UI",monospace',fontSize:15,lineHeight:1.2,
    scrollback:2000,allowTransparency:false,screenReaderMode:false,
    linkHandler:{activate(){}},
    theme:{background:'#080b18',foreground:'#ece9fa',cursor:'#ffda93',cyan:'#99e2d8',
     blue:'#9ab1ff',brightBlue:'#b6b7ff',yellow:'#ffda93',green:'#95e9be',selectionBackground:'#665985'}
   })
   s.fit=new FitAddon()
   term.loadAddon(s.fit)
   welcome.hidden=true
   $('.bootline').hidden=true
   display.hidden=false
   term.open(display)
   fit(s)
   s.observer=new ResizeObserver(()=>{if(session===s)fit(s)})
   s.observer.observe(display)
   term.parser.registerOscHandler(52,()=>true)
   term.parser.registerOscHandler(777,msg=>{
    if(s===session&&msg.startsWith('atrium:proof;')){
     const file=msg.slice('atrium:proof;'.length)
     const cmd=/^[a-zA-Z0-9._-]{1,64}$/.test(file)?'cat ~/desk/inbox/'+file+'.proof':'ls ~/desk/inbox/'
     proof.hidden=false
     proof.querySelector('span').textContent='司書より　校正刷りをお届けしました。　'+cmd
    }
    if(s===session&&msg.startsWith('atrium:book;'))offerManuscript(msg.slice('atrium:book;'.length))
    if(s===session&&['atrium:star:off','atrium:star:on'].includes(msg))$('#deskStar').hidden=msg.endsWith(':off')
    return true
   })
   term.onData(send)
   term.onResize(({cols,rows})=>{if(s.ready)s.worker.postMessage({type:'size',cols,rows})})
   term.write('\x1b[2mUN/Linux  ·  tty2  ·  起動中…\x1b[0m\r\n')
   const w=s.worker=new Worker('/atrium/console-worker.js',{type:'module'})
   w.onerror=e=>finish(s,e.message||'端末を起動できません')
   w.onmessage=({data})=>{
    if(s!==session)return
    const note=$('#diskNote')
    if(data.type==='saving'){
     clearTimeout(s.saveNotice)
     s.saveNotice=setTimeout(()=>{note.textContent='ホームを保存中…';note.hidden=false},400)
    }else if(data.type==='saved'){
     clearTimeout(s.saveNotice)
     note.hidden=true
     if(s.retry&&s.ready){s.retry=false;controls(true)}
    }else if(data.type==='unsaved'){
     clearTimeout(s.saveNotice)
     note.textContent='ホームの保存を確認できません。'+data.message
     note.hidden=false
    }else if(data.type==='retry'){
     s.closing=false;s.retry=true;s.ready=!data.ended;controls(s.ready)
     if(s.ready)focus();else $('#logOut').focus()
    }else if(data.type==='closing'){
     s.closing=true;s.retry=false;s.ready=false;controls(false)
    }else if(data.type==='ready'){
     s.ready=true
     controls(true)
     term.write('\x1b[2J\x1b[H')
     w.postMessage({type:'size',cols:term.cols,rows:term.rows})
     focus()
    }else if(data.type==='data'){
     term.write(data.chunk,()=>{if(s===session)w.postMessage({type:'drained'})})
    }else if(data.type==='end'){
     finish(s,data.status.type==='exit'?'':'端末との接続が切れました。')
    }else if(data.type==='error')finish(s,data.message)
   }
   w.postMessage({type:'login',name,remember,cols:term.cols,rows:term.rows})
  }catch(e){finish(s,e.message)}
 }
 controls(false)
})()
