// Only the viewer's explicit action loads a remote player.
function player(url){
 const id=url.pathname.split('/').pop()
 if(url.hostname==='clips.twitch.tv'||url.hostname==='www.twitch.tv'){
  const clip=url.hostname==='clips.twitch.tv'
  const src=new URL(clip?'https://clips.twitch.tv/embed':'https://player.twitch.tv/')
  src.searchParams.set(clip?'clip':'video',clip?id:'v'+id)
  src.searchParams.set('parent',location.hostname)
  src.searchParams.set('autoplay','true')
  return {src,provider:'Twitch',width:400,height:300}
 }
 const list=url.searchParams.get('list')
 const src=new URL('https://www.youtube-nocookie.com/embed/'+(list?'videoseries':url.searchParams.get('v')||id))
 if(list)src.searchParams.set('list',list)
 src.searchParams.set('autoplay','1')
 return {src,provider:'YouTube',width:200,height:200}
}

function showMovie(link,signal){
 const dialog=document.createElement('dialog')
 dialog.id='screening'
 dialog.className='lyricTheatre'
 dialog.setAttribute('aria-labelledby','screenTitle')
 dialog.innerHTML='<div><strong id="screenTitle"></strong><button autofocus>閉じる　×</button></div><video controls playsinline preload="none"></video><p role="status" hidden>映像を読み込めませんでした。閉じてもう一度お試しください。</p>'
 const video=dialog.querySelector('video')
 const title=link.querySelector('strong').textContent
 dialog.querySelector('strong').textContent=title+'　 /　 Lyric MV'
 video.ariaLabel=title
 video.poster=link.querySelector('img').src
 const source=document.createElement('source')
 source.type='video/mp4'
 source.src=link.href
 const fail=()=>{dialog.querySelector('p').hidden=false}
 source.onerror=video.onerror=fail
 const close=()=>dialog.close()
 signal.addEventListener('abort',close,{once:true})
 dialog.querySelector('button').onclick=close
 dialog.onclose=()=>{
  signal.removeEventListener('abort',close)
  video.pause()
  source.remove()
  video.load()
  dialog.remove()
  if(link.isConnected)link.focus({preventScroll:true})
 }
 dialog.onkeydown=e=>e.stopPropagation()
 document.body.append(dialog)
 dialog.showModal()
 window.atriumSite.deck.quietForScreen()
 video.append(source)
 video.play().catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')fail()})
}
export function screenings(root,signal){
 root.addEventListener('click',event=>{
  const link=event.target.closest('a[data-screen],a[data-movie]')
  if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  if(link.dataset.movie)return showMovie(link,signal)
  const {src,provider,width,height}=player(new URL(link.href))
  const dialog=document.createElement('dialog')
  dialog.id='screening'
  dialog.setAttribute('aria-labelledby','screenTitle')
  dialog.innerHTML='<div><strong id="screenTitle"></strong><button autofocus>閉じる　×</button></div><div class="screen"></div><a target="_blank" rel="noopener"></a>'
  const screen=dialog.querySelector('.screen')
  dialog.querySelector('strong').textContent=link.dataset.screen
  const original=dialog.querySelector('a')
  original.href=link.href
  original.textContent=provider+' で開く　↗'
  const frame=document.createElement('iframe')
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
  frame.allowFullscreen=true
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.title=provider+'　'+link.dataset.screen
  const close=()=>{frame.remove();dialog.close()}
  dialog.oncancel=()=>frame.remove()
  function fit(){
   const fits=screen.clientWidth>=width&&screen.clientHeight>=height
   if(!fits){
    screen.textContent=provider+' の再生には '+width+' × '+height+' px 以上の表示領域が必要です。画面を横向きにするか、下のリンクからご覧ください。'
   }else if(!frame.isConnected){
    window.atriumSite?.deck?.quietForScreen()
    frame.src=src.href
    screen.replaceChildren(frame)
   }
  }
  dialog.querySelector('button').onclick=close
  const observer=new ResizeObserver(fit)
  dialog.onclose=()=>{
   observer.disconnect()
   signal.removeEventListener('abort',close)
   dialog.remove()
   if(link.isConnected)link.focus({preventScroll:true})
  }
  signal.addEventListener('abort',close,{once:true})
  document.body.append(dialog)
  dialog.showModal()
  fit()
  observer.observe(screen)
 },{signal})
}
