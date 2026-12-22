import {publishDiary,feedHead} from './feed.mjs'
const feed=!process.argv.includes('--candidate')||process.argv.includes('--final')
import {data} from './catalogue.mjs'
import {plate as still} from './plates.mjs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {formatDate,resolveThumb} from '../../../src/lib/site.js'
const read=name=>data[name]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const byDate=(a,b)=>Date.parse(b.date)-Date.parse(a.date)
const compass='<svg viewBox="0 0 32 32" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor"><circle cx="16" cy="16" r="12"/><path d="M16 0V6M16 26V32M0 16H6M26 16H32M22 9L14 14L10 23L18 18Z"/><path d="M22 9L14 14L18 18Z" fill="currentColor"/></svg>'
const trigger='<button class="atlasKey" title="総目録からすべての部屋へ" aria-haspopup="dialog" aria-controls="directory">'+compass+'総目録</button>'
const places=[
 ['/','書庫','Home'],['/#journal','書庫の日誌','Journal'],
 ['/software/','製作工房','Software','アプリ'],['/music/','音盤室','Music','音楽'],
 ['/artwork/','画廊','Artwork','美術'],['/library/','蔵書','Library','蔵書'],
 ['/stream/','映写室','Stream','配信'],['/about/','執務室','About','人物'],
 ['/dictionary/','辞書','Dictionary'],['/beatsaber/','配布資料','Beat Saber'],
 ['/essay/','随筆集','Essays'],['/technical/','技術書架','Technical'],
 ['/research/','研究書架','Research'],['/music-box/notes/','研究ノート','聴き比べ'],
 ['/#music-box','星を綴る機械','円窓'],['/colophon/','書庫の奥付','Colophon']
]
const studyLink='<a class="studyLink" href="/music-box/notes/"><span>星を綴る機械　／　研究ノート</span><strong>なぜ、星は歌わないのか。</strong><small>音を聴き比べながら読む　→</small></a>'
const sources=(profiles,illustrated=false)=>profiles.map(([href,name,icon])=>{
 const mark=illustrated&&name!=='X'?`<img src="${esc(icon)}" width="20" height="20" loading="lazy" alt="">`:''
 return `<a href="${esc(href)}" target="_blank" rel="noopener">${mark}${esc(name)} ↗</a>`
}).join('')
function atlas(home){
 const ticks=Array.from({length:60},(_,i)=>`<path transform="rotate(${6*i})" d="M0 -108v${i%5?4:11}"/>`).join('')
 const dial=`<svg viewBox="-120 -120 240 240" fill="none" stroke="currentColor" aria-hidden="true">
 <circle r="114"/><circle r="94"/><circle r="90"/>${ticks}
 <g opacity=".58"><ellipse rx="85" ry="34" transform="rotate(-34)"/><ellipse rx="85" ry="34" transform="rotate(34)"/><circle r="61" stroke-dasharray="1 4"/></g>
 <path d="M0 -74Q4 -5 63 0Q5 6 0 74Q-6 4 -63 0Q-5 -5 0 -74Z" fill="#ffd59033"/>
 <g class="needle"><path d="M0 -85L8 0L0 72L-8 0Z" fill="#211931"/><path d="M0 -85L8 0H0Z" fill="currentColor"/><circle r="7" fill="#100d25"/><circle cy="-94" r="3" fill="currentColor"/></g></svg>`
 return `<dialog id="directory" aria-labelledby="atlasTitle"><div class="atlasHead">${compass}<h2 id="atlasTitle">書庫の総目録</h2><button type="button" class="langKey" data-language lang="en" aria-label="View in English">EN</button><button autofocus aria-label="総目録を閉じる">閉じる　×</button></div>
 <div class="atlasBody"><div class="astrolabe">${dial}<span>USAGI ✦ NETWORK</span></div>
 <nav aria-label="各室">${places.map(([href,jp,en])=>`<a href="${href}"><span>${jp}</span><small>${en}</small></a>`).join('')}</nav></div>
 <div class="elsewhere">${sources(home.profiles)}</div></dialog>`
}
async function journal(home,bodies,routes,out){
 const software=read('software').groups.flatMap(g=>g.items).map(i=>({
  version:i.fallbackVersion.replace(/^v/,''),title:i.title+' '+i.fallbackVersion,date:i.fallbackReleaseDate,kind:'製作工房',photo:i.media.screenshot,
  href:'/software/'+i.repo.split('/')[1].toLowerCase()+'/'
 })).sort(byDate)
 const essays=[...bodies['/essay/'].matchAll(/<a class="row" href="([^"]+)"><time>([^<]+)<\/time>/g)].map(([,href,date])=>({
  href,date,kind:'随筆集',title:routes[href].title,photo:href+'cover.png'
 })).sort(byDate)
 assert(essays.length,'Missing essay dates')
 const films=read('stream/twitch-vods').map(v=>({date:v.date,title:v.title,kind:'配信記録',href:'https://www.twitch.tv/videos/'+v.id,note:'Twitch',photo:still(resolveThumb(v.thumbnail_url)),plate:'filmStill'})).sort(byDate)
 const tracks=read('soundcloud-tracks').tracks.map(t=>({date:t.created_at,title:t.title,kind:'公開音源',href:t.permalink_url,note:'SoundCloud',photo:still(t.artwork_url),plate:'soundStill'})).sort((a,b)=>byDate(a,b)||a.title.length-b.title.length)
 const pieces=read('artwork').groups[0].items
 const latest=read('latest-activity').items.slice().sort(byDate)
 if(feed)publishDiary(out,{software,essays,tracks,films,latest})
 const ledger=latest.map(item=>{
  assert(item.url==='/dictionary/'||/^https:\/\/(?:www\.twitch\.tv|github\.com|soundcloud\.com|www\.youtube\.com|clips\.twitch\.tv)\//.test(item.url))
  const source=item.kind==='release'?'GitHub':item.provider==='twitch'?'Twitch':item.provider
  return '<a href="'+esc(item.url)+'" target="_blank" rel="noopener"><time>'+formatDate(item.date)+'</time><span>'+esc(source)+'</span><b>'+esc(item.title)+' ↗</b></a>'
 }).join('')
 // Select within each collection first, even when all recent events are streams.
 const entries=[software,essays,films,tracks].map(items=>items[0]).filter(Boolean).sort(byDate)
 // A small plate for each entry keeps full-size artwork off the Home request path.
 async function plate(source,key,width){
  const path='/journal-'+key+'.webp'
  await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:81}).toFile(out+path)
  return path
 }
 for(const [i,e] of entries.entries()){
  const src=e.photo?.startsWith('/essay/')?'site'+e.photo:
   out+(e.photo||(e.plate==='filmStill'?'/rooms.webp':'/atrium/gramophone.webp'))
  if(e.photo)e.plate=''
  e.photo=await plate(src,i,e.plate==='filmStill'?540:360)
 }
 const art=await plate(out+pieces[0].src,'art',900)
 const entry=e=>{
  assert(Number.isFinite(Date.parse(e.date))&&(Object.hasOwn(bodies,e.href)||e.href.startsWith('https://')),e.href)
  const outside=e.href.startsWith('https://')
  const picture=e.photo?`<img src="${esc(e.photo)}" loading="lazy" alt="">`:''
  return `<a class="dispatch" href="${esc(e.href)}"${outside?' target="_blank" rel="noopener"':''}>
   <div class="imprint ${e.plate||''}">${picture}</div>
   <div><div class="dateline"><time datetime="${e.date}">${formatDate(e.date)}</time><span>${e.kind}</span>${outside?'<em>'+esc(e.note)+'</em>':''}</div>
   <h3>${esc(e.title)} <span aria-hidden="true">${outside?'↗':'→'}</span></h3></div></a>`
 }
 const broadcast=([,name])=>['Twitch','YouTube','SoundCloud'].includes(name)
 const channels=home.profiles.filter(broadcast)
 const community=home.profiles.filter(profile=>!broadcast(profile))
 // The entrance always opens a local work. The journal also covers external activity.
 const work=entries.find(e=>e.href.startsWith('/'))
 const headline=work.href==='/software/cities_heightfield_from_gsi/'&&work.title.endsWith(' v2.0.0')?'地形生成ツールを10年ぶりに更新':work.title
 const notice=`<a class="newWork" href="${esc(work.href)}" title="${esc(work.kind+'　'+work.title)}"><span>✦　${work.kind}</span><time datetime="${work.date}">${formatDate(work.date).slice(5).replace('-','.')}</time><b>${esc(headline)}</b><i aria-hidden="true">→</i></a>`
 const diary=`<div id="journal" tabindex="-1" role="region" aria-labelledby="journalTitle">
 <div class="journalInner"><div class="mast"><div><small>ATRIUM　 /　 JOURNAL</small><h2 id="journalTitle">書庫の日誌</h2></div><i>✦</i>${trigger}</div>
 <nav class="postmarks" aria-label="Dr.USAGI の活動先（外部サイト）"><span>${sources(channels,true)}</span><span>${sources(community,true)}</span></nav>
 <div class="dispatches"><div class="recentRooms" role="group" aria-label="各分野の最新の一件">${entries.map(entry).join('')}</div>
 <a class="frontispiece" href="/artwork/"><img alt="" src="${art}" loading="lazy" width="900" height="900"><span><small>口絵　/　画廊</small>${esc(pieces[0].title)}　→</span></a></div>
 ${studyLink}
 <details class="ledgerBook"><summary>外部の活動記録　直近 ${latest.length} 件</summary>${ledger}</details>
 ${feed?'<details class="subscription"><summary class="journalFeed"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="19" r="1.6" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/></svg>日誌を購読する　<small>Atom</small></summary><p>フィードリーダーに、このURLを登録してください。</p><div><input aria-label="購読用URL" class="feedURL" readonly value="https://usagi.network/atom.xml"><button class="feedCopy" type="button">コピー</button></div><span class="feedStatus" role="status"></span><a class="feedLink" href="/atom.xml" type="application/atom+xml" target="_blank" rel="noopener">フィードを開く ↗</a></details>':''}
 <a class="colophonKey" href="/colophon/">✧　書庫の奥付　<small>謝辞・作品の利用・ライセンス</small></a>
 <a class="up" href="/">✧　書庫の入口へ</a></div></div>`
 return {notice,diary}
}
export async function furnish(html,home,bodies,routes,out){
 if(feed)html=html.replace('</head>',feedHead+'</head>')
 const {notice,diary}=await journal(home,bodies,routes,out)
 const plain='<nav class="plainMap" aria-label="総目録">'+places.filter(([href])=>href!=='/#music-box').map(([href,jp])=>'<a href="'+href+'">'+jp+'</a>').join('')+'</nav>'
 html=html.replace('id="essays" href="/essay/"','id="essays" href="/library/"').replace('</svg>Essay</a>','</svg>Library</a>')
 for(const [,,name,caption] of places){
  if(!caption)continue
  const end=`</svg>${name}</a>`
  assert.ok(html.includes(end),name)
  html=html.replace(end,`</svg><span lang="en">${name}</span><small>${caption}</small></a>`)
 }
 return html.replace('<em>Dr.USAGI</em>','<em>Dr.USAGI<small> の書庫</small></em>')
 .replace('手稿を開く <span>↗</span>','手稿を開く <span>→</span>')
 .replace('<nav aria-label="作品と活動">',notice+'<a class="revisit" id="returnBook" hidden><span>栞から読む</span><b></b></a><a class="revisit" id="returnRoom" hidden><span></span><b></b></a><nav aria-label="作品と活動">')
 .replace('<div id="pages"></div>', '$&'+studyLink)
 .replace('</body>',plain+'</body>').replace('</nav>',`</nav><div class="wayfinding">${trigger}<a href="/#journal">書庫の日誌　↓</a><button type="button" class="langKey" data-language lang="en" aria-label="View in English">EN</button></div>`)
 .replace('<button id="return"',trigger+'<button id="return"')
 .replace('<button id="shelf"','<div class="roomKeys"><button id="shelf"')
 .replace('<button id="otherShelf"',trigger+'<button type="button" class="langKey" data-language lang="en" aria-label="View in English">EN</button></div><button id="otherShelf"')
 .replace('</main>',()=>'</main>'+diary+atlas(home))
 .replace('</head>','<noscript><style>.atlasKey{display:none!important}</style></noscript></head>')
}
