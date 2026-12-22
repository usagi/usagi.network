// Keep the human-readable terms and the portable ASCII notices together.
// No author/copyright ownership claim is made on the user's composition.
const musicTerms={
 version:'1.0',date:'2026-12-19',
 clauses:[
  ['対象となる音楽',
   'この条件は、USAGI.NETWORK の「星を綴る機械」の円窓で、歯車や多重連星の自動演奏・手回しから生まれたフレーズ、楽曲、演奏の録音、MIDI・WAV に適用します。以前の版で作ったものも対象です。',
   'Covers phrases, compositions, recordings, MIDI and WAV created by automatic or manual play of the Atrium gear and orbital instruments, including earlier versions.'],
  ['できること',
   'Dr.USAGI（USAGI.NETWORK）は、自らが許諾できる権利の範囲で、どなたにも、営利・非営利を問わず、無償・非独占で、地域や期間の制限なく利用を許諾します。複製、編曲・改変、録音・録画、演奏、放送・配信、映像やゲームなどへの組み込み、販売、再配布ができます。クレジットの記載は任意です。',
   'To the extent of rights Dr.USAGI (USAGI.NETWORK) can license, everyone has worldwide, perpetual, royalty-free, non-exclusive permission for commercial and non-commercial use, including copying, arranging, adapting, recording, performing, broadcasting, streaming, incorporating into other works, selling and redistributing. Credit is optional.'],
  ['共通の生成素材を独占しないでください',
   '同じフレーズや音源をほかの人も生成できます。共通の生成素材そのものを、YouTube Content ID などで自分だけが権利を持つ素材として登録したり、ほかの利用者の正当な利用を妨げる権利主張をしたりすることは禁止します。ご自身の作品を登録する場合も、共通の生成素材は独占的な照合の対象から外してください。',
   'Do not register shared generated material itself as exclusive in Content ID or similar systems, or make claims that interfere with legitimate use by others. Exclude that material from exclusive matching when registering your own work.'],
  ['創作した部分と対象外の素材',
   'ご自身が加えた創作部分の権利は、この許諾によって移転しません。生成結果の独自性は保証しません。蓄音機の収録曲、書庫の美術・図形・ロゴ、プログラム、第三者の素材は対象外です。',
   'Rights in your creative contributions do not transfer. Uniqueness is not guaranteed. Gramophone tracks, artwork, diagrams, logos, software and third-party material are excluded.']
 ]
}
const musicNotice='USAGI.NETWORK Atrium Music License v'+musicTerms.version+' ('+musicTerms.date+')'
const musicEnglish=musicTerms.clauses.map(c=>c[2]).join(' ')
const musicJapanese='星を綴る機械　出力音楽利用条件　第'+musicTerms.version+'版　'+musicTerms.date+' 制定'
const licenseEncoder=new TextEncoder()
function waveLicense(){
 // LIST/INFO strings include a terminating NUL. RIFF padding is not part of the subchunk length.
 const fields=[['ICOP',musicNotice],['ICMT',musicEnglish]].map(([tag,s])=>[tag,licenseEncoder.encode(s)])
 const info=new Uint8Array(12+fields.reduce((n,[,s])=>n+8+s.length+1+(s.length+1)%2,0))
 const view=new DataView(info.buffer)
 info.set(licenseEncoder.encode('LIST'))
 view.setUint32(4,info.length-8,true)
 info.set(licenseEncoder.encode('INFO'),8)
 let at=12
 for(const [tag,value] of fields){
  info.set(licenseEncoder.encode(tag),at)
  view.setUint32(at+4,value.length+1,true)
  info.set(value,at+8)
  at+=8+value.length+1+(value.length+1)%2
 }
 return info
}
const terms=$('#terms')
$('#termsVersion').textContent=musicJapanese
libraryLanguage.pair($('#termsVersion').firstChild,musicJapanese,musicNotice)
for(const [title,body,en] of musicTerms.clauses){
 const h=document.createElement('h4'),p=document.createElement('p')
 h.textContent=title;p.textContent=body;libraryLanguage.pair(p.firstChild,body,en)
 $('#termsBody').append(h,p)
}
$('#termsFile').onclick=()=>{
 const text=[musicJapanese,...musicTerms.clauses.map(([h,p])=>h+'\n'+p),musicNotice,musicEnglish].join('\n\n')+'\n'
 saveFile(text,'text/plain;charset=utf-8','txt','Atrium-Music-License-v'+musicTerms.version)
}
$('#termsReturn').onclick=()=>{
 terms.open=false
 folio.scrollTop=0
 $('#leafTabs [aria-pressed=true]').focus({preventScroll:true})
}
for(const button of document.querySelectorAll('.termsLink')){
 button.onclick=()=>{
  terms.open=true
  terms.querySelector('summary').focus({preventScroll:true})
  terms.scrollIntoView({block:'start'})
 }
}
