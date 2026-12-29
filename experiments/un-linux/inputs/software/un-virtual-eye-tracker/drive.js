export function mount(scene,signal,state){
 const $=s=>scene.querySelector(s),all=s=>[...scene.querySelectorAll(s)]
 const en=$('main').parentElement.lang==='en'||$('main').closest('[lang]')?.lang==='en'
 const notes=en?['Head left. The left mirror stays in view.','Choose a mirror or glance at the gauges.','Eyes down. The road stays still.','Head right, eyes back to the screen. The mirror stays.']:['首を左へ。目を画面に戻しても左ミラーが見えます。','ミラーや計器を選んで、視点の違いを試してみよう。','目だけを下へ。計器を見ても景色は動きません。','首を右へ。目を画面に戻しても右ミラーが見えます。']
 const poses=all('[data-pose]'),tabs=all('[data-tab]'),shots=all('#tune figure')
 function pose(i){
  state.pose=i
  poses.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
  $('.pan').style.transform='translateX('+[0,-350,-350,-700][i]+'px)'
  $('.eye').style.transform='translate('+[-186,0,0,186][i]+'px,'+(i===2?237:0)+'px)'
  $('.readout').textContent=notes[i]
 }
 function tune(i){
  state.tab=i
  tabs.forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);shots[k].hidden=k!==i})
 }
 pose(state.pose??1);tune(state.tab??0)
 poses.forEach((b,i)=>b.onclick=()=>pose(i))
 tabs.forEach((b,i)=>b.onclick=()=>tune(i))
 const dialog=$('dialog'),pic=$('dialog img')
 for(const b of all('.shot'))b.onclick=()=>{
  pic.src=b.firstElementChild.src;pic.alt=b.firstElementChild.alt
  dialog.showModal()
 }
 dialog.onclick=()=>dialog.close()
 signal.addEventListener('abort',()=>dialog.close(),{once:true})
}
