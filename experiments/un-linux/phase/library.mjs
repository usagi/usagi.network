import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'

const rooms={'/library/':'蔵書','/essay/':'随筆集','/technical/':'技術書架','/research/':'研究書架'}
export function shelfNav(current){
 return '<nav class="shelfNav" aria-label="書棚">'+Object.entries(rooms).map(([path,name])=>
  `<a href="${path}"${path===current?' aria-current="page"':''}>${name}</a>`).join('')+'</nav>'
}
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
function engrave(out,points){
 const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-225 -225 450 450" fill="none" stroke="currentColor">
 <circle r="213"/><circle r="208"/><circle r="187"/>
 ${repeat(120,i=>`<path transform="rotate(${i*3})" d="M0 -207v${i%10===0?19:i%5===0?13:6}"/>`)}
 <path d="M-224 0H224M0 -224V224" opacity=".55"/>${body}</svg>`
 const diagram=svg(`<g stroke="#78d6e4"><circle r="175" stroke-dasharray="2 6"/><circle cx="102" r="73"/><path d="M0 0H169" stroke-width="2"/></g>
 <polygon points="${points.map(p=>p.join(',')).join(' ')}" stroke-width="2.2"/><circle cx="169" r="6" fill="#fff3ba"/>`)
 writeFileSync(out+'/orbits.svg',diagram.replace('currentColor','#f6d38a'))
 const seal=svg(`<g transform="rotate(-24)">${repeat(19,i=>`<ellipse rx="177" ry="${6+9*i}"/>`)}
 ${repeat(14,i=>`<ellipse ry="177" rx="${9+12*i}"/>`)}
 <circle r="177" stroke-width="3"/><circle r="53" fill="#f9edd3"/><path fill="#635034" d="M0 -52Q5 -5 52 0Q5 5 0 52Q-5 5 -52 0Q-5 -5 0 -52"/></g>`)
 writeFileSync(out+'/imprint.svg',seal.replace('currentColor','#64513d'))
}
export function collections(out,essays,chapters){
 copyFileSync('phase/library.css',out+'/library.css')
 const {samples}=JSON.parse(readFileSync(out+'/music-box/notes/scores.json'))
 engrave(out,samples.original.points)
 const count=(essays.match(/class="row"/g)||[]).length
 const notes='/music-box/notes/'
 const title='なぜ、星は歌わないのか。'
 const tech=`<div class="shelfJacket blueprint" aria-hidden="true"><small>U.N.　／　TECH.　01</small><b>なぜ、星は<br>歌わないのか。</b><img src="/orbits.svg" alt=""><small>120 : 50　 ✦　 Usagi</small></div>`
 const folio=`<div class="shelfJacket vellum" aria-hidden="true"><small>USAGI.NETWORK</small><b>研究書架</b><i>Research Papers</i><img src="/imprint.svg" alt=""><small>EX　LIBRIS</small></div>`
 const essayCover=`<div class="shelfJacket cloth" aria-hidden="true"><b>うさぎが愛した<br>疎結合性<br>ポリフォニー</b></div>`
 const bay=(url,book,number,caption)=>`<a class="bay" href="${url}">${book}<div class="sill"></div><h2>${rooms[url]}<small>${number}</small></h2><p>${caption}　→</p></a>`
 const hub=`<div class="stacks gallery"><div class="exlibris">Usagi　 ✦　 蔵書</div><h1>Library</h1>
 <div class="bays">${bay('/essay/',essayCover,count+'篇','随筆を読む')}${bay('/technical/',tech,'1冊','音と数式をたどる')}${bay('/research/',folio,'0篇','閲覧机を見る')}</div></div>`
 const index=Object.entries(chapters).map(([id,name],i)=>`<a href="${notes}#${id}"><small>${i===3?'間奏':'0'+(i<3?i+1:i)}</small>${name}</a>`).join('')
 const engineering=`<div class="stacks plan"><div class="layout"><a class="easel" href="${notes}" aria-label="${title}を開く">${tech}</a>
 <div class="specimen"><div class="exlibris">技術書架　／　第一冊</div><h1>${title}</h1>
 <p>歯車と星の動きを、どう旋律に変えるか。<br>「星を綴る機械」の試行錯誤を、音を聴き比べながらたどる。</p>
 <a class="openStudy" href="${notes}">扉を開く　→</a><span class="holdStudy">書庫の演奏を休止して開きます</span>
 <div class="studyIndex">${index}</div><a class="useKey" href="/colophon/#writing">本文・図・音例の利用について　→</a></div></div></div>`
 const research=`<div class="stacks researchDesk"><div class="register">
 <div class="seal"><div>USAGI.NETWORK</div><img src="/imprint.svg" alt=""><i>Ex Libris　·　Dr.USAGI</i></div>
 <div class="leaf"><div class="exlibris">研究書架　　／　　収蔵目録</div><h1>Research<br>Papers</h1>
 <p>現在、収蔵している論文はありません。</p><hr><p>歯車と多重連星の数理に興味のある方へ。自動作曲の実験は、技術書架で音とともにお読みいただけます。</p>
 <a href="/technical/">技術書架へ　→</a></div></div></div>`
 return {
  '/library/':{title:'蔵書',description:'Usagi の随筆集、技術書架、研究書架。',body:hub},
  '/technical/':{title:'技術書架',description:title+' 星を綴る機械の研究ノート。',body:engineering},
  '/research/':{title:'研究書架',description:'Dr.USAGI の研究論文の収蔵目録。',body:research}
 }
}
