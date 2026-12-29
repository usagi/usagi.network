import {install} from './install.mjs'
const base='/software/un-connect/',repo='https://github.com/usagi/un-connect'
export const connectAssets='style.css connect.js credits.txt icon.png manual-connections studio-live-pulse-lunar studio-pindrop-annular connect-obs-lines connect-obs-own home-fix-reading connect-ai-own prep-rewards can-reward connect-avatar recap-lower home-plan'.split(' ').map(s=>base.slice(1)+(s.includes('.')?s:s+'.png'))
export function connect(en){
 const t=(j,e)=>en?e:j
 const nav=[['signal','体験','Try'],['prepare','準備','Prep'],['flow','フロー','Flows'],['cast','共演','Cast'],['obs','画面','OBS'],['review','記録','Log'],['start','導入','Get']]
 const shots=(items,hero=false)=>`<div class="prints">${items.map(([file,j,e])=>{
 const src=(['manual-live','manual-setups','manual-recap','connect-obs'].includes(file)?'/software/un-virtual-avatar-connect/':base)+file+'.png'
 return `<button class="shot" aria-label="${t('拡大','Enlarge')} · ${t(j,e)}"><img ${hero?'fetchpriority="high"':'loading="lazy"'} width="1360" height="820" src="${src}" alt="${t(j,e)}">${hero?'<svg class="liveTrace" viewBox="0 0 800 482" aria-hidden="true"><path pathLength="1" d="M334 187C383 192 355 256 399 263C410 264 414 310 425 310H591"/></svg>':''}<span>${t(j,e)} <b aria-hidden="true">⤢</b></span></button>`
 }).join('')}</div>`
 const heading=(n,label,j,e)=>`<small>✦　0${n}　/　${label}</small><h2>${t(j,e)}</h2>`
 const scenarios=[
 ['チャット','Chat','初見です！','First time here!','Twitch コメント','Twitch chat','OBS 字幕','OBS captions','読み上げ','Read aloud','コメントを字幕と声に。読み方を直せば、次の一言から反映されます。','Show chat as captions and read it aloud. Correct a pronunciation for the very next line.'],
 ['報酬','Reward','ポーズ変更','Change pose','ポイント交換','Redeem points','フロー','Flow','アバター','Avatar','チャネルポイントを交換すると、アバターがポーズ。報酬と動きを結びます。','Link a Twitch Channel Points reward to an avatar pose.'],
 ['モチに質問','Ask Mochi','今夜、何して遊ぶ？','What shall we play?','モチに質問','Ask Mochi','AI が返答','AI reply','字幕と声','Captions & voice','カメラがモチに寄り、返事に合わせて表情が変わる。配信ログにはその順番が残ります。','The camera moves in on Mochi. An expression, captions and a voice follow the reply. See every step in the log.']
 ]
 const output=i=>`<div class="broadcast demo${i}" aria-label="${t('配信画面の例','Stream preview')}">
 <svg viewBox="0 0 400 174" aria-hidden="true">
 <g stroke="#aea4ec" stroke-width=".8" fill="none"><ellipse cx="200" cy="124" rx="184" ry="25"/><ellipse cx="200" cy="124" rx="163" ry="17"/></g>
 ${['#ffb289','#c1a4ff'].map((color,k)=>`<g class="${k?'mochi':'rin'}"><g transform="translate(${k?256:144} 79)" fill="${color}">
 <ellipse cy="47" rx="51" ry="6" opacity=".32"/>
 <path d="M-23 38 Q0 -22 23 38 Q0 51 -23 38"/>
 ${k?'<path d="M-29 -12 L-27 -44 L-5 -27 H5 L27 -44 L29 -12Z"/>':'<rect x="-19" y="-58" width="14" height="42" rx="7"/><rect x="5" y="-58" width="14" height="42" rx="7"/><path d="M-12 -51v23 M12 -51v23" stroke="#bb6275" stroke-width="5" stroke-linecap="round"/>'}
 <ellipse rx="36" ry="30"/>
 <g fill="#291e45"><ellipse cx="-12" rx="3" ry="5"/><ellipse cx="12" rx="3" ry="5"/>
 ${k&&i===2?'<ellipse cy="9" rx="4" ry="5"/>':'<path d="M-7 7Q-4 12 0 7Q4 12 7 7" stroke="#291e45" fill="none" stroke-width="2"/>'}</g>
 <path d="M-25 9h6 M19 9h6" stroke="#ed7791" stroke-linecap="round" stroke-width="4"/>
 <path d="M-20 24l-9 10 M20 24l${!k&&i===1?'23 -30':'9 10'}" stroke="${color}" stroke-width="11" stroke-linecap="round"/>
 </g></g>`).join('')}
 </svg>
 <div>${[t('チャット　初見です！','Chat　First time here!'),t('✦　リンが手を振った！','✦　Rin waved!'),t('モチ　星を集めに行こう！','Mochi　Let’s collect stars!')][i]}</div>
 </div>`
 const pair=(id,n,key,j,e,copy,files)=>`<section id="${id}" class="spread"><div>${heading(n,key,j,e)}<p>${copy}</p></div>${shots(files)}</section>`
 return `<main class="unc">
 <section id="top">
 <div><small><img src="${base}icon.png" alt="" width="44" height="44">U.N. Connect</small>
 <h1>${t('コメントが、<br><em>配信を動かす。</em>','One message.<br><em>A live response.</em>')}</h1>
 <p>${t('Twitchのコメントを声に、報酬をアバターの動きに。OBSに字幕が届くまで、光の線でたどれます。','Turn Twitch chat into speech and rewards into avatar poses. Follow the light all the way to captions in OBS.')}</p>
 <div class="actions"><a class="gold" href="#start">${t('入手する','Get the app')} ↓</a><a href="#signal">${t('合図を送ってみる','Try a trigger')} ↓</a></div></div>
 ${shots([['manual-live','配信ログ　·　モチに質問','Live log · Ask Mochi · Japanese UI']],true)}
 </section>
 <nav>${nav.map(([id,j,e])=>`<a href="#${id}">${t(j,e)}</a>`).join('')}</nav>
 <section id="signal">${heading(1,'SIGNAL FLOW', 'ひとつ、送ってみよう。','Send a signal.')}
 <div class="triggers" hidden>${scenarios.map(([j,e],i)=>`<button data-choice="${i}" aria-pressed="${i===2}">${t(j,e)}</button>`).join('')}</div>
 <div class="desk" aria-live="polite">${scenarios.map((s,i)=>`<div class="scene" ${i!==2?'hidden':''}>
 <div class="quote">“${t(s[2],s[3])}”</div>
 <div class="circuit">
 <svg viewBox="0 0 900 140" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70H185 C315 70 305 24 450 24 S590 104 733 104 H900"/><path class="pulse" pathLength="1" d="M0 70H185 C315 70 305 24 450 24 S590 104 733 104 H900"/></svg>
 ${[4,6,8].map((k,j)=>`<div class="node"><i aria-hidden="true">✦</i>${t(s[k],s[k+1])}</div>`).join('')}</div>
 ${output(i)}<p>${t(s[10],s[11])}</p></div>`).join('')}</div>
 <aside>${t('配信画面のイメージです。実際の送信・発声・ポイント消費はありません。','Silent illustration. No messages are sent or points spent.')}</aside></section>
 ${pair('prepare',2,'BEFORE LIVE','雑談から、ゲームへ。','From chat to game night.',t('タイトル、カテゴリー、OBSのシーン、使うアプリをまとめて切り替え。変更点を確認してから適用できます。ここではまだ配信は始まりません。','Switch titles, categories, OBS scenes and apps together. Review changes first. Applying a preset does not start your stream.'),[
 ['manual-setups','配信の準備をまとめる','Prepare your session'],['prep-rewards','今夜の報酬を選ぶ','Pick your rewards'],['home-plan','適用前に確かめる','Review the changes']])}
 ${pair('flow',3,'FLOWGRAPH STUDIO','きっかけと、反応をつなぐ。','Wire up a reaction.',t('まずは読み上げやクリップ紹介のひな形から。フロー編集で、コメントや報酬の先に何を起こすかを線でつなぎます。テストの音や映像も配信に出るので、本番前に試しておきましょう。','Start with a recipe for chat narration or clips. Connect triggers to actions in the editor. Rehearse before going live since tests can be seen and heard on stream.'),[
 ['studio-live-pulse-lunar','動いた処理を光でたどる','Trace an active flow'],['studio-pindrop-annular','接続先を選ぶ','Choose the next node'],['can-reward','報酬でポーズを変える','Change a pose with points']])}
 ${pair('cast',4,'CO-HOST','ひとりの夜に、共演者を。','Give your co-host a voice.',t('声やコメントでAIに話しかけ、返事を字幕や音声に。ChatGPTへのログイン、APIキー、自分の対応サーバーから会話の接続先を選べます。通常の読み上げや通知、報酬にはAI契約は不要です。','Talk to a co-host by voice or chat. Send replies to captions or speech. Choose ChatGPT sign-in, an API key or a compatible server. Ordinary narration, alerts and rewards need no AI subscription.'),[
 ['home-fix-reading','配信中に読み方を直す','Correct a pronunciation live'],['connect-avatar','アバターをつなぐ','Connect your avatar'],['connect-ai-own','自分のAIサーバーを選ぶ','Use your own AI server']])}
 ${pair('obs',5,'ON SCREEN','声の居場所を、画面の中に。','Make room for every voice.',t('OBSのブラウザソースひとつに字幕、通知、演出を重ねます。コメント、マイク、AIの声にそれぞれ色を。自作のHTMLでお知らせだけを差し替えることもできます。','Combine captions, notices and effects in one OBS browser source. Color-code chat, mic and AI lines, or replace just the alerts with your own HTML.'),[
 ['connect-obs','字幕を置く位置を選ぶ','Position the captions'],['connect-obs-lines','話者ごとに色を変える','Style each speaker'],['connect-obs-own','自分のページを組み込む','Bring your own page']])}
 <section id="review"><div>${heading(6,'AFTER LIVE','あの瞬間を、もう一度。','Find that moment.')}
 <p>${t('コメントが増えた山を探して、レイドや報酬、その時の反応を振り返る。記録はこのPCに100回分まで残ります。','Find peaks in chat activity. Revisit raids, redemptions and reactions in up to 100 sessions stored on this PC.')}</p></div>
 ${shots([['manual-recap','配信の山場を探す','Find a highlight'],['recap-lower','出来事を順にたどる','Follow events in order']])}</section>
 <section id="start"><div>${heading(7,'WINDOWS 10 / 11 · x64','最初の配信へ。','Set up your stream.')}
<p>${t('無料 · コードはMIT。ここではTwitchのチャットと報酬を使います。読み上げはAI契約不要。音声合成やAIの負荷は接続先によります。','Free · MIT code. This setup uses Twitch chat and rewards. No AI subscription is needed for read-aloud. Processing depends on the voice and AI services you connect.')}</p>
 ${install(t,'un-connect')}
 <ol><li>${t('用途を選び、「この内容で始める」。','Choose a recipe to start.')}</li><li>${t('接続先でTwitchにログイン。','Sign in to Twitch under Connections.')}</li><li>${t('字幕を使うならOBSにブラウザソースを追加。','Add a browser source in OBS for captions.')}</li></ol>
 <a href="${repo}/releases/tag/3.0.0">3.0.0 · ${t("単体版","Standalone")} · GitHub Releases ↗</a>　<a href="${repo}/blob/3.0.0/docs/manual.${en?'en':'ja'}.md">${t('取扱説明書','Manual')} ↗</a>　<a href="${base}credits.txt" target="_blank" rel="noopener">${t('出典とライセンス','Credits')} ↗</a>
 <aside>${t('旧 U.N. Virtual Avatar Connect。更新前に設定の控えを。β版からの更新は、先に単独版のUNPMを2.12.1以降に更新して開き直してください。UNLink連携には送受信側とも対応版が必要です。','Formerly U.N. Virtual Avatar Connect. Back up settings first. Upgrading from the beta? Update standalone UNPM to 2.12.1 or later and reopen it first. Both ends must support UNLink.')}</aside></div>
 ${shots([['manual-connections','接続状態を確認する','Check your connections']])}</section>
 </main><dialog><button aria-label="${t('閉じる','Close')}">×</button><img alt=""><footer><button data-step="-1" aria-label="${t('前の画面','Previous screenshot')}">←</button><span aria-live="polite"></span><button data-step="1" aria-label="${t('次の画面','Next screenshot')}">→</button></footer></dialog>`
}

