import {install} from './install.mjs'
import {pass} from './windscreen.mjs'
const path='/software/un-virtual-eye-tracker/',repo='https://github.com/usagi/un-virtual-eye-tracker',version='2.2.0'
export function vet(en){
 const t=(a,b)=>en?b:a,lang=en?'en':'ja'
 const chapters=[['drive','運転席','Drive'],['tune','調整','Tune'],['source','接続','Inputs'],['get','導入','Get']]
 const shot=(file,title,both=false)=>`<figure><button class="shot" aria-label="${t('拡大','Enlarge')} · ${title}"><img src="${path}${file}${en&&both?'-en':''}.png" alt="${title}" loading="lazy"><span>⤢</span></button><figcaption>${title}${en&&!both?' · JA':''}</figcaption></figure>`

 return `<main class="vet">
 <section id="top"><div><small><img src="${path}icon.png" alt=""> U.N. Virtual Eye Tracker　/　${version}</small>
 <h1>${t('首を少し右へ。<br><em>ミラーが見える。</em>','A small turn.<br><em>A clear view.</em>')}</h1>
 <p>${t('目を画面に戻しても、ミラーは視界の中に。Webカメラと U.N. Motion で、専用のアイトラッカーがなくても、首の動きから始められます。','Turn your head, then look back at the screen. The mirror stays in view. Start with head movement using a webcam and U.N. Motion. No dedicated eye tracker required.')}</p>
 <div class="actions"><a href="#get" class="primary">${t('入手する','Get UNVET')} ↓</a><a href="#drive">${t('実画面を見る','See the app')} ↓</a></div>
 <p class="games"><a href="https://store.steampowered.com/app/227300/Euro_Truck_Simulator_2/" target="_blank" rel="noopener">Euro Truck Simulator 2 ↗</a> <a href="https://store.steampowered.com/app/270880/American_Truck_Simulator/" target="_blank" rel="noopener">American Truck Simulator ↗</a></p></div>
 <div class="sim">
 <div class="glass">${pass()}<div class="legend">✦　${t('ドライビング体験','DRIVING PREVIEW')}</div></div>
 <div class="buttons">${[[0,'左ミラー','Left mirror'],[1,'正面','Ahead'],[2,'計器','Gauges'],[3,'右ミラー','Right mirror']].map(([i,j,e])=>`<button data-pose="${i}" aria-pressed="${i===1}">${t(j,e)}</button>`).join('')}</div>
 <p class="readout" aria-live="polite"></p>
 <div class="note">${t('視点の動きを示す模式図です。ゲーム映像ではありません。','Illustration of camera behavior. No game footage.')}</div></div></section>
 <nav>${chapters.map(([id,j,e])=>`<a href="#${id}">${t(j,e)}</a>`).join('')}</nav>
 <section id="drive"><div><small>01　 /　 DRIVING</small>
 <h2>${t('首は右へ、<br><em>目は画面へ。</em>','Head right.<br><em>Eyes on screen.</em>')}</h2>
 <p>${t('ミラーを確認しようと首を振ると、画面を見る目は自然と反対へ。ドライビングモードでは、このときも横を向いた視点を保ち、首を正面に戻すと保持を解除します。','When you turn to check a mirror, your eyes naturally turn back towards the screen. Driving mode holds the side view until you face forward again.')}</p>
 <dl class="angles"><div><dt>${t('首','Head')}</dt><dd>+22°</dd></div><div><dt>${t('目','Eyes')}</dt><dd>−24°</dd></div><div><dt>${t('視点','View')}</dt><dd>+56%</dd></div></dl>
 <a href="#top">${t('運転席で試す','Try the preview')} ↑</a></div>
 ${shot('hold',t('右ミラーを見ているときの入力再生例 · ゲーム送信停止中','Right mirror · input replay with game output off'),true)}</section>
 <section id="tune"><div><small>02　 /　 RESPONSE</small><h2>${t('計器を読んでも、<br><em>景色はそのまま。</em>','Read the dials.<br><em>Keep the horizon.</em>')}</h2>
 <p>${t('下を見たときだけ視点が動きすぎるなら、下向きの不感帯を広げます。上を見上げるときの感度はそのままに。','Widen the downward dead zone to check the gauges without tipping the view. Your upward response stays the same.')}</p>
 <ul>${[t('少ない首振りで動かすなら「首だけの開始角」を小さく。','Reduce the head-only start angle for smaller turns.'),t('遠いミラーまで見るなら「左右の感度」を高く。','Increase horizontal sensitivity to reach the far mirror.'),t('すぐ正面に戻るなら「視点の保持」を高く。','Increase view hold if the camera springs back too soon.')].map(x=>'<li>'+x+'</li>').join('')}</ul></div>
 <div><div class="buttons"><button data-tab="0" aria-pressed="true">${t('基本','Basics')}</button><button data-tab="1" aria-pressed="false">${t('上下','Vertical')}</button></div>
 ${shot('cockpit',t('ドライビングの基本設定','Driving settings'),true)}${shot('pitch',t('上と下を別々に調整','Independent up and down response'))}</div></section>
 <section id="source"><div><small>03　 /　 TRACKING</small><h2>${t('いつものカメラで、<br><em>運転席へ。</em>','Your webcam.<br><em>Your cab.</em>')}</h2>
 <p>${t('同じPCなら U.N. Motion の「送り先」で U.N. Avatar への送信をオンにし、UNVETで UNLink を選択。別のPCから受け取るなら VMC / OSC を選び、ポート番号を合わせます。','On one PC, enable output to U.N. Avatar in U.N. Motion and select UNLink in UNVET. For another PC, choose VMC / OSC and match the port numbers.')}</p>
 <p>${t('iFacialMocap からの直接入力にも対応。入力の変更を保存したら、UNVETを再起動します。','Direct input from iFacialMocap is also supported. Save your input choice and restart UNVET.')}</p>
 <a href="/software/un-motion/${en?'en/':''}">${t('カメラで試す','Try camera tracking')} · U.N. Motion →</a></div>
 ${shot('connection',t('アプリ設定 → 接続','App settings → Connection'))}</section>
 <section id="get"><div><small>04　 /　 WINDOWS 10 · 11　 x64</small><h2>${t('最初の一走へ。','Your first drive.')}</h2>
<p>${t('無料 · コードはMIT。U.N. Motion などから頭の動きを受信。カメラの処理は送信側で行います。','Free · MIT code. Receive head motion from U.N. Motion or another tracker. Camera processing runs on the sender.')}</p>
 ${install(t,'un-virtual-eye-tracker')}
 <p><a href="${repo}/releases/tag/${version}">${version} · ${t("単体版","Standalone")} · GitHub Releases ↗</a>　<a href="${repo}/blob/${version}/docs/manual.${lang}.md">${t('取扱説明書','Manual')} ↗</a>　<a href="${path}credits.txt" target="_blank" rel="noopener">${t('出典とライセンス','Credits')} ↗</a></p>
 <p class="note">${t('更新前に設定の控えを。旧 UNMF/Z からの移行は送受信側とも UNLink 対応版に更新してください。','Back up settings first. When migrating from UNMF/Z, update both ends to releases with UNLink support.')}</p></div>
 <ol id="first-use"><li>${t('トラッキングを開始し、ゲームより先に UNVET を開く。','Start tracking and open UNVET before the game.')}</li><li>${t('画面中央を見て「自動で正面合わせ」。','Look at screen center and calibrate.')} <kbd>Ctrl + F8</kbd></li><li>${t('停車中に「送信を許可」。顔を少し横に向けて視点を確認。起動時は毎回停止しています。','Enable output while parked. Turn your head slightly to check the view. Output starts off every time.')} <kbd>Ctrl + Shift + F8</kbd></li></ol></section>
 </main><dialog><button aria-label="${t('閉じる','Close')}">×</button><img alt=""></dialog>`
}
