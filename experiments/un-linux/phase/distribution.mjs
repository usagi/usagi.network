import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const catalog=JSON.parse(readFileSync('inputs/unpm/catalog.json','utf8'))
export const files=[]
export const translations={}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
for(const [repo,product] of Object.entries(catalog)){
 assert.equal(repo,product.id)
 for(const m of Object.values(product.media)){
  assert.match(m.file,/^[a-z0-9-]+\.png$/)
  assert(m.usage.includes('official-web-republish-resize'))
  const path='unpm/'+m.file
  assert.equal(createHash('sha256').update(readFileSync('inputs/'+path)).digest('hex'),m.sha256)
  files.push(path)
 }
 for(const pair of [product.summary,product.description]) translations[pair.ja]=pair.en
}
const number=i=>String(i+1).padStart(2,'0')
const image=(src,alt='')=>'<img src="'+src+'" alt="'+alt+'" loading="lazy">'
const external=(href,label)=>'<a href="'+escape(href)+'" target="_blank" rel="noopener">'+label+'</a>'
const localized=(ja,en)=>'<span class="localized">'+ja+en+'</span>'
const maker='usagi-avatar-maker'
const base='/software/'+maker+'/'
function rabbit(i){
 const name='うさぎアバターメーカー',role='私のうさぎをつくる',photo=base+'holland-lop.webp'
 const links=localized('<a href="'+base+'">作例と使い方 →</a>','<a href="'+base+'en/">Examples & guide →</a>')
 return [maker,'うさぎ ウサギ 兎 メーカー アバター ブラウザー 無料 web rabbit bunny usagi avatar maker',
 '<i>'+number(i)+'</i>'+image(photo)+'<span><b>'+name+'</b><span>'+role+'</span></span>',
 `<article class="plate" id="${maker}" tabindex="-1"><div class="serial">№ ${number(i)}　 /　 Web</div>
 <h2>${name}</h2><div class="compat">インストール不要</div><div class="layout"><div><strong>耳の先まで、うちの子に。</strong>
 <p>好きなうさぎを一羽選んで、耳の形や毛色を変えてみましょう。お気に入りの姿は写真に残せます。</p>
 <div class="actions">${external('https://usagi-avatar-maker.usagi.network/','ブラウザーで開く ↗')}<span class="makerLink">${links}</span></div></div>
 ${image(photo,'ホーランドロップ')}</div></article>`,'']
}
function managed(key,i,short){
 const {media,version,packages,summary,description,name,commit}=catalog[key]
 const manager=key==='un-packagemanager',repo='https://github.com/usagi/'+key
 const manual=lang=>external(repo+'/blob/'+commit+'/docs/manual.'+lang+'.md',lang==='ja'?'最初の 3 ステップ ↗':'First three steps ↗')
 const icon=image('/unpm/'+media.icon.file)
 const role=manager?'アプリをまとめて更新する':key==='un-storage'?'容量を調べる':'AI 同士をつなぐ'
 const copy=manager?'対応アプリを探して、インストールから更新まで。前の版にも戻せます。':description.ja
 const start=manager?'展開して Windows では un-packagemanager.exe、Linux では ./un-packagemanager を開きます。「まだ入れていないアプリ」から選び、「入れる」で保存先を確認します。':key==='un-storage'?'ディスクの空きを調べ、増えた場所を確認します。':'リンクが開かないときは、UNPM の一覧から U.N. AgentLink を選べます。導入後は手順書に沿って最初の端末を設定します。'
 const art=m=>'<a class="glass" href="/unpm/'+m.file+'">'+image('/unpm/'+m.file,'UNPM の紹介画像')+'<span>＋　拡大</span></a>'
 const download=(platform,label)=>external(repo+'/releases/download/'+version+'/'+packages[platform],label)
 return [key,[key,name,'unpm windows linux x64',role,copy,summary.ja,summary.en,description.en].join(' ').toLowerCase(),
 '<i>'+number(i)+'</i>'+icon+'<span><b>'+escape(short)+'</b><span>'+role+'</span></span>',
 `<article class="plate managed" id="${key}" tabindex="-1"><div class="serial">№ ${number(i)}　 /　 UNPM <small>${escape(version)}</small></div>
 <h2>${escape(short)}</h2><div class="layout"><div><strong>${escape(summary.ja)}</strong><p>${escape(copy)}</p>
 <div class="actions">${download('windows-x86_64','Windows x64 ↓ ZIP')}${download('linux-x86_64','Linux x64 ↓ tar.gz')}</div>
 <div class="handoff">${manager?'':'<a href="unpm://install/'+catalog[key].id+'">UNPM で開く →</a>'}</div><p>${start}</p><div class="actions">${localized(manual('ja'),manual('en'))}${external(repo+'/releases/latest','GitHub Releases ↗')}</div>
 ${manager?'<a href="/software/#apps">製品索引でアプリを探す →</a>':'<a href="/software/#un-packagemanager">UNPM を入手する →</a>'}</div>
 <div class="catalogArt">${manager?localized(art(media.cover),art(media['cover-en'])):icon}<small>${escape(media.icon.credit)} · ${escape(media.icon.license)}</small></div></div></article>`,'']
}
translations['マイクの雑音を抑える']='Reduce microphone noise'
translations['容量を調べる']='Check disk usage'
translations['ディスクの空きを調べ、増えた場所を確認します。']='Inspect free space and see what grew.'
const specs={
 'un-denoise':['仮想ケーブルでOBSや通話へ。雑音除去はCPU 1コアの約5〜10%。','Route audio through a virtual cable. Noise removal uses about 5–10% of one CPU core.'],
 'un-avatar':['VRMや対応する素体と衣装を用意。描画負荷はモデルと解像度次第。','Bring a VRM or a supported avatar and outfit. Rendering load varies by model and resolution.'],
 'un-motion':['Webカメラからアバターへ。「配信を優先」で追跡を毎秒30回までに抑えられます。','Send webcam tracking to your avatar. “Put the stream first” limits tracking to 30 updates per second.'],
 'un-virtual-avatar-connect':['Twitchのチャットや報酬を配信に。読み上げやAIの負荷は接続先によります。','Use Twitch chat and rewards on stream. Speech and AI processing depend on connected services.'],
 'un-virtual-eye-tracker':['運転ゲームに頭の動きを送信。映像の解析は U.N. Motion などの送信側で。','Steer your view in driving games. U.N. Motion or another tracker handles camera processing.']
}
translations['無料 · コードはMIT']='Free · MIT code'
for(const [ja,en] of Object.values(specs))translations[ja]=en
export const specsLine=id=>'<p class="requirements">'+specs[id][0]+'</p><small class="termsLine">無料 · コードはMIT</small>'
function denoise(i,short){
 const icon=image('/software/un-denoise/icon.png')
 return ['un-denoise','un-denoise audio mic voice vst3 midi discord obs 配信 音声 雑音 除去 ノイズ 字幕 通話 鼻歌 マイク windows',
 '<i>'+number(i)+'</i>'+icon+'<span><b>'+short+'</b><span>マイクの雑音を抑える</span></span>',
 '<article class="plate" id="un-denoise"><div class="serial">№ '+number(i)+' / Windows x64</div><h2>'+short+'</h2><div class="layout"><div><strong>GPUはゲームに。雑音除去はCPUに。</strong>'+specsLine("un-denoise")+'<div class="actions"><a href="/software/un-denoise/#get">使い方と入手先</a><a href="/software/un-denoise/#listen">音を聴き比べる</a></div></div><a href="/software/un-denoise/"><img loading="lazy" src="/software/un-denoise/show-stars-ja.png" data-english="/software/un-denoise/show-stars-en.png" alt="U.N. DeNoise"></a></div></article>','']
}
translations['音を聴き比べる']='Compare audio'
export const additions=new Map([['un-denoise',denoise],[maker,rabbit],...Object.keys(catalog).map(key=>[key,(i,short)=>managed(key,i,short)])])
