// A continuous panorama, cropped by the cab window. No game assets.
export function pass(){
 const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const stars=series(126,i=>'<circle cx="'+(i*311%1600)+'" cy="'+(i*i*73%246)+'" r="'+(.5+i%4*.36)+'" fill="#fff5d7" opacity="'+(.3+i%5*.14)+'"/>')
 const pines=series(108,i=>'<use href="#fir" transform="translate('+(i*197%1600)+' 353) scale('+(.3+Math.abs(i*197%1600-800)/800*(1+i%7*.21))+')"/>')
 const ticks=series(33,i=>'<path transform="rotate('+(i*7-112)+')" d="M0 -80v'+(i%4?6:14)+'" stroke="'+(i>26?'#ff854d':'#f7e0be')+'" stroke-width="2"/>')
 return `<svg class="road" viewBox="0 0 900 640" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="twilight" x2="0" y2="1"><stop stop-color="#07112d"/><stop offset=".43" stop-color="#45477c"/><stop offset=".65" stop-color="#bb7087"/><stop offset=".83" stop-color="#ffc077"/><stop offset="1" stop-color="#522f60"/></linearGradient>
 <linearGradient id="asphalt" x2="0" y2="1"><stop stop-color="#b47b87"/><stop offset=".34" stop-color="#524766"/><stop offset="1" stop-color="#12182c"/></linearGradient>
 <linearGradient id="rim"><stop stop-color="#725266"/><stop offset=".6" stop-color="#202337"/><stop offset="1" stop-color="#ffbd80"/></linearGradient>
 <radialGradient id="sunset"><stop stop-color="#ffeab5" stop-opacity=".69"/><stop offset="1" stop-color="#ff9480" stop-opacity="0"/></radialGradient>
 <path id="fir" fill="#151c36" d="M0 0h-16l10 -23h-7l9 -23h-5L0 -87 9 -46H4l9 23H6L16 0Z"/>
 <g id="dial"><circle r="92" stroke="url(#rim)" stroke-width="5" fill="#0b1024"/>${ticks}<path d="M-64 -28A70 70 0 0 1 55 -44" fill="none" stroke="#6df2de" stroke-width="4"/><path d="M-4 4L0 -66L4 4Z" fill="#ffa879" transform="rotate(32)"/><circle r="8" fill="#ffe1a1"/></g>
 <clipPath id="glass"><rect x="-71" y="-132" width="142" height="264" rx="27"/></clipPath>
 <g id="mirror">
 <path d="M-84 -106h-57v252h110" fill="none" stroke="#070e1c" stroke-width="24"/>
 <rect x="-82" y="-143" width="164" height="287" rx="36" fill="#10172a" stroke="url(#rim)" stroke-width="4"/>
 <g clip-path="url(#glass)"><rect x="-71" y="-132" width="142" height="225" fill="url(#twilight)"/>
 <path fill="#373457" d="M-80 5L-40 -25 -19 -8 8 -47 65 -13 77 61 -80 61Z"/><path fill="#0e182d" d="M-80 12L80 -14V150H-80Z"/>
 <path fill="#56465b" d="M-8 7L85 98V145H-70L-17 7Z"/><path d="M-16 10L-61 145M-10 10L90 139" stroke="#ffce91" stroke-width="3"/>
 <path d="M-72 -140L-29 -38 -38 146H-76" fill="#223550" stroke="#adbec9" stroke-width="2"/>
 <path d="M-16 60l4 -18h36l7 17v13h-47Z" fill="#172442"/><path d="M-11 54l3 -9h28l4 9" fill="#6783a4"/>
 <ellipse cx="5" cy="65" rx="45" ry="21" fill="url(#sunset)"/><path d="M-14 62h10m21 0h10" stroke="#fffbd1" stroke-width="6"/></g></g>
 </defs>
 <g class="pan" transform="translate(-350)">
 <rect width="1600" height="420" fill="url(#twilight)"/>${stars}
 <circle cx="888" cy="225" r="155" fill="url(#sunset)"/><circle cx="888" cy="225" r="48" fill="#fff6ce"/>
 <path fill="#875779" d="M0 155L270 266 460 211 550 242 660 178 780 264 832 233 927 254 1004 206 1090 236 1210 163 1400 246 1600 180V390H0Z"/>
 <path fill="#fac1a3" d="M590 219L660 178 715 218 668 199 646 210 655 194ZM1170 187L1210 163 1300 203 1230 185 1215 194 1203 179Z"/>
 <path fill="#333254" d="M0 288L390 201 480 263 550 248 728 309 810 290 891 319 1090 241 1200 271 1370 202 1600 315V370H0Z"/>
 ${pines}<rect y="349" width="1600" height="300" fill="#172039"/>
 <path d="M750 342H836L1390 615H143Z" fill="url(#asphalt)"/>
 <path d="M750 344L285 570M835 344L1300 570" stroke="#ffc47b" stroke-width="6"/>
 <path d="M790 348L773 558" stroke="#ffecd4" stroke-width="6" stroke-dasharray="6 9 12 17 23 32 42 54"/>
 <path d="M404 440L700 352M1180 440L875 352" stroke="#e88d79" stroke-width="5"/>
 <path d="M0 0H1600V143Q1000 4 0 106ZM279 0L442 505H387L198 0ZM1321 0L1158 505H1213L1402 0Z" fill="#080e1f"/>
 <path d="M0 394Q780 495 1600 394V650H0Z" fill="#10172b" stroke="url(#rim)" stroke-width="6"/>
 <use href="#mirror" transform="translate(264 271)"/><use href="#mirror" transform="translate(1336 271) scale(-1 1)"/>
 <path d="M541 600Q542 449 620 430Q800 395 980 430Q1058 449 1059 600" fill="#080e1e" stroke="url(#rim)" stroke-width="6"/>
 <use href="#dial" x="682" y="552"/><use href="#dial" x="918" y="552"/>
 <text x="800" y="551" fill="#9ee7de" font-family="monospace" font-size="40" text-anchor="middle">80</text>
 <text x="800" y="578" fill="#fff1d2" font-family="monospace" font-size="17" text-anchor="middle">km/h</text>
 <circle cx="800" cy="744" r="270" fill="none" stroke="#060b17" stroke-width="42"/>
 <circle cx="800" cy="744" r="290" fill="none" stroke="url(#rim)" stroke-width="3"/>
 </g><circle class="eye" cx="450" cy="302" r="14" stroke="#83d5ff" stroke-width="3" fill="#88deff33"/></svg>`
}
