import {rights} from './rights.mjs'
import {credits} from './credits.mjs'
import {copyFileSync,writeFileSync,mkdirSync} from 'node:fs'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener">${title} ↗</a>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
// A rosette ruled with the 5:7 ratio of the first study. The pages are its horizon.
function seal(){
 const path=repeat(841,i=>{
  const t=i*Math.PI/84
  return (i?'L':'M')+(40*Math.cos(t)+32*Math.cos(2*t/5)).toFixed(2)+' '+(40*Math.sin(t)-32*Math.sin(2*t/5)).toFixed(2)
 })
 return `<svg class="seal" aria-hidden="true" viewBox="-140 -133 280 240" fill="none" stroke="currentColor">
 <circle r="112" stroke-width=".55"/><circle r="104" stroke-dasharray="1 4.45"/><circle r="93" stroke-width=".45"/>
 ${repeat(84,i=>`<path transform="rotate(${360*i/84})" d="M0 -112v${i%7?3:12}" stroke-width=".8"/>`)}
 <path d="${path}" stroke-width="1.3"/>
 <g fill="currentColor" stroke="none">${repeat(7,i=>`<path transform="rotate(${i*360/7+90}) translate(0 -74)" d="M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10"/>`)}
 <path d="M0 -23Q2 -2 15 0Q2 2 0 23Q-2 2 -15 0Q-2 -2 0 -23"/></g>
 <path fill="#17253a" d="M0 72Q-42 45 -118 64L-126 87Q-66 73 0 97Q66 73 126 87L118 64Q42 45 0 72Z"/>
 ${repeat(7,i=>`<path d="M${-117-i} ${65+i*3}Q-51 ${49+i*3} 0 ${72+i*4}Q51 ${49+i*3} ${117+i} ${65+i*3}" stroke-width=".65"/>`)}
 <path d="M0 72V96M-133 91Q-68 78 -6 101H6Q68 78 133 91" stroke-width="2"/></svg>`
}
import {runtimeNotices} from './runtime-notices.mjs'
import {sourceKit} from './sources.mjs'
export function colophon(out,controls,withSources){
 const {texts,version}=credits(out,controls)
 const kit=withSources?sourceKit(out,texts):''
 const runtime=process.argv.includes('--final')?runtimeNotices(out,texts):''
 copyFileSync('phase/colophon.css',out+'/colophon.css')
 mkdirSync(out+'/colophon',{recursive:true})
 writeFileSync(out+'/colophon/notices.txt',texts.map(([name,kind,text])=>name+'  /  '+kind+'\n\n'+text).join('\n\n'+'─'.repeat(54)+'\n\n'))
 const chapters=['謝辞','書庫を動かすもの','知の来歴','ライセンス原文']
 const ids=['letter','makers','sources','notices']
 if(kit){
  chapters.splice(3,0,'ソースをひらく')
  ids.splice(3,0,'source-kit')
 }
 chapters.splice(-1,0,'作品の利用について')
 ids.splice(-1,0,'rights')
 const head=i=>`<h2 id="${ids[i]}"><small>0${i+1}</small>${chapters[i]}</h2>`
 const body=`<div class="colophonBook">
 <div class="binding"><div class="foil">
 <span lang="la">EX LIBRIS　✦　DR.USAGI</span>
 ${seal()}<h1>書庫の奥付</h1><i lang="en">Colophon</i>
 <nav aria-label="奥付の目次">${chapters.map((name,i)=>`<a href="/colophon/#${ids[i]}"><span>0${i+1}</span>${name}</a>`).join('')}</nav>
 <span>USAGI.NETWORK</span></div></div>
 <div class="sheets"><div class="running">USAGI.NETWORK <b>✦</b> COLOPHON</div>
 ${head(0)}
 <p class="salute">この書庫を一緒に作ってくださった、<br>お会いしたことのない皆様へ。</p>
 <p>この書庫で本に栞を挟むと、あなたの手元で Linux が動き、ホームディレクトリーに読みかけの頁を記録する。</p>
 <p>栞を挟むのに、わざわざ Linux を起動する必要があるのか。</p>
 <p>うむ。私もそう思う。</p>
 <p>ところで、頁をめくるたびに、あの機械の中でいったい何が起きているのだろう。そう思ったら、作った人の書いたものを読める。手元で動かせる。自分でも作り替えられる。</p>
 <p>私は、そんなふうにして遊ばせてもらってきた。</p>
 <p>ことに、どこの誰が何に使うかもわからないのに、ご自身の発明を「どうぞご自由に」と差し出してくださる方々へ。私の作ったものも、いつか誰かのそんな遊びの種になればと思う。</p>
 <p class="sign">感謝をこめて　<em>Usagi</em></p>
 ${head(1)}
 <h3>${link('https://github.com/pithings/unkernel','unkernel')}</h3>
 <div class="byline">Pooya Parsa · ${esc(version)}</div>
 <p>ブラウザーの中で Linux を動かせると知った。すると、私のウェブサイトを、そこに住むアプリケーションの集まりとして作ってしまえる。……困った。そんな面白そうなこと、試さずにはいられない。</p>
 <p>こうして書庫に、随筆を開く <code>un-essay</code>、音盤を扱う <code>un-music</code>、星を綴る <code>un-orrery</code> が住みついた。</p>
 <h3>その機械の中へ</h3>
 <p>${link('https://www.kernel.org/','Linux')} と、Joel Severin による ${link('https://github.com/joelseverin/linux-wasm','linux-wasm')} から続く移植の仕事。端末 tty2 の向こうで、シェルと小さな道具の数々を提供してくれる ${link('https://busybox.net/','BusyBox')}。この一冊の末尾に、unkernel の作者による来歴の記録も収めた。</p>
 ${kit?'<p><a href="/colophon/#source-kit">書庫で動く版のソースをひらく　→</a></p>':''}
 <h3>文字と手触り</h3>
 <p>端末の文字を描き、キー入力を受け取る ${link('https://github.com/xtermjs/xterm.js','xterm.js')} と、窓に合わせて行数と桁数を決める FitAddon。${controls?'演奏操作盤には U.N. UIT のウェブ用スタイルも用いた。':''}</p>
 <h3>製本の道具</h3>
 <p>製作工房の実験卓では、検索式の判定に ${link('/software/#eles','ELES')} 2.0.0 を使っている。 ${link('/atelier-eles.txt','著作権表示と MIT ライセンス')}</p>
 <p>書庫のアプリケーションの設計と実装　／　<code>usagi</code></p>
 <p>書庫で働くアプリケーションは ${link('https://www.rust-lang.org/','Rust')} で書いた。奥付の目録づくりには ${link('https://github.com/usagi/fold-license','fold-license')} と ${link('https://github.com/usagi/extrude-licenses','extrude-licenses')} を使っている。</p>
 ${head(2)}
 <h3>歯車が描く線</h3>
 <p>円の内側を滑らずに転がる、もうひとつの円。そこに固定した点が描く曲線を内トロコイドという。この奥付の金の紋も、円窓と同じ作図から生まれた。</p>
 <p><a href="/music-box/notes/#period">『なぜ、星は歌わないのか。』第一節へ　→</a></p>
 <h3>星を進める計算</h3>
 <p>星どうしの引力を計算し、速度を半歩、位置を一歩、速度をもう半歩進める。円窓で使ったリープフロッグ法を、運動方程式と数値解法の両側から辿るための二冊。</p>
 <ol class="refs"><li>Isaac Newton, <cite>Philosophiæ Naturalis Principia Mathematica</cite>, 1687. 第三編「世界の体系」。</li>
 <li>Ernst Hairer, Christian Lubich, Gerhard Wanner, <cite>Geometric Numerical Integration</cite>, 2nd ed., Springer, 2006. Störmer–Verlet 法。</li></ol>
 <p>どの瞬間を音にするか、どこで音を休ませるか。そこから先は、書庫での試行錯誤だ。</p>
 <p><a href="/music-box/notes/#gravity">三重星の音を聴き比べる　→</a></p>
 ${kit?head(3)+kit:''}
 ${head(ids.indexOf('rights'))}
 ${rights}
 ${head(ids.indexOf('notices'))}
 <p>ターミナル、カーネル、画面部品の著作権表示とライセンスをここに収めた。unkernel の上流資料には、この書庫で使っていない構成も含まれる。</p>
 ${runtime}
 <p><a href="/colophon/notices.txt" download="USAGI-NETWORK-NOTICES.txt">原文をまとめて保存する（TXT）</a></p>
 ${texts.map(([name,kind,text])=>`<details><summary>${esc(name)}<small>${esc(kind)}</small></summary><pre tabindex="0" lang="en">${esc(text)}</pre></details>`).join('')}
 <div class="fin">✦<br><a href="/#journal">書庫の日誌に戻る</a></div>
 </div></div>`
 return {title:'書庫の奥付',description:'書庫を支えるソフトウェアと人々への謝辞、参考文献、作品の利用について、ライセンス原文。',body}
}
