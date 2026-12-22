import {guest as buildGuest} from './guest-build.mjs'
import {readFileSync,writeFileSync,existsSync,cpSync} from 'node:fs'
import assert from 'node:assert/strict'
import {data as snapshot} from './catalogue.mjs'
import {dossier} from './dossier.mjs'
import {plate} from './plates.mjs'
import {resolveThumb,formatDate} from '../../../src/lib/site.js'

const read=file=>readFileSync('../../assets/'+file,'utf8')
const data=file=>snapshot[file]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const num=n=>String(n).padStart(2,'0')
const outside=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+label+' ↗</a>'
const catalog=data('artwork')
// Opening frame: Dr.USAGI's first clear of Astronomia.
const openingClip='AbstemiousCreativePorpoiseBloodTrail-vMtz_4xxv5zXf6My'
const sections=[
 ['clips','人気クリップ','Twitch','twitch-clips','https://clips.twitch.tv/'],
 ['vods','配信記録','Twitch','twitch-vods','https://www.twitch.tv/videos/'],
 ['archives','アーカイブ','YouTube','youtube-archives','https://www.youtube.com/watch?v=']
]
function gallery(out){
 let serial=0
 const links=catalog.groups.map(g=>'<a href="#'+g.id+'">'+esc(g.title)+'</a>').join('')
 const walls=catalog.groups.map(group=>{
  const pieces=group.items.map(piece=>{
   assert(existsSync(out+piece.src),piece.src)
   const src=esc(piece.src)+'?v='+encodeURIComponent(catalog.cacheVersion)
   const title=esc(piece.title)
   return `<a class="exhibit" href="${src}" data-piece="${serial}" aria-label="${title} を拡大">
    <img width="480" height="480" src="${src}" alt="${title}" loading="lazy">
    <span><i>${num(++serial)}</i> ${title}</span></a>`
  }).join('')
  return `<section id="${group.id}"><h2>${esc(group.title)} <small>${num(group.items.length)}</small></h2><div class="wall">${pieces}</div></section>`
 }).join('')
 return '<div class="rail">'+links+'</div>'+walls+'<p class="credit">イラストの制作には OpenAI / DALL-E などの生成AIも活用されています。</p>'
}
const directory=items=>items.map(([url,label])=>outside(url,esc(label))).join(' ')
function filmLink(id,title){
 if(process.argv.includes('--streaming')&&id==='hotaru')
  return 'href="https://www.youtube.com/watch?v=DzssUpt3UM0" data-screen="'+title+'　／　YouTube" target="_blank" rel="noopener"'
 return 'href="/films/'+id+'.mp4" data-movie="'+id+'"'
}
function doubleBill(movies){
 return `<div class="doubleBill" id="films">
 <div class="billTitle"><span>USAGI.NETWORK　 /　 LYRIC FILMS</span><h2>${movies.length===1?'特別上映':'二本立て'}</h2><i aria-hidden="true">✦</i></div>
 <div class="programme">${[['hotaru','ホタルノヒカリ','J-Kawaii Edition U.N.2026','02:59'],['nanakusa','春の七草','Bachppycore Edition','02:53']].filter(([id])=>movies.includes(id)).map(([id,title,edition,duration],i)=>`<div class="featureFilm" id="mv-${id}">
 <a class="filmTicket" ${filmLink(id,title)} aria-label="${title} のリリックMVを再生">
 <span class="filmGate"><img src="/films/${id}.webp" width="1104" height="621" alt=""><span>▶　${process.argv.includes('--streaming')&&id==='hotaru'?'YouTube':'再生'}　 ${duration}</span></span>
 <span class="filmCaption"><i>0${i+1}</i><strong>${title}</strong><small>${edition}</small></span></a>
 <a class="toRecord" href="/music/#record-${id}">音盤室で聴く　→</a></div>`).join('')}</div></div>`
}
function stream(index,home,movies){
 const featured=movies.length>0
 const links=sections.map(([id,name,source])=>'<a href="#'+id+'">'+(source==='YouTube'?source:name)+'</a>').join('')
 const reels=sections.map(([id,name,source,file,prefix])=>{
  const items=data('stream/'+file)
  if(id==='clips')items.sort((a,b)=>Number(b.id===openingClip)-Number(a.id===openingClip))
  const rows=items.map(item=>{
   const date=formatDate(item.date||item.published_at||item.created_at)
   const src=plate(resolveThumb(item.thumbnail||item.thumbnail_url))
   const key='r'+index.length
   index.push([key,[source,name,item.title,date].join(' ').toLowerCase()])
   const href=prefix+encodeURIComponent(item.id)
   const label=esc(item.title)
   const still=src?'<noscript><img class="rawStill" loading="lazy" src="'+src+'" alt=""></noscript><button type="button" class="still" hidden aria-label="'+label+' を映写台に映す"><img alt="" width="480" height="272" loading="lazy" src="'+src+'"><span>映写台へ ↑</span></button>':''
   return `<div class="film ${src?'framed':'ledger'}" id="${key}">${still}
    <div><time><i>${num(index.length)}</i>　${date}</time>
    <a class="showFilm" href="${href}" data-screen="${label}" target="_blank" rel="noopener">${label}<span>▶　映写室で観る</span></a></div></div>`
  }).join('')
  return `<section id="${id}"><h2>${source}　${name}${items.length?' <small>'+num(items.length)+'</small>':''}</h2>
    <div class="reels">${id==='archives'?'<a class="channelScreen" data-screen="USAGI.NETWORK　YouTube 投稿動画" href="https://www.youtube.com/playlist?list=UUgR6shYzkhqUjUO-ua-7YGw" target="_blank" rel="noopener">▶　YouTube の投稿動画を映写室で観る</a>':''}${rows}</div></section>`
 }).join('')
 return `<div class="rail">${featured?'<a href="#films">音楽映像</a>':''}${links}<input type="search" aria-label="${featured?'映像と配信を検索':'配信を検索'}"  placeholder="タイトル・日付で検索" maxlength="100" hidden></div>
 <div class="channels">${directory(home.profiles.filter(([,name])=>['Twitch','YouTube'].includes(name)))}</div><output role="status"></output>${featured?doubleBill(movies):''}${reels}<p class="credit">配信元で公開が終了している場合があります。</p>`
}
function office(home){
 const profile=dossier(read('views/about.html').split('<h1>About</h1>')[1])
 assert(profile.includes('dossier-title'))
 return `<div class="rail"><a href="#dossier-title">人物記録</a><a href="#writing">著作と活動</a></div>${profile}
 <section id="writing"><h2>机上の資料</h2><div class="folios">
 <a href="/essay/">随筆集 <span>Essay →</span></a><a href="/software/">製作記録 <span>Software →</span></a>
 <a href="/music/">音盤目録 <span>Music →</span></a><a href="/dictionary/">辞書編纂 <span>Dictionary →</span></a>
 </div></section>
 ${home.releases.length?'<section><h2>ソフトウェアのリリース</h2><div class="rail">'+directory(home.releases)+'</div></section>':''}
 <section><h2>活動先</h2><div class="rail">${directory(home.profiles)}</div></section>`
}
import {collection} from './records.mjs'
export function musicShelf(){
 const records=data('soundcloud-tracks').tracks
 const remaining=new Map(records.map(t=>[t.permalink_url.split('/').at(-1),t]))
 assert.equal(remaining.size,records.length,'Duplicate SoundCloud permalink')
 const works=collection.map(([id,...keys])=>{
  const versions=keys.map(key=>{
   const t=remaining.get(key)
   assert(t,'Check recording before updating the catalogue: '+key)
   remaining.delete(key)
   return t
  })
  return {id,versions}
 })
 for(const t of remaining.values())works.push({id:null,versions:[t]})
 const albums=works.map(({id,versions},i)=>{
  const src=id?'/films/'+id+'-cover.webp':''
  const band=['nanakusa','hotaru','horizon-of-recognition'].includes(id)?'今月の推薦盤':id==='frostbound-oath'?'Usagi の愛聴盤':''
  const picks=versions.map((t,j)=>{
   const seconds=Math.round(t.duration/1000)
   const edition=['歌入り','カラオケ',id==='hotaru'?'ヴァイオリン':'サックス'][j]
   return `<div class="take" data-edition="${edition}">
   <a class="recordLink" href="${esc(t.permalink_url)}" target="_blank" rel="noopener">
    <span class="envelope" style="--hue:${(i*137+251)%360}">${src?'<img loading="lazy" width="500" height="500" src="'+src+'" alt="">':'<span class="etchedLabel" aria-hidden="true">U.N.<i>'+num(i+1)+'</i></span>'}</span>
    <span class="matrix">${num(i+1)}　/　<time>${formatDate(t.created_at)}</time>　·　${Math.floor(seconds/60)}:${num(seconds%60)}</span>
    <strong>${esc(t.title)}</strong></a>
   <details><summary>ライナーノーツ</summary><p>${esc(t.description||'')}</p></details>
   </div>`
  }).join('')
  return '<div class="press">'+(band?'<span class="curator">✦　'+band+'</span>':'')+picks+(id==='frostbound-oath'?'<p class="listeningNote">「白銀の気配が、静かに世界を覆いはじめる。」<br>ハ短調、三拍子。冬の夜に、子守唄のような一曲を。</p>':'')+'</div>'
 }).join('')
 return `<div class="publicDiscs" id="discography" tabindex="-1">
  <div class="labelHead"><h2>音盤目録　<small>${works.length} 作品・${records.length} 録音</small></h2>${outside('https://soundcloud.com/usagi-network','SoundCloud')}</div>
  <p>ジャケットを選ぶと SoundCloud で曲を開きます。</p>
  <a class="useKey" href="/colophon/#bgm">インスト版の BGM 利用条件　→</a>
  <div class="crate">${albums}</div></div>`
}
function table(name,rows){
 const literal=v=>{assert(!v.includes('"####')&&!v.includes('\0'));return 'r####"'+v+'"####'}
 return 'static '+name+': &[('+rows[0].map(()=>'&str').join(',')+')]=&[\n'+rows.map(row=>'('+row.map(literal).join(',')+')').join(',\n')+'\n];\n'
}
export function archive(out,routes,home,movies){
 const featured=movies.length>0
 const index=[]
 const rooms=[
  ['/artwork/','Artwork','画廊','キービジュアルと、動きのための制作資料。',gallery(out)],
  ['/stream/','Stream','映写室',featured?'歌の映像と、ゲームを遊んだ日の記録。':'Beat Saber、アークナイツ、思考と構築の記録。',stream(index,home,movies)],
  ['/about/','About','執務室','Dr.USAGI',office(home)]
 ]
 for(const room of rooms){
  const [id,label]={'/artwork/':['pictures','美術と肖像'],'/stream/':['records','音楽と映像'],'/about/':['rights','作品']}[room[0]]
  room[4]+='<a class="useKey" href="/colophon/#'+id+'">'+label+'の利用について　→</a>'
 }
 for(const [path,title] of rooms)routes[path]={title}
 writeFileSync('.build/archive.rs',table('ROOMS',rooms)+table('FILMS',index))
 buildGuest('phase/un-archive.rs',out+'/un-archive')
 for(const file of ['rooms.css','rooms.js','rooms.webp','usagi-2027.webp'])cpSync('phase/'+file,out+'/'+file)
}
