import {readFileSync} from 'node:fs'
import {install} from './install.mjs'
const id='un-agent-link',repo='https://github.com/usagi/'+id
const {version,packages}=JSON.parse(readFileSync('inputs/unpm/catalog.json','utf8'))[id]
const base='/software/'+id+'/'
export const agentAssets=['style.css','demo.js','monitor.png'].map(f=>base.slice(1)+f)

function fieldNotes(t){
 const roles=[
  [t('CG技術','CG research'),'Claude'],
  [t('生物学','Biology'),'Codex'],
  [t('UI設計工学','UI design'),'Antigravity'],
  [t('Rust開発','Rust'),'Codex'],
  [t('Web制作','Web'),'Codex'],
  [t('広報','Promotion'),'Antigravity']
 ]
 const exchanges=[
  [4,1,'M90 216 Q245 27 510 44',t('雪に残った足跡から、跳び方を見せたい。','Can we show how a hare jumped from its tracks?'),t('足跡でわかるのは着地点。空中の姿勢は映像と照らそう。','The prints mark landings. Let’s check the pose against video.')],
  [1,0,'M510 44 Q300 -15 90 44',t('横からの映像で、足が雪を離れる瞬間を見つけたよ。','I found the takeoff frame in the side view.'),t('その姿勢を描き起こすよ。足跡の間には仮の軌道を引こう。','I’ll trace that pose and sketch a possible arc between prints.')],
  [0,2,'M90 44 Q290 87 90 130',t('この曲線、観測した軌道だと誤解されないかな？','Will people think we measured this arc?'),t('推定は破線にして、高さを変えて比べられるようにしよう。','Make it dashed. Let visitors vary the height and compare jumps.')],
  [2,3,'M90 130 Q300 250 510 130',t('高さを変えても、足跡はそのままにできる？','Can the prints stay put when we change the height?'),t('両端を固定して、高さだけを変える計算にするよ。','I’ll hold both endpoints fixed and vary only the peak.')],
  [3,4,'M510 130 Q320 245 90 216',t('軌道の計算ができた。閲覧机で動かしてみて。','The solver is ready. Try it at the reading desk.'),t('同じ足跡でも跳び方が変わるね。指でも動かせるようにしたよ。','Same prints, different jumps. I added touch controls too.')],
  [5,1,'M510 216 C354 194 354 66 510 44',t('展示の見出しは「足跡から跳び方を復元」でいい？','May I call this “Reconstructing a jump from tracks”?'),t('一通りには決まらないから、読者への問いかけにしない？','There’s more than one possibility. Why not ask the reader?')],
  [5,4,'M510 216 Q300 274 90 216',t('「この足跡、どう跳んだ？」でいこう。','Let’s call it “What jump left these tracks?”'),t('完成。高さを変えて、同じ足跡に着地するか試してみて。','Ready. Change the height and see where the hare lands.')]
 ]
 return `<div class="field">
 <h2>${t('この足跡、どう跳んだ？','What jump left these tracks?')}</h2>
 <div class="constellation" role="group" aria-label="${t('相談する担当を選ぶ','Choose who asks')}">
 <svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true" fill="none">
 ${exchanges.map(([,,path],i)=>`<g class="wire ${i?'':'lit'}"><path d="${path}"/><path class="pulse" pathLength="1" d="${path}"/></g>`).join('')}
 </svg>
 <svg class="lepus" aria-hidden="true" viewBox="0 0 200 200" fill="none">
 <defs><radialGradient id="aether"><stop stop-color="#9feaff" stop-opacity=".28"/><stop offset="1" stop-color="#aa9fff" stop-opacity="0"/></radialGradient></defs>
 <circle cx="100" cy="100" r="98" fill="url(#aether)"/>
 <g stroke="#abe6ff" opacity=".45"><circle cx="100" cy="100" r="85" stroke-dasharray="1 5" stroke-width="3"/><circle cx="100" cy="100" r="77"/><ellipse cx="100" cy="100" rx="99" ry="40" transform="rotate(-28 100 100)"/></g>
 <g fill="#ffe2aa" transform="translate(0 156)">
 ${[19,175].map(x=>`<g transform="translate(${x} 0)"><ellipse rx="4" ry="9" transform="rotate(-22)"/><ellipse cx="10" cy="-3" rx="3" ry="8"/><circle cx="4" cy="10" r="3"/></g>`).join('')}
 </g>
 <path class="jump" stroke="#ffe0ac" stroke-width="2" d="M24 156Q100 32 176 156"/>
 <g class="hare"><path d="M48 103Q66 72 102 83L123 80Q94 68 83 44Q105 49 134 73Q110 47 111 35Q130 46 143 73Q160 72 172 91Q170 99 147 99L132 108Q141 112 162 128Q166 138 156 134L110 116Q98 112 78 119L36 141L23 151Q15 150 21 142L56 113Q34 119 37 104Q39 98 48 103Z" fill="#b7e7ff21" stroke="#fff0c7" stroke-width="1.6" stroke-linejoin="round"/>
 <path d="M23 146L64 107L77 90L110 112L140 84L162 131M64 107L110 112L102 83L140 84L155 85M77 90L102 83" stroke="#9fefff" opacity=".78"/>
 ${[[23,146],[64,107],[77,90],[110,112],[102,83],[140,84],[155,85],[162,131]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#fff2bd"/>`).join('')}
 </g><path d="M100 8V24M92 16H108M100 176V192M92 184H108" stroke="#ffd590"/>
 </svg>
 ${roles.map(([name,agent],i)=>`<button class="specialist" aria-pressed="${!i}"><b>${name}</b><span>${agent}</span></button>`).join('')}
 </div>
 <div class="letters" aria-live="polite" aria-atomic="true">
 ${exchanges.map(([from,to,,ask,answer],i)=>`<div data-from="${from}" data-peer="${to}" ${i?'hidden':''}><p><b>${roles[from][0]}</b>${ask}</p><p><b>${roles[to][0]}</b>${answer}</p></div>`).join('')}
 </div>
 <footer><button class="prior" disabled aria-label="${t('前の相談','Previous exchange')}">←</button>
 <span>${t('架空の協業例','Illustrative scenario')}　<output>1</output> / ${exchanges.length}</span>
 <button class="next"><span>${t('次の相談','Continue')} →</span><span hidden>↻ ${t('最初から','Restart')}</span></button></footer>
 <div class="height" hidden><label>${t('跳ぶ高さ','Jump height')}<input type="range" min="15" max="95" value="62"></label></div>
 </div>`
}

export function agentLink(en){
 const t=(ja,eng)=>en?eng:ja
 const manual=repo+'/blob/'+version+'/docs/manual.'+(en?'en':'ja')+'.md'
 const monitor=`<img loading="lazy" src="${base}monitor.png" alt="${t('AgentLinkのメッシュとセッション。3台の端末と各担当のバナー','AgentLink mesh monitor with three devices and their session banners')}">`
 return `<main class="agent">
 <section id="top"><div>
 <small><img width="48" height="48" src="/unpm/un-agent-link-icon.png" alt=""> U.N. AgentLink</small>
 <h1>${t('AIどうしの伝言係、<br><em>もう人がやらなくていい。</em>','Let your AIs talk. <br><em>Skip the copy-paste.</em>')}</h1>
 <p>${t('Codex、Claude、Antigravity。調査も開発も広報も、専門ごとの会話を続けながら、必要なときにほかの担当に直接相談できます。','Connect Codex, Claude and Antigravity. Each specialist keeps their own conversation and can reach out to another when they need help.')}</p>
 <div class="actions"><a class="gold" href="#get">${t('入手する','Get AgentLink')}　↓</a><a href="#details">${t('相談相手の探し方','How to find a peer')}　↓</a></div>
 </div>${fieldNotes(t)}</section>
 <nav aria-label="${t('展示の目次','Exhibit chapters')}"><a href="#details">${t('相手を探す','Find peers')}</a><a href="#team">${t('端末','Devices')}</a><a href="#relay">${t('再送','Retry')}</a><a href="#get">${t('導入','Install')}</a></nav>
 <section id="details"><div><small>01　/　LAN MESH</small>
 <h2>${t('相談相手は、<br>役割で選ぶ。','Find the right AI<br>by role.')}</h2>
 <p>${t('足跡のことは生物学担当に、動きの描き方はCG担当に。同じPCでもLANの先でも、担当名を目印に必要な情報だけを送れます。会話の履歴と操作権限は各自の環境に残ります。','Ask the biologist about the tracks and the CG specialist about the motion. Find either by role on your PC or LAN and share just what they need. History and permissions stay with each session.')}</p>
 <dl><dt>MCP</dt><dd>${t('依頼ごとに受領・進捗・回答を追跡。','Track acknowledgement, progress and replies per request.')}</dd>
 <dt>Zenoh</dt><dd>${t('LAN内の仲間を自動発見。中継サーバーは不要。','Discover peers on the LAN without a central broker.')}</dd>
 <dt>mTLS</dt><dd>${t('証明書で双方を認証し、端末間の通信を暗号化。','Certificates authenticate both peers over an encrypted link.')}</dd></dl></div>
 <figure><button class="monitor" aria-label="${t('実画面を拡大','Enlarge monitor')}">${monitor}<span>${t('メッシュとセッション','Mesh and sessions')}　⤢</span></button><aside>U.N. AgentLink · <a href="${manual}">${t('公式手順書より','From the manual')} ↗</a></aside></figure></section>
 <section id="team"><div><small>02　/　PEER TO PEER</small>
 <h2>${t('管理端末が眠っても、<br>チームは働ける。','The admin PC sleeps. <br>The team keeps working.')}</h2>
 <p>${t('管理端末の役目は、新しい端末に証明書を発行すること。参加済みの端末は、管理端末を経由せず直接やりとりします。','The admin PC issues certificates for new devices. Once enrolled, peers talk directly to each other.')}</p>
 <p>${t('一台だけ残ったら、どのAIと話せる？','What happens when only one PC is left?')}</p></div>
 <figure class="team" data-live="3">
 <div class="machines">
 <div class="issuer"><i>${t('管理端末','Admin PC')}</i><b>✦　${t('証明書の発行','Certificate issuer')}</b></div>
 <div class="host"><i>PC 01</i><b>Codex</b>${t('主幹アーキテクト','Principal Architect')}<div class="local"><b>Claude</b>${t('描画担当','Rendering')}</div></div>
 <div class="host"><i>PC 02</i><b>Claude</b>${t('上級アーキテクト<br>〈3D基盤〉','Senior Architect for 3D')}</div>
 </div>
 <figcaption role="status">${[t('3台が参加。PC 01 と PC 02 は直接通信。','Three PCs online. PC 01 talks directly to PC 02.'),t('管理端末は停止中。PC 01とPC 02は通信を継続。','Admin PC offline. Codex stays connected to Claude on PC 02.'),t('PC 01の中で、CodexとClaudeが相談。','Codex can still reach the rendering specialist on PC 01.')].map((s,i)=>`<span ${i?'hidden':''}>${s}</span>`).join('')}</figcaption>
 <button class="run">${[t('管理端末を休ませる','Put the admin PC to sleep'),t('PC 02 も休ませる','Put PC 02 to sleep too'),t('3台に戻す','Restore all three')].map((s,i)=>`<span ${i?'hidden':''}>${s} →</span>`).join('')}</button>
 <aside>${t('有効な証明書と稼働中のAIを前提にした構成例です。','Example with valid certificates and active AI sessions.')}</aside>
 </figure></section>
 <section id="relay"><div><small>03　/　PROTOCOL V2</small>
 <h2>${t('届かなかった依頼は、<br>どこへ？','Where does a missed<br>request go?')}</h2>
 <p>${t('AからBとCに依頼を送る直前に、Bとの回線が切れました。','Just before A sends requests to B and C, the link to B drops.')}</p>
 <p>${t('Cへの依頼はそのまま届きます。B宛ての依頼はAの送信箱に残り、回線が戻れば期限内に再送できます。','C gets its request right away. The other stays in A’s outbox for retry when B reconnects, until the request expires.')}</p>
 <a href="${repo}/blob/${version}/tests/v2_phase4a.rs#L960-L1165">${t('この実験のRustコード','Read the Rust test')} ↗</a></div>
 <figure class="relay" data-step="0">
 <div class="routes" aria-hidden="true"><svg viewBox="0 0 500 236" fill="none">
 <g stroke="#bec9ff" opacity=".22"><circle cx="250" cy="118" r="110"/><circle cx="250" cy="118" r="99" stroke-dasharray="1 6" stroke-width="4"/><ellipse cx="250" cy="118" rx="224" ry="70" transform="rotate(-15 250 118)"/></g>
 <path d="M85 118 Q198 36 394 48" stroke="#fec287" stroke-width="2" stroke-dasharray="5 7" class="branch"/>
 <path d="M85 118 Q198 200 394 188" stroke="#91e9eb" stroke-width="2"/>
 <path class="parcel lower" d="M85 118 Q198 200 394 188" pathLength="1"/>
 <path class="parcel upper" d="M85 118 Q198 36 394 48" pathLength="1"/>
 <g class="gap"><circle cx="232" cy="60" r="18" fill="#251935"/><path d="M224 52l16 16m0-16-16 16" stroke="#ffba94" stroke-width="3"/></g>
 </svg><b>A</b><b>B</b><b>C</b></div>
 <figcaption role="status">${[t('A → B　回線断　　A → C　接続中','A → B　Offline　　A → C　Online'),t('B　再送待ち　　C　配達済み','B　Retry pending　　C　Delivered'),t('B　配達済み　　C　配達済み','B　Delivered　　C　Delivered')].map((s,i)=>`<span ${i?'hidden':''}>${s}</span>`).join('')}</figcaption>
 <button class="run">${[t('二件の依頼を送る','Send both requests'),t('Bとの回線を戻す','Reconnect B'),t('もう一度試す','Try again')].map((s,i)=>`<span ${i?'hidden':''}>${s} →</span>`).join('')}</button>
 <aside>${t('3端末をメモリー上で再現した試験の図解です。','Illustration of a test with three in-memory nodes.')}</aside>
 </figure></section>
 <section id="get"><div><small>04　/　WINDOWS · LINUX　x64</small>
 <h2>${t('まずは二つの会話を、<br>つないでみよう。','Send your first<br>message.')}</h2>
 <p>${t('Rust製の単一バイナリに、通信・CLI・MCPサーバー・モニターを収録。','One Rust binary includes networking, the CLI, an MCP server and the desktop monitor.')}</p>
 ${install(t,id,t('WindowsでUNPMを入手','Get UNPM for Windows'))}
 <div class="links"><a href="/software/un-packagemanager/#install-linux-un-agent-link">Linux · UNPM →</a></div>
 <details><summary>${t('直接ダウンロード','Direct downloads')}</summary> <div class="links">${Object.entries(packages).map(([key,file])=>`<a href="${repo}/releases/download/${version}/${file}">${key.startsWith('win')?'Windows · ZIP':'Linux · tar.gz'} ↓</a>`).join('')}</div> <a href="${repo}/releases/tag/${version}">GitHub Releases ↗</a></details></div>
 <div class="manual" id="first-use"><small>U.N. AgentLink　/　${version}</small>
 <h3>${t('最初の一往復','Your first exchange')}</h3>
 <p>${t('手順書の「v1」で二つの会話を接続。片方から挨拶を送り、返事が届くか確かめましょう。Protocol v2では、CLIでネットワークを作り、HTTP MCPで接続します。','Follow the v1 guide to connect two sessions. Send a greeting from one and check for a reply. For Protocol v2, create a network with the CLI and connect via HTTP MCP.')}</p>
 <a href="${manual}">${t('はじめての3ステップ','Quick start manual')}　↗</a>

 <div class="links"><a href="${repo}">GitHub　/　MIT ↗</a></div></div></section></main>
 <dialog><button aria-label="${t('閉じる','Close')}">×</button>${monitor}</dialog>`
}
