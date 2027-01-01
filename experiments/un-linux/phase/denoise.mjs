import {install} from './install.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {chapters} from './voice.mjs'
const peaks=JSON.parse(readFileSync('phase/peaks.json','utf8'))
const git='https://github.com/usagi/un-denoise',base='/software/un-denoise/'
export const samples=['clean-ja.flac','clean-en.flac','test-ja.flac','test-en.flac'].map(f=>base.slice(1)+f)
// Vertical bounds (source pixels) of each control in the 1216×962 release captures.
const plates={
 stars:['stars',142,351,'マイクの雑音除去','Mic noise reduction'],
 guest:['guest',222,469,'通話の音だけを選ぶ','Choose the call audio'],
 replay:['compare',410,592,'同じ場所を A / B で','Compare the same phrase'],
 tone:['vocal',309,530,'声質の設定例','Tone settings example'],
 volume:['volume',420,639,'調整前の画面（0%）','Before adjustment (0%)'],
 home:['guard',427,559,'止まったら、声を送らない','Mute on failure'],
 caption:['caption',439,618,'字幕を OBS へ','Captions to OBS'],
 speak:['speak',216,428,'読み上げの声と速さ','Voice & speed'],
 avatar:['avatar',246,655,'口の動きを送る','Send lip sync'],
 tune:['drag',455,723,'採譜して DAW へ','Drag into your DAW']
}
export const assets=['clean-simd.wasm','clean.wasm','credits.txt','icon.png','instrument.js','capture.js','suppress.js','atelier.wasm','style.css','light.js',...Object.values(plates).flatMap(([stem])=>['ja','en'].map(l=>'show-'+stem+'-'+l+'.png')),'og-ja.png','og-en.png'].map(f=>base.slice(1)+f).concat(samples)
export const pages=[base.slice(1,-1),base.slice(1)+'en']
export function render(dir){
for(const lang of ['ja','en']){
 const en=lang==='en',t=(a,b)=>en?b:a
 const path=base+(en?'en/':''),url='https://usagi.network'+path
 const desc=t('GPUはゲームに。CPUでマイクの雑音を抑え、通話相手の声も整える。OBS字幕から鼻歌のMIDI採譜まで。','Keep your GPU for gaming. CPU noise reduction for both sides of a call, OBS captions and MIDI from humming.')
 const source=id=>base+'show-'+plates[id][0]+'-'+lang+'.png'
 function callPath(){
  const labels=t(['通話相手','自分のPC','ヘッドホン'],['Caller','Your PC','Headphones'])
  const nodes=[
   '<circle cx="24" cy="16" r="8"/><path d="M9 39a15 13 0 0 1 30 0"/>',
   '<rect x="5" y="7" width="38" height="27" rx="4"/><path d="M24 34v7m-10 0h20M11 21h6l4-7 5 14 4-7h7"/>',
   '<path d="M6 29v-5a18 18 0 0 1 36 0v5"/><rect x="5" y="23" width="10" height="17" rx="4"/><rect x="33" y="23" width="10" height="17" rx="4"/>'
  ]
  return '<div class="lensCut callPath">'+nodes.map((icon,i)=>`<div><svg viewBox="0 0 48 48" aria-hidden="true">${icon}</svg>${labels[i]}</div>`).join('')+'</div>'
 }
 function pic(id){
  const [,y,end,ja,eng]=plates[id],label=t(ja,eng),src=source(id)
  return `<a class="figure" data-panel="${id}" href="${src}" aria-label="${t('画面を拡大','Enlarge')} · ${label}" ${id==='volume'?'hidden':''}>
  <img class="actual" width="1216" height="962" loading="lazy" src="${src}" alt="U.N. DeNoise · ${label}">
  ${id==="guest"?callPath():`<div class="lensCut" aria-hidden="true"><div style="aspect-ratio:600/${end-y}"><img loading="lazy" src="${src}" alt="" style="transform:translate(-1.8%,-${100*y/962}%)"></div></div>`}
  <span>${label}</span></a>`
 }
 function capture(hum){return `  <div class="capture"><div class="recRow"><button class="mic">${!hum?t('自分の声を録音','Record your voice'):t('鼻歌を録音','Record a hum')}</button><button class="discard" hidden>${t('消して例に戻る','Discard & reset')}</button><span class="duration"></span></div>
  <meter hidden min="0" max="1" aria-label="${t('入力レベル','Mic level')}"></meter>
  <small>${t('最長12秒。録音はブラウザー内だけで処理し、送信しません。','Up to 12 seconds. Audio stays in this browser and is never uploaded.')}</small></div>`}
 function board(id){
  const tone=id==='tone'
  const modes=tone?[t('原音','Original'),t('明るく','Bright'),t('深く','Deep'),t('音量安定','Level')]:[t('鼻歌','Hum'),t('採譜した音','Notes')]
  const info=tone?t('「音量安定」は大きな声だけを抑えます。小声はそのまま。','Level reduces loud phrases without boosting quiet ones.'):t('合成した鼻歌をこの場で採譜。音符を鍵盤の音で聴き返せます。','Transcribe a synthesized hum here, then hear the notes on keys.')
  return `<div class="desk lab" data-kind="${id}" data-src="${tone?base+'clean-'+lang+'.flac':''}">
  <div class="choices">${modes.map((m,i)=>`<button data-mode="${i}" aria-pressed="${!i}">${m}</button>`).join('')}</div>
  ${tone?'<div class="setting"></div>':'<div class="roll" aria-hidden="true"><i></i></div>'}
  ${tone?'':'<div class="takeaway"><span>'+t('再生すると採譜します','Play to transcribe')+'</span><a hidden download="atelier-hum.mid">MIDI ↓</a></div>'}
  <div class="transport"><button class="player" data-play="${t('再生','Play')}" data-pause="${t('一時停止','Pause')}">${t('再生','Play')}</button><input type="range" min="0" max="1000" value="0" disabled aria-label="${t('再生位置','Seek')}"><output>0:00</output></div>
  <div role="status"></div><small class="hint">${info}</small>
  ${capture(!tone)}

  </div>`
 }
 const link=(id,label)=>'<a href="#'+id+'">'+label+'</a>'
 mkdirSync(dir+path,{recursive:true})
 writeFileSync(dir+path+'index.html',`<!doctype html><html lang="${lang}"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
 <title>U.N. DeNoise — USAGI.NETWORK</title><link rel=canonical href="${url}"><link rel=alternate hreflang=ja href="https://usagi.network${base}"><link rel=alternate hreflang=en href="https://usagi.network${base}en/">
 <meta name=description content="${desc}"><meta property="og:type" content="website"><meta property="og:title" content="U.N. DeNoise"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://usagi.network${base}og-${lang}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
 <link rel=icon type="image/svg+xml" href="/favicon.svg"><link rel=stylesheet href="${base}style.css"><script defer src="${base}light.js"></script>
 <header><a class=brand href="/"><img src="/logo.svg" width=36 height=36 alt="">USAGI.NETWORK</a><a class=room href="/software/${en?'?lang=en':''}">${t('製作工房','Workshop')}</a><a class=lang href="${base}${en?'':'en/'}">${t('EN','JA')}</a><a class=get href="#get">${t('入手する','Get app')} ↓</a></header>
 <main><section id=top><canvas aria-hidden=true></canvas><div class=intro><div class=eyebrow><img src="${base}icon.png" width=44 height=44 alt="">U.N. DeNoise</div>
 <h1>${t('GPUはゲームに。<br><em>雑音除去はCPUに。</em>','Keep your GPU for gaming.<br><em>Let your CPU handle the noise.</em>')}</h1>
 <div class="coreBudget">
 <div class="coreScale" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
 <div><div class="coreRate">${t('CPU 1コアの約 <strong>5〜10%</strong>','About <strong>5–10%</strong> of one CPU core')}</div>
 <div>${t('8コアなら、全体の約1%相当。','Roughly 1% across eight cores.')}</div></div>
 </div>
 <div class="coreNote">${t('雑音除去時の音声処理負荷の目安。開発環境での測定に基づく換算。','Estimated from audio processing tests with noise reduction enabled.')}</div>
 <p>${t('打鍵音を抑えて、声をDiscordやOBSへ。<br>使わない機能の処理負荷は実質ゼロ。','Keep keystrokes out of Discord and OBS.<br>Features you leave off add virtually no processing load.')}</p>
 <div class=cta><a class=gold href="#listen">▷　${t('音を聴き比べる','Hear the difference')}</a><a href="#get">${t('無料で入手','Free download')} ↓</a></div><small>Windows 10 / 11　 ·　 x64　 ·　 MIT</small></div>
 <div class="consoleArt">
 <a class="skyPanel" href="#stars"><img src="${source('stars')}" alt="${t('声の星座を見る','Explore the signal path')}" width="1216" height="962"></a>
 <div class="fastTracks">${['tone','caption','tune'].map((id,i)=>`<a href="#${id}"><b>${['◒',en?'T':'文','♫'][i]}</b>${t(['声を整える','字幕を出す','鼻歌をMIDIに'][i],['Voice','Captions','Hum to MIDI'][i])} <i>↓</i></a>`).join('')}</div></div>
 <a class=down href="#listen">↓　 SCROLL</a></section>
 <nav aria-label="${t('機能目次','Features')}">${link('listen',t('聴き比べ','Listen'))}${chapters.map(([id,j,e])=>link(id,t(j,e))).join('')}${link('get',t('導入','Setup'))}</nav>
 <section id=listen><div class=kicker>01　 /　 LISTENING ROOM</div><h2>${t('同じひと言を、聴き比べる。','One voice. Two signals.')}</h2>
 <p>${t('再生中に切り替えてみてください。打鍵音の奥の声に、耳を澄ませて。','Switch while listening. Listen for the voice behind the keys.')}</p>
 <div class=desk data-src="${base}test-${lang}.flac"><div class=choices><button aria-pressed=true data-mode=0>${t('加工前','Original')}</button><button aria-pressed=false data-mode=1>${t('雑音除去','Denoised')}</button></div>
 <div class="signals" data-peaks='${JSON.stringify(peaks[lang])}' aria-hidden="true"><canvas width="1200" height="200"></canvas><i></i><span>A</span><span>B</span></div>
 <div class=transport><button id=play data-play="${t('再生','Play')}" data-pause="${t('一時停止','Pause')}">${t('再生','Play')}</button><input type=range min=0 max=1000 value=0 aria-label="${t('再生位置','Seek')}"><output>0:00</output></div><div role=status></div>
 <small class="hint">${t('サンプルは合成音声と模擬雑音。自分の声でも試せます。','Sample with synthetic speech and noise. You can also try your own voice.')}</small>
 ${capture(false)}</div>
 <small>${t('録音時のみ、雑音除去用のDPDFNet2を読み込みます（約11 MB）。','The DPDFNet2 model loads only when recording (about 11 MB).')} <a href="${base}credits.txt" target="_blank" rel="noopener">${t('音声と技術の出典','Audio credits and licenses')} ↗</a></small>
 <details><summary>${t('60秒の音声を約2.75秒で処理した条件','How we processed 60 seconds in about 2.75 seconds')}</summary><p>${t('Ryzen 9 7950X3D、Windows x64。日本語試聴音源を繰り返した48 kHz単音声を、1.0.0公開候補のCLIでオフライン処理。3回の経過時間は2.73、2.80、2.75秒。通話時の遅延やCPU使用率は機器・設定で変わります。','Ryzen 9 7950X3D, Windows x64. Offline runs of the 1.0.0 release candidate CLI on the repeating Japanese sample at 48 kHz mono took 2.73, 2.80 and 2.75 seconds. Live latency and CPU usage depend on hardware and settings.')}</p></details></section>
 ${chapters.map(([id,j,e,a,b,c,d,f,g],i)=>{return `<section id="${id}" class=scene><div><div class=kicker><b>${String(i+2).padStart(2,'0')}</b><span>${t(j,e)}</span></div><h2>${t(a,b)}</h2><p>${t(c,d)}</p>${id==='tone'||id==='tune'?board(id):''}<small class=detail>${t(f,g)}</small></div><div class="proof">${pic(id)}${id==="tone"?pic("volume"):""}</div></section>`}).join('')}
 <section id=get><div class=kicker>✦　U.N. DeNoise　/　1.1.0</div><h2>${t('マイクから、配信まで。','From mic to stream.')}</h2>
${install(t,'un-denoise')}

 <p><a href="${git}/releases/download/1.1.0/un-denoise-1.1.0-windows-x86_64.zip">${t('単体でダウンロード','Download separately')}　↓ ZIP</a><br><small>${t('無料・Windows 10 / 11 x64・WASAPI対応。ASIO非対応。','Free · Windows 10 / 11 x64 · WASAPI only, no ASIO.')}</small></p>
 <ol id="first-use"><li>${t('「マイクを設定する」でマイクを選択。仮想ケーブルがなければ「VB-CABLE を導入」。','Choose your microphone in mic setup. If you need a virtual cable, install VB-CABLE there.')}</li><li>${t('出口に CABLE Input を選び、「これで始める」。','Select CABLE Input as the output. Press “Start with these”.')}</li><li>${t('DiscordやOBSで CABLE Output を選び、話して入力メーターを確認。','Select CABLE Output as your mic in Discord or OBS. Speak and watch the input meter.')}</li></ol>
 <p><a href="${git}/blob/1.1.0/docs/manual.${lang}.md">${t('取扱説明書','Manual')} ↗</a>　 ·　 <a href="${git}/releases/tag/1.1.0">${t('リリースノート','Release notes')} ↗</a></p>
 <small>${t('コードはMIT。アイコン・画面の出典と利用条件','MIT code. Icon and screen credits and terms')} · <a href="${git}/blob/1.1.0/licenses/branding.md">© USAGI.NETWORK contributors</a></small></section></main>
 <dialog><div class="viewerTools"><button class="pixel" aria-pressed="false">${t('原寸','Actual size')}</button><button class="dismiss" autofocus>${t('閉じる','Close')} ×</button></div><div class="pan" tabindex="0"><img alt=""></div></dialog></html>`)
}
}

