import assert from 'node:assert/strict'

// A pitch contour, not a transcription. Space close attacks slightly apart
// so that the eight note heads remain distinct on a small brass rim.
export function engrave(events){
 const phrase=events.filter(([,voice])=>voice===1).slice(0,8)
 assert.equal(phrase.length,8)
 const notes=phrase.map(([beat,,pitch],i)=>{
  const angle=Math.round(44*(1-i/7-beat/phrase.at(-1)[0]))
  const radius=230-(pitch-69)*3
  return `<use href="#cantusNote" transform="rotate(${angle}) translate(0 ${radius})" style="--note:${i}"/>`
 }).join('')
 const arc=r=>`M${(-.8*r).toFixed(1)} ${(.6*r).toFixed(1)} A${r} ${r} 0 0 0 ${(.8*r).toFixed(1)} ${(.6*r).toFixed(1)}`
 const lines=[214,222,230,238,246].map(r=>`<path d="${arc(r)}"/>`).join('')
 return `<svg class="cantus" aria-hidden="true" viewBox="-260 -260 520 520">
 <defs>
  <linearGradient id="staffGold"><stop stop-color="#f3b660"/><stop offset=".5" stop-color="#ffe2a2"/><stop offset="1" stop-color="#f3b660"/></linearGradient>
  <linearGradient id="staffShade"><stop stop-color="#120c24" stop-opacity=".2"/><stop offset=".18" stop-color="#191126"/><stop offset=".82" stop-color="#191126"/><stop offset="1" stop-color="#120c24" stop-opacity=".2"/></linearGradient>
  <g id="cantusNote" stroke="#24132c" stroke-width="3" paint-order="stroke fill">
   <path d="M6 0v-36h3c1 12 22 14 9 31 3-11-5-14-9-23V0Z"/><ellipse rx="9.5" ry="6.5" transform="rotate(-24)"/>
  </g>
 </defs>
 <g fill="none">
  <path d="${arc(230)}" stroke="url(#staffShade)" stroke-width="42"/>
  <g stroke="url(#staffGold)" stroke-width="1.25">${lines}</g>
  <path d="${arc(251)}" stroke="url(#staffGold)" stroke-width="2"/>
  <path d="M-168 126l-34 26M168 126l34 26" stroke="#ffda8a" stroke-width="3"/>
 </g>
 ${notes}
 </svg>`
}
