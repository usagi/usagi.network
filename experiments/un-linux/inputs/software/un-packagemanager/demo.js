export function mount(root,signal,state){
 const tiles=[...root.querySelectorAll('.app')]
 const labels=[...root.querySelectorAll('.status span')]
 const trails=root.querySelectorAll('.trail')
 const run=root.querySelector('.try')
 let timer
 function show(n){
  const busy=n>0&&n<=tiles.length
  tiles.forEach((el,i)=>{
   trails[i].classList.toggle('flow',i+1===n)
   el.classList.toggle('working',i+1===n)
   el.classList.toggle('done',i+1<n)
  })
  labels.forEach((el,i)=>el.hidden=i!==n)
  run.setAttribute('aria-disabled',String(busy))
  run.firstElementChild.hidden=n===labels.length-1
  run.lastElementChild.hidden=!run.firstElementChild.hidden
  state.demoEnd=run.firstElementChild.hidden
  if(busy)timer=setTimeout(()=>show(n+1),950)
 }
 show(state.demoEnd?labels.length-1:0)
 run.onclick=()=>{if(run.getAttribute('aria-disabled')!=='true')show(1)}
 const video=root.querySelector('video')
 const views=[...root.querySelectorAll('.views button')]
 const frames=[...root.querySelectorAll('.frames>div')]
 function select(idx){
  video.pause()
  state.viewIndex=idx
  views.forEach((b,i)=>b.setAttribute('aria-pressed',String(idx===i)))
  frames.forEach((frame,i)=>frame.hidden=i!==idx)
 }
 views.forEach((b,i)=>b.onclick=()=>select(i))
 select(state.viewIndex??0)
 const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)video.pause()})
 observer.observe(video)
 signal.addEventListener('abort',()=>{observer.disconnect();video.pause()},{once:true})
 const modal=root.querySelector('dialog'),scale=modal.querySelector('.scale'),pan=modal.querySelector('.pan')
 function zoom(on){
  scale.setAttribute('aria-pressed',String(on))
  pan.classList.toggle('actual',on)
  pan.scrollTo(0,0)
 }
 scale.onclick=()=>zoom(!pan.classList.contains('actual'))
 for(const b of root.querySelectorAll('.screen'))b.onclick=()=>{
  const img=modal.querySelector('img')
  img.src=b.firstElementChild.src
  img.alt=b.firstElementChild.alt
  modal.showModal()
  zoom(false)
 }
 modal.querySelector('.close').onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal)modal.close()}
 signal.addEventListener('abort',()=>{clearTimeout(timer);modal.close()},{once:true})
}
