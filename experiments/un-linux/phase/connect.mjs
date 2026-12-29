import {install} from './install.mjs'
const base='/software/un-connect/',repo='https://github.com/usagi/un-connect'
export const connectAssets='style.css connect.js stage.js wave.webm outfit.webm reward-flow.svg wave-action.jpg outfit-action.jpg credits.txt icon.png manual-connections home-fix-reading recap-lower'.split(' ').map(s=>base.slice(1)+(s.includes('.')?s:s+'.png'))
export function connect(en){
 const t=(j,e)=>en?e:j
 const nav=[['voice','音声認識','Captions'],['translate','翻訳','Translate'],['speech','読み上げ','Speech'],['obs','配信演出','Overlays'],['custom','自作演出','Custom'],['flow','フロー','Flows'],['moderation','モデレーション','Moderation'],['cast','AI共演','Co-host'],['behind','配信ログ','Live log'],['prepare','配信準備','Set up'],['review','振り返り','Recap'],['start','導入','Get']]
  const shots=(items)=>`<div class="prints">${items.map(([file,j,e])=>{
 const src=file==='reward-flow'?base+'reward-flow.svg':(['manual-live','manual-setups','manual-recap','connect-obs'].includes(file)?'/software/un-virtual-avatar-connect/':base)+file+'.png'
 return `<button class="shot" aria-label="${t('拡大','Enlarge')} · ${t(j,e)}"><img loading="lazy" width="1360" height="820" src="${src}" alt="${t(j,e)}"><span>${t(j,e)} <b aria-hidden="true">⤢</b></span></button>`
 }).join('')}</div>`
 const heading=(n,label,j,e)=>`<small>✦　${String(n).padStart(2,'0')}　/　${label}</small><h2>${t(j,e)}</h2>`
 const screen=theatre(t,en)
 const live=`<div class="program">${screen('live')}<div class="triggers tools">${[
 ['chat','wink','コメント','Chat'],['wave','wave','チャネポ','Points'],['raid','nod','レイド','Raid'],['cheer','wink','ビッツ','Bits'],['gift','wave','サブギフト','Gift subs']
 ].map(([event,act,j,e],i)=>`<button data-event="${event}" data-act="${act}" data-take="${i}" aria-pressed="${i===2}">${t(j,e)}</button>`).join('')}</div></div>`
 const game=`<div class="program quest">${screen('game')}<div class="triggers tools">${[t('崖をのぞく','Peek over'),t('助走して跳ぶ','Run and jump'),t('星を灯す','Light the star')].map((name,i)=>`<button data-play="${i}" data-act="${['nod','wink','wave'][i]}" aria-pressed="${!i}">${name}</button>`).join('')}</div></div>`
 const prep=`<div class="preset"><div class="triggers"><button data-preset="0" aria-pressed="true">${t('配信前','Before')}</button><button data-preset="1" aria-pressed="false">${t('ゲーム配信を適用','Apply gaming preset')}</button><button data-preset="2" aria-pressed="false">${t('元に戻す','Restore')}</button></div>
 <div class="devices" aria-live="polite">${['OBS Studio','U.N. Motion','U.N. Avatar'].map((a,i)=>`<span>${a}<b data-off="${t('停止中','Closed')}" data-on="${t('起動中','Open')}" data-stay="${t('そのまま','Keep open')}">${i?t('停止中','Closed'):t('起動中','Open')}</b></span>`).join('')}</div></div>`
 const tutorial=(key,j,e)=>`<a href="${repo}/blob/3.0.1/docs/manual/tutorials/${key}.md">${t(j,e)} ↗</a>`
 const rewards=`<div class="rewardDesk">
 <div class="rewardGraph" role="group" aria-label="${t('交換する報酬を選ぶ','Choose a reward')}">
 ${['wave','change'].map((id,i)=>`<button data-reward="${id}" aria-pressed="${!i}"><span>${i?t('お着替えして！','Change outfits!'):t('手を振って！','Wave to me!')}</span><b>✦　${i?'1,000':'300'}　▶</b></button>`).join('')}
 <button class="flowMap" data-diagram aria-label="${t('実行した全配線を拡大','Enlarge full wiring')}">
 <svg viewBox="0 0 400 296" aria-hidden="true">
 <path d="M104 66V116" class="liveWire"/>
 <path d="M104 176V226" class="changeWire"/>
 ${[0,1].map(i=>`<g transform="translate(0 ${i*110})" class="${i?'changeWire':'waveWire'}">
 <path d="M185 146H242"/><circle cx="185" cy="146" r="5"/><circle cx="242" cy="146" r="5"/>
 <rect x="23" y="116" width="162" height="60"/><text x="104" y="139">flow.branch</text><text x="104" y="163">${i?'atelier-change':'atelier-wave'} ?</text>
 <rect x="242" y="116" width="152" height="60"/><text x="318" y="139">process.spawn</text><text x="318" y="163">${i?'change':'wave'}</text>
 <text x="214" y="134">then</text></g>`).join('')}
 <rect x="23" y="6" width="162" height="60"/><text x="104" y="30">Twitch</text><text x="104" y="53">EventSub</text>
 <text x="166" y="98">reward.id</text><text x="137" y="208">else</text>
 <circle cx="104" cy="66" r="5"/><circle cx="104" cy="116" r="5"/><circle cx="104" cy="176" r="5"/><circle cx="104" cy="226" r="5"/>
 </svg><span>${t('全15ノードの配線を見る','View all 15 nodes')}　⤢</span></button>
 </div>
 <div class="rewardFilm">
 ${['wave','change'].map((id,i)=>`<video muted playsinline preload="none" poster="${base+(i?'outfit':'wave')}-action.jpg"  data-src="${base+(i?'outfit.webm':'wave.webm')}" aria-label="${i?t('Field Drapeに着替える','Changing into Field Drape'):t('手を振るDr.USAGI','Dr.USAGI waves')}" ${i?'hidden':''}></video>`).join('')}
 <span role="status"></span></div>
 </div>`
 const flow=`<section id="flow" class="rewardShow"><span id="signal" aria-hidden="true"></span><div class="invite">${heading(6,'FLOWGRAPH STUDIO','チャネポで、<br>推しが手を振る。<br>お着替えする。','Channel Points. <br>A wave. A whole<br>new outfit.')}
 <p>${t('視聴者が引き出す、推しのリアクション。Twitchの報酬と演出を線でつないで、あなたの配信だけの遊びを作ろう。','Let viewers cue the action. Wire Twitch rewards to reactions in Flowgraph and give your audience a part in the show.')}</p>
 <strong>${t('どっちの報酬を交換する？','Which reward would you redeem?')}</strong>
 <div class="recipes">${tutorial('stream-control','演出の組み方','Stream controls')}</div>
 <div hidden>${shots([['reward-flow','収録に使った配線 · 15ノード / 18接続','Recorded flow · 15 nodes / 18 edges']])}</div></div>
 <div class="rewardPreview">${rewards}<aside>${t('Connectにテスト用の交換イベントを入力し、専用の補助プログラムを介してAvatarを動かした収録映像です。着替えの待ち時間は短縮しています。','Recorded with test redemptions in Connect and a custom helper controlling Avatar. Outfit loading time is shortened.')}</aside></div></section>`
 const demo=(id,labels,panels,initial=0)=>`<div class="demo" data-demo="${id}">${screen(id)}<div aria-live="polite" class="film">${panels.map((html,i)=>`<div class="scene"${i===initial?'':' hidden'}>${html}</div>`).join('')}</div><div class="triggers">${labels.map((label,i)=>`<button aria-pressed="${i===initial}" data-scene="${i}">${label}</button>`).join('')}</div></div>`
 const mic=demo('mic',[t('もう一度','Replay'),t('続ける','Continue'),t('最後まで','Finish')],[t('せーの、','Ready…'),t('せーの、あの星まで','Ready… all the way to the star'),t('せーの、あの星まで跳ぶよ！','Ready… all the way to the star. Jump!')].map(s=>`<strong class="spoken">${s}</strong>`))
 const international=demo('world',[t('日本語だけ','Japanese only'),t('英語も添える','Add English'),t('韓国語も添える','Add Korean')],[1,2,3].map(n=>`<div class="langs">${[['ja','あと一人、一緒にやる？'],['en','One spot left. Who’s in?'],['ko','한 자리 남았어요!']].slice(0,n).map(([lang,line])=>`<div lang="${lang}">${line}</div>`).join('')}</div><span class="chatPop">${['Yuki　あと一人だね','Nova　Can I join?','별　저요!'][n-1]}</span>`),1)
 const voices=[
  ['VOICEVOX','https://voicevox.hiroshiba.jp/'],
  ['COEIROINK','https://coeiroink.com/'],
  ['AivisSpeech','https://aivis-project.com/#products-aivisspeech'],
  ['VOICEPEAK','https://www.ah-soft.com/voice/'],
  [t('棒読みちゃん','BouyomiChan'),'https://chi.usamimi.info/Program/Application/BouyomiChan/'],
  [t('Windows 標準音声','Windows voices'),`https://support.microsoft.com/${en?'en-us':'ja-jp'}/windows/4486e345-7730-53da-fcfe-55cc64300f01`]
 ]
 const voiceLinks=`<div class="voiceLinks"><strong>${t('Connectで使える読み上げソフト・音声','Voice apps and voices supported by Connect')}</strong><ul>${voices.map(([name,url])=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}<span aria-hidden="true">↗</span></a></li>`).join('')}</ul></div>`
 const speech=demo('speech',[t('届いたコメント','Incoming chat'),t('読み方を直す','Fix pronunciation')],[0,1].map(i=>`<span class="chatPop"><b>${t('星海','Asteria')}</b>　${t('初見です！ 星海といいます','Hi, I’m Asteria!')}</span><strong class="spoken"><i aria-hidden="true">◖))　</i><span>${i?t('しょけんです！ ほしみといいます','Hi, I’m As-teer-ee-ah!'):t('しょけんです！ せいかいといいます','Hi, I’m As-ter-eye-ah!')}</span></strong>`))
 const obs=`<div class="program studio">${screen('studio')}<div class="triggers">${['paper','moon','beam','plain'].map((key,i)=>`<button data-look="${key}" aria-pressed="${!i}">${t(['紙吹雪','月','光の帯','文字だけ'][i],['Confetti','Moon','Ribbon of light','Just text'][i])}</button>`).join('')}</div></div>`
 const scene=(id,n,key,j,e,copy,body,foot)=>`<section class="feature" id="${id}"><div>${heading(n,key,j,e)}<p>${copy}</p>${foot}</div>${body}</section>`
 const original=`<div class="program original">${screen('original')}<div class="triggers">${[['raid','レイド','Raid'],['cheer','ビッツ','Bits'],['gift','サブギフト','Gift subs']].map(([key,j,e],i)=>`<button data-custom="${key}" aria-pressed="${!i}">${t(j,e)}</button>`).join('')}</div></div>`
 const mod=demo('moderation',[t('連投が来たら','Flood of posts'),t('10分間タイムアウト','Time out for 10 min')],[false,true].map(done=>`<div class="modlines"><span><b>Nova</b>　${t('そこ、跳べる？','Can you jump that?')}</span>${done?`<span><b>Yuki</b>　${t('助走つけて！','Get a running start!')}</span><span><b>Luna</b>　${t('いけー！','Go!')}</span>`:'<span>Comet　★★★</span>'.repeat(3)}</div>`))
 const atelier=scene('custom',5,'CUSTOM OVERLAYS','あなたの配信にしか<br>ない演出を。','An entrance<br>only you can make.',t('24人のレイドなら、夜空に24個の星。サブギフトが5件届いたら、五芒星をひとつ。あなたなら、何を描く？','A party of 24 arrives as 24 stars. Five gift subs trace a five-pointed star. What would you draw?'),original,`<p class="lead">${t('内蔵テンプレートの絵や音を替えるところから、APIで描くオリジナル演出まで。字幕はそのまま、お知らせだけを作り替えることもできます。','Swap the art and sounds in a built-in template, or create a whole new animation with the API. Keep your captions and redesign just the alerts.')}</p><div class="recipes"><a href="${repo}/blob/3.0.1/docs/manual/own-page${en?'.en':''}.md">${t('HTMLで作る','Create in HTML')} · UNC.start ↗</a><a href="${repo}/blob/3.0.1/docs/manual/obs-browser-sources.md">${t('字幕データを使う','Use live data')} · /output ↗</a></div>`)
 const guard=scene('moderation',7,'MODERATION','盛り上がりはそのままに、<br>連投はひと休み。','Keep the conversation.<br>Pause the flood.',t('同じ投稿で埋まるチャットから、みんなの声を取り戻す。モデレーターの合図でタイムアウト。荒れたときにはシールドモード。対処の手順も自分のフローに。','Give everyone a chance to be heard. Wire a moderator’s command to a timeout, or turn on Shield Mode when chat gets out of hand.'),mod,`<div class="recipes">${tutorial('twitch-moderation','モデレーター用のフロー例','Moderator flow example')}</div><aside>${t('配信イメージ。実際のチャットには接続しません。','Illustration only. No live chat connection.')}</aside>`)
 const opening=`
 ${scene('voice',1,'LIVE CAPTIONS','しゃべるそばから、<br>配信に字幕。','Sound off.<br>Still with you.',t('マイクに話すと、その場で声が文字になる。音を出せない帰り道の電車でも、あなたの実況がちゃんと届く。','Even on the train without headphones, viewers can follow you. Turn speech into live captions right on your PC.'),mic,`<p class="lead">${t('声の認識はこのPCの中で。AIの相棒も、あなたが話し終わるのを待ってから返事をします。','Whisper revises one line as you speak. Let your AI co-host respond only when you finish.')}</p><div class="recipes">${tutorial('voice-input','音声認識の使い方','Using Vosk and Whisper')}</div>`)}
 ${scene('translate',2,'TRANSLATION','「一緒にやる？」を、<br>海の向こうへ。','Invite the world<br>to play.',t('日本語で誘ったら、英語と韓国語の字幕が同時に出る。訳文だけを声にすれば、プレイ中で画面を見ていない仲間にも届く。','Translate one invitation into English and Korean in parallel. Keep the original on screen and send just the translation to a voice.'),international,`<aside>${t('字幕とコメントの作例','Example captions and chat.')}</aside><div class="recipes">${tutorial('translate-multilang','ふたつの言語に訳すフロー','A bilingual translation flow')}</div>`)}
 <section id="speech" class="feature"><div>
 ${heading(3,'CHAT TO SPEECH','プレイの最中も、<br>コメントが耳に届く。','Eyes on the game.<br>Ears on chat.')}
 <p>${t('「初見です！」に、すぐ「いらっしゃい」。名前の読み方も配信中に直せます。字幕の表記はそのまま、次のひと言から好きな読みで。','Welcome a newcomer without looking away. Correct the pronunciation of a name mid-stream. The next line sounds right and the spelling stays intact.')}</p>
 <div class="recipes">${tutorial('dictionary-editor-and-quick-add','読み方の直し方','Correct a reading')}</div></div>
 <div>${speech}<div class="listen"><button type="button" data-say hidden>${t('▶　この端末の声で聴く','▶　Use this device’s voice')}</button><aside data-voice-note>${t('読み分けの例','Pronunciation example')}</aside></div></div>
 ${voiceLinks}</section>
 ${scene('obs',4,'ON AIR','レイドが来たら、<br>画面いっぱいに紙吹雪。','Give every arrival<br>an entrance.',t('24人がレイドでやって来た。今夜の配信なら、どう迎える？　Connectの演出を切り替えてみよう。','A raid brings 24 viewers. How will you welcome them? Try the built-in Connect styles.'),obs,`<p class="lead">${t('いつもの絵や音に替えて、舞台裏で試写。配信に出すのは、気に入ってから。通知だけ自分で描くこともできます。','Add one OBS browser source. Bring your own art and sounds, or redesign just the alerts in HTML, CSS and JavaScript. Preview before going live.')}</p><div class="recipes"><a href="${repo}/blob/3.0.1/docs/manual/own-page${en?'.en':''}.md">${t('HTMLで演出を作る','Build your own overlay')} · UNC.start API ↗</a></div>`)}`
  return `<main class="unc">
 <section id="top">
 <div><small><img src="${base}icon.png" alt="" width="44" height="44">U.N. Connect</small>
 <h1>${t('配信を、<br><em>配線しよう。</em>','Wire up<br><em>your stream.</em>')}</h1>
 <p>${t('コメントもレイドの演出も、OBSのブラウザソースひとつに。あなたのプレイを見て、声と表情で応えるAIの相棒まで。','Chat and raid alerts in one OBS browser source. An AI co-host who sees your game and reacts with a voice and a face.')}</p>
 <p class="lead">${t('視聴者と遊ぶチャネポも、チャットを守るモデレーションも。つなぎ方は、あなた次第。','Wire up Channel Points for play and moderation for peace of mind.')}</p>
 <div class="actions"><a class="gold" href="#start">${t('入手する','Get Connect')} ↓</a><a href="#voice">${t('何ができる？','Explore')} ↓</a></div></div>
 ${live}
 </section>
 <nav>${nav.map(([id,j,e])=>`<a href="#${id}">${t(j,e)}</a>`).join('')}</nav>
 ${opening}
 ${atelier}
 ${flow}
 ${guard}
 <section id="cast"><div>${heading(8,'AI CO-HOST','同じゲームを、<br>隣で見ている。','A second pair<br>of eyes on the game.')}
 <p>${t('ひとりで遊んでいるのに、危ないところで声が飛んでくる。ギリギリで着地すれば、一緒に喜んでくれる。','A warning at the cliff. A cheer when you land. Even a solo run feels like playing together.')}</p>
 <p class="lead">${t('OBSで選んだゲーム画面をAIが見て、ひと言。その声に合わせて、U.N. Avatarの相棒が口を動かし、うなずき、表情を変えます。','Share frames from a selected OBS source with your configured vision model. Route replies to speech and captions, and cue expressions and camera moves.')}</p>
 <aside>${t('場面と台詞は演出例。ここでは画面取得もAIへの送信も行いません。','Illustrated scenes and scripted lines. No screen capture or AI requests here.')}</aside></div>${game}</section>
 <section id="behind" class="spread"><div><small>✦　09　/　LIVE LOG</small><h2>${t('あのコメントに、<br>誰がどう応えた？','One comment.<br>Who responded?')}</h2><p>${t('「相棒に質問」の報酬からカメラが寄って、返事が声になるまでを配信ログで追跡。声やコメントでも話しかけられます。','Follow the “Ask the co-host” reward through a close-up to a spoken reply in the live log. Talk by mic or chat. ')}</p></div>${shots([['manual-live','配信ログ　·　相棒に質問','Live log · Ask the co-host']])}</section>
 <section id="prepare" class="spread"><div>${heading(10,'BEFORE LIVE','今夜は雑談から、<br>ゲーム配信へ。','Set up for the show.<br>Pack up after.')}
 <p>${t('タイトルもOBSのシーンも、今夜だけのチャネポも、まとめて切り替え。終わったら、今回開いたアプリだけを片付けます。','Save which apps to launch or close alongside your title, category, OBS scene, flows and rewards. Review changes and apply together. Go live when ready.')}</p>
 </div><div>${prep}<aside>${t('操作例 · 配信前から開いていたOBSはそのまま。','Example · OBS was already running, so it stays open.')}</aside></div></section>
 <section id="review"><div>${heading(11,'AFTER LIVE','あの瞬間を、もう一度。','Find that moment.')}
 <p>${t('コメントが増えた山を探して、レイドや報酬、その時の反応を振り返る。記録はこのPCに100回分まで残ります。','Find peaks in chat activity. Revisit raids, redemptions and reactions in up to 100 sessions stored on this PC.')}</p></div>
 ${shots([['manual-recap','配信の山場を探す','Find a highlight'],['recap-lower','出来事を順にたどる','Follow events in order']])}</section>
 <section id="start"><div>${heading(12,'WINDOWS 10 / 11 · x64','最初の配信へ。','Set up your stream.')}
<p>${t('無料 · コードはMIT。ここではTwitchのチャットと報酬を使います。読み上げはAI契約不要。音声合成やAIの負荷は接続先によります。','Free · MIT code. This setup uses Twitch chat and rewards. No AI subscription is needed for read-aloud. Processing depends on the voice and AI services you connect.')}</p>
 ${install(t,'un-connect')}
 <ol><li>${t('用途を選び、「この内容で始める」。','Choose a recipe to start.')}</li><li>${t('接続先でTwitchにログイン。','Sign in to Twitch under Connections.')}</li><li>${t('字幕を使うならOBSにブラウザソースを追加。','Add a browser source in OBS for captions.')}</li></ol>
 <a href="${repo}/releases/tag/3.0.1">3.0.1 · ${t("単体版","Standalone")} · GitHub Releases ↗</a>　<a href="${repo}/blob/3.0.1/docs/manual.${en?'en':'ja'}.md">${t('取扱説明書','Manual')} ↗</a>　<a href="${base}credits.txt" target="_blank" rel="noopener">${t('出典とライセンス','Credits')} ↗</a>
 <aside>${t('旧 U.N. Virtual Avatar Connect。更新前に設定の控えを。β版からの更新は、先に単独版のUNPMを2.12.1以降に更新して開き直してください。UNLink連携には送受信側とも対応版が必要です。','Formerly U.N. Virtual Avatar Connect. Back up settings first. Upgrading from the beta? Update standalone UNPM to 2.12.1 or later and reopen it first. Both ends must support UNLink.')}</aside></div>
 ${shots([['manual-connections','接続状態を確認する','Check your connections']])}</section>
 </main><dialog><button aria-label="${t('閉じる','Close')}">×</button><div class="detailPane"><img alt=""></div><footer><button data-zoom hidden aria-pressed="false">${t('拡大','Zoom')}</button><button data-step="-1"  aria-label="${t('前の画面','Previous screenshot')}">←</button><span aria-live="polite"></span><button data-step="1" aria-label="${t('次の画面','Next screenshot')}">→</button></footer></dialog>`
}
// A miniature broadcast. No connection to streaming accounts or capture devices.
function theatre(t,en){
 const stars=Array.from({length:64},(_,i)=>`<circle cx="${(31+i*113)%680}" cy="${(i*i*23+13)%201}" r="${i%4===0?1.6:.8}" fill="#fff5d5"/>`).join('')
 const pines=Array.from({length:20},(_,i)=>`<path transform="translate(${i*34} ${262+i%3*13}) scale(${.4+i%5*.13})" d="M0 -75L-14 -40H-8L-22 -15H-15L-30 5H30L15 -15H22L8 -40H14Z"/>`).join('')
 function screen(id){
 return `<div class="air" data-stage="${id}">
 <svg viewBox="0 0 680 340" aria-hidden="true">
 <defs>
 <linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="#101944"/><stop offset=".47" stop-color="#514792"/><stop offset=".77" stop-color="#e58998"/><stop offset="1" stop-color="#ffcf89"/></linearGradient>
 <radialGradient id="${id}halo"><stop stop-color="#ffedbd" stop-opacity=".88"/><stop offset="1" stop-color="#ffb178" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="680" height="340" fill="url(#${id}sky)"/>${stars}
 <circle cx="422" cy="135" r="154" fill="url(#${id}halo)"/><circle cx="422" cy="135" r="70" fill="#fff1c6"/>
 <g stroke="#ffdfac" fill="none"><circle cx="422" cy="135" r="81" stroke-dasharray="1 6"/><ellipse cx="422" cy="135" rx="126" ry="33" transform="rotate(-27 422 135)"/></g>
 <path fill="#51437c" d="M0 200L106 96L201 209L239 175L290 221L377 151L395 164L469 101L550 192L640 94L680 126V340H0Z"/>
 <path fill="#edacc1" d="M106 96L166 167L112 133L97 145ZM469 101L437 149L466 129L499 151ZM640 94L594 151L635 123L670 154Z"/>
 <path fill="#282956" d="M0 130L178 235L300 209L356 240L513 157L680 220V340H0Z"/>
 <g fill="#181936">${pines}</g>
 <path fill="#0c1128" d="M0 242H208L195 269L178 279L148 340H0ZM332 201H680V340H410L393 267L348 246Z"/>
 <path fill="#38315a" d="M148 340L179 266L208 242L169 253ZM332 201L361 249L407 285L383 240Z"/>
 <path stroke="#ffc283" stroke-width="4" d="M0 242H208M332 201H545"/>
 <g transform="translate(411 198)" fill="#292140" stroke="#fcd58e" stroke-width="2"><path d="M-20 0L-15 -41H15L20 0ZM-21 -41L0 -72L21 -41Z"/><path d="M-5 -31H5V-15H-5Z" fill="#ffe6a4"/></g>
 <g class="beacon"><circle cx="411" cy="126" r="116" fill="url(#${id}halo)"/><path d="M411 9L417 63L444 72L417 80L411 132L405 80L378 72L405 63Z" fill="#fffadc"/></g>
 <g class="sparks"></g>
 <g class="runner" transform="translate(177 223)" fill="#fff3d1">
 <g class="body"><circle cx="-10" cy="9" r="5"/><ellipse cy="7" rx="10" ry="11"/>
 <g class="head"><path d="M-7 -6Q-20 -39 -10 -30L-2 -8M1 -8Q3 -38 8 -29L6 -5"/><circle r="11"/><circle cx="6" cy="-2" r="1.7" fill="#372341"/></g>
 <path class="scarf" fill="#ff806c" d="M8 6Q-10 4 -18 0L-40 8L-23 -1L-38 -12Q-15 -1 8 3Z"/></g>
 <ellipse class="foot" rx="6" ry="2.6" cx="-6" cy="16"/><ellipse class="foot" rx="6" ry="2.6" cx="6" cy="16"/></g>
 </svg> <div class="talent stage"><div class="port"></div></div>
 ${id==='original'?'<div class="orrery" aria-live="polite"></div>':''}
 ${id==='game'?`<div class="subtitle" aria-live="polite"></div>`:['studio','live'].includes(id)?`<iframe tabindex="-1" sandbox="allow-scripts" title="${t('Connect内蔵の配信演出例','Connect overlay example')}" data-preview="${id==='studio'?'paper':'raid'}.${en?'en':'ja'}"></iframe>`:''}</div>`
 }

 return screen
}
