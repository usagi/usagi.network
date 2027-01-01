import {install} from './install.mjs'
const path='/software/un-avatar/',repo='https://github.com/usagi/un-avatar',tag='3.0.1'
export const avatarAssets=['software/chapters.css'].concat([...['empty','dress','mix'].flatMap(k=>['drop-'+k+'.png','drop-'+k+'-en.png']),...['base','writer','field','sway','local','lan'].flatMap(k=>['stage-'+k+'.png','stage-'+k+'-en.png']),...['lunary','blanca','gesture','pawsteps','hearts','smile','circle','sway'].flatMap(k=>[k+'.jpg',k+'.webm']),'manual-avatars.png','manual-avatars-en.png',...['trackball','mouse','gamepad'].flatMap(k=>['desk-'+k+'.png','desk-'+k+'.webm']),'change.webm','play.webm','before.jpg','change.jpg','play.jpg','fit-restored.png','fit-hover.png','fit-changed.png','icon.png','stage-dress.png','stage-dress-en.png','manual-dress-mix.png','dress.png','style.css','puppet.js','credits.txt','portrait.png'].map(f=>path.slice(1)+f))
export function avatar(en){
 const t=(a,b)=>en?b:a, lang=en?'en':'ja'
 const manual=repo+'/blob/'+tag+'/docs/manual.'+lang+'.md'
 const name=t('月の案内人','The moon guide')
 const choices=(type,labels,initial=0)=>'<div class="picks">'+labels.map(([a,b],i)=>`<button data-${type}="${i}" aria-pressed="${i===initial}">${t(a,b)}</button>`).join('')+'</div>'
 const stage=(mode,tools)=>`<div class="stage ${mode}" data-view="${mode}">
 <div class="sky"><div class="dial"></div><div class="skyline"></div><img src="${path}portrait.png" alt="${name}"><div class="port"></div></div>
 <div class="tools" inert>${tools}</div></div>`
 const screen=(title,items)=>`<figure class="screen">
 <figcaption>${title} <span>U.N. Avatar　 /　${t('表示例','Preview')}</span></figcaption>
 <button class="zoom" aria-label="${t('実画面を拡大','Enlarge screenshot')}"><img src="${path}${items[0][0]}.png" alt="${items[0][1]}"><b>⤢</b></button>
 ${items.length>1?'<div class="takes">'+items.map(([file,label],i)=>`<button data-file="${path}${file}.png" aria-pressed="${!i}">${label}</button>`).join('')+'</div>':''}</figure>`
 const suffix=en?'-en':''
 const views=(items)=>`<div class="views">${items.map(([file,ja,eng])=>`<figure class="screen"><button class="zoom" aria-label="${t(ja,eng)}"><img loading="lazy" src="${path}${file}.png" alt="${t(ja,eng)}"><b>⤢</b></button><figcaption>${t(ja,eng)}</figcaption></figure>`).join('')}</div>`
 const movie=(file,label)=>`<div class="reel ${file}"><video muted playsinline preload="none" poster="${path}${file}.jpg" aria-label="${label}" src="${path}${file}.webm"></video><button class="project" aria-label="${label}">${file==='change'?`<img src="${path}before.jpg" alt=""><img src="${path}change.jpg" alt="">`:''}<span>▶　${label}</span></button></div>`
 const particleActs=[
  ['pawsteps','Lunary','歩くと光る肉球','Glowing paw prints','mellow pink',8273065],
  ['gesture','Blanca;Redo','手の合図で「？」から星へ','Hand signs · from ? to stars','黒宇佐クルル',3290555],
  ['hearts',t('瑞希','Mizuki'),'足元からハート','Floating hearts','©Paryi · IKUSIA',5132797],
  ['circle','Dr.USAGI','円窓と星を灯す','Light the stars','USAGI.NETWORK']
 ]
 const acts=[...particleActs,
  ['lunary','Lunary','帽子 → 猫耳 → ヘッドホン','Cap → ears → headphones','mellow pink',8273065],
  ['blanca','Blanca;Redo','コートを脱ぎ着する','Toggle the coat','黒宇佐クルル',3290555],

  ['smile',t('ライム','Lime'),'星の瞳から笑顔へ','Starry eyes to a smile','あまとうさぎ',4876459]
 ]
 const chapters=[['dress','衣装','Wardrobe'],['look','光と揺れ','Look'],['fx','ギミック','FX'],['motion','動き','Motion'],['link','接続','Link'],['devices','手元','Desk'],['studio','映像','OBS'],['exporter','Unity','Unity'],['get','導入','Setup']]
 const text=(k,title,desc)=>`<small>✦　${k}</small><h2>${title}</h2><p>${desc}</p>`
 return `<main class="una">
 <section id="top">
 <div class="copy"><small><img width="44" height="44" src="/software/un-avatar/icon.png" alt=""> U.N. Avatar　 /　${tag}</small>
 <h1>${t('Unityなしで、<br><em>着替えよう。</em>','Change outfits.<br><em>Skip Unity.</em>')}</h1>
 <p>${t('買ったままの素体と衣装から、配信で動くあなたへ。<br>対応するVRChat用アバターも、登録したVRMも、配信中に早着替え。','Dress a supported VRChat avatar without opening Unity. Switch looks live with a click, even with VRM files.')}</p>
 <div class="actions"><a class="gold" href="#get">${t('入手する','Get the app')}　↓</a><a href="#dress">${t('着せてみる','Wardrobe')}　↓</a></div>
 </div>
 <div class="premiere">${movie('change',t('着替えを再生','Watch the change'))}<div class="basis">Dr.USAGI　/　U.N. Avatar · Spout　/　${t('実映像・無音','Silent footage')}</div></div>
 </section>
 <nav>${chapters.map(([id,j,e])=>`<a href="#${id}">${t(j,e)}</a>`).join('')}</nav>
 <section id="dress">
 <div class="copy">${text('01　 /　WARDROBE',t('買ったその服で、<br><em>今夜の配信へ。</em>','Wear it tonight.<br><em>No Unity needed.</em>'),t('素体と衣装の .unitypackage をフォルダーごとドロップ。対応する組み合わせを選ぶと、重なる服は自動で脱いでくれます。','Drop a folder of avatar and clothing .unitypackage files into U.N. Avatar. Pick a compatible combination and it removes overlapping clothes.'))}
 <p>${t('黒いドレスに、白いドレスの靴だけを。混ぜ着もシェイプキーの調整も、Unityを開かずに。保存したら、配信中は衣装を選ぶだけ。','Black dress, white shoes. Mix pieces from different outfits and fine-tune the fit with shape keys, all in the app. Save once, then switch outfits live.')}</p>
 <p>${t('衣装の対応素体名をご確認ください。別の素体用の服は自動ではフィットしません。Unityで改変済みなら Exporter から。','Check the outfit’s supported avatar. Clothes made for a different body won’t auto-fit. For Unity edits, use Unity Exporter.')}</p>
 <a class="guide" href="${repo}/blob/${tag}/docs/vrc-avatar.${lang}.md">${t('対応範囲と着せ方','Compatibility and dressing guide')} ↗</a></div>
 <div class="atelier">
 <div class="steps">${[t('読み込む','Drop'),t('着せる','Dress'),t('合わせる','Fit'),t('舞台へ','Stage')].map((v,i)=>`<button data-step="${i}" aria-pressed="${!i}">0${i+1}　${v}</button>`).join('')}</div>
 <div class="work">
 <button class="drop" data-next="1"><span class="files"><i>Avatar.unitypackage</i><i>Dress.unitypackage</i><b>✦</b></span><img class="target" src="${path}drop-empty${suffix}.png" draggable="false" alt=""></button>
 <button hidden class="workShot" data-next="2"><img src="${path}drop-dress${suffix}.png" alt="${t('素体と衣装を選ぶ','Select a body and clothes')}"><i></i></button>
 <button hidden class="workShot fit" data-next="fit"><img src="${path}fit-restored.png" alt="${t('脚を選んで変形範囲を確認','Select the leg to see nearby shapes')}"><i></i></button>
 <div hidden class="finale">${movie('change',t('着替えを再生','Play change'))}</div>
 </div>
 <div class="hint" aria-live="polite"></div>
 <div class="controls"><button data-back>←　${t('戻る','Back')}</button><button data-loupe aria-label="${t('画面を拡大','Enlarge view')}">⤢</button><button class="gold" data-forward></button></div>
 <div class="basis">${t('衣装調整は正式版に搭載。操作例の一部は試作時の画面です。','Fit tools are in the release. Some demo screens show an earlier build.')}</div>
 </div>
 </section>
 <section id="look"><div class="copy">${text('02　 /　LIGHT & MOTION',t('髪に光を、<br>耳に余韻を。','Catch the light.<br>Let it sway.'),t('夕暮れの配信には、少し暖かい光を。光の向きと影の濃さを合わせたら、髪が揺れて、ふわりと戻るところまで見届けて。','Warm the light for a sunset stream. Set the direction and depth of the shadows, then watch the hair swing and settle.'))}
 <dl class="shaders"><dt>VRM 0.x / 1.0</dt><dd>MToon　＋　SpringBone</dd><dt>VRChat</dt><dd>lilToon　＋　PhysBone</dd></dl>
 <p>${t('作者が仕込んだ質感と揺れを、UNAで再現。毛先と根元の違いを残したまま、揺れの強さを調整できます。','UNA reproduces the shading and motion built into your avatar. Adjust the sway while keeping the difference between roots and tips.')}</p>
 <button class="watchSway">▶　${t('髪とコートの揺れを見る','Watch hair and coat physics')}</button></div>
 <div class="lookStage">${screen(t('Dr.USAGI の衣装と調整','Dr.USAGI · wardrobe & settings'),[['stage-base'+suffix,t('素体標準','Default')],['stage-writer'+suffix,'Little Writer'],['stage-field'+suffix,'Field Drape'],['manual-avatars'+suffix,t('見た目','Appearance')],['stage-sway'+suffix,t('揺れの設定','Sway')]])}
 <div class="swayClip" hidden>${movie('sway',t('揺れを再生','Replay sway'))}</div>
 <p class="basis">${t('Little Writer は衣装別にフィット調整した着用例です。揺れの設定は同衣装の実測値、配信状況はデモ表示です。','Little Writer is shown after fitting. Sway counts are measured for this outfit. Streaming status is illustrative.')}</p>
 <div class="tailor">Nocturne Regalia　${t('Dr.USAGI 専用衣装　制作','One of a kind for Dr.USAGI · Made by')} <a href="https://first-trimester.booth.pm/">1st Trimester ↗</a><br>CYCR　<a href="https://booth.pm/${lang}/items/6269179">Little Writer ↗</a>　<a href="https://booth.pm/${lang}/items/8362173">Field Drape ↗</a></div></div>
 </section>
 <section id="fx"><div class="copy">${text('03　 /　VRCHAT ANIMATOR',t('歩くと、<br><em>足あとが光る。</em>','Every step <br><em>leaves a glow.</em>'),t('手の合図で、頭の横に「？」や星が浮かぶ。VRChat用アバターに作者が仕込んだギミックを、Animator とパーティクルごとUNAの舞台へ。','A hand sign brings up a question mark or a spray of stars. UNA plays the Animator and particle effects built into your VRChat avatar.'))}
 <div class="actModes"><button aria-pressed="true">${t('ギミック','Particle effects')}</button><button aria-pressed="false">${t('表情・小物・衣装','Faces & outfits')}</button></div>
 <div class="castDeck">${[particleActs,acts.slice(particleActs.length)].map((group,k)=>`<div class="cast" ${k?"inert":""}>${group.map(([id,name,ja,eng],i)=>`<button data-actfilm="${id}" aria-pressed="${!i}"><img src="${path}${id}.jpg" alt=""><span>${name}<strong>${t(ja,eng)}</strong></span></button>`).join("")}</div>`).join("")}</div>
 <a class="guide" href="${repo}/blob/${tag}/docs/vrc-avatar.${lang}.md">${t('表情・小物・ダイヤルの対応範囲','Supported expressions, toggles and dials')} ↗</a></div>
 <div class="theatre">${acts.map(([id,name,ja,eng,credit,sku],i)=>`<figure ${i?'inert':''}>${movie(id,t(ja,eng))}<figcaption>${name}　/　${sku?`<a href="https://booth.pm/${lang}/items/${sku}">${credit} · BOOTH ↗</a>`:credit}</figcaption></figure>`).join('')}</div>
 </section>
 <section id="motion"><div class="copy">${text('04　 /　MOTION',t('まばたきも、<br>指先も。','Beyond the blink.'),t('顔、目、口、体、指先。U.N. Motion や VMC 対応アプリから、それぞれの動きを受け取ります。髪や耳は、モデルに設定された PhysBone に沿って揺れます。','Bring in face, eye, mouth, body and finger movements from U.N. Motion or a VMC source. The avatar’s PhysBone settings give hair and ears their follow-through.'))}
 <p>${t('両手でハートを作ると、笑顔になってハートが飛ぶ。キーやMIDIパッドにも、表情・粒・動きを重ねて割り当てられます。VRChat用の姿で .vrma のダンスを踊り、終われば生の動きに戻ることも。','Make a heart with both hands to smile and scatter hearts. Assign expressions, particles and motion together to a key or MIDI pad. Play a .vrma dance on a VRChat avatar, then ease back into live tracking.')}</p>
 <a class="guide" href="/software/un-motion/${en?'en/':''}#try">${t("カメラで試す","Try the camera")} · U.N. Motion　→</a></div>
 ${stage('move','<span>'+t('Web展示 · 月の案内人','Web demo · Moon guide')+'</span>'+choices('coat',[['夜空','Night'],['薔薇','Rose'],['若葉','Fern']])+'<button data-pin aria-pressed="true">'+t('胸飾り','Brooch')+'</button><div class="gesture"><button data-turn="-1" aria-label="'+t('左に回す','Turn left')+'">↶</button><button data-act="nod">'+t('お辞儀','Bow')+'</button><button data-act="wave">'+t('手を振る','Wave')+'</button><button data-act="wink">'+t('ウインク','Wink')+'</button><button data-turn="1" aria-label="'+t('右に回す','Turn right')+'">↷</button><button data-act="reset">'+t('正面','Reset')+'</button></div>')}
 ${views([['avatar-keys','表情や演出にキーを割り当てる','Assign hotkeys · JA']])}
 </section>
 <section id="link"><div class="copy">${text('05　 /　UNLink',t('同じPCなら自動。<br><em>二台なら合言葉。</em>','One PC? Automatic.<br><em>Two? A passphrase.</em>'),t('ゲーム用のPCで動きを捉え、配信用のPCでアバターを動かす。U.N. Motion と U.N. Avatar を、同じLANでつなげます。','Capture movement on your gaming PC and animate your avatar on the streaming PC. UNLink connects U.N. Motion and U.N. Avatar across your LAN.'))}
 <div class="takes">${[t('同じPC','One PC'),t('別のPC・LAN','Two PCs · LAN')].map((x,i)=>`<button data-pcs="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>
 <p class="howLink" aria-live="polite">${t('同じPCなら、両方を起動するだけ。UNLink が相手を自動で見つけて接続します。','On one PC, launch both apps. UNLink finds and connects them automatically.')}</p>
 <a class="guide" href="/software/un-motion/">U.N. Motion　→</a></div>
 <div class="wiring"><div class="machines"><div><img src="/software/un-motion/icon.png" alt="">U.N. Motion</div><span>UNLink <b>⟶</b></span><div><img src="${path}icon.png" alt="">U.N. Avatar</div></div>
 ${screen('UNLink · '+t('動きの設定','Motion settings'),[['stage-local'+suffix,t('自動接続','Auto-connect')]])}</div></section>
 <section id="devices"><div class="copy">${text('06　 /　AT YOUR DESK',t('キーボードから、<br><em>ゲームパッドへ。</em>','From keys<br><em>to controller.</em>'),t('打つたびに指が跳ねる。トラックボールに親指を添える。ゲームパッドを握れば、両手がそちらへ。','Fingers tap the keys. A thumb rolls the trackball. Pick up a controller and both hands follow.'))}
 <p>${t('手を振って、また手元へ。U.N. Motion のカメラに映った手だけ、あなたの動きが優先されます。手を下ろして映らなくなると操作に戻ります。','Wave to your audience. U.N. Motion takes over just the hand in view. Drop it out of frame to resume the device pose.')}</p>
 <details><summary>${t('手元の機器を設定する','Set up devices')}</summary>
 ${screen(t('アバター → 動き → 手元の機器','Avatar → Motion → Devices at hand'),[['avatar-devices'+suffix,t('映したい機器を選ぶ','Choose visible devices')]])}
 <dl>${[[t('キーボード','Keyboard'),t('初期設定では別のキーが光り、打つリズムが伝わります。入力前に表示を止めるキーも設定できます。','By default, other keys light up to convey your typing rhythm. Assign a shortcut to pause the display before entering private text.')],[t('マウス・トラックボール','Mouse and trackball'),t('手元の機器に合わせて、マウスとトラックボールの見た目を選べます。','Choose the mouse or trackball shape to match your setup.')],[t('ゲームパッド','Gamepad'),t('Windows が Xbox 用として認識する機器に対応。キーボードと併用すると、最後に使った方に持ち替えます。','Use a pad Windows recognizes as an Xbox controller. Hands switch to the last device used.')]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>
 <a class="guide" href="/software/un-motion/#try">${t('U.N. Motion で手を振ってみる','Try waving in U.N. Motion')} →</a></div>
 <div class="desk" data-take="0">
 <div class="cameraBar"><strong>${t('手元のカメラ','Desk camera')}</strong><div>${[t('手元','Hands'),t('上半身','Portrait')].map((s,i)=>`<button data-angle="${i}" aria-pressed="${i===0}">${s}</button>`).join('')}</div></div>
 <div class="deskFilm">
 <button class="lens" aria-label="${t('再生','Play')}"><video playsinline muted preload="none" src="${path}desk-trackball.webm" poster="${path}desk-trackball.png"></video><span aria-hidden="true">▶</span></button>
 <div class="scrub"><button aria-label="${t('再生','Play')}">▶</button><input aria-label="${t('再生位置','Position')}" type="range" min="0" max="12" step="0.1" value="0"><output>0:00 / 0:12</output></div>
 </div>
 <div class="angles">${[['desk-trackball',t('トラックボール','Trackball')],['desk-mouse',t('マウス','Mouse')],['desk-gamepad',t('パッド','Gamepad')],['play',t('正面から','Front view')]].map(([file,label],i)=>`<button data-reel="${file}" aria-pressed="${i===0}"><span><img loading="lazy" alt="" src="${path}${file}.${i===3?'jpg':'png'}"></span>${label}</button>`).join('')}</div>
 <div class="frontCuts" hidden>${[t('キー','Keys'),t('トラックボール','Trackball'),t('マウス','Mouse'),t('パッド','Pad')].map((v,i)=>`<button data-seek="${[0,2.2,4.5,6.7][i]}">${v}</button>`).join('')}</div>
 <div class="basis" aria-live="polite"></div></div></section>
 <section id="studio"><div class="copy">${text('07　 /　SPOUT2',t('映したいところだけ。','Frame your shot.'),t('雑談では表情を大きく。衣装を披露するときは足元まで。舞台の「映す範囲」で画角を決め、背景を透明にして、配信画面に重ねます。','Come close for a chat or pull back to show a whole outfit. Set the framing on stage and use a transparent background for your stream overlay.'))}
 <p>${t('OBS で「Spout2 Capture」を追加し、送信名を選びます。透過ウィンドウの取り込みも使えます。','Add Spout2 Capture in OBS and select the sender name. You can also capture a transparent window.')}</p></div>
 ${stage('frame',choices('zoom',[['全身','Full'],['胸上','Bust'],['顔','Face']],1)+'<button data-bg aria-pressed="false">'+t('透過の見本','Alpha preview')+'</button>')}
 ${views([['avatar-output'+suffix,'OBSへ送信する','Send to OBS'],['avatar-sign'+suffix,'着替え中の看板を選ぶ','Choose an outfit transition sign']])}
 </section>
 <section id="exporter"><div class="copy">${text('08　 /　UNITY EXPORTER',t('改変した姿も、<br>そのまま舞台へ。','From your Unity project.'),t('Unityで組み上げたアバターには、U.N. Avatar Unity Exporter を。Wardrobe に衣装を登録して書き出せば、舞台から着替えられます。','Use U.N. Avatar Unity Exporter for a customized avatar. Register outfits in Wardrobe before exporting to switch them on stage.'))}
 <div class="actions"><a class="gold" href="vcc://vpm/addRepo?url=https%3A%2F%2Fusagi.github.io%2Fun-avatar%2Fvcc%2Findex.json">${t('VCCに追加','Add to VCC')} ↗</a><a href="${repo}/blob/${tag}/docs/vrc-avatar.${lang}.md">${t('書き出し手順','Export guide')} ↗</a></div></div>
 <div class="notes"><h3>${t('手元にあるのは？','What do you have?')}</h3><dl>
 <dt>.unitypackage　/　ZIP</dt><dd>${t('対応する素体と衣装は直接ドロップ。UnityもExporterも不要です。','Drop supported packages into Avatar directly. No Unity or Exporter required.')}</dd>
 <dt>VRM 0.x　/　1.0</dt><dd>${t('ファイルを直接開く。衣装ごとに書き出したVRMもまとめて登録できます。','Open directly. Group VRM files for different looks together.')}</dd>
 <dt>Unity　→　.unavatar</dt><dd>${t('VCCでプロジェクトにExporter 3.0を導入。書き出したファイルを舞台へ。','Install Exporter 3.0 in your project through VCC. Drop the exported file onto the stage.')}</dd></dl></div></section>
 <section id="get"><div class="copy">${text('09　 /　WINDOWS x64',t('あなたの舞台へ。','Open your stage.'),t('無料 · コードはMIT。お手持ちのアバターを使えます。描画負荷はモデルや出力解像度によって変わります。','Free · MIT code. Bring your own avatar. Rendering load depends on the model and output resolution.'))}
${install(t,'un-avatar')}
 <a class="guide" href="${repo}/releases/tag/${tag}">${tag}　${t("単体版","Standalone")} · GitHub Releases ↗</a>
 <a class="manual" href="${manual}">${t('取扱説明書','Manual')} ↗</a></div>
 <div class="notes" id="first-use"><h3>${t('初めての舞台','First steps')}</h3><ol>
 <li>${t('Windows 10 / 11（64ビット）、DirectX 12 または Vulkan 対応 GPU を用意。','Use Windows 10 or 11 (64-bit) with a DirectX 12 or Vulkan GPU.')}</li>
 <li>${t('お手持ちのVRMをウィンドウにドロップ。舞台に姿が映れば準備完了。対応衣装がある場合は、利用条件を確認して素体と衣装の .unitypackage をまとめてドロップ。','Drop your VRM file into the window and look for your avatar on stage. For a matching outfit, check usage rights and drop both .unitypackage files together.')}</li>
 <li>${t('U.N. Motion などで動きをつなぎ、OBS のプレビューで見え方を確認。','Connect U.N. Motion or another tracker and check the result in OBS.')}</li></ol>
 <p>${t('旧版から移行する場合は、先に設定を控えてください。U.N. Motion との連携には双方の UNLink 対応版が必要です。','Back up your settings before upgrading. Both Avatar and Motion need UNLink support to work together.')}</p>
 <p>${t('展示の「月の案内人」はブラウザー用のオリジナル作品です。製品の描画・追跡機能とは異なります。','The moon guide is an original web demonstration with its own rendering and motion.')}</p><p>Nocturne Regalia — <a href="https://first-trimester.booth.pm/">1st Trimester ↗</a>　/　Little Writer &amp; Field Drape — CYCR (Cyber Critter)</p><a href="${path}credits.txt" target="_blank" rel="noopener">${t('出典とライセンス','Credits and licenses')} ↗</a></div></section>
 </main><dialog><button aria-label="${t('閉じる','Close')}">×</button><img loading="lazy" src="${path}dress.png" alt="${t('衣装と小物を選ぶ画面','Outfit and accessory selection (Japanese UI)')}"></dialog>`
}


