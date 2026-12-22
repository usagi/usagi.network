import {createHash} from 'node:crypto'
import {readFileSync,copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const pins=JSON.parse(readFileSync(new URL('./sources.lock.json',import.meta.url)))
const prefix='colophon/sources/'
const names=Object.keys(pins.files)
export const sourceFiles=[...names,'licenses.json','sources.json','README.txt','SHA256SUMS'].map(n=>prefix+n)
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
export function sourceKit(out,texts){
 const src='.build/sources/',dest=out+'/'+prefix
 mkdirSync(dest,{recursive:true})
 assert.equal(sha(out+'/kernel/unkernel.wasm'),pins.wasm)
 assert.equal(sha(src+'licenses.json'),pins.licenses)
 texts.push(...JSON.parse(readFileSync(src+'licenses.json')))
 for(const name of names){
  copyFileSync(src+name,dest+name)
  assert.equal(sha(dest+name),pins.files[name].sha256,name)
 }
 copyFileSync('phase/source-guide.txt',dest+'README.txt')
 copyFileSync(src+'licenses.json',dest+'licenses.json')
 writeFileSync(dest+'sources.json',JSON.stringify(pins,null,2)+'\n')
 writeFileSync(dest+'SHA256SUMS',[...names,'README.txt','sources.json','licenses.json'].map(n=>sha(dest+n)+'  '+n+'\n').join(''))
 const save=(name,label)=>`<a href="/${prefix}${name}" download="${name}">${label}</a>`
 const row=(name,label)=>{
  const size=pins.files[name].size
  return save(name,`<span>${label}</span><small>${name.slice(name.indexOf('.tar')+1)}　${size<1e6?Math.ceil(size/1000)+' kB':(size/1e6).toFixed(1)+' MB'}　↓</small>`)
 }
 const [uk,linux,bb,alpine]=names
 return `<p>書庫の端末で <code>uname -r</code> と打つ。たった一行の返事を、誰が書いたのだろう。</p>
 <p>まずは BusyBox の <code>coreutils/uname.c</code> をひらいてみてほしい。そこにある <code>uname()</code> の呼び出しを追いかけると、Linux の <code>kernel/sys.c</code> に辿り着く。</p>
 <h3>Ⅰ　ブラウザーに Linux を宿す</h3>
 <p>unkernel の <code>kernel/build.sh</code> が道案内。Linux 本体に、もう一冊の中の移植パッチを46本、順に重ねる。</p>
 <div class="sourcePair">${row(uk,'unkernel · '+pins.unkernel.slice(0,7))}${row(linux,'Linux 7.3.8')}</div>
 <h3>Ⅱ　端末に道具を揃える</h3>
 <p>いくつもの命令が、ひとつの実行ファイルに収まっている。Alpine Linux の <code>APKBUILD</code> には、どの道具をどう組み込むかが記されている。</p>
 <div class="sourcePair">${row(bb,'BusyBox 1.37.0')}${row(alpine,'Alpine · 設定とパッチ r32')}</div>
 <p class="byline">四つとも書庫で使用した版に合わせてある。選んだ資料だけを保存できる。ビルドの手順と照合範囲は手引きに記した。</p>
 <p class="sourceIndex">${save('README.txt','手引き（TXT）')}${save('SHA256SUMS','SHA256SUMS')}${save('sources.json','版の記録（JSON）')}${save('licenses.json','原文4点（JSON）')}</p>
 <p>unkernel の SDK は MIT。Linux と BusyBox は GPL 第2版。Linux のシステムコールに関する注記や、unkernel の構成ごとの扱いも、次の頁に原文を収めた。</p>`
}
