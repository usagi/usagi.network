import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'

// Publishing a web page does not automatically release its Markdown source.
const editions={
 'results-demand-choices':'c692a4da9ddebc99de51037f735d0c21a827be20415da59fc68766dd5d5bd321',
 'akuma-wa-jibun-wo-akuma-da-to-shiranai':'31361e15ae8014847f64292a1c64d3d779c2edfd17b64b78a6fe4efbed003ffe',
 'erigonomics-design':'365fad656b3d520bbc507672a79d67de0d0f33f8f9b03c160de59546a4d33894',
 'loosely-coupled-polyphony':'1a36474431272248cd7031aecfabfa281408951cf30714ca3e04d7b2ad5884bb',
 'observer-is-not-outside-the-universe':'eb9da2bfb27b17b934deccfa8848cc731b32a1bf7a0be953beb7b9bbe661ffe5',
 'taste-geopolitics-fractality':'ede40482977487a2cab94e773ba077bbf384c3c0a9cba7ff5584e097478e34f8'
}

export function terminalScript(paths){
 const lines=['mkdir /library /library/essays']
 for(const [slug,digest] of Object.entries(editions)){
  assert(/^[a-z0-9-]+$/.test(slug)&&paths.includes('/essay/'+slug+'/'),slug)
  const bytes=readFileSync(new URL('../../../src/content/essays/'+slug+'.md',import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,'Check tty2 edition: '+slug)
  // Never interpolate manuscript text into a root shell. Only tty2 fetches this script.
  const file='/library/essays/'+slug+'.md'
  lines.push("base64 -d <<'BOOK' | gzip -dc > "+file,
   gzipSync(bytes).toString('base64').match(/.{1,76}/g).join('\n'),'BOOK',
   'chmod 0444 '+file)
 }
 lines.push('chmod 0555 /library/essays /library','')
 const script=readFileSync(new URL('../atrium/console.sh',import.meta.url),'utf8')
 return script+'\n'+lines.join('\n')
}
