function wardrobeDemo(scene,token,en){
 const t=(j,e)=>en?e:j, $=s=>scene.querySelector(s), all=s=>[...scene.querySelectorAll(s)]
 const films=all('.reel video')
 function play(v,time=0){
  films.forEach(other=>{if(other!==v)other.pause()})
  v.controls=true
  v.nextElementSibling.hidden=true
  v.currentTime=time
  v.play().catch(()=>{if(!token.aborted&&v.error)v.nextElementSibling.hidden=false})
 }
 const stop=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)e.target.pause()}))
 for(const v of films){
  v.nextElementSibling.onclick=()=>play(v)
  v.onplay=()=>films.forEach(other=>{if(other!==v)other.pause()})
  v.onended=()=>{v.controls=false;v.nextElementSibling.hidden=false}
  stop.observe(v)
 }
 token.addEventListener('abort',()=>{stop.disconnect();films.forEach(v=>v.pause())},{once:true})
 const acts=all('.theatre figure'),players=all('[data-actfilm]')
 const modesFX=all('.actModes button'),groups=all('.cast')
 function showAct(which){
  acts.forEach((figure,i)=>{
   figure.inert=i!==which
   if(figure.inert)figure.querySelector('video').pause()
  })
 }
 modesFX.forEach((mode,k)=>mode.onclick=()=>{
  if(mode.getAttribute('aria-pressed')==='true')return
  modesFX.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===k))
   groups[i].inert=i!==k
  })
  showAct(players.indexOf(groups[k].querySelector('[aria-pressed=true]')))
 })
 players.forEach((b,i)=>b.onclick=()=>{
  for(const other of b.parentElement.children)other.setAttribute('aria-pressed',String(other===b))
  showAct(i)
  play(acts[i].querySelector('video'))
  if(innerWidth<=800&&acts[i].getBoundingClientRect().bottom>innerHeight)acts[i].scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 })
 const sw=$('.swayClip'),swVideo=sw.querySelector('video'),watch=$('.watchSway')
 function toggleSway(on){
  sw.hidden=!on
  $('.lookStage .screen').hidden=on
  watch.textContent=on?t('←　衣装と設定に戻る','←　Outfits and settings'):t('▶　髪とコートの揺れを見る','▶　Watch hair and coat physics')
  if(on)play(swVideo)
  else swVideo.pause()
 }
 watch.onclick=()=>toggleSway(sw.hidden)
 const single=$('.howLink').textContent
 const modes=all('[data-pcs]')
 modes.forEach((b,i)=>b.onclick=()=>{
  modes.forEach((other,j)=>other.setAttribute('aria-pressed',String(i===j)))
  $('.machines').classList.toggle('two',!!i)
  $('.howLink').textContent=i?t('送る側の U.N. Motion で「別の PC にも送る」をオン。受け取る側の UNA で相手のPCを名前で選び、表示された12文字の合言葉で接続します。','Enable sending to another PC in U.N. Motion. In UNA, find the PC by name and enter the 12-character passphrase shown in Motion.'):single
  const image=$('.wiring .zoom img')
  image.src='/software/un-avatar/stage-'+(i?'lan':'local')+(en?'-en':'')+'.png'
  image.alt=b.textContent
 })
 const desk=$('.desk'),film=$('.desk video'),lens=$('.lens'),transport=$('.scrub button'),seek=$('.scrub input'),takes=all('[data-reel]')
 const cuts=all('[data-seek]')
 cuts.forEach(b=>b.onclick=()=>{film.currentTime=+b.dataset.seek;start()})
 const sec=x=>'0:'+String(Math.floor(x)).padStart(2,'0')
 function refresh(){
  const paused=film.paused
  lens.classList.toggle('running',!paused)
  transport.textContent=paused?'▶':'Ⅱ'
  for(const b of [lens,transport])b.setAttribute('aria-label',paused?t('再生','Play'):t('一時停止','Pause'))
  if(desk.dataset.take==='3')cuts.forEach((b,i)=>b.setAttribute('aria-pressed',String(film.currentTime>=+b.dataset.seek&&(!cuts[i+1]||film.currentTime<+cuts[i+1].dataset.seek))))
  seek.value=film.currentTime
  $('.scrub output').textContent=sec(film.currentTime)+' / '+sec(+seek.max)
 }
 function start(){
  films.forEach(v=>v.pause())
  film.play().catch(err=>{
   if(err.name!=='AbortError'&&!token.aborted)$('.desk .basis').textContent=t('映像を再生できません。','Video unavailable.')
  })
 }
 transport.onclick=lens.onclick=()=>film.paused?start():film.pause()
 seek.oninput=()=>{if(film.readyState===0)film.preload='auto';film.currentTime=+seek.value}
 film.onloadedmetadata=()=>{seek.max=film.duration;refresh()}
 film.onplay=film.onpause=film.ontimeupdate=refresh
 stop.observe(film)
 token.addEventListener('abort',()=>film.pause(),{once:true})
 const angles=all('[data-angle]')
 angles.forEach((b,i)=>b.onclick=()=>{
  desk.classList.toggle('portrait',i===1)
  angles.forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
 })
 function caption(i){
  $('.desk .basis').textContent=[
   t('キーボード ＋ トラックボール','Keyboard + trackball'),
   t('キーボード ＋ マウス','Keyboard + mouse'),
   t('ゲームパッド','Gamepad'),
   t('4つの操作を正面から','Four devices · front view')
  ][i]+t('　/　UNA 実映像・試用モード','　/　UNA · device preview footage')
 }
 caption(0)
 takes.forEach((b,i)=>b.onclick=()=>{
  if(desk.dataset.take!==String(i)){
   film.pause()
   desk.dataset.take=i
   $('.frontCuts').hidden=i!==3
   takes.forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
   film.poster=b.querySelector('img').src
   film.src='/software/un-avatar/'+b.dataset.reel+'.webm'
   seek.max=i===3?8.3:12
  }
  caption(i)
  film.currentTime=0;start()
 })
 const work=$('.work'),steps=all('[data-step]'),next=$('[data-forward]'),fit=$('.fit'),example=$('.workShot img')
 let state=0
 const labels=[
  [t('素体と衣装を入れたフォルダーを、アプリの窓へ。','Drop the folder containing both packages into the app.'),t('ドロップ','Drop folder')],
  [t('素体はリン。リボンドレスの黒と白を選びます。','Select Rin and the black and white Ribbon Dresses.'),t('靴だけ替える','Swap shoes')],
  [t('黒いドレスに白い靴。部位ごとに選んで保存します。','Keep the black dress and choose the white shoes. Save the outfit.'),t('試着室へ','Try it on')],
  [t('今度は Dr.USAGI の衣装。調整したい脚をクリック。','Now try Dr.USAGI’s outfit. Click the leg to adjust it.'),t('脚を選ぶ','Select leg')],
  [t('候補が8件から3件に。黄色はこのキーで変わる範囲です。','8 shapes narrowed to 3. Yellow marks the area this key affects.'),t('100% にする','Set to 100%')],
  [t('この衣装だけに保存。舞台に戻って、着替えを見届けよう。','Save the fit for this outfit. Watch the change on stage.'),t('舞台へ','To stage')],
  [t('衣装の読み込み中も、配信には着替えの看板が映ります。','The dressing sign stays on stream while the outfit loads.'),t('着替えを再生','Watch change')]
 ]
 function show(n){
  if(n)stopDrop()
  state=n
  const active=[0,1,1,2,2,2,3][n]
  steps.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===active));work.children[i].hidden=i!==active})
  $('.hint').textContent=labels[n][0]
  next.textContent=labels[n][1]+'　→'
  work.dataset.frame=n
  if(active===1)example.src='/software/un-avatar/drop-'+(n===1?'dress':'mix')+(en?'-en':'')+'.png'
  if(active===2)fit.firstElementChild.src='/software/un-avatar/fit-'+['restored','hover','changed'][n-3]+'.png'
  const target=work.children[active]
  if(active<3)target.setAttribute('aria-label',labels[n][1])
  $('[data-loupe]').hidden=active===0||active===3
  $('[data-back]').disabled=n===0
  const v=$('.finale video')
  if(active!==3)v.pause()
  else if(v.paused)v.nextElementSibling.hidden=false

 }
 steps.forEach((b,i)=>b.onclick=()=>show([0,1,3,6][i]))
 function advance(){
  if(state===6)return play($('.finale video'))
  const move=work.contains(scene.activeElement)
  show(state+1)
  if(move)(work.querySelector('button:not([hidden]):not(.project)')||next).focus({preventScroll:true})
 }
 next.onclick=advance
 const folder=$('.drop'),files=$('.files')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const observer=new IntersectionObserver(([entry])=>{
  folder.classList.toggle('arrive',entry.intersectionRatio>=.6&&!state&&!reduced.matches&&!dragging)
 },{threshold:.6})
 function stopDrop(){
  observer.disconnect()
  folder.classList.remove('arrive')
 }
 let dragging,miss=false
 observer.observe(folder)
 token.addEventListener('abort',stopDrop,{once:true})
 folder.onanimationend=e=>{
  if(e.animationName==='folderDrop'&&!state&&folder.classList.contains('arrive'))show(1)
 }
 folder.onfocus=stopDrop
 folder.ondragover=folder.ondrop=e=>e.preventDefault()
 folder.onpointerdown=e=>{
  if(e.button!==0||dragging)return
  miss=false
  const rect=files.getBoundingClientRect()
  stopDrop()
  if(!e.target.closest('.files'))return
  const base=files.getBoundingClientRect()
  dragging={x:e.clientX,y:e.clientY,id:e.pointerId,dx:rect.x+rect.width/2-base.x-base.width/2,dy:rect.y+rect.height/2-base.y-base.height/2}
  folder.setPointerCapture(e.pointerId)
  folder.classList.add('carry')
  folder.onpointermove(e)
 }
 folder.onpointermove=e=>{
  if(dragging?.id===e.pointerId)files.style.transform='translate('+(dragging.dx+e.clientX-dragging.x)+'px,'+(dragging.dy+e.clientY-dragging.y)+'px)'
 }
 folder.onpointercancel=()=>{dragging=null;folder.classList.remove('carry');files.style.removeProperty('transform')}
 folder.onpointerup=e=>{
  if(dragging?.id!==e.pointerId)return
  const r=folder.getBoundingClientRect()
  miss=e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
  folder.onpointercancel()
  if(!miss&&!state)advance()
 }
 folder.onclick=e=>{if(!state&&(!miss||!e.detail))advance()}
 all('.workShot').forEach(b=>b.onclick=e=>{
  if(e.detail&&[1,3,4].includes(state)){
   const r=b.querySelector('i').getBoundingClientRect()
   if(Math.abs(e.clientX-r.left-r.width/2)>Math.max(24,r.width)||Math.abs(e.clientY-r.top-r.height/2)>Math.max(24,r.height))return
  }
  advance()
 })
 $('[data-loupe]').onclick=()=>{
  const pic=work.querySelector('.workShot:not([hidden]) img')
  $('dialog img').src=pic.src
  $('dialog img').alt=labels[state][0]
  $('dialog').showModal()
 }
 $('[data-back]').onclick=()=>show(Math.max(0,state-1))
 show(0)
}
function mountInstallGuide(root,cards,en){
 const detail=root.querySelector('.managerGuide')
 if(!detail)return
 const linux=location.hash==='#install-linux-un-agent-link'
 const id=linux?'un-agent-link':location.hash.slice('#install-'.length)
 const room=location.hash.startsWith('#install-')&&['un-agent-link','un-avatar','un-connect','un-denoise','un-motion','un-virtual-eye-tracker'].includes(id)
   &&cards.find(a=>a.pathname==='/software/'+id+'/'+(en?'en/':''))
 const existing=detail.querySelector('.installGuide')
 if(!room){existing?.remove();return}
 if(existing?.id===location.hash.slice(1)&&existing.lang===(en?'en':'ja'))return
 const t=(ja,eng)=>en?eng:ja
 const name='U.N. '+room.querySelector('span').textContent
 const guide=document.createElement('div')
 guide.className='installGuide'
 guide.lang=en?'en':'ja'
 guide.id=location.hash.slice(1)
 const chapter='#first-use'
 const app=id==='un-virtual-eye-tracker'?'unvet':id
 const next={
  'un-denoise':t('DiscordやOBSに声を届ける','Send your voice to Discord or OBS'),
  'un-avatar':t('VRMを開いて、アバターを映す','Open a VRM and see your avatar'),
  'un-motion':t('手を振って、星座の手を動かす','Wave and watch the constellation follow'),
  'un-connect':t('Twitchのコメントを声で聴く','Hear your Twitch chat read aloud'),
  'un-virtual-eye-tracker':t('正面を合わせて、視点を動かす','Center your view and look around'),
  'un-agent-link':t('二つの会話をつなぐ','Connect two conversations')
 }[id]
 guide.innerHTML=`
 <div class="installHead"><img src="${room.querySelector('img').src}" width="60" height="60" alt=""><div><small>U.N. PackageManager　<span>${linux?'GNU/Linux x86_64':'Windows x64'}</span></small><h2>${t(name+' <span>を使い始める</span>','Get started with '+name)}</h2></div></div>
 <div class="installBody">
 <ol>
 <li><div><a class="packageZip" target="_blank" rel="noopener">${t('UNPMをダウンロード','Download UNPM')}　↓ ${linux?'tar.gz':'ZIP'}</a>
 <p>${linux?t('書き込みできる場所に展開し、<code>./un-packagemanager</code> を実行します。','Extract to a writable folder and run <code>./un-packagemanager</code>.'):t('書き込みできる場所にZIPを展開し、 <code>un-packagemanager.exe</code> を開きます。','Extract the ZIP to a writable folder and open <code>un-packagemanager.exe</code> inside.')}</p></div></li>
 <li><div><b>${t(name+' を選ぶ','Select '+name)}</b><p>${t('中央になければ下の「まだ入れていないアプリ」へ。右上から検索もできます。','Not in the center? Look under “More apps” below or search at the top right.')}</p></div></li>
 <li><div><b>${t('右側の「入れる」を押す','Select “Get” on the right')}</b><p>${t('保存先を確認し、もう一度「入れる」。','Check the folder and confirm. ')}${id==='un-agent-link'?t('導入後は専用の設定から起動します。','Start AgentLink from its dedicated settings.'):t('完了したら金色の「起動」を押します。','When ready, choose the gold “Open” button.')}</p></div></li>
 </ol>
 <figure><a target="_blank" rel="noopener" href="/software/un-packagemanager/first-${guide.lang}.png"><img width="1770" height="1140" src="/software/un-packagemanager/first-${guide.lang}.png" alt="${t('中央の候補と下の一覧から選べるUNPMの初回画面','UNPM with suggestions in the center and more apps below')}">
 <span>${t('Windows 初回画面 · Avatar 選択中','Windows · Avatar selected')}　⤢</span></a>
 <figcaption>${t('開発時の実画面。版・容量などは試験データです。','Development capture with sample versions and sizes.')}</figcaption></figure>
 </div>
 <a class="returnRoom" href="${room.pathname+chapter}"><small>${t('導入できたら','After installation')}</small><strong>${next} →</strong></a>
 <details class="webLaunch"><summary>${t('すでにUNPMをお使いの方','Already have UNPM?')}</summary>
 <p>${t('設定の「Web のリンクから開く」を有効にすると、下のリンクでアプリを選択できます。自動ではインストールされません。','Enable “Open from websites” in Settings. This link selects the app without installing it.')}</p>
 <a href="unpm://install/${app}">${t(name+' をUNPMで開く','Open '+name+' in UNPM')} ↗</a></details>`
 guide.querySelector('.packageZip').href=linux?detail.dataset.linux:detail.dataset.zip
 if(existing){
  // Preserve the language switcher's reading anchor.
  existing.lang=guide.lang
  existing.id=guide.id
  existing.replaceChildren(...guide.childNodes)
 }else detail.prepend(guide)
}
const visits=new Map()
function setupExhibit(root,reader,signal,go){
 const bar=root.querySelector('.concourse')
 if(!bar)return
 const strip=root.querySelector('.bays'),cards=[...strip.children]
 const stage=root.querySelector('.exStage'),panels=[...root.querySelectorAll('.bill')]
 const plates=[...root.querySelectorAll('[data-english]')].map(img=>[img,img.getAttribute('src')])
 function localize(){
  const en=window.libraryLanguage.isEnglish()
  if(bar.querySelector('.findApp span')){
   const purpose=bar.querySelector('.purpose')
   if(purpose)purpose.textContent=en?'Apps for streaming and creating':'配信・創作のためのアプリ'
   bar.querySelector('a span').textContent=en?'Workshop':'製作工房'
   bar.querySelector('.findApp span').textContent=en?'Product index':'製品索引'
   bar.querySelectorAll('a[aria-label]').forEach((a,i)=>a.ariaLabel=en?['Previous app','Next app'][i]:['前の製品','次の製品'][i])
  }
  for(const [img,ja] of plates)img.src=en?img.dataset.english:ja
  for(const a of root.querySelectorAll('a[href^="/software/"]')){
   const m=a.pathname.match(/^\/software\/(un-avatar|un-motion|un-connect|un-packagemanager|un-agent-link|un-virtual-eye-tracker|un-denoise|un-vrc-perfectsync|un-virtual-avatar-connect)\/(?:en\/)?$/)
   if(m)a.setAttribute('href','/software/'+(m[1]==='un-virtual-avatar-connect'?'un-connect':m[1])+'/'+(en?'en/':'')+a.hash)
  }
  mountInstallGuide(root,cards,en)
 }
 localize()
 window.addEventListener('librarylanguage',localize,{signal})
 let path=location.pathname
 const inside=root.querySelector('.immersive'),listing=path==='/software/'
 const chaptersEnabled=['un-packagemanager','un-agent-link','un-vrc-perfectsync','un-virtual-eye-tracker','un-connect','un-motion','un-avatar','un-denoise'].includes(inside?.dataset.id)
 const header=reader.querySelector('.readingBar')
 const size=()=>root.style.setProperty('--cap',header.offsetHeight+'px')
 size()
 const resize=new ResizeObserver(size);resize.observe(header)
 const current=cards.find(a=>a.hasAttribute('aria-current'))
 const center=a=>{strip.scrollLeft+=a.getBoundingClientRect().left-strip.getBoundingClientRect().left+a.offsetWidth/2-strip.clientWidth/2}
 const active=history.state?.bench?.featured||0
 let featured=active,scene,dispose,ready
 const overview=stage?projection(stage.querySelector('canvas'),signal,cards.length):null
 function highlight(i){
  if(!panels[i])return
  panels.forEach((p,j)=>p.hidden=j!==i)
  cards.forEach((a,j)=>a.classList.toggle('peeking',i===j))
  overview(i);featured=i
 }
 if(listing){
  highlight(active)
  cards.forEach((a,i)=>{
   a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')highlight(i)},{signal})
   a.addEventListener('focus',()=>{highlight(i);if(a.matches(':focus-visible'))center(a)},{signal})
  })
  const arrows=bar.querySelectorAll('a[aria-label]')
  arrows.forEach((a,j)=>a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey)return
   e.preventDefault()
   highlight((featured+(j?1:-1)+cards.length)%cards.length)
   center(cards[featured]);reader.scrollTop=0
  },{signal}))
 }else overview?.(cards.indexOf(current))
 requestAnimationFrame(()=>center(current||cards[featured]))
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let deliberate=false,scrollFrame=0
 function cancel(){cancelAnimationFrame(scrollFrame)}
 for(const event of ['wheel','touchstart','pointerdown','keydown'])reader.addEventListener(event,cancel,{signal,passive:true})
 signal.addEventListener('abort',cancel,{once:true})
 const jump=el=>{
  if(!el||signal.aborted)return
  const nav=scene?.querySelector('nav')
  const offset=()=>el.getBoundingClientRect().top-bar.getBoundingClientRect().bottom-(chaptersEnabled&&nav&&el.id!=='top'&&!el.classList.contains('installGuide')?nav.offsetHeight:0)
  const delta=offset()
  cancel()
  const animate=deliberate&&!reduce.matches
  deliberate=false
  const from=reader.scrollTop
  // Lazy media above the target can change height during a view transition.
  const place=()=>{
   if(signal.aborted||!el.isConnected)return
   reader.scrollTop+=offset()
  }
  if(!animate||Math.abs(delta)<5)return place()
  if(Math.abs(delta)>innerHeight*1.5){
   if(document.startViewTransition)document.startViewTransition(place)
   else{place();el.animate([{opacity:.3},{opacity:1}],220)}
   return
  }
  const start=performance.now()
  function step(t){
   const x=Math.min(1,Math.max(0,(t-start)/360))
   reader.scrollTop=from+delta*x*x*(3-2*x)
   if(x<1)scrollFrame=requestAnimationFrame(step)
   else place()
  }
  scrollFrame=requestAnimationFrame(step)
 }
 const select=()=>{
  if(!scene&&inside)return true
  const key=location.hash.slice(1)
  if(!key)return false
  if(!scene||inside?.dataset.id==='un-packagemanager')mountInstallGuide(root,cards,window.libraryLanguage.isEnglish())
  const target=scene?.getElementById(key)|| (key==='details'&&root.querySelector('#details'))|| (key.startsWith('install-')&&root.querySelector('.installGuide'))
  if(target&&history.state?.scroll==null){
   if(key==='first-use'){
    const section=target.closest('section')
    const space=innerHeight-bar.getBoundingClientRect().bottom-(scene.querySelector('nav')?.offsetHeight||0)
    jump(section.offsetHeight<=space+2?section:target)
    target.tabIndex=-1
    target.focus({preventScroll:true})
    return true
   }
   jump(target)
   if(scene&&history.state?.showProduct){
    const heading=target.querySelector('h2')
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
   }
  }
  return !!target
 }
 if(inside){
  const avatarState={}
  const dn=inside.dataset.id==='un-denoise'
  const content=inside.firstElementChild,other=inside.querySelector('template')
  const templates={[content.dataset.languageBody]:content,[content.dataset.languageBody==='ja'?'en':'ja']:other.content}
  scene=inside.attachShadow({mode:'open'})
  const css=document.createElement('link')
  css.rel='stylesheet'
  css.href='/software/'+inside.dataset.id+'/'+(chaptersEnabled?'style':'maker')+'.css'
  const style=document.createElement('style')
  style.textContent=chaptersEnabled?`:host{display:block;--gold:#ffd593;--ice:#89e6eb;--nav:calc(var(--cap) + 54px);background:#080e20;color:#fdf2de;font:16px/1.75 "Yu Gothic UI",sans-serif}nav{z-index:1}#top{min-height:calc(100svh - var(--nav) - 117px)}@media(min-width:801px){#top{padding-block:40px}}`:
  ':host{display:block;background:#15162a;color:#f7ecdf;font:16px/1.9 system-ui,sans-serif}'
  if(chaptersEnabled)style.textContent+=`
   main.unm .photo img{height:auto}
   main.unc .spread .prints{width:100%}
   main nav{background:#11152b;isolation:isolate;z-index:4}
   main :is(#get,#start) .installActions{gap:10px;margin:16px 0 8px;flex-wrap:wrap}
   main .installActions a{padding:10px 16px;line-height:1.45;min-height:44px}
   main #first-use:focus{outline:1px solid #f6d08c99;outline-offset:5px;border-radius:5px;background-color:#f6d08c0a}
   .installBenefit{font-size:15px;line-height:1.55;color:#ffdfa5;text-wrap:balance;margin-top:10px}
   .linkHint{font-size:14px;line-height:1.55;color:#ded9ed;text-wrap:pretty;margin-bottom:12px}
   @media(min-width:801px){
    main #top{padding-block:10px;min-height:calc(100svh - var(--nav) - 87px)}
    main.unm #top .watch{font-size:14px}
    .una #dress .copy p{line-height:1.62;margin-block:12px}
    main #top :is(.observatory,.prints){max-width:calc((100svh - 305px)*1.45);justify-self:center;width:100%}
    main :is(#get,#start,#dress,#motion,#signal,#try){padding-block:16px;min-height:calc(100svh - var(--nav) - 54px)}
    .una #motion .move .sky{width:min(100%,max(265px,100svh - 382px))}
    .una #dress .atelier{width:min(100%,max(420px,(100svh - 450px)*1.62))}
    .unm #try{gap:4px;padding-block:9px}
    .unm #try .duo>div{width:min(47%,max(164px,100svh - 586px),39svh)}
    .unm #start figure,.unc #start .prints{max-width:max(350px,(100svh - 485px)*1.58);margin-inline:auto}
    main.unm #try .fine{margin-block:0}
    main #start :is(ol,p){line-height:1.55;margin-block:10px}
    main #get:has(.kicker) :is(p,h2,ol){margin-block:10px}
    main #get:has(.kicker) li{padding-block:9px}
    main #get:has(.kicker) li:before{top:9px}
   }
   @media(max-width:800px){
    main :is(#get,#start) .installActions a{font-size:14px;padding-inline:12px}
    main :is(#get,#start) .installActions{align-items:stretch}
   }`
  const shell=document.createElement('div')
  scene.append(css,style,shell)
  function render(change){
   const prev=!!change?[...shell.querySelectorAll('section[id]')].find(s=>s.getBoundingClientRect().bottom>bar.getBoundingClientRect().bottom+75):null
   const y=prev?.getBoundingClientRect().top
   dispose?.abort()
   dispose=new AbortController()
   const lang=window.libraryLanguage.isEnglish()?'en':'ja'
   shell.lang=lang
   shell.replaceChildren(templates[lang].cloneNode(true))
   const token=dispose.signal
   if(chaptersEnabled)chapterNav(scene,reader,token,bar)
   if(inside.dataset.id==='un-vrc-perfectsync'){
    const faces=scene.querySelectorAll('.portraits figure'), buttons=scene.querySelectorAll('[data-face]')
    function choose(i){
     avatarState.face=i
     faces.forEach((f,k)=>f.hidden=i!==k)
     buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
    }
    choose(avatarState.face??0)
    const demo=scene.querySelector('.blinkDemo'),slider=demo.querySelector('input')
    slider.value=avatarState.blink??0
    slider.oninput=()=>{
     const k=avatarState.blink=slider.valueAsNumber
     const lid='M30 52 Q84 '+(7+90*k)+' 138 52'
     demo.querySelector('#lid1 path').setAttribute('d',lid+' Q84 97 30 52Z')
     demo.querySelectorAll('.lashes')[1].setAttribute('d',lid)
     demo.querySelector('output').value=k.toFixed(2)
    }
    slider.oninput()
    buttons.forEach((b,i)=>b.onclick=()=>choose(i))
    const dialog=scene.querySelector('dialog'), large=dialog.querySelector('img')
    for(const b of scene.querySelectorAll('.zoom'))b.onclick=()=>{
     const img=b.querySelector('img')
     large.src=img.src;large.alt=img.alt
     dialog.showModal()
    }
    dialog.onclick=()=>dialog.close()
    token.addEventListener('abort',()=>dialog.close(),{once:true})
   }
   if(inside.dataset.id==='un-avatar'){
    wardrobeDemo(scene,token,lang==='en')
    const modal=scene.querySelector('dialog')
    for(const figure of scene.querySelectorAll('.screen')){
     const img=figure.querySelector('img')
     for(const b of figure.querySelectorAll('[data-file]'))b.onclick=()=>{
      for(const other of b.parentElement.children)other.setAttribute('aria-pressed',String(other===b))
      img.src=b.dataset.file;img.alt=b.textContent
     }
     figure.querySelector('.zoom').onclick=()=>{
      const large=modal.querySelector('img')
      large.src=img.src;large.alt=img.alt
      modal.showModal()
     }
    }
    modal.onclick=()=>modal.close()
    token.addEventListener('abort',()=>modal.close(),{once:true})
    import('/software/un-avatar/puppet.js').then(m=>{if(!token.aborted)m.mount(scene,token,avatarState)}).catch(e=>{
     if(token.aborted)return
     console.warn('Avatar stage unavailable',e)
     const note=document.createElement('div')
     note.className='staticNote'
     note.textContent=lang==='en'?'3D unavailable · Still preview':'3Dを利用できないため静止画で展示中'
     for(const stage of scene.querySelectorAll('.stage'))stage.append(note.cloneNode(true))
    })
   }
   if(inside.dataset.id==='un-virtual-eye-tracker')import('/software/un-virtual-eye-tracker/drive.js').then(m=>{if(!token.aborted)m.mount(scene,token,avatarState)})
   if(inside.dataset.id==='un-motion')import('/software/un-motion/motion.js').then(m=>{if(!token.aborted)m.mount(scene,token)})
   if(inside.dataset.id==='un-packagemanager')import('/software/un-packagemanager/demo.js').then(m=>{if(!token.aborted)m.mount(scene,token,avatarState)})
   if(inside.dataset.id==='un-agent-link')import('/software/un-agent-link/demo.js').then(m=>{if(!token.aborted)m.mount(scene,token,avatarState)})
   if(inside.dataset.id==='un-connect')import('/software/un-connect/connect.js').then(m=>{if(!token.aborted)m.mount(scene,token,reader)})
   if(dn)import('/software/un-denoise/light.js').then(m=>{if(!token.aborted)m.mount(scene,reader,token,bar)})
   if(prev){
    const anchor=scene.getElementById(prev.id)
    if(anchor){
     const align=()=>{
      if(!token.aborted)reader.scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'})
     }
     align()
     requestAnimationFrame(align)
    }
   }
  }
  ready=new Promise((resolve,reject)=>{
   css.addEventListener('load',resolve,{once:true})
   css.addEventListener('error',()=>reject(Error('Missing '+css.href)),{once:true})
  })
  css.onload=()=>{
   if(signal.aborted)return
   if(history.state?.scroll!=null)reader.scrollTop=history.state.scroll
   else select()
  }
  render(false)
  window.addEventListener('librarylanguage',()=>{path=location.pathname;render(true)},{signal})
 }
 function record(){
  if(!inside||!scene)return
  const edge=bar.getBoundingClientRect().bottom+innerHeight*.3
  const section=[...scene.querySelectorAll('section[id]')].findLast(s=>s.getBoundingClientRect().top<=edge)
  visits.set(inside.dataset.id,section&&section.id!=='top'?'#'+section.id:'')
 }
 root.addEventListener('click',e=>{
  const a=e.composedPath().find(n=>n.tagName==='A')
  if(!a||a.hasAttribute("download")||a.protocol!==location.protocol||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||a.origin!==location.origin||a.target==='_blank')return
  if(!a.closest('.concourse,.bays,.exStage,.installGuide')&&a.getRootNode()!==scene)return
  if(a.pathname.includes('/terms/'))return
  e.preventDefault()
  record()
  const next=a.pathname.split('/')[2]
  const hash=a.hash||(next!==path.split('/')[2]?visits.get(next)||'':'')
  scene?.dispatchEvent(new Event('leavechapter'))
  deliberate=!!scene&&a.pathname===path
  if(a.pathname===path&&hash===location.hash){if(!hash){reader.scrollTop=0;return}if(select())return}
  go(a.pathname+hash,{showProduct:!!hash})
 },{signal})
 signal.addEventListener('abort',()=>{dispose?.abort();resize.disconnect()},{once:true})
 return {ready,special:!!inside,select,snapshot(){record();return {featured}}}
}

function chapterNav(root,reader,signal,bar){
const $=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
const nav=$('nav'),links=all('nav a'),chapters=links.map(a=>$(a.hash))
const english=root.querySelector('[lang]').lang==='en'
const names=[english?'Overview':'表紙',...links.map(a=>a.textContent)]
const parts=[$('#top'),...chapters]
const rail=document.createElement('div')
rail.className='chapterRail'
rail.setAttribute('role','navigation')
rail.ariaLabel=english?'Adjacent sections':'前後の章'
rail.innerHTML='<a>↑</a><small></small><a>↓</a>'
root.querySelector('main').append(rail)
function point(a,i,down){
 const label=(english?(down?'Next · ':'Previous · '):(down?'次の章　':'前の章　'))+names[i]
 if(parts[i]){
  a.href='#'+parts[i].id
  a.title=a.ariaLabel=label
  a.removeAttribute('aria-disabled')
 }else{
  a.removeAttribute('href');a.removeAttribute('title');a.removeAttribute('aria-label')
  a.setAttribute('aria-disabled','true')
 }
}
parts.forEach((section,i)=>{
 const line=document.createElement('div')
 line.className='chapterFoot'
 for(const j of [i-1,i+1]){
  if(!parts[j])continue
  const a=document.createElement('a')
  point(a,j,j>i)
  a.textContent=j>i?names[j]+'　↓':'↑　'+names[j]
  line.append(a)
 }
 section.append(line)
})
let current
function update(){
 const edge=Math.max(innerHeight*.45,bar.getBoundingClientRect().bottom+nav.offsetHeight+5)
 const i=chapters.findLastIndex(s=>s.getBoundingClientRect().top<edge)
 if(i===current)return
 current=i
 point(rail.firstElementChild,i,false)
 point(rail.lastElementChild,i+2,true)
 rail.querySelector('small').textContent=String(i+1).padStart(2,'0')
 for(const a of links)a.removeAttribute('aria-current')
 if(i>=0){
 const a=links[i];a.setAttribute('aria-current','location')
 nav.scrollLeft=a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2
 }
}
reader.addEventListener('scroll',update,{passive:true,signal})
window.addEventListener('resize',update,{signal});update()

}
