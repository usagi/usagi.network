import {install} from './install.mjs'
const base='/software/un-connect/',repo='https://github.com/usagi/un-connect'
export const connectAssets='style.css connect.js stage.js guide-watch.webp guide-jump.webp wave.jpg wave.webm outfit.webm reward-flow.svg wave-action.jpg outfit-action.jpg credits.txt icon.png manual-connections home-fix-reading recap-lower'.split(' ').map(s=>base.slice(1)+(s.includes('.')?s:s+'.png'))
for(const lang of ['ja','en']){
 for(const shot of ['live','obs-raid'])connectAssets.push(base.slice(1)+shot+'-'+lang+'.png')
 for(const film of ['events','beam'])connectAssets.push(base.slice(1)+film+'-'+lang+'.webm')
}
export function connect(en){
 const t=(j,e)=>en?e:j
 const lang=t('ja','en')
 const nav=[['voice','音声認識','Captions'],['translate','翻訳','Translate'],['speech','読み上げ','Speech'],['obs','配信演出','Overlays'],['custom','自作演出','Custom'],['points','チャネポ','Points'],['moderation','モデレーション','Moderation'],['cast','AI共演','Co-host'],['flow','フロー','Flows'],['behind','配信ログ','Live log'],['prepare','配信準備','Set up'],['review','振り返り','Recap'],['start','導入','Get']]
  const shots=(items)=>`<div class="prints">${items.map(([file,j,e])=>{
 const src=file==='reward-flow'?base+'reward-flow.svg':(['manual-live','manual-setups','manual-recap','connect-obs'].includes(file)?'/software/un-virtual-avatar-connect/':base)+file+'.png'
 return `<button class="shot" aria-label="${t('拡大','Enlarge')} · ${t(j,e)}"><img loading="lazy" width="1360" height="820" src="${src}" alt="${t(j,e)}"><span>${t(j,e)} <b aria-hidden="true">⤢</b></span></button>`
 }).join('')}</div>`
 const heading=(n,label,j,e)=>`<small>✦　${String(n).padStart(2,'0')}　/　${label}</small><h2>${t(j,e)}</h2>`
 const screen=theatre(t,en)
 const live=`<div class="program">${screen('live')}<div class="triggers tools">${[
 ['wave','手を振って！','Wave to me!'],['chat','コメント','Chat'],['raid','レイド','Raid'],['cheer','ビッツ','Bits'],['gift','サブギフト','Gift subs']
 ].map(([event,j,e],i)=>`<button data-event="${event}" aria-pressed="${!i}">${t(j,e)}</button>`).join('')}</div></div>`
 const points=`<section id="points" class="feature"><div>${heading(6,'CHANNEL POINTS','チャネポで、<br>推しが動く。','Your points.<br>Their next move.')}
 <p>${t('「手を振って！」も「お着替えして！」も、チャットから。どちらのごほうびを交換する？','A wave or a whole new outfit? Pick a reward and watch the streamer respond.')}</p>
 <div class="redeem">${['wave','outfit'].map((key,i)=>`<button data-exchange="${key}" aria-pressed="${!i}">${i?t('お着替えして！','Change outfits!'):t('手を振って！','Wave to me!')}<b>✦　${i?'1,000':'300'}</b></button>`).join('')}</div>
 <a class="traceLink" href="#flow">${t('この交換の配線を見る','See how this is wired')}　↓</a></div>
 <div class="program">${screen('points')}<aside>${t('Connectのテスト交換から補助プログラムを介してU.N. Avatarを動かした収録映像です。着替えの待ち時間は短縮しています。','Recorded in U.N. Avatar using test redemptions in Connect and a custom helper. Outfit loading is shortened.')}</aside></div></section>`
 const game=`<div class="program quest">${screen('game')}<div class="triggers tools">${[t('崖をのぞく','Peek over'),t('助走して跳ぶ','Run and jump'),t('星を灯す','Light the star')].map((name,i)=>`<button data-play="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div><aside>${t('月の案内人と台詞は展示用の作例です。画面の取得・送信はありません。','The Moon Guide is a guest in this scripted demo. No screen capture or data sent.')}</aside></div>`
 const prep=`<div class="preset"><div class="triggers"><button data-preset="0" aria-pressed="true">${t('配信前','Before')}</button><button data-preset="1" aria-pressed="false">${t('ゲーム配信を適用','Apply gaming preset')}</button><button data-preset="2" aria-pressed="false">${t('元に戻す','Restore')}</button></div>
 <div class="devices" aria-live="polite">${['OBS Studio','U.N. Motion','U.N. Avatar'].map((a,i)=>`<span>${a}<b data-off="${t('停止中','Closed')}" data-on="${t('起動中','Open')}" data-stay="${t('そのまま','Keep open')}">${i?t('停止中','Closed'):t('起動中','Open')}</b></span>`).join('')}</div></div>`
 const tutorial=(key,j,e)=>`<a href="${repo}/blob/3.0.2/docs/manual/tutorials/${key}.md">${t(j,e)} ↗</a>`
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
 const flow=`<section id="flow" class="rewardShow"><span id="signal" aria-hidden="true"></span><div class="invite">${heading(9,'FLOWGRAPH STUDIO','配信を、<br>配線しよう。','Wire up<br>your stream.')}
 <p>${t('同じチャネポ交換でも、報酬の種類で行き先が変わる。手を振る動きと衣装の切り替え、二つの道をたどってみよう。','Follow a Twitch redemption through the graph. The reward ID decides which path leads to a wave and which triggers a costume change.')}</p>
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
 const linkGroup=(title,links)=>`<div><strong>${title}</strong><ul>${links.map(([name,url])=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}<span aria-hidden="true">↗</span></a></li>`).join('')}</ul></div>`
 const voiceLinks=`<div class="voiceLinks">${linkGroup(t('Connectで使える読み上げソフト・音声','Voice apps and voices supported by Connect'),voices)}</div>`
 const speech=demo('speech',[t('届いたコメント','Incoming chat'),t('読み方を直す','Fix pronunciation')],[0,1].map(i=>`<span class="chatPop"><b>${t('星海','Asteria')}</b>　${t('初見です！ 星海といいます','Hi, I’m Asteria!')}</span><strong class="spoken"><i aria-hidden="true">◖))　</i><span>${i?t('しょけんです！ ほしみといいます','Hi, I’m As-teer-ee-ah!'):t('しょけんです！ せいかいといいます','Hi, I’m As-ter-eye-ah!')}</span></strong>`))
 const styles=`<div class="program studio">${screen('studio')}<div class="triggers">${['paper','moon','beam','plain'].map((key,i)=>`<button data-look="${key}" aria-pressed="${!i}">${t(['紙吹雪','月','光の帯','文字だけ'][i],['Confetti','Moon','Ribbon of light','Just text'][i])}</button>`).join('')}</div></div>`
 const obs=`<div class="broadcast">
 <div class="switchBank" role="group" aria-label="${t('見せ方','Overlay style')}">
 ${[t('ゲームに重ねる','Gameplay'),t('紙吹雪＋字幕','Confetti + captions'),t('光の帯＋字幕','Beam + captions')].map((label,i)=>`<button data-skin="${i}" aria-pressed="${!i}">${label}</button>`).join('')}
 </div>
 <div class="playout" hidden>
 <div class="filmWindow">
 <video muted playsinline preload="none" poster="${base}obs-raid-${lang}.png" data-events="${base}events-${lang}.webm" data-beam="${base}beam-${lang}.webm" aria-label="${t('OBS用ブラウザソースの演出と字幕','OBS browser source alerts and captions')}"></video>
 <span role="status"></span></div>
 <div class="cueBank" role="group" aria-label="${t('再生する場面','Play a scene')}">
 ${[[1,t('レイド','Raid')],[2,t('ビッツ','Bits')],[3,t('サブギフト','Gift subs')],[0,t('チャネポ交換','Points')]].map(([id,name])=>`<button data-cue="${id}" aria-pressed="${id===1}">▶　${name}</button>`).join('')}
 </div></div>${styles}
 <aside>${t('ConnectのOBS用ブラウザソースに、サンプルのコメントと通知を入力しています。','Connect’s OBS browser source with simulated chat and alerts.')}</aside>
 </div>`
 const behind=`<section id="behind"><div class="exchange">
 ${heading(10,'LIVE LOG','ひとつの出来事から、<br>何が動いたか。','One moment.<br>What followed?')}
 <p>${t('「AIに質問」が届いた。カメラが寄り、相棒の答えが字幕と声になる。配信ログの光の線をたどってみよう。','A viewer redeems “Ask the AI”. The camera moves in. Your co-host answers in captions and speech. Follow the light through the live log.')}</p>
 <div class="logSteps" role="group" aria-label="${t('配信ログの時刻を選ぶ','Choose a moment in the log')}">
 ${[t('チャネポ交換を受け付け','Reward redeemed'),t('カメラが寄る','Camera moves in'),t('AIの返答が確定','AI reply chosen'),t('字幕と読み上げへ','Captions and speech')].map((title,i)=>`<button data-moment="${i}" aria-pressed="${i===0}"><b>${['0.0','0.4','1.9','2.6'][i]} s</b>${title}</button>`).join('')}</div></div>
 <div class="traceViewer"><div class="prints"><button class="shot"><div class="logImage"><img loading="lazy" alt="${t('配信ログで「AIに質問」から伸びる光の線','The path from Ask the AI in the live log')}" src="${base}live-${lang}.png"><svg viewBox="0 0 770 462" aria-hidden="true">
 ${['M324 167','M324 167 C336 178 324 349 339 392','M324 167 C360 163 366 249 394 249','M394 249 C412 249 404 326 421 331 M394 249 C411 249 407 301 422 301 H599'].map((line,i)=>`<g><path d="${line}" pathLength="1"/>${[[[324,167]],[[339,392]],[[394,249]],[[421,331],[599,301]]][i].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12"/>`).join('')}</g>`).join('')}</svg></div>
 <span>${t('配信ログを拡大','Enlarge live log')} <b aria-hidden="true">⤢</b></span></button></div>
 <aside>${t('撮影用に再現した配信ログです。Connectでは線を選ぶと処理の詳細を確認できます。','Staged live log. In Connect, select a line to inspect the details.')}</aside></div></section>`
 const scene=(id,n,key,j,e,copy,body,foot)=>`<section class="feature" id="${id}"><div>${heading(n,key,j,e)}<p>${copy}</p>${foot}</div>${body}</section>`
 const original=`<div class="program original">${screen('original')}<div class="triggers" role="group" aria-label="${t('同じビッツで演出を比較','Compare designs for the same cheer')}">${[['native','内蔵演出','Built-in'],['carrot','天文書庫','Observatory'],['stars','うさぎ座','Lepus']].map(([key,j,e],i)=>`<button data-custom="${key}" aria-pressed="${i===1}">${t(j,e)}</button>`).join('')}</div></div>`
 const mod=demo('moderation',[t('連投が来たら','Flood of posts'),t('10分間タイムアウト','Time out for 10 min')],[false,true].map(done=>`<div class="modlines"><span><b>Nova</b>　${t('そこ、跳べる？','Can you jump that?')}</span>${done?`<span><b>Yuki</b>　${t('助走つけて！','Get a running start!')}</span><span><b>Luna</b>　${t('いけー！','Go!')}</span>`:'<span>Comet　★★★</span>'.repeat(3)}</div>`))
 const atelier=scene('custom',5,'CUSTOM OVERLAYS','その演出、<br>あなたの作品に。','Your stream.<br>Your signature.',t('同じビッツが、金のニンジンにも、夜空のうさぎ座にも。あなたの配信なら、何を描きますか？','One cheer can summon a golden carrot or draw a hare in the stars. What would it do on your stream?'),original,`<p class="lead">${t('字幕はそのまま、お祝いだけを自作。ConnectのAPIで受け取った出来事を、HTML・CSS・JavaScriptで演出できます。','Keep your captions and build just the celebration. Turn events from the Connect API into overlays with HTML, CSS and JavaScript.')}</p><p class="lead">${t('いつもの画面をもとに、配信に出さずに試作。気に入ったら、本番へ。','Start with your current design. Preview changes privately and go live with them when you’re ready.')}</p><div class="recipes"><a href="${repo}/blob/3.0.2/docs/manual/own-page${en?'.en':''}.md">${t('HTMLで作る','Build in HTML')} ↗</a><a href="${repo}/blob/3.0.2/docs/manual/own-page${en?'.en':''}.md#${en?'receiving-data':'受け取り方'}">${t('APIリファレンス','API reference')} ↗</a></div>`)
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
 ${scene('obs',4,'ON AIR','レイドに、<br>紙吹雪でお出迎え。','A raid arrives.<br>Let it rain confetti.',t('応援のビッツも、サブギフトも、贈ってくれた人の名前と一緒に画面へ。','Give a shout-out to the person behind a cheer or a bundle of gift subs, right on screen.'),obs,`<p class="lead">${t('コメント、配信者とAIの字幕、お祝いの演出。OBSにはブラウザソースをひとつ追加するだけ。','Chat, captions for you and your co-host, and celebrations in one OBS browser source.')}</p>`)}`
  return `<main class="unc">
 <section id="top">
 <div><small><img src="${base}icon.png" alt="" width="44" height="44">U.N. Connect</small>
 <h1>${t('ひとりでは、<br><em>できなかった配信を。</em>','Bring your<br><em>audience in.</em>')}</h1>
 <p>${t('話せば、字幕が届く。視聴者がチャネポを使えば、アバターが応える。ゲームを一緒に見てくれるAIの相棒も。','Your voice becomes captions. Viewers can cue a wave with Channel Points. An AI co-host follows the game with you.')}</p>
 <p class="lead">${t('Twitchのコメントに演出を重ねて、OBSのブラウザソースひとつへ。','Bring Twitch chat and alerts into one OBS browser source.')}</p>
 <div class="actions"><a class="gold" href="#start">${t('入手する','Get Connect')} ↓</a><a href="#voice">${t('何ができる？','Explore')} ↓</a></div></div>
 ${live}
 </section>
 <nav>${nav.map(([id,j,e])=>`<a href="#${id}">${t(j,e)}</a>`).join('')}</nav>
 ${opening}
 ${atelier}
 ${points}
 ${guard}
 <section id="cast"><div>${heading(8,'AI CO-HOST','同じゲームを、<br>隣で見ている。','A second pair<br>of eyes on the game.')}
 <p>${t('崖の手前でためらうと、冷静なひと言。ぎりぎりで飛び移ると、少しだけ感心してくれる。','Hesitate at the edge and your co-host offers a dry reminder. Land the jump and earn a little respect.')}</p>
 <p class="lead">${t('OBSで選んだゲーム画面をAIが見て、声で応える。U.N. Avatarとつなげば、相棒の口元や表情も動きます。','Let your AI see the game through an OBS source and respond out loud. Connect U.N. Avatar to bring your co-host’s face and lips to life.')}</p></div>${game}
 <div class="voiceLinks partners">
 ${linkGroup(t('AIサービス','AI services'),[[t('OpenAI（ChatGPT・API両対応）','OpenAI (ChatGPT & API)'),'https://platform.openai.com/'],['Claude','https://claude.com/'],['Gemini','https://ai.google.dev/'],['Grok','https://x.ai/']])}
 ${linkGroup(t('ローカルLLM','Local LLMs'),[['llama.cpp','https://github.com/ggml-org/llama.cpp'],['Ollama','https://github.com/ollama/ollama'],['vLLM','https://github.com/vllm-project/vllm']])}
 </div></section>
 ${flow}
 ${behind}
 <section id="prepare" class="spread"><div>${heading(11,'BEFORE LIVE','いつもの配信を、<br>ひとまとめに。','Set up for the show.<br>Pack up after.')}
 <p>${t('タイトルもOBSのシーンも、今夜だけのチャネポも、まとめて切り替え。終わったら、今回開いたアプリだけを片付けます。','Save which apps to launch or close alongside your title, category, OBS scene, flows and rewards. Review changes and apply together. Go live when ready.')}</p>
 </div><div>${prep}<aside>${t('操作例 · 配信前から開いていたOBSはそのまま。','Example · OBS was already running, so it stays open.')}</aside></div></section>
 <section id="review"><div>${heading(12,'AFTER LIVE','今夜いちばん、<br>沸いたのは？','Find that moment.')}
 <p>${t('コメントが増えた山を探して、レイドや報酬、その時の反応を振り返る。記録はこのPCに100回分まで残ります。','Find peaks in chat activity. Revisit raids, redemptions and reactions in up to 100 sessions stored on this PC.')}</p></div>
 ${shots([['manual-recap','配信の山場を探す','Find a highlight'],['recap-lower','出来事を順にたどる','Follow events in order']])}</section>
 <section id="start"><div>${heading(13,'WINDOWS 10 / 11 · x64','次は、あなたの配信で。','Set up your stream.')}
<p>${t('無料 · コードはMIT。ここではTwitchのチャットと報酬を使います。読み上げはAI契約不要。音声合成やAIの負荷は接続先によります。','Free · MIT code. This setup uses Twitch chat and rewards. No AI subscription is needed for read-aloud. Processing depends on the voice and AI services you connect.')}</p>
 ${install(t,'un-connect')}
 <a href="${repo}/releases/tag/3.0.2">3.0.2 · ${t("単体版","Standalone")} · GitHub Releases ↗</a>　<a href="${repo}/blob/3.0.2/docs/manual.${en?'en':'ja'}.md">${t('取扱説明書','Manual')} ↗</a>　<a href="${base}credits.txt" target="_blank" rel="noopener">${t('出典とライセンス','Credits')} ↗</a>
</div>
 <div class="setupGuide">${shots([['manual-connections','接続状態を確認する','Check your connections']])}
 <ol id="first-use"><li>${t('「チャットを読み上げる」を選び、「この内容で始める」。','Choose the chat read-aloud setup and press the gold button.')}</li><li>${t('「接続先」でTwitchにログイン。','Sign in to Twitch under Connections.')}</li><li>${t('自分のチャットに挨拶を送って、読み上げを確認。','Send a greeting in your channel and listen for it.')}</li></ol>
 <aside>${t('旧 U.N. Virtual Avatar Connect。更新前に設定の控えを。β版からの更新は、先に単独版のUNPMを2.12.1以降に更新して開き直してください。UNLink連携には送受信側とも対応版が必要です。','Formerly U.N. Virtual Avatar Connect. Back up settings first. Upgrading from the beta? Update standalone UNPM to 2.12.1 or later and reopen it first. Both ends must support UNLink.')}</aside></div></section>
 </main><dialog><button aria-label="${t('閉じる','Close')}">×</button><div class="detailPane"><img alt=""></div><footer><button data-zoom hidden aria-pressed="false">${t('拡大','Zoom')}</button><button data-step="-1"  aria-label="${t('前の画面','Previous screenshot')}">←</button><span aria-live="polite"></span><button data-step="1" aria-label="${t('次の画面','Next screenshot')}">→</button></footer></dialog>`
}
// A miniature broadcast. No connection to streaming accounts or capture devices.
function theatre(t,en){
 const stars=Array.from({length:64},(_,i)=>`<circle cx="${(31+i*113)%680}" cy="${(i*i*23+13)%201}" r="${i%4===0?1.6:.8}" fill="#fff5d5"/>`).join('')
 const pines=Array.from({length:20},(_,i)=>`<path transform="translate(${i*34} ${262+i%3*13}) scale(${.4+i%5*.13})" d="M0 -75L-14 -40H-8L-22 -15H-15L-30 5H30L15 -15H22L8 -40H14Z"/>`).join('')
 function screen(id){
 return `<div class="air" data-stage="${id}">
 <svg viewBox="0 0 680 340" preserveAspectRatio="none" aria-hidden="true">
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
 </svg> <div class="host">${['live','points'].includes(id)?(id==='live'?['wave']:['wave','outfit']).map((film,i)=>`<video muted playsinline preload="none" poster="${base+film}${i?'-action':''}.jpg" data-film="${base+film}.webm" ${i?'hidden':''} aria-label="${i?t('衣装を替える','Change outfit'):t('手を振る','Wave')}"></video>`).join(''):`<img loading="lazy" alt="" src="${base}wave.jpg">`}</div>
 ${['live','points'].includes(id)?'<div role="status" class="receipt"></div>':''}
 ${id==='original'?`<iframe hidden tabindex="-1" sandbox="allow-scripts" title="${t('内蔵演出','Built-in alert')}" data-preview="cheer.${en?'en':'ja'}"></iframe><div class="orrery" aria-live="polite"></div><div class="thanks">${t('ゆきさん、ありがとう！','Thank you, Yuki!')}</div>`:''}
 ${id==='game'?`<div class="guide" aria-hidden="true"></div><div class="subtitle" aria-live="polite"></div>`:['studio','live'].includes(id)?`<iframe ${id==='live'?'hidden':''} tabindex="-1" sandbox="allow-scripts" title="${t('Connect内蔵の配信演出例','Connect overlay example')}" data-preview="${id==='studio'?'paper':'chat'}.${en?'en':'ja'}"></iframe>`:''}</div>`
 }

 return screen
}
