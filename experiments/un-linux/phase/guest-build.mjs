import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Rust panic locations can retain the builder's toolchain path even after stripping symbols.
const sysroot=execFileSync('rustc',['--print','sysroot'],{encoding:'utf8'}).trim()
export function guest(src,dest,extra=[]){
 execFileSync('rustc',['--edition','2021','--target','aarch64-unknown-linux-musl',
  '--remap-path-prefix',sysroot+'=/rust','--remap-path-prefix',process.cwd()+'=/src',
  '-C','linker=rust-lld','-C','opt-level=s','-C','panic=abort','-C','strip=symbols',
  ...extra,src,'-o',dest],{stdio:'inherit'})
 const bytes=readFileSync(dest)
 assert(!bytes.includes(sysroot)&&!bytes.includes(process.cwd()),'Local path in '+dest)
}
