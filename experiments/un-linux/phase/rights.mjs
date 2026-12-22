import {readFileSync} from 'node:fs'
const mit=readFileSync(new URL('../../../LICENSE',import.meta.url),'utf8').replaceAll('&','&amp;').replaceAll('<','&lt;')
// Enable a tag only after the published files and terms have been verified.
const release=null
const download=release?'https://github.com/usagi/un-music-releases/releases/download/'+release+'/':''
export const rights=`
<div class="translationCredit">AI translation for reference. Please consult the Japanese original. <button type="button" data-language lang="ja">日本語原文</button></div>
<p class="salute">この書庫で拾ったものが、あなたの仕事や遊びの種になったら、私は嬉しい。</p>
<p>星の歌を一節、あなたの曲に。歯車の図を一枚、明日の授業に。持ち帰るものによって、少しずつお願いが違う。</p>
<nav class="rightsIndex" aria-label="作品別の利用案内">
<a href="/colophon/#writing">文章と図</a><a href="/colophon/#samples">円窓と音例</a><a href="/colophon/#records">収録曲と映像</a><a href="/colophon/#pictures">美術と肖像</a><a href="/colophon/#programs">ソフトウェア</a></nav>
<h3 id="writing">文章と図を使う</h3>
<p>技術書架の第一冊、<a href="/music-box/notes/">『なぜ、星は歌わないのか。』</a>の本文と、Usagi がこの一冊のために作った説明図は <a rel="license noopener" target="_blank" href="https://creativecommons.org/licenses/by/4.0/deed.ja">CC BY 4.0 ↗</a> で提供する。翻訳や改変、教材への収録、商用利用もできる。</p>
<p>著者名、作品へのリンク、ライセンス名とそのリンクを添え、変更した場合はその旨を記してほしい。</p>
<blockquote>Usagi『なぜ、星は歌わないのか。』<br>https://usagi.network/music-box/notes/<br>CC BY 4.0　https://creativecommons.org/licenses/by/4.0/<br>（例）図を一部改変</blockquote>
<p>この指定は随筆、引用部分、画面の意匠、プログラムには及ばない。これまでに公開した作品の利用条件はそのまま。技術書架の次の一冊にも、扉か巻末に利用条件を記す。</p>
<h3 id="samples">円窓の音を連れて帰る</h3>
<p>円窓で生まれたフレーズ、演奏の録音、MIDI・WAV と、研究ノートで聴き比べられる音例は、同じ条件で使える。商用利用、編曲、販売、再配布もできる。名前を添えるかどうかはお任せする。</p>
<p>同じ一節が、別の誰かの円窓にも現れる。共通の生成素材そのものを Content ID などに独占登録したり、ほかの人の正当な利用を妨げたりしないでほしい。ご自身が加えた創作部分の権利はそのまま。詳しくは<a href="/#music-box">円窓</a>の手稿にある「音楽の利用条件」第1版を参照。</p>
<h3 id="records">蓄音機のレコードと映像</h3>
<p>音盤室の収録曲や映写室の映像には、円窓の利用条件は適用されない。歌ってみた、カバー、編曲、音楽ゲームの譜面制作などは、各曲の案内を参照してほしい。</p>
<p>次の二曲では、公序良俗に反する利用や、政治的・宗教的・反社会的または非科学的な通説の流布など、Dr.USAGI が望まない利用を除き、こうした二次創作を歓迎している。</p>
<dl class="recordNotes"><dt>ホタルノヒカリ</dt><dd>J-Kawaii Edition U.N.2026<br>第一・二節　稲垣千頴 ／ 新詞・作曲・編曲　USAGI.NETWORK<br>詞の典拠　『小学唱歌集 初編』第二十「蛍」<br>原詞成立時の旋律典拠　スコットランド伝承曲《Auld Lang Syne》<br>歌　彩澄しゅお（Synthesizer V 2）</dd>
<dt>春の七草</dt><dd>Bachppycore Edition<br>作詞・作曲・編曲　USAGI.NETWORK<br>歌　彩澄りりせ・彩澄しゅお（Synthesizer V 2）</dd></dl>
<h3 id="bgm">動画・配信の BGM に使うとき</h3>
<p><strong>インスト版の利用条件　第1版</strong></p>
<p>この二曲のインスト版は、動画やライブ配信の背景音楽として無料で使えます。収益化した動画・配信や、配信後に残すアーカイブも対象です。個別の連絡は要りません。</p>
<p>概要欄や配信者プロフィールなど、視聴者が読める場所に、使った曲の曲名・版名と USAGI.NETWORK を記してください。下の表記をそのまま使えます。</p>
<blockquote>ホタルノヒカリ - J-Kawaii Edition U.N.2026（インスト版）／ USAGI.NETWORK</blockquote>
<blockquote>春の七草 - Bachppycore Edition（インスト版）／ USAGI.NETWORK</blockquote>
<p>上記の二次創作と同じく、望まない利用として挙げた用途は除きます。音源単体の再配布・販売、楽曲の鑑賞を主目的とする転載、音源を Content ID などの権利管理システムに登録することは認めていません。歌入り音源、MV、ジャケットはこの許諾の対象外です。</p>
${download?`<p><strong>インスト版を保存</strong>　FLAC ・ 48 kHz ／ 24 bit ・ ステレオ</p>
<div class="sourcePair"><a href="${download}hotaru-inst.flac" download="hotaru-inst.flac"><span>↓　ホタルノヒカリ</span><small>FLAC　35.0 MB</small></a>
<a href="${download}nanakusa-inst.flac" download="nanakusa-inst.flac"><span>↓　春の七草</span><small>FLAC　36.6 MB</small></a></div>
<p><a href="${download}LICENSE-ja.txt">利用条件を保存</a>　／　<a href="${download}SHA256SUMS">SHA-256</a></p>`:''}<p>インスト版を SoundCloud で聴く　<a href="https://soundcloud.com/usagi-network/hotaru-no-hikari-unjk2026-karaoke">ホタルノヒカリ ↗</a>　／　<a href="https://soundcloud.com/usagi-network/chun-noqi-cao-bachppycore-edition-karaoke-2">春の七草 ↗</a></p>
<p><a href="/music/">音盤室へ</a>　／　<a href="/stream/">映写室へ</a></p>
<h3 id="pictures">美術と肖像</h3>
<p>画廊の作品、肖像、ロゴ、室内画、ジャケット、映像の利用条件は作品ごとに異なる。この頁での文章や音楽の許諾には含まれない。紹介には、<a href="/artwork/">画廊</a>や各作品へのリンクをどうぞ。</p>
<h3 id="programs">ソフトウェアと配布資料</h3>
<p>このサイト独自のプログラム（Rust、JavaScript、CSS、汎用マークアップ、ビルド処理）は MIT ライセンスで提供する。コードに収録した文章や図、楽曲、映像、ロゴ、意匠、データにはそれぞれの利用条件がある。第三者の著作物には各権利者の表示が適用される。既に公開した版の許諾は維持する。</p>
<details><summary>書庫のコード　／　MIT License 全文</summary><pre tabindex="0" lang="en" style="white-space:pre-wrap;overflow-wrap:anywhere">${mit}</pre></details>
<p>アプリは<a href="/software/">製作工房</a>から各製品の公開先へ。コードのライセンスと、画像や同梱素材の扱いはそれぞれの表示を確認してほしい。<a href="/beatsaber/">Beat Saber の配布資料</a>には一つずつ利用規約がある。</p>
<p>書庫の仕組みに興味を持った方は、<a href="/colophon/#source-kit">ソースをひらく</a>へ。借りてきた技術の著作権表示とライセンスは次の章に収めた。</p>`

