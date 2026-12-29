const base='/software/un-vrc-perfectsync/'
const repo='https://github.com/usagi/un-vrc-perfectsync'
const feed='https://usagi.github.io/un-vrc-perfectsync/vcc/index.json'
export const perfectAssets=['style.css','perfectsync-share.png','mizuki-expression.webp','blanca-expression.webp','auto-setup-dialog.webp'].map(f=>base.slice(1)+f)
export function perfectSync(en){
 const t=(ja,eng)=>en?eng:ja
 const shot=(src,label)=>`<button class="zoom" aria-label="${t('拡大','Enlarge')} · ${label}"><img src="${src}" loading="lazy" alt="${label}"><span>⤢</span></button>`
 const faces=[['mizuki',t('瑞希','Mizuki'),t('ウィンク','Wink'),'Paryi / IKUSIA','5132797'],['blanca','Blanca;Redo',t('笑顔','Smile'),'アトリエ・クルル','3290555']]
 return `<main class="sync">
 <section id="top"><div><small>U.N. VRC PerfectSync　 /　 1.0.1</small>
 <h1>${t('その子らしい、<br><em>まばたきを。</em>','A wink that<br><em>feels like you.</em>')}</h1>
 <p>${t('いつもの笑顔も、片目だけのウィンクも。アバターが持つ表情から、Perfect Sync の52個の BlendShape を Unity で整えます。','Use the expressions your avatar already has to build and check 52 Perfect Sync blendshapes in Unity.')}</p>
 <div class="buttons"><a class="gold" href="#install">${t('VCCで導入','Install via VCC')} ↓</a><a href="#audit">${t('Unityでの操作','See it in Unity')} ↓</a></div></div>
 <div class="portraits">
 ${faces.map(([id,name,expression,credit,item],i)=>`<figure ${i?'hidden':''}><div class="portrait"><img src="${base+id}-expression.webp" alt="${name} · ${expression}"></div><figcaption>${name}　 /　<a href="https://booth.pm/ja/items/${item}">${credit} ↗</a></figcaption></figure>`).join('')}
 <div class="buttons">${faces.map(([id,name,expression],i)=>`<button data-face="${i}" aria-pressed="${!i}">${expression}</button>`).join('')}</div></div></section>
 <nav aria-label="${t('機能目次','Features')}"><a href="#audit">${t('52の表情','52 keys')}</a><a href="#setup">Auto Setup</a><a href="#adjust">${t('手動調整','Fine-tune')}</a><a href="#install">${t('導入・更新','Install & update')}</a></nav>
 <section id="audit"><div><small>01　 /　 UNITY EDITOR</small><h2>${t('足りない表情が、<br>ひと目でわかる。','See what’s missing.')}</h2>
 <p>${t('顔のメッシュを持つオブジェクトを Face Object に指定。Todo で未完のキーに絞り、Hint で作りたい表情を確認します。','Set Face Object to the object with the face mesh. Choose Todo to focus on keys that need work. Hint describes the expression you’re aiming for.')}</p>
 <dl>${[['OK','設定済み','Already present'],['UNDEFINED','形状がない','Missing shape'],['EMPTY','形状はあるが動かない','Shape exists but has no motion'],['CASE','名前の大文字・小文字が違う','Name differs only in case']].map(([k,j,e])=>`<dt>${k}</dt><dd>${t(j,e)}</dd>`).join('')}</dl></div>
 ${shot('/assets/software/un-vrc-perfectsync/screenshot-0.webp',t('Unityでの52キーの一覧','52 keys in the Unity editor'))}</section>
 <section id="setup"><div><small>02　 /　 AUTO SETUP</small><h2>${t('任せるところを、<br>自分で選ぶ。','Review before you apply.')}</h2>
 <p>${t('名前や左右の組、Avatar Descriptor を手がかりに候補を探します。両眼の位置が分かれば、変形する範囲も確認。確度の低いものは手で仕上げます。','Auto Setup checks names, left and right pairs, and the Avatar Descriptor. When both eye positions are available, it also checks where the mesh moves. Uncertain matches are left for you.')}</p>
 <p>${t('まずは「未定義のみ」で、今ある表情を残したまま。検出した設定済みキーも上書きするか、実行前に選べます。','Start with undefined keys only to preserve existing expressions. You can also choose to overwrite detected keys before applying.')}</p></div>
 <figure>${shot(base+'auto-setup-dialog.webp',t('候補と上書き範囲の確認','Candidate and overwrite dialog · Japanese UI'))}<figcaption>${t('このモデルでは20件が候補に。数はモデルによって変わります。','20 candidates in this example. Results vary by avatar.')}</figcaption></figure></section>
 <section id="adjust"><div><small>03　 /　 ASSIGN FROM BLENDSHAPES</small><h2>${t('片目だけ、<br>もう少し。','A little more<br>on one side.')}</h2>
 <p>${t('元の表情を検索し、プレビューで動きを確かめます。複数の表情を混ぜるなら、それぞれの係数で強さを調整。プレビューの 0〜100 は確認用のウェイトです。','Search the source shapes and preview them. Set a coefficient for each shape to blend them. The 0–100 preview weight is independent of those coefficients.')}</p>
 <div class="blinkDemo">
 <svg viewBox="0 0 320 94" aria-hidden="true">
 <defs><linearGradient id="iris" x2="0" y2="1"><stop stop-color="#554179"/><stop offset="1" stop-color="#ffacbd"/></linearGradient></defs>
 ${[0,1].map(i=>`<g transform="translate(${i*148},0)">
 <path d="M31 24 Q85 1 136 22" fill="none" stroke="#ffd6b8" stroke-width="2"/>
 <clipPath id="lid${i}"><path d="M30 52 Q84 7 138 52 Q84 97 30 52Z"/></clipPath>
 <g clip-path="url(#lid${i})"><rect width="160" height="94" fill="#f9ecdf"/><circle cx="84" cy="51" r="24" fill="url(#iris)"/><circle cx="84" cy="51" r="12" fill="#2b1d49"/><circle cx="76" cy="43" r="5" fill="white"/></g>
 <path class="lashes" d="M30 52 Q84 7 138 52" stroke="#ffc7ca" stroke-width="4" stroke-linecap="round" fill="none"/></g>`).join('')}
 </svg>
 <label>${t('左目を閉じる · 係数の模式図','Left eye blink · coefficient illustration')} <output>0.00</output>
 <input type="range" min="0" max="1" value="0" step="0.01"></label></div></div>
 <div class="care"><h3>Working Mesh</h3><p>${t('最初の変更時に作業用メッシュを作り、元の Mesh Asset を保ちます。','Edits start on a working mesh. The original mesh asset stays intact.')}</p><h3>Reset Key…</h3><p>${t('やり直すのは選んだキーだけ。ほかのキーと元の表情は残ります。','Start over on one key while keeping the others and the original expressions.')}</p><h3>Backup…</h3><p>${t('保存するのは形状です。割り当て元や係数は含みません。','Saves the shapes. Source assignments and coefficients are separate.')}</p></div></section>
 <section id="install"><div><small>04　 /　 UNITY 2022.3　 ·　 VRChat Avatars 3.0</small><h2>${t('Unityの中で、<br>始めよう。','Start in Unity.')}</h2>
 <p>${t('無料 · コードはMIT。VRChat Creator Companion（VCC）から導入します。VRCFT、OSC、Animator Controller の設定は必要に応じて別途行います。','Free · MIT code. Install with VRChat Creator Companion (VCC). Configure VRCFT, OSC or your Animator Controller separately as needed.')}</p>
 <div class="buttons"><a class="gold" href="vcc://vpm/addRepo?url=${encodeURIComponent(feed)}">Add to VCC ↗</a><a href="${repo}/blob/1.0.1/docs/manual.md">${t('取扱説明書','Manual · JA')} ↗</a></div>
 <p><a href="${repo}/releases/tag/1.0.1">GitHub Releases ↗</a>　<a href="${repo}/blob/1.0.1/LICENSE">MIT ↗</a></p></div>
 <div><ol><li>${t('VCCにリポジトリーを追加します。','Add the repository to VCC.')}</li><li>${t('対象プロジェクトの Manage Project で','In Manage Project, find')} <strong>U.N. VRC PerfectSync</strong> ${t('を選び、インストールまたは更新。','and install or update it.')}</li><li>Unity → Tools → U.N. VRC → PerfectSync Authoring</li></ol>
 <details><summary>${t('VCCが開かないとき','If VCC doesn’t open')}</summary>Settings → Packages → Add Repository<code>${feed}</code></details>
 <details><summary>Unity Package Manager</summary>Window → Package Manager → + → Add package from git URL…<code>${repo}.git?path=/unity/un-vrc-perfectsync</code></details></div></section>
 </main><dialog><button aria-label="${t('閉じる','Close')}">×</button><img alt=""></dialog>`
}
