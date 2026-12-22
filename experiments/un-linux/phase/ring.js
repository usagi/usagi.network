// A fixed east-west spindle carries two engraved faces. Only the ring
// changes orientation; the gear train, observation axis and clock stay put.
window.atriumSite.setRing=(()=>{
 const ticks=Array.from({length:72},(_,i)=>{
  const a=i*5
  if(i%18===0||a>=17&&a<=73)return ''
  return '<path transform="rotate('+a+')" d="M193 0h'+(i%3?3:7)+'"/>'
 }).join('')
 const plaque=(x,y,word,w=38)=>`<g class="${word.startsWith('+')?'axisMark':'degreeMark'}" transform="translate(${x} ${y})">
  <path d="M-${w/2+5} 0 l5 -9 h${w} l5 9 -5 9 h-${w}Z" fill="#17122c" stroke="#d2a169"/>
  <text y="5">${word.split(' · ')[0]}${word.startsWith('+')?'<tspan> · '+word.split(' · ')[1]+'</tspan>':''}</text></g>`
 function face(d){
  const id=d>0?'sunBrass':'starBrass'
  return `<svg class="ringFace" viewBox="-245 -245 490 490">
   <defs><linearGradient id="${id}" x2="38%" y2="100%">
   <stop stop-color="#a86a3a"/><stop offset=".24" stop-color="#fff2bd"/>
   <stop offset=".48" stop-color="#c1844e"/><stop offset=".8" stop-color="#ffe6a5"/><stop offset="1" stop-color="#955137"/></linearGradient></defs>
   <g transform="scale(1 ${d})" fill="none" stroke="url(#${id})">
    <circle r="197" stroke="#100d26" stroke-width="12"/>
    <circle r="203" stroke-width="2"/><circle r="191" stroke-width="1.6"/>
    <g stroke="#e3b478" stroke-width="1.3">${ticks}</g>
    <path class="direction" d="M190 51A197 197 0 0 1 59 188" stroke="#ffdf8f" stroke-width="3.2"/>
    <path fill="#ffe1a0" stroke="none" d="M42 193 65 179 60 188 69 193Z"/>
    <path class="glint" pathLength="100" d="M190 51A197 197 0 0 1 59 188" stroke="#fff7c9" stroke-width="3"/>
   </g>
   ${plaque(0,197*d,'+Y · 90°',62)}
   ${plaque(0,-197*d,'270°')}
   ${plaque(-194,0,'180°')}
  </svg>`
 }
 function mount(){
  const cap=x=>`<g transform="translate(${x} 0)">
   <circle r="9" stroke="#f6cb7b" fill="#3f2736"/><circle r="6" fill="#305178" stroke="#cf955a"/>
   <path d="M0 -6Q0 0 6 0Q0 0 0 6Q0 0 -6 0Q0 0 0 -6" fill="#fff4cd"/></g>`
  dial.insertAdjacentHTML('beforeend',`<span class="coordinate" aria-hidden="true">
   <span class="spindle">${face(1)}${face(-1)}</span>
   <svg viewBox="-245 -245 490 490">${plaque(193,0,'+X · 0°',50)}${cap(225)}${cap(-225)}</svg>
  </span>`)
 }
 return orbit=>{
  if(!dial.querySelector('.coordinate'))mount()
  dial.dataset.system=orbit?'stars':'gears'
  dial.setAttribute('aria-description',orbit?'右が正のX、上が正のY。正の角度は反時計回り。':'右が正のX、下が正のY。正の角度は時計回り。')
 }
})()
