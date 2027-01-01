import {install} from './install.mjs'
const base='/software/un-motion/',repo='https://github.com/usagi/un-motion',tag='2.0.0'
export const motionAssets=['manual-sources-en.png','source-waidayo.png','source-waidayo-en.png','source-phone.png','source-phone-en.png',...['','-en'].flatMap(s=>['signs'+s+'.webm',...[0,1,2,3,4].map(i=>'signs'+s+i+'.webp')]),'manual-home.png','manual-home-en.png','manual-sources.png','icon.png','style.css','motion.js','camera.js','vision_wasm_internal.js','vision_wasm_internal.wasm','holistic_landmarker.task','credits.txt'].map(f=>base.slice(1)+f)
export function motion(en){
 const t=(j,e)=>en?e:j
 const shot=(file,label,note)=>`<figure><button class="photo" aria-label="${label} · ${t('拡大','Enlarge')}"><img width="1360" height="${/^(manual-sources|source-phone|source-waidayo)/.test(file)?1024:820}" loading="${file.startsWith('sky-one')?'eager':'lazy'}" src="${base}${file}.png" alt="${label}"><span aria-hidden="true">⤢</span></button><figcaption>${note}</figcaption></figure>`
 const chapters=[['try','体験','Try it'],['sources','入力','Inputs'],['features','動作','Tracking'],['record','収録','Clips'],['output','連携','Output'],['start','導入','Setup']]
 const nav=chapters.map(([id,j,e])=>`<a href="#${id}">${t(j,e)}</a>`).join('')
 const h=(n,label,title)=>`<small>✦　${n}　 /　 ${label}</small><h2>${title}</h2>`
 const manual=repo+'/blob/'+tag+'/docs/manual.'+(en?'en':'ja')+'.md'
 const suffix=en?'-en':'',reel=base+'signs'+suffix
 const gestures=en?['Wave','Heart','Clap','Circle','Cross']:['手振り','ハート','拍手','丸','×']
 const cases=[
 ['01','手のひらをカメラへ。','Show your hands.',
 'ハート、拍手、手振り、頭の上の丸、腕の×。5つの合図を見分け、動きに添えて送ります。演出は受け取り側で設定します。','Detect a heart, applause, a wave, a circle overhead or crossed arms. Send the gesture with your motion and set up a response in a compatible app.'],
 ['02','手ぶれと遅れの間。','Smooth or responsive?',
 '震えが気になればなめらかに。反応を速くしたければ補正を弱めに。体を乗り出したとき、どこまで近づくかも調整できます。','Smooth out jitter or dial it back for a quicker response. Set how far your avatar leans with you.'],
 ['03','笑った分だけ、笑ってほしい。','Let your smile show.',
 'カメラに向かって、いつもの顔からとびきりの笑顔まで。8つの表情や目の動きで、自分に合った反応の幅を設定できます。','Calibrate with eight short prompts for your expressions and eyes. Teach the camera the range from your resting face to your widest smile.']]
 return `<main class="unm">
 <section id="top">
 <div><small><img src="${base}icon.png" alt=""> U.N. Motion　 /　2.0</small>
 <h1>${t('手を振ると、<br><em>星が動く。</em>','You wave.<br><em>Stars follow.</em>')}</h1>
 <p>${t('Webカメラで顔も、腕も、指先も。<br>映像は見せず、動きだけをアバターへ。','Capture your face, arms and fingers with a webcam. Send just the motion to your avatar.')}</p>
 <div class="actions"><a class="gold" href="#start">${t('入手する','Get the app')} ↓</a><a href="#try">${t('動いてみる','Try it here')} ↓</a></div></div>
 <figure class="observatory">
 <div class="film"><video playsinline muted preload="none" src="${reel}.webm" poster="${reel}0.webp" aria-label="${t('うさぎ座で見る5つの合図','Five gestures in U.N. Motion')}"></video>
 <button class="watch">▶　${t('動きを見る','Play gestures')}</button></div>
 <div class="signs">${gestures.map((g,i)=>`<button data-sign="${i}" aria-pressed="${i===0}"><span><img src="${reel}${i}.webp" alt=""></span>${g}</button>`).join('')}</div>
 <figcaption>${t('U.N. Motion の実画面 · 合成した関節座標で合図を判定。カメラ不要。','U.N. Motion UI · Gestures detected from synthetic landmarks. No camera needed.')}</figcaption>
 </figure>
 </section>
 <nav>${nav}</nav>
 <section id="try">
 <div class="intro">${h('01',t('Web簡易体験','WEB DEMO'),t('動きを捉えて、アバターへ。','From camera to avatar.'))}
 <p>${t('U.N. Motion がカメラから動きと表情を読み取り、U.N. Avatar などのアプリに届けます。','U.N. Motion tracks movement and expressions from your camera and sends them to apps like U.N. Avatar.')}</p></div>
 <div class="duo">
 <div><strong>U.N. Motion</strong><span>${t("動きを捉える","Track motion")}</span><canvas class="stars" width="720" height="620" aria-label="${t('うさぎ座','Rabbit constellation')}"></canvas><b>${t('うさぎ座','Constellation')}</b></div>
 <i aria-hidden="true">⟶</i><div class="stage"><strong>U.N. Avatar</strong><span>${t("受け取って動く","Animate the avatar")}</span><div class="port"><img src="/software/un-avatar/portrait.png" alt="${t('月の案内人','Moon guide')}"></div><b>${t('月の案内人','Moon guide')}</b></div>
 </div>
 <div class="demo-note">
 <p>${t('ここでは負荷を抑えた簡易追跡です。動きの滑らかさや認識精度はブラウザーによっても変わります。','This lightweight demo varies in smoothness and tracking accuracy across browsers.')}</p>
 <p><strong>${t('Windows版','Windows app')}</strong>${t('では、対応カメラで60 fps撮影を選べます。目や口の動きも、あなたの表情に合わせて調整できます。',' · Select 60 fps capture on supported cameras and calibrate eye and mouth tracking to your expressions.')}</p>
 </div>
 <div class="control" hidden><button class="gold camera">${t('カメラで試す','Try camera')}</button><button class="example">${t('手を振る見本','Wave demo')}</button></div>
 <div class="meter" hidden><progress max="24837226" aria-label="${t('Web体験の読み込み','Loading the web demo')}"></progress><output></output></div>
 <div class="status" role="status">${t('カメラはオフです。','Camera off.')}</div>
 <p class="fine">${t('2つのアプリの連携を再現したWeb体験です。初回は約25 MBを読み込みます。映像は端末内で処理し、表示・録画・送信しません。マイクも使いません。','Web simulation of the two apps working together · About 25 MB on first camera use. Video stays on this device. No video display, recording, upload or microphone use.')}</p>
 </section>
 <section id="sources">
 <div>${h('02','INPUTS',t('両手はカメラ。<br><em>笑顔は iPhone。</em>','Hands on webcam.<br><em>Smiles on iPhone.</em>'))}
 <p>${t('Webカメラひとつで、表情も手も。さらに iPhone を足して、表情だけを任せることもできます。','A webcam alone can capture both hands and expressions. Add an iPhone to take over just the expressions.')}</p>
 <div class="inputs">${[t('Webカメラ','Webcam'),'Waidayo','iFacialMocap'].map((name,i)=>`<button data-input="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div>
 <div aria-live="polite">
 <p data-guide="0">${t('「カメラ・入力」で机のカメラを選び、頭や表情、腕、手など追いたい部位を指定します。','Select your webcam in Camera & inputs and choose which parts to track, from head and face to arms and hands.')}</p>
 <p data-guide="1" hidden>${t('「iPhone（Waidayo）/ VMC」を選択。Waidayo の「Sub Send Motion」で、このPCのIPアドレスと表示された受信ポートへ送ります。','Choose “iPhone (Waidayo) / VMC”. Enable Sub Send Motion in Waidayo and send to this PC’s IP address and the port shown.')}</p>
 <p data-guide="2" hidden>${t('「iPhone（iFacialMocap）」を選択。iFacialMocap の送信先に、このPCのIPアドレスと表示された受信ポートを指定します。','Choose “iPhone (iFacialMocap)”. Send from iFacialMocap to this PC’s IP address and the port shown.')}</p>
 </div><p class="phoneTip">${t('表情を分担するときは、iPhone 側の入力で「表情だけ受け取る」を選び、カメラ側の表情をオフに。','To split tracking, select “Track expressions only” for the iPhone input and turn off expressions on the webcam.')}</p>
 <p class="phoneTip">${t("カメラなしでも「マイクだけ」で口を動かせます。","Without a camera, use just a microphone to animate the mouth.")}</p>
 <a href="${manual}">${t('入力の設定を読む','Read the input guide')} ↗</a></div>
 <aside>${['manual-sources','source-waidayo','source-phone'].map((file,i)=>`<div data-panel="${i}" ${i?'hidden':''}>${shot(file+suffix,[t('机のカメラ','Desk camera'),'Waidayo','iFacialMocap'][i],t('実画面 · クリックで拡大','App screenshot · Enlarge for details'))}</div>`).join('')}</aside></section>
 <section id="features"><div>${h('03','TRACKING',t('配信中の、こんなとき。','While you’re live.'))}</div>
 <div class="cases">${cases.map(([n,j,e,a,b])=>`<article>
 ${n==='02'?`<button class="curve" aria-pressed="false"><svg viewBox="0 0 300 160" aria-hidden="true">
 <path d="M0 40H300M0 80H300M0 120H300" stroke="#869ac139"/>
 <path d="M0 113L12 128L24 110L36 118L48 95L60 99L72 70L84 71L96 36L108 48L120 19L132 34L144 22L156 45L168 35L180 71L192 67L204 98L216 92L228 120L240 104L252 128L264 113L276 120L288 92L300 99" fill="none" stroke="#ffc27e" stroke-width="2"/>
 <path d="M0 120C70 124 97 23 151 31S207 128 300 112" fill="none" stroke="#9dfff0" stroke-width="3"/></svg>
 <span>${t('補正の模式図 · 重ねる','Illustration · Overlay')}</span></button>`:
 `<button class="detailFilm ${n==='01'?'finger':'face'}" data-from="${n==='01'?3:0}"><video playsinline muted preload="none" src="${reel}.webm" poster="${reel}${n==='01'?1:0}.webp"></video><span>▶　${n==='01'?t('手の形を見る','Watch hands'):t('まばたきを見る','Watch a blink')}</span></button>`}
 <small>✦　${n}</small><h3>${t(j,e)}</h3><p>${t(a,b)}</p>
 <details><summary>${t('設定を見る','View settings')}</summary>${shot(['manual-sources'+suffix,'source-moves','source-parts'][n-1],[t("カメラの設定","Camera settings"),t("なめらかさの調整","Smoothing · JA"),t("追跡する部位","Tracked parts · JA")][n-1],'')}</details></article>`).join('')}</div>
 <div class="bridge"><video playsinline muted controls preload="none" poster="/software/un-avatar/play.jpg" src="/software/un-avatar/play.webm" aria-label="${t('U.N. Avatar 手元機器の試用映像','U.N. Avatar device preview')}"></video><div><strong>${t('手を下ろしたら、ゲームに戻ろう。','Lower your hands and get back to the game.')}</strong>
 <p>${t('見失った手は机の上、膝の上、体の横へ。カメラから手が外れたら、U.N. Avatar の「手元の機器」でキーボードやマウス、トラックボール、ゲームパッドを操作する姿に。','Lost hands can rest on the desk, in your lap or by your sides. When they leave the frame, U.N. Avatar can show your hands using a keyboard, mouse, trackball or gamepad.')}</p>
 <a href="/software/un-avatar/${en?'en/':''}#devices">${t('U.N. Avatar で手元を見る','See desk controls in U.N. Avatar')} →</a></div></div>
 <p>${t('ゲームの負荷が高いときは「配信を優先」で追跡を毎秒30回までに。','For demanding games, prioritise streaming to cap tracking at 30 updates per second.')}</p></section>
 <section id="record"><div>${h('04','MOTION CLIPS',t('踊りを録って、<br>次の舞台へ。','Keep the dance.'))}
 <p>${t('開幕のあいさつ、離席中の待ち姿、踊りの一節。最長10分、映像も音声も残さず動きだけを録ります。使いたい区間を選び、一度だけ、あるいは繰り返し再生。元の記録はそのままです。','Record up to ten minutes of motion without video or audio. Pick a greeting, an idle pose or a dance. Play the chosen range once or loop it, keeping the original intact.')}</p>
 <p>${t('録った姿に、今の声で口の動きを重ねる。動画や静止画も入力として使えます。動画には FFmpeg が必要です。','Add live lip sync to a recorded performance. You can also use a still image or a video as input. Video requires FFmpeg.')}</p>
 <details><summary>${t('2つの入力を重ねた再生画面','Two inputs in playback')}</summary>${shot('manual-home'+suffix,t('動きの再生','Motion playback'),t('青は机のカメラ、桃色は iPhone。','Webcam in blue, iPhone in pink.'))}</details>
 <a href="${manual}">${t('記録と書き出しの手順','Recording and export guide')} ↗</a></div>
 <div class="cut">
 <video muted playsinline preload="none" src="${reel}.webm" poster="${reel}1.webp" aria-label="${t('区間の再生例','Clip preview')}"></video>
 <div class="ruler">${gestures.map((name,i)=>`<button data-mark="${i}" aria-label="${name}"><img loading="lazy" src="${reel}${i}.webp" alt=""></button>`).join('')}<i></i></div>
 ${['IN','OUT'].map((name,i)=>`<label>${name}<input type="range" min="${i?0.5:0}" max="${i?15:14.5}" step="0.1" value="${i?6:3}" aria-label="${name}"><output>${i?'6.0':'3.0'} s</output></label>`).join('')}
 <div class="trim"><button class="gold playclip">${t('区間を再生','Play range')}</button><label><input type="checkbox"> ${t('繰り返す','Loop')}</label></div>
 <div class="caption">${t('Web体験 · 見本映像で区間を指定。製品が記録するのは動きだけです。','Web preview using a sample video. The app records only motion.')}</div>
 <dl>${[['.vrma','VRM'],['.anim','Unity · VRChat'],['.bvh','Blender'],['.glb',t('ゲーム制作','Game development')]].map(([f,d])=>`<div><dt>${f}</dt><dd>${d}<span>${f==='.bvh'?t('体と指','Body and fingers'):t('体・指・表情・目','Body, fingers, expressions and eyes')}</span></dd></div>`).join('')}</dl></div></section>
 <section id="output"><div>${h('05','OUTPUT',t('動きを、届ける。','Send the motion.'))}
 <p>${t('同じPCの U.N. Avatar へは UNLink で。配信とゲームでPCを分けるなら、合言葉を合わせて別のPCにも送れます。','Send motion to U.N. Avatar on the same PC via UNLink. Pair a second PC with a passphrase for a dual-PC stream.')}</p>
 <a href="/software/un-avatar/${en?'en/':''}">${t('U.N. Avatar の舞台へ','Visit U.N. Avatar')} →</a></div>
 <div>${shot('source-targets'+(en?'-en':''),t('送り先を選ぶ','Select outputs'),t('届けたい相手を、ひとつの画面で。','Choose where to send your motion.'))}<dl>${[['UNLink','U.N. Avatar','体・顔・指先','Body, face and fingers'],['VMC / UDP','VMC','対応アプリへ送信','Compatible motion receivers'],['OSC','VRChat','VRCFT 対応アバターへ表情のみ','Expressions only · VRCFT-compatible avatars']].map(([proto,title,j,e])=>`<div><dt>${proto}</dt><dd>${title}<span>${t(j,e)}</span></dd></div>`).join('')}</dl></div></section>
 <section id="start"><div>${h('06','WINDOWS x64',t('片手を振ってみよう。','Give it a wave.'))}
 <p>${t('無料 · コードはMIT。Windows 10 / 11 x64。U.N. Avatar などと一緒に。ゲームが重いときは「PC の負担」で「配信を優先」を選ぶと追跡は毎秒30回までに。','Free · MIT code · Windows 10 / 11 x64. Pair with U.N. Avatar. If the game stutters, choose “Put the stream first” to cap tracking at 30 updates per second.')}</p>
${install(t,'un-motion')}
 <p><a href="${repo}/releases/tag/${tag}">${tag} · ${t("単体版","Standalone")} · GitHub Releases ↗</a></p>
 <a href="${manual}">${t('取扱説明書','Manual')} ↗</a>　 <a href="${base}credits.txt" target="_blank" rel="noopener">${t('出典とライセンス','Credits')} ↗</a></div>
 <div>${shot('sky-asleep',t('開始前の画面','Before tracking'),t('まずは、金のボタンから。','Start with the gold button · Japanese UI.'))}<ol id="first-use"><li>${t('カメラを変えるなら「カメラ・入力」→「接続方法」。','To switch webcams, open the connection options under camera inputs.')}</li><li>${t('金のボタンで開始。手を振って、星座の手がついてくるか確認。','Press the gold button and wave. Watch the constellation follow your hand.')}</li><li>${t('同じPCで U.N. Avatar を開き、手を振る。','Open U.N. Avatar on the same PC and wave.')}</li></ol>
 <p class="fine">${t('旧 UNMF/Z からは、送受信側をともに UNLink 対応版へ。更新前に設定の控えを取ってください。','Back up your settings. When migrating from UNMF/Z, update both ends to versions that support UNLink.')}</p></div>
 </section></main><dialog><button aria-label="${t('閉じる','Close')}">×</button><img alt=""></dialog>`
}
