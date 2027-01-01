import {readFileSync} from 'node:fs'
const id='un-packagemanager', base='/software/'+id+'/', repo='https://github.com/usagi/'+id
const {version,packages}=JSON.parse(readFileSync('inputs/unpm/catalog.json','utf8'))[id]
const file=os=>repo+'/releases/download/'+version+'/'+packages[os+'-x86_64']
export const packageAssets=['update-ja.webm','update-en.webm','first-ja.png','first-en.png','progress-ja.png','progress-en.png','done-ja.png','done-en.png','style.css','demo.js'].map(n=>base.slice(1)+n)
export const guideSlot=`<div class="managerGuide atelier" data-zip="${file('windows')}" data-linux="${file('linux')}"></div>`

export function packageRoom(en){
 const t=(ja,eng)=>en?eng:ja, lang=en?'en':'ja'
 const manual=repo+'/blob/'+version+'/docs/manual.'+lang+'.md'
 const screen=(key,w,h,alt)=>`<figure class="${key}"><button class="screen" aria-label="${t('拡大','Enlarge')} · ${alt}"><img src="${base+key}-${lang}.png" alt="${alt}" loading="lazy" width="${w}" height="${h}"><span>${t('開発版 2.14.0 · 試験データ','2.14.0 preview · Test data')} · ${t('拡大','Enlarge')}　⤢</span></button></figure>`
 const apps=['Connect','Avatar','Motion']
 const phases=[t('新しい版が3つ届きました','Three updates are ready'),...apps.map(a=>t(a+' を更新中…','Updating '+a+'…')),t('3つとも更新できました','All three apps are up to date')]
 const nav=[['first',t('アプリを入れる','Get an app')],['update',t('更新する','Update')],['versions',t('前の版に戻す','Go back')],['details',t('入手','Download')]]
 return `<main class="pm">
 <section id="top">
 <div class="lead"><small>U.N. PackageManager　/　UNPM</small>
 <h1>${t('最初の一本から、<br><em>次の更新まで。</em>','Your first app.<br><em>Every update.</em>')}</h1>
 <p>${t('使いたいU.N.アプリを選んで、入れる。次からは配布ページを巡らずに、届いた更新をひとつの画面で受け取れます。','Choose a U.N. app and install it. When updates arrive, get them all in one place without checking each download page.')}</p>
 <div class="actions"><a class="gold" href="#details">${t('UNPMを入手','Get UNPM')} ↓</a><a href="#first">${t('使い方を見る','How it works')} ↓</a></div></div>
 <div class="delivery">
 <div class="sky"><svg viewBox="0 0 520 300" fill="none" aria-hidden="true"><ellipse cx="260" cy="160" rx="250" ry="102" transform="rotate(-12 260 160)"/><ellipse cx="260" cy="160" rx="246" ry="99" transform="rotate(12 260 160)" stroke-dasharray="2 7"/><circle cx="260" cy="158" r="137" stroke-dasharray="1 5" stroke-width="3"/><path d="M72 117Q112 210 260 245Q408 210 448 117M260 52V245" stroke-dasharray="5 5"/>
 ${['M260 245 Q112 210 72 117','M260 245V52','M260 245 Q408 210 448 117'].map(d=>`<path class="trail" pathLength="1" d="${d}"/>`).join('')}</svg>
 <img class="parcel" src="/unpm/un-packagemanager-icon.png" alt="">
 ${apps.map(app=>`<div class="app"><img src="/software/un-${app.toLowerCase()}/icon.png" alt=""><b>${app}</b></div>`).join('')}
 </div>
 <div class="status" role="status">${phases.map((s,i)=>`<span ${i?'hidden':''}>${s}</span>`).join('')}</div>
 <button class="try"><span>${t('3つまとめて更新','Update all 3')}</span><span hidden>${t('もう一度試す','Try again')} ↻</span></button>
 <aside>${t('操作デモ · PCに変更は加えません','Interactive demo · No changes to your PC')}</aside></div>
 </section>
 <nav aria-label="${t('使い方','Guide')}">${nav.map(([k,s])=>`<a href="#${k}">${s}</a>`).join('')}</nav>
 <section id="first"><div><small>01　/　CATALOG</small>
 <h2>${t('気になるアプリを、<br>ひとつ選ぶ。','Pick an app<br>to try.')}</h2>
 <p>${t('まだアプリを入れておらず、検出されたものもなければ、カタログの候補が箱の上に並びます。中央か下の一覧でアプリを選び、右側の「入れる」を押します。','If no apps are installed or detected, available catalog suggestions appear above the box. Choose an icon in the center or under “More apps” below, then select “Get” on the right.')}</p>
 <p>${t('保存先を確認して、もう一度「入れる」。対応アプリは次からここで「起動」。AgentLinkなどの常駐サービスは専用の設定から起動します。','Check the folder and confirm. Use “Open” here for supported apps. Start services such as AgentLink from their dedicated settings.')}</p>
 <a class="more" href="/software/#apps">${t('製作工房でアプリを探す','Browse apps in the workshop')} →</a></div>
 ${screen('first',1770,1140,t('初回の候補からAvatarを選択','Selecting Avatar on first launch'))}</section>
 <section id="update"><div><small>02　/　UPDATES</small>
 <h2>${t('配信前はそのまま。<br>終わったら、まとめて。','Stream now.<br>Update later.')}</h2>
 <p>${t('更新のタイミングは自分で決められます。複数届いたら、金色の「まとめて更新」で順番に。ひとつだけ選んで「これだけ更新」もできます。','Choose when to update. When several updates arrive, use “Update all” to install them in turn, or pick one and choose “Update only this”.')}</p>
 <p>${t('Windowsでは、作業を保存して「閉じて更新」を選ぶと、対応アプリが更新後に開き直ります。GNU/Linuxでは、次にアプリを開き直すと新版に切り替わります。','On Windows, save your work and choose “Close and update”. UNPM reopens supported apps after updating. On GNU/Linux, the new version takes effect when you reopen the app.')}</p></div>
 <div class="reel">
 <div class="views" role="group" aria-label="${t('更新の実画面','Update views')}">
 ${[t('実演映像','Video'),t('更新中','Progress'),t('完了後','Result')].map((label,i)=>`<button aria-pressed="${i===0}">${label}</button>`).join('')}
 </div>
 <div class="frames">
 <div><video controls playsinline muted preload="none" poster="${base}progress-${lang}.png" src="${base}update-${lang}.webm" aria-label="${t('3本を順番に更新する実演','Updating three apps in sequence')}"></video><aside>${t('Windows 開発版 2.14.0 · 約9秒','Windows 2.14.0 preview · 9 sec')}</aside></div>
 <div hidden>${screen('progress',1770,1140,t('更新中の各アプリの状態','Update progress for each app'))}</div>
 <div hidden>${screen('done',1770,1140,t('更新完了とAvatarの起動ボタン','Completed updates and the Avatar launch button'))}</div>
 </div>
 <aside>${t('更新が終わったアプリは右上にチェック。起動できるものは「起動」が金色に。','Check marks show finished updates. A gold “Open” button appears for apps you can launch.')}</aside>
 </div></section>
 <section id="versions"><div><small>03　/　VERSIONS</small>
 <h2>${t('使い慣れた版へ、<br>もう一度。','Return to a<br>familiar version.')}</h2>
 <p>${t('「版を選ぶ」に、お使いの環境に対応した以前の版があれば、選んで確認するとその版に戻せます。','Open “Versions” to see which earlier releases are available for your system. Select a compatible release and confirm to go back.')}</p>
 <p>${t('しばらくその版で使うなら、「受け取る版」を「自分で選ぶ」に。','To stay on that release, choose manual updates.')}</p>
 <aside>${t('設定は書き換えません。古い版で新しい設定を読めない場合に備え、大切な設定は事前に控えてください。','UNPM leaves settings untouched. Back them up first, since older releases may not read newer settings.')}</aside></div>
 ${screen('versions',1770,1140,t('版の一覧と受け取る版の選択','Release history and update preferences'))}</section>
 <section id="details"><div><small>04　/　${t("正式版","Stable release")}　${version}</small>
 <h2>${t('まずは、UNPMを<br>開いてみよう。','Start with<br>UNPM.')}</h2>
 <p>${t('ここから入手できるのは正式版です。掲載した2.14.0の実画面は開発中のもので、版・容量・日付・更新内容は試験データです。','Downloads are for the stable release. The Windows screenshots and video show the 2.14.0 preview with test versions, sizes, dates and release notes.')}</p>
 <a class="more" href="${manual}">${t('はじめての3ステップとよくある質問','Quick start and FAQ')} ↗</a></div>
 <div class="downloads">${['windows','linux'].map((os,i)=>`<div><a href="${file(os)}"><span>${i?'GNU/Linux x86_64':'Windows x64'}</span><b>${i?'tar.gz':'ZIP'} ↓</b></a><p>${t('展開後に','Run')} <code>${i?'./un-packagemanager':'un-packagemanager.exe'}</code>${t(' を起動','')}</p></div>`).join('')}
 <a class="more" href="${repo}/releases/tag/${version}">GitHub Releases ↗</a></div></section>
 </main><dialog aria-label="${t('画面例','Screenshot')}"><div><button class="scale" aria-pressed="false">${t('原寸表示','Actual size')}</button><button class="close" aria-label="${t('閉じる','Close')}">×</button></div><div class="pan" tabindex="0"><img alt=""></div></dialog>`
}
