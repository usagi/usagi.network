export function mount(root,signal){
 const all=selector=>[...root.querySelectorAll(selector)]
 const shots=all('.shot'),dialog=root.querySelector('dialog'),image=dialog.querySelector('img')
 let index=0
 function show(i){
  index=(i+shots.length)%shots.length
  const img=shots[index].querySelector('img')
  image.src=img.src;image.alt=img.alt
  dialog.ariaLabel=img.alt
  dialog.querySelector('footer span').textContent=(index+1)+' / '+shots.length+'　'+img.alt
 }
 shots.forEach((btn,i)=>btn.onclick=()=>{show(i);dialog.showModal()})
 dialog.onclick=e=>{
  const step=e.target.closest('[data-step]')
  if(step)show(index+Number(step.dataset.step))
  else if(!e.target.closest('footer'))dialog.close()
 }
 dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();e.stopPropagation();show(index+(e.key==='ArrowLeft'?-1:1))
  }
 }
 signal.addEventListener('abort',()=>dialog.close(),{once:true})
 const scenes=all('.scene'),buttons=all('[data-choice]')
 root.querySelector('.triggers').hidden=false
 buttons.forEach((btn,i)=>btn.onclick=()=>{
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  scenes.forEach((s,j)=>s.hidden=i!==j)
  const scene=scenes[i]
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  scene.querySelector('.pulse').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:950})
  const actor=scene.querySelector(i===1?'.rin':'.mochi')
  if(i===1)actor.animate([{transform:'translateY(0)'},{transform:'translateY(-10px)'},{transform:'translateY(0)'}],{delay:650,duration:470})
  scene.querySelector('.broadcast div').animate([{opacity:.25},{opacity:1}],{duration:350,delay:580,fill:'backwards'})
  scene.querySelectorAll('.node i').forEach((n,k)=>n.animate([{transform:'scale(1)'},{transform:'scale(1.7)',color:'#fff'},{transform:'scale(1)'}],{delay:140+310*k,duration:410}))
 })
}
