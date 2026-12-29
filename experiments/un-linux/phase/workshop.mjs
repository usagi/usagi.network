import {entrance,rooms,integrate} from './exhibit.mjs'
import {additions,specsLine} from './distribution.mjs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {guest as buildGuest} from './guest-build.mjs'
import {readFileSync as read,writeFileSync,cpSync,existsSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {data as snapshot} from './catalogue.mjs'
import {trace,stage,specimens} from './annex.mjs'
import {parse,serializeOuter} from 'parse5'
import {marked} from 'marked'
import assert from 'node:assert/strict'
const text=file=>read(file,'utf8')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const data=snapshot.software.groups.flatMap(g=>g.items)
const guides={
 'un-virtual-avatar-connect':['Windows x64','クリップを配信で紹介する','配信向けのひな形を開き、チャットの指示とクリップの表示をつなぎます。OBS のプレビューで表示位置を確かめてから、読み上げを足してみてください。','un-avatar',
  '配信を組み立てる','声も、画面も、アバターも。'],
 'un-avatar':['Windows 10 / 11','OBS にアバターだけを重ねる','モデルを読み込み、透過ウィンドウで表情と画角を確認します。Spout2 は映像を別のアプリに渡す仕組み。送信を有効にし、OBS 側で対応する受信ソースを選びます。','un-motion',
  'アバターを配信に重ねる','自分の動きをアバターに映し、配信に重ねる。'],
 'un-motion':['Windows x64 · WebView2','カメラから表情を送る','カメラと解像度を指定します。まず顔だけを映し、まばたきや口の開閉を確認。送信形式を受け手と合わせてから、手や体も画角に入れてみましょう。','un-avatar',
  'カメラで表情と動きを送る','Webカメラひとつで、表情から指先まで。'],
 'un-vrc-perfectsync':['Unity 2022.3 · VRChat Avatars 3.0','左右のまばたきを確かめる','アバターを複製し、顔のメッシュの BlendShape を確認します。自動設定後は左右の目を片方ずつ閉じて、逆に動く箇所や未割り当てのキーを手動で調整します。',null,
  'VRChat の表情を設定する','VRChatアバターに52種類の表情キーを。'],
 'un-virtual-eye-tracker':['Windows · ETS2 / ATS ほか','運転席からミラーを見る','顔の動きを送るアプリを先に起動し、正面を向いた状態を基準にします。停車したまま左右を向き、無理なくミラーが見える範囲に視点の動きを合わせてください。','un-motion',
  '顔を向けて視点を変える','顔の向きに合わせて、運転席からの視点を変える。'],
 'cities_heightfield_from_gsi':['Cities: Skylines / Cities: Skylines II','海岸線を街の地形にする','地理院地図で河口を中心に範囲を選び、3D プレビューで海と川のつながりを確認します。ゲームに合わせて出力先を選び、標高を保つために 16-bit PNG のままマップエディターに読み込みます。',null,
  '地形からマップをつくる','実在の地形で、Cities: Skylinesの街をつくる。']
}
const slug=p=>p.repo.split('/').pop().toLowerCase()
const page=p=>'/software/'+slug(p)+'/'
const labels={'/software/':'Software','/dictionary/':'USAGI Dictionary','/beatsaber/':'Beat Saber'}
const lane=path=>'<div class="lane" role="navigation" aria-label="製作工房">'+Object.entries(labels).map(([to,label])=>'<a href="'+to+'"'+(path.startsWith(to)?' aria-current="page"':'')+'>'+(to==='/dictionary/'?'Dictionary':label)+'<small>'+({'/software/':'製作工房','/dictionary/':'辞書','/beatsaber/':'配布資料'}[to])+'</small></a>').join('')+'</div>'
const albums={
 'un-virtual-avatar-connect':[['manual-live','配信の流れを追う','Follow a live session'],['manual-setups','用途に合わせて始める','Choose a setup'],['connect-obs','OBSの字幕を整える','Style OBS captions'],['manual-recap','配信を振り返る','Review the stream']],
 'un-virtual-eye-tracker':[['connection','入力を選ぶ','Choose an input'],['hold','視点を固定する','Hold your view'],['pitch','上下の感度を調整する','Adjust vertical response']],
 'un-packagemanager':[['home','アプリを探す','Find an app'],['versions','バージョンを選ぶ','Choose a version'],['notify','更新を確認する','Check for updates']]
}
function album(key){
 const shots=albums[key]
 if(!shots)return ''
 function content(en){
  const pm=key==='un-packagemanager'
  const title=pm?'U.N. PackageManager':key==='un-virtual-avatar-connect'?'U.N. Connect':'U.N. Virtual Eye Tracker'
  return '<div><h3>'+title+'　·　'+(en?(pm?'Screenshots':'Preview · Japanese UI'):(pm?'操作画面':'新版の画面プレビュー'))+'</h3><div class="workShots">'+shots.map(([name,j,e])=>{
   const path='/software/'+key+'/'+name+(pm?(en?'-en':'-ja'):'')+'.png'
   return `<a class="glass" href="${path}"><img loading="lazy" src="${path}" alt="${en?e:j}"><span>${en?e:j}　⤢</span></a>`
  }).join('')+'</div></div>'
 }
 return '<div class="localized album">'+content(false)+content(true)+'</div>'
}
function product(p,i){
 const key=slug(p),url=page(p),no=String(i+1).padStart(2,'0')
 const [platform,example,steps,related,role,lead]=guides[key]
 const partner=related&&data.find(item=>slug(item)===related)
 const setup={
  'un-virtual-avatar-connect':'Twitch の通知を起点に、Flowgraph でイベントと処理をつなぎます。字幕や翻訳、AI 共演者は必要に応じて追加できます。',
  'un-avatar':'Vulkan または DX12 対応の GPU、WebView2 Runtime、Visual C++ v14 再頒布可能パッケージ（x64）が必要です。',
  'un-motion':'Windows x64 版には WebView2 Runtime と Visual C++ v14 再頒布可能パッケージ（x64）が必要です。カメラ入力には DirectShow を選びます。',
  'un-vrc-perfectsync':'専用サイトの Add to VCC でリポジトリを追加し、対象プロジェクトの Manage Project からパッケージを導入します。',
  'un-virtual-eye-tracker':'VMC / OSC UDP を選ぶ場合は送信側の宛先ポートと受信ポートを合わせます。ほかのアプリにも同じ動きを渡す場合はパススルーを使えます。',
  cities_heightfield_from_gsi:'標高データは複数の解像度に対応。河川の自動掘削や湖水深の設定を使って、水面下の地形も調整できます。'
 }[key]
 assert.ok(setup,key)
 const guide='<section class="fieldNotes"><h2>'+example+'</h2><p>'+steps+'</p><p><b>導入メモ　</b>'+setup+'</p>'+
  (related?'<a href="'+page(partner)+'">組み合わせる　'+esc(partner.title)+' →</a>':'')+'</section>'
 const title=key==='un-virtual-avatar-connect'?'U.N. Connect':esc(p.title)
 const short=rooms.find(r=>r[0]===key)?.[1]||title
 const git='https://github.com/'+p.repo
 const icon=p.media.icon?'<img alt="" width="40" height="40" src="'+p.media.icon+'">':'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M1 26L13 14 18 20 26 8 39 26M1 32L13 20 18 26 26 14 39 32M4 35H36" stroke="currentColor" fill="none"/></svg>'
 const entry='<i>'+no+'</i>'+icon+'<span><b>'+short+'</b><span>'+role+'</span></span>'
 if(key==='un-vrc-perfectsync'){
  return [key,'U.N. VRC PerfectSync VRChat VCC Unity BlendShape Auto Setup 52 表情 フェイシャル',entry,
   `<article class="plate" id="${key}"><div class="serial">№ ${no}　 /　 Unity · VRChat</div><h2><a href="${url}">${short}</a></h2><div class="layout"><div><strong>まばたきも、微笑みも、ひとつずつ。</strong><div class="actions"><a href="${url}">表情を整える</a><a href="${url}#install">VCC ↓</a></div></div><a href="${url}"><img loading="lazy" src="${p.media.screenshot}" alt="U.N. VRC PerfectSync"></a></div></article>`,'']
 }
 if(key==='un-virtual-avatar-connect'){
  return [key,'un-connect u.n. connect unc unvac vac virtual avatar connect twitch flowgraph obs チャット 配信 AI共演者 字幕 読み上げ 報酬 フロー 翻訳 音声認識 チャネポ レイド ボット 連携',
   entry.replace(p.media.icon,'/software/un-connect/icon.png'),
   `<article id="${key}" class="plate"><div class="serial">№ ${no}　 /　 Windows x64</div><h2><a href="/software/un-connect/">${short}</a></h2><div class="layout"><div><strong>配信を、配線しよう。</strong>${specsLine(key)}<div class="actions"><a href="/software/un-connect/">配信を組み立てる →</a><a href="/software/un-connect/#start">UNPM ↓</a></div></div><a href="/software/un-connect/"><img loading="lazy" src="/software/un-virtual-avatar-connect/manual-live.png" alt="U.N. Connect"></a></div></article>`,'']
 }
 if(key==='un-avatar'||key==='un-motion'||key==='un-virtual-eye-tracker'){
  const label=rooms.find(r=>r[0]===key)
  return [key,key==='un-virtual-eye-tracker'?'unvet virtual eye tracker ets2 ats driving UNLink VMC OSC 視点 ドライビング ミラー':key==='un-motion'?'un-motion u.n. motion tracking avatar webcam iPhone Waidayo iFacialMocap VRChat OBS VMC 顔 手 カメラ 表情 配信 うさぎ座':'un-avatar u.n. avatar vrchat vrm vrc unitypackage spout2 unpm 衣装 アバター 表情',
   entry.replace(p.media.icon,label[6]),
   `<article class="plate" id="${key}"><div class="serial">№ ${no}　 /　 Windows x64</div><h2><a href="${url}">${short}</a></h2>
   <div class="layout"><div><strong>${label[2]}</strong>${specsLine(key)}<div class="actions"><a href="${url}">${label[4]} →</a><a href="${url}#${key==='un-motion'?'start':'get'}">UNPM ↓</a></div></div>
   <a href="${url}"><img loading="lazy" src="${url}${key==='un-motion'?'sky-one':key==='un-virtual-eye-tracker'?'hold':'stage-writer'}.png" alt="${title}"></a></div></article>`,'']
 }
 const external=(href,label)=>'<a href="'+esc(href)+'" target="_blank" rel="noopener">'+label+' ↗</a>'
 const next=data[(i+1)%data.length]
 const nextLink=partner===next?'':'<a href="'+page(next)+'">'+esc(next.title)+' →</a>'
 function plate(detail){
  return `<article class="plate" id="${key}" tabindex="-1">
  <div class="serial"><span>№ ${no}　 /　 ${esc(p.tag)}</span><small>${esc(p.fallbackVersion)} · ${p.fallbackReleaseDate.slice(0,10)}</small></div>
  ${detail?'<h1>'+title+'</h1>':'<h2><a href="'+url+'">'+short+'</a></h2>'}
  <div class="compat"><span>${key==='cities_heightfield_from_gsi'?'対象ゲーム':'利用環境'}</span> ${platform}</div>
  <div class="layout"><div><strong>${lead}</strong>
  <p>${esc(p.description)}</p>
  <div class="actions">${(p.links||[]).map(l=>external(l.url,'公式サイトで始める')).join('')}${external(git+'/releases','配布版を入手')}${external(git,'GitHub で詳しく')}</div>
  </div><a class="glass" href="${p.media.screenshot}" aria-label="${title} の実画面を拡大"><img src="${p.media.screenshot}" alt="${title} の操作画面" ${i&&!detail?'loading="lazy"':''}><span>＋　実画面を拡大</span></a></div>
  <ul>${p.specs.filter(s=>!platform.includes(s)).map(s=>'<li>'+esc(s)+'</li>').join('')}</ul>
  ${album(key)}
  ${detail?guide:'<details class="firstStep"><summary>はじめの一歩</summary>'+guide+'</details>'}
  <div class="exitLine">${detail?'<a href="/software/#'+key+'">← 製品一覧</a>'+nextLink:'<a href="'+url+'">使い方の例と詳細へ　→</a>'}</div>
  </article>`
 }
 return [key,[p.title,p.description,role,platform,p.tag,lead,setup,...p.specs].join(' ').toLowerCase(),entry,plate(false),plate(true)]
}
// Web tools and component libraries have a destination, not a Windows release.
const companions=[
 ['lace','Lace','U.N. Lace Design Studio','レースを描く','ベジェ曲線で、文字や飾り枠にレースを編む。','円いドイリー、帯状のリボン、額縁。模様の繰り返しを変えながら、ブラウザーでベクターの装飾を設計できます。',['WebAssembly','Rust','Bézier','組紐'],true,
  Array.from({length:12},(_,i)=>'<ellipse rx="12" ry="5" transform="rotate('+i*15+')"/>').join('')],
 ['rust-memory-container-cs','Rust Memory','Rust Memory Container Cheat-sheet','メモリ管理を見渡す','所有権から並行処理まで、一枚の図でたどる。','スマートポインターや内部可変性の関係を見比べ、手元に置きたい図をブラウザーから書き出せます。',['Rust','SVG','WebAssembly','早見表'],true,
  '<path d="M-12 -9h10v6h-10zM2 3h10v6H2zM-7 -3v9h9M-2 -6h9v9M4 0l3 3 3-3"/>'],
 ['usagi.kicad','usagi.kicad','usagi.kicad','基板に部品を置く','基板の上に、部品の居場所をつくる。','KiCad で使えるフットプリントと3Dモデルのコレクション。収録部品とファイルをリポジトリで確認できます。',['KiCad','PCB','電子工作','3Dモデル'],false,
  '<path d="M-7 -9H7V9H-7ZM-12 -6h5m-5 6h5m-5 6h5M7 -6h5M7 0h5M7 6h5"/><circle cx="-3" cy="-5" r="1"/>'],
 ['usagi.scad','usagi.scad','usagi.scad','立体部品を設計する','ねじからキートップまで、寸法を変えて造形する。','JIS の締結部品やキーボード部品をパラメーターで設計する OpenSCAD ライブラリー。3Dプリンターの校正にも。',['OpenSCAD','JIS','3Dプリント','キーキャップ'],false,
  '<path d="M0 -12L11 -6V6L0 12L-11 6V-6ZM-11 -6L0 0L11 -6M0 0V12M-11 1L0 7L11 1"/><ellipse cy="-6" rx="4" ry="2"/>']
]
const crates=[
 ['eles','ELES','Extensible Logical Expression Solver','検索条件を組み立てる','複数の条件を、ひとつの式で。','ことばが何に当てはまるかはアプリが決め、条件の組み合わせを ELES が受け持ちます。検索語を AND・OR・NOT などでつなぐと、式をコンパイルして一度に64行を判定できます。',['Rust','検索','論理式','no_std'],'eles',
  '<path d="M0 -10v3l-8 6v6m8-12 8 6v6M-8 -1l7 6"/><circle cy="-12" r="2"/><circle cx="-8" cy="7" r="2"/><circle cx="-1" cy="7" r="2"/><circle cx="8" cy="7" r="2"/>'],
 ['un-uit','UNUIT','U.N. User Interface Toolkit','操作画面を組み立てる','窓を縮めても、見えているボタンと押せる場所を揃える。','画面の配置と入力の処理を、描画から切り離せる UI ツールキット。自分の描画方法を使いながら、必要な部品を選べます。',['Rust','UI','レイアウト','no_std'],'unuit',
  '<path d="M-12 -9h24V9h-24zM-12 -5h24M-5 -5V9M-1 0h9M-1 4h6"/><circle cx="-9" cy="-7" r=".7"/>'],
 ['fold-license','fold-license','fold-license','謝辞のための目録を作る','いくつもの作品を支えるライブラリーを、一冊の目録へ。','Cargo と Node.js の依存関係をたどり、同じ名前と版の項目をまとめます。どの作品で使ったかも残せるので、この書庫の奥付づくりにも使いました。',['Rust','Cargo','Node.js','ライセンス'],'fold-license',
  '<path d="M0 -6Q-5 -10 -12 -8V7Q-5 5 0 9Q5 5 12 7V-8Q5 -10 0 -6V9M-9 -4l6 1m-6 3 6 1M9 -4 3 -3m6 3-6 1"/>']
]
function expressionTree(){
 const nodes=[['AND',170,36],['OR',102,107],['NOT',266,107],['配信',48,186],['VMC',155,186],['ゲーム',266,186]]
 return `<svg class="expression" viewBox="0 0 340 228" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1">
  <ellipse cx="170" cy="115" rx="162" ry="80" opacity=".21" transform="rotate(-16 170 115)"/>
  <path d="M170 56Q170 71 102 87M170 56Q170 71 266 87M102 127Q102 143 48 166M102 127Q102 143 155 166M266 127V166"/>
  ${nodes.map(([label,x,y],i)=>`<g transform="translate(${x} ${y})"><ellipse rx="39" ry="20" stroke-opacity=".68" fill="#17142e"/><text stroke="none" fill="${i<3?'#ffdb94':'#fff2db'}" text-anchor="middle" y="5">${label}</text></g>`).join('')}</svg>`
}
function companion([key,name,title,role,lead,copy,tags,web,shape],i){
 const crate=typeof web==='string'
 const no=String(i+1).padStart(2,'0'),kind=crate?'Rust  /  crate':web?'ブラウザーで使う':'設計ライブラリー'
 const mark='<svg viewBox="-18 -18 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".85"><circle r="17" opacity=".5"/>'+shape+'</svg>'
 const entry='<i>'+no+'</i>'+mark+'<span><b>'+name+'</b><span>'+role+'</span></span>'
 const url=web?'https://usagi.github.io/'+key+'/':'https://github.com/usagi/'+key
 const link=crate?['crates.io/crates/'+web,'docs.rs/'+web,'github.com/usagi/'+key].map((href,j)=>'<a href="https://'+href+'" target="_blank" rel="noopener">'+['crates.io','API 文書','GitHub'][j]+' ↗</a>').join('')+(key==='fold-license'?'<a href="/colophon/#programs">書庫の奥付へ →</a>':''):'<a href="'+url+'" target="_blank" rel="noopener">'+(web?'ブラウザーで開く':'GitHub で部品を見る')+' ↗</a>'
 const plate='<article class="plate companion" id="'+key+'" tabindex="-1"><div class="serial">№ '+no+'　 /　 <span>'+kind+'</span></div><h2>'+title+'</h2><div class="layout"><div><strong>'+lead+'</strong><p>'+copy+'</p><div class="actions">'+link+'</div></div><div class="diagram">'+(key==='eles'?expressionTree():mark)+'</div></div><ul>'+tags.map(x=>'<li>'+x+'</li>').join('')+'</ul></article>'
 return [key,[key,name,title,role,lead,copy,kind,...tags].join(' ').toLowerCase(),entry,plate,'']
}
const sections=[
 ['apps','アプリ','つくる・遊ぶ・配信する',rooms.map(([id])=>id)],
 ['tools','創作と設計','描く・組む・造る',['cities_heightfield_from_gsi','lace','usagi.kicad','usagi.scad']],
 ['libraries','ライブラリー','Rust で開発する',crates.map(c=>c[0])],
 ['guides','技術資料','図と文献で調べる',['rust-memory-container-cs']]
]
export function catalogueRows(){
 const items=new Map([...additions,...data.map(p=>[slug(p),i=>product(p,i)]),...[...companions,...crates].map(c=>[c[0],i=>companion(c,i)])])
 const rows=[]
 for(const [group,label,,keys] of sections)for(const key of keys){
  const make=items.get(key)
  assert(make,key)
  const row=make(rows.length,rooms.find(r=>r[0]===key)?.[1])
  items.delete(key)
  if(key==='eles'){
   const fields=snapshot.dictionary.categories.map(({title,entryCount})=>[title,entryCount])
   row[3]=row[3].replace('<div class="layout">',()=>'<div class="elesLab" data-fields="'+esc(JSON.stringify(fields))+'" hidden></div><div class="layout">')
  }
  row[1]+=' '+label+' '+({
   'un-avatar':'配信 obs vrm stream avatar','un-virtual-avatar-connect':'配信 字幕 翻訳 stream subtitle twitch vac',
   'un-motion':'webカメラ webcam tracking face','un-virtual-eye-tracker':'ゲーム 視点 運転 unvet driving head tracking',
   'un-vrc-perfectsync':'vrchat unity 表情 expression','un-packagemanager':'パッケージマネージャー 更新 インストール install update'
  }[key]||'')
  if(additions.has(key))row[3]=row[3].replace('<h2>','<h2><a href="/software/'+key+'/">').replace('</h2>','</a></h2>')
  if(key==='un-packagemanager')row[3]=row[3].replace('</article>',album(key)+'</article>')
  if(group==='apps'){
   const platform={'usagi-avatar-maker':'Web','un-vrc-perfectsync':'Unity · VRChat','un-storage':'Windows · Linux','un-agent-link':'Windows · Linux','un-packagemanager':'Windows · Linux'}[key]||'Windows'
   row[2]+='<small>'+platform+'</small>'
  }
  row[1]=(row[1]+' '+row[2].replace(/<[^>]*>/g,' ')).toLowerCase()
  row[2]=row[2].replace('<i>',()=>'<i data-group="'+group+'" data-query="'+esc(row[1])+'">')
  if(key===keys[0])row[3]=row[3].replace('<div class="serial">','<div class="serial" id="'+group+'">')
  if(group==='guides')row[3]=row[3].replace('</article>','<div class="references"><a href="/dictionary/">用語を引く　→</a><a href="/music-box/notes/">星を綴る機械の研究ノート　→</a></div></article>')
  rows.push(row)
 }
 assert.equal(items.size,0)
 return rows
}
function departments(){
 return '<div class="departments"><nav aria-label="展示を選ぶ">'+sections.map(([id,title,sub])=>
  '<a href="/software/#'+id+'" data-section="'+id+'"><b>'+title+'</b><small>'+sub+'</small></a>').join('')+
  '</nav><a class="getManager" href="/software/un-packagemanager/"><img width="38" height="38" src="/unpm/un-packagemanager-icon.png" alt=""><span>UNPM でアプリを管理</span> →</a></div>'
}
function dictionary(){
 const tree=parse(text('../../baseline/dictionary/index.html'))
 function locate(n){
  if(n.attrs?.some(a=>a.name==='class'&&a.value==='dictionary-page'))return n
  for(const child of n.childNodes||[]){const match=locate(child);if(match)return match}
 }
 return serializeOuter(locate(tree))
  .replace(/<div class="dictionary-(actions|specimen|ime-guides)" aria-label=/g,'<div class="dictionary-$1" role="group" aria-label=')
}
function beat(){
 let raw=text('../../assets/views/beatsaber.html').replace(/^<!--[^>]*-->/,'').split('<!-- Terms of Use Overlay')[0]
  .replace(/<div class="list">(\s*<li>[\s\S]*?)<\/div>/g,'<ul class="list">$1</ul>')
 const attrs=s=>Object.fromEntries([...s.matchAll(/data-([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]))
 raw=raw.replace('<h1>Beat Saber</h1>',stage)
 const chapters=[
  ['plugins','Plugins','曲選択時の注意表示','/attention-0.webp'],
  ['sabers','Custom Sabers','Vulpisfoglia','/assets/beatsaber/custom_saber/vulpisfoglia/image/0.jpg'],
  ['notes','Custom Notes','うさぎのノーツ','/assets/beatsaber/custom_note/usa-notes-00/image/0.jpg'],
  ['hitsounds','Hit Sounds','ヒット音','custom_sound'],
  ['cams','Camera Scripts','カメラの動き','camera_script']
 ]
 const menu=chapters.map(([key,title,label,src])=>{
  const art=src.startsWith('/')?'<img alt="" src="'+src+'">':trace(src).match(/<svg.*?<\/svg>/s)[0]
  return '<a href="#'+key+'">'+art+'<b>'+title+'</b><span>'+label+'</span></a>'
 }).join('')
 raw=raw.replace(/<nav class="index-nav"[\s\S]*?<\/nav>/,()=>'<nav class="index-nav" aria-label="配布素材">'+menu+'<a href="#install">導入方法・注意事項　↓</a></nav>')
 raw=raw.replace(/<div class="feature__media[^>]*>\s*<\/div>/g,tag=>{
  const a=attrs(tag),base='/assets/beatsaber/'+a.cat+'/'+a.item
  const pics=Array.from({length:Number(a['image-count'])},(_,i)=>base+'/image/'+i+'.jpg')
  if(a.cat==='plugin')pics.push('/attention-0.webp','/attention-1.webp')
  const refs=(a['embed-urls']||a['embed-url']||'').split(' ').filter(Boolean)
  return '<div class="samples">'+trace(a.cat)+pics.map((url,i)=>'<a class="glass" href="'+url+'"><img loading="lazy" src="'+url+'" alt="'+a.item+' 作例 '+(i+1)+'"><span>＋ 拡大　'+(i+1)+' / '+pics.length+'</span></a>').join('')+refs.map(url=>'<a class="watchSample" data-screen="'+esc(a.item)+'" href="'+esc(url)+'" target="_blank" rel="noopener">▶　'+({custom_saber:'セイバーの使用例',custom_sound:'打撃音の試聴映像',camera_script:'カメラの動き'})[a.cat]+'を観る　<small>'+(url.includes('twitch.tv')?'Twitch':'YouTube')+'</small></a>').join('')+'</div>'
 })
 return raw.replace(/<a class="btn js-dl"[^>]*>[^<]*<\/a>\s*<a[^>]*data-role="docs"[^>]*>[^<]*<\/a>/g,tag=>{
  const a=attrs(tag),base='/assets/beatsaber/'+a.cat+'/'+a.item+'/'
  const files=readdirSync('../../baseline'+base).filter(f=>f.endsWith('.md'))
  assert.equal(files.length,1)
  assert(existsSync('../../baseline'+base+a.zip))
  const terms=marked.parse(text('../../baseline'+base+files[0])).replaceAll('<h1>','<h4>').replaceAll('</h1>','</h4>')
  return '<details class="terms" data-item="'+a.item+'" data-file="'+base+a.zip+'"><summary>利用規約とダウンロード</summary><div>'+terms+'</div><noscript>ダウンロードには JavaScript が必要です。</noscript><button type="button" hidden>同意する</button></details>'
 })
}
export function buildLab(out){
 const target='.build/eles-target'
 const paths=[process.env.CARGO_HOME||join(homedir(),'.cargo'),execFileSync('rustc',['--print','sysroot'],{encoding:'utf8'}).trim(),process.cwd()]
 const env={...process.env,CARGO_ENCODED_RUSTFLAGS:[process.env.CARGO_ENCODED_RUSTFLAGS,...paths.map((p,i)=>'--remap-path-prefix='+p+'=/build/'+i)].filter(Boolean).join('\x1f')}
 execFileSync('cargo',['build','--manifest-path','phase/eles/Cargo.toml','--locked','--release','--target','wasm32-unknown-unknown','--target-dir',target],{stdio:'inherit',env})
 cpSync(target+'/wasm32-unknown-unknown/release/atelier_eles.wasm',out+'/atelier-eles.wasm')
 cpSync('phase/eles/eles-license.txt',out+'/atelier-eles.txt')
 cpSync('phase/eles-lab.js',out+'/eles-lab.js')
}
export async function compile(out,routes,inventory){
 buildLab(out)
 await specimens(out)
 const products=catalogueRows()
 for(const p of data){
  routes[page(p)]={title:p.title}
  for(const url of Object.values(p.media))assert(existsSync(out+url),url)
 }
 for(const [path,title] of Object.entries(labels))routes[path]={title}
 const exhibits=[['/dictionary/',dictionary()],['/beatsaber/',beat()]]
 assert.equal(exhibits[1][1].match(/class="terms"/g)?.length,4)
 for(const item of exhibits)item[1]=wrap(...item)
 integrate(out,exhibits,routes,inventory,products)
 const frames=['/software/',...data.map(page)].map(path=>[path,entrance(path),lane(path)])
 function table(name,rows){
  const strings=rows.map(row=>'('+row.map(v=>{assert(!v.includes('"####'));return 'r####"'+v+'"####'}).join(',')+')')
  return 'static '+name+': &[('+rows[0].map(()=>'&str').join(',')+')]=&[\n'+strings.join(',\n')+'\n];\n'
 }
 writeFileSync('.build/workshop.rs',table('PRODUCTS',products)+table('EXHIBITS',exhibits)+table('FRAMES',frames)+'const DEPARTMENTS:&str=r####"'+departments()+'"####;')
 buildGuest('phase/un-software.rs',out+'/un-software')
 for(const file of ['workshop.css','workshop.js','workshop.webp'])cpSync('phase/'+file,out+'/'+file)
}
function wrap(path,body){
 return '<div class="atelier" id="details">'+lane(path)+'<div class="annex '+(path==='/beatsaber/'?'stage':'lexicon')+'">'+body+'</div></div>'
}
