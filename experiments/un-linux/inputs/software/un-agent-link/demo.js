export function mount(root,signal,state){
 const all=s=>[...root.querySelectorAll(s)]
 const modal=root.querySelector('dialog')
 const reveal=(nodes,index)=>nodes.forEach((node,i)=>node.hidden=i!==index)
 const field=root.querySelector('.field'),people=all('.specialist'),wires=all('.wire'),letters=all('.letters>div')
 const height=field.querySelector('input'),hare=field.querySelector('.hare')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let flight
 function draw(jump){
  const h=state.height=height.valueAsNumber
  field.querySelector('.jump').setAttribute('d',`M24 156Q100 ${156-2*h} 176 156`)
  const pose=t=>`translate(${24+152*t}px,${156-4*h*t*(1-t)-18*Math.pow(2*t-1,4)}px) rotate(${(t-.5)*58}deg) scale(.54) translate(-100px,-100px)`
  flight?.cancel()
  hare.style.transform=pose(.5)
  if(jump&&!reduced.matches){
   flight=hare.animate(Array.from({length:41},(_,i)=>({transform:pose(i/40)})),{duration:1100,fill:"forwards"})
  }
 }
 height.value=state.height??62
 height.oninput=()=>draw(false)
 height.onchange=()=>draw(true)
 function pick(i){
  state.step=i
  field.dataset.stage=i
  reveal(letters,i)
  const {from,peer}=letters[i].dataset
  people.forEach((button,k)=>{
   button.setAttribute('aria-pressed',String(k===Number(from)))
   button.classList.toggle('recipient',k===Number(peer))
  })
  wires.forEach((wire,k)=>wire.classList.toggle('lit',k===i))
  field.querySelector('output').value=i+1
  field.querySelector('.prior').disabled=i===0
  field.querySelector('.height').hidden=i<4
  reveal(all('.next span'),Number(i===letters.length-1))
  draw(i>=4)
 }
 people.forEach((button,k)=>button.onclick=()=>{
  let i=letters.findIndex((row,j)=>j>state.step&&Number(row.dataset.from)===k)
  if(i<0)i=letters.findIndex(row=>Number(row.dataset.from)===k)
  pick(i)
 })
 field.querySelector('.prior').onclick=()=>pick(state.step-1)
 field.querySelector('.next').onclick=()=>pick((state.step+1)%letters.length)
 pick(state.step??0)
 function cycle(selector,key){
  const scene=root.querySelector(selector)
  const labels=all(selector+' figcaption span'),actions=all(selector+' button span')
  function update(step){
   state[key]=step
   if(selector==='.team')scene.dataset.live=labels.length-step
   else scene.dataset.step=step
   reveal(labels,step)
   reveal(actions,step)
  }
  scene.querySelector('button').onclick=()=>update((state[key]+1)%labels.length)
  update(state[key]??0)
 }
 cycle('.team','teamStep')
 cycle('.relay','linkStep')
 root.querySelector('.monitor').onclick=()=>modal.showModal()
 modal.onclick=()=>modal.close()
 signal.addEventListener('abort',()=>{modal.close()},{once:true})
}
