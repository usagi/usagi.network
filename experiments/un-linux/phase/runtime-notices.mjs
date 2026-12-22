import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {parse} from 'parse5'
import assert from 'node:assert/strict'

const sys=execFileSync('rustc',['--print','sysroot'],{encoding:'utf8'}).trim()
function pinned(path,digest){
 const b=readFileSync(path)
 assert.equal(createHash('sha256').update(b).digest('hex'),digest,'Review toolchain notices: '+path)
 return b
}
export function runtimeNotices(out,texts){
 // The compiler ships a broad list. No claim that every crate is linked.
 const html=pinned(sys+'/share/doc/rust/COPYRIGHT-library.html','626556344c12679d7cab2c1aa2ce80de01937b62c2c88c62f0650a469be18799').toString()
 pinned(sys+'/lib/rustlib/aarch64-unknown-linux-musl/lib/self-contained/libc.a','de9524828066f315bfa9d27b399e1df5383326f5bdc1e30403bccbe10547bdd0')
 const musl=pinned('.build/musl-1.2.5-COPYRIGHT.txt','f9bc4423732350eb0b3f7ed7e91d530298476f8fec0c6c427a1c04ade22655af').toString()
 const plain=n=>{
  if(n.nodeName==='#text')return n.value
  const content=(n.childNodes||[]).map(plain).join('')
  const link=n.attrs?.find(a=>a.name==='href')?.value
  return content+(link?.startsWith('http')&&!content.includes(link)?' ('+link+')':'')+(['p','li','br','summary','h2','h3','div','pre'].includes(n.tagName)?'\n':'')
 }
 const rust=plain(parse(html)).trim()
 assert(rust.includes('The Rust Project Developers')&&rust.includes('LICENSE-MIT'))
 writeFileSync(out+'/colophon/rust-library.txt',rust+'\n')
 texts.push(['musl 1.2.5 · Linux アプリ','COPYRIGHT',musl])
 return '<p>書庫の五つのアプリを支える Rust の標準ライブラリーと musl。<a href="/colophon/rust-library.txt" target="_blank" rel="noopener">Rust 1.100.1 の著作権表示集（TXT・約1.5 MB）↗</a> には、使用していない構成の記録も含まれる。musl の原文はこの頁の末尾に収めた。</p>'
}
