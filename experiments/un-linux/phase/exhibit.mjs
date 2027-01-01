import {readFileSync} from 'node:fs'
import {data} from './catalogue.mjs'
import {perfectSync} from './perfectsync.mjs'
import {vet} from './vet.mjs'
import {motion} from './motion.mjs'
import {packageRoom,guideSlot} from './package-room.mjs'
import {agentLink} from './agent-link.mjs'
import {connect} from './connect.mjs'
import {avatar} from './avatar.mjs'
import {render} from './denoise.mjs'
import {additions,translations} from './distribution.mjs'
const assets=Object.fromEntries(data.software.groups.flatMap(g=>g.items).map(p=>[p.repo.split('/').pop(),p.media.icon]))
export const rooms=[
 ['un-denoise','DeNoise','GPUはゲームに。雑音除去はCPUに。','Save your GPU for the game. Clean up your mic on CPU.','音を聴き比べる','Compare audio','/software/un-denoise/icon.png','#82e9ff'],
 ['un-avatar','Avatar','あなたの姿を、配信の舞台へ。','Bring your avatar to the stage.','アバターを動かす','Animate the guide','/software/un-avatar/icon.png','#ffb9dd'],
 ['un-motion','Motion','まばたきから、指先まで。','Capture a blink or a wave.','動きを捉える','Track motion','/software/un-motion/icon.png','#6cebd0'],
 ['un-virtual-avatar-connect','Connect','配信を、配線しよう。','Wire up your stream.','配信を組み立てる','Build a stream','/software/un-connect/icon.png','#cbafff'],
 ['un-virtual-eye-tracker','Virtual Eye Tracker','顔を向けて、ミラーを確かめる。','Turn your head to check the mirror.','視点を動かす','Move the camera','/software/un-virtual-eye-tracker/icon.png','#ff996f'],
 ['un-vrc-perfectsync','VRC PerfectSync','まばたきも、微笑みも、ひとつずつ。','Fine-tune every blink and smile.','表情を整える','Set up expressions',assets['un-vrc-perfectsync'],'#94bcff'],
 ['usagi-avatar-maker','うさぎアバターメーカー','毛色と耳を選んで、あの子を一羽。','Choose a coat and ears for your rabbit.','うさぎをつくる','Make a rabbit','/software/usagi-avatar-maker/holland-lop.webp','#ffc282'],
 ['un-storage','Storage','ディスクの空き容量、どこへ行った？','Where did all that disk space go?','容量を調べる','Explore disk usage','/unpm/un-storage-icon.png','#d1afff'],
 ['un-agent-link','AgentLink','端末を越えて、AI同士が話し合う。','Let agents talk across machines.','AIをつなぐ','Link agents','/unpm/un-agent-link-icon.png','#87d9e9'],
 ['un-packagemanager','PackageManager','道具を選ぶ。入れる。まとめて更新する。','Choose, install and update your apps.','アプリを管理する','Manage apps','/unpm/un-packagemanager-icon.png','#ffd579']
]
const legacy='un-virtual-avatar-connect'
const route=id=>'/software/'+(id===legacy?'un-connect':id)+'/'
const productId=path=>path.split('/')[2]==='un-connect'?legacy:path.split('/')[2]
export const extra=[...additions.keys()].map(route).concat('/software/un-packagemanager/en/','/software/un-agent-link/en/','/software/un-vrc-perfectsync/en/','/software/un-virtual-eye-tracker/en/','/software/un-connect/','/software/un-connect/en/','/software/un-motion/en/','/software/un-avatar/en/','/software/un-denoise/en/','/software/usagi-avatar-maker/en/')
Object.assign(translations,{'製品索引':'Product index','製品索引でアプリを探す →':'Browse the product index →','展示室へ':'Explore','使い方と入手先':'Setup & downloads','前の製品':'Previous app','次の製品':'Next app','容量を調べる':'Explore disk usage','マイクの雑音を抑える':'Clean up your mic','UNPM で開く':'Open in UNPM','製品を探す':'Find an app','工房の入口':'Workshop lobby','すべての道具':'All tools','うさぎアバターメーカー':'Usagi Avatar Maker'})
for(const [,name,j,e,r,s] of rooms){translations[j]=e;translations[r]=s}
const name=([id,n])=>id==='usagi-avatar-maker'?n:'U.N. '+n
const roles={
 'un-denoise':'Voice Processing',
 'un-avatar':'Avatar Studio',
 'un-motion':'Motion Capture',
 [legacy]:'Stream Automation',
 'un-virtual-eye-tracker':'Driving Sim · Head Tracking',
 'un-vrc-perfectsync':'VRChat · Facial Animation',
 'usagi-avatar-maker':'Rabbit Creator',
 'un-storage':'Disk Usage',
 'un-agent-link':'AI Agent Communication',
 'un-packagemanager':'Application Manager'
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const screens=Object.fromEntries(data.software.groups.flatMap(g=>g.items).map(p=>[p.repo.split('/').pop(),[p.media.screenshot]]))

screens['un-virtual-eye-tracker']=['/software/un-virtual-eye-tracker/hold.png']
screens[legacy]=['/software/un-virtual-avatar-connect/manual-live.png']
screens['un-motion']=['/software/un-motion/manual-home.png']
screens['un-packagemanager']=['/unpm/un-packagemanager-cover.png']
screens['usagi-avatar-maker']=['dutch','french-angora','holland-lop'].map(k=>'/software/usagi-avatar-maker/'+k+'.webp')
const shortcuts=[['tone','声質調整','Tone'],['listen','雑音除去','Denoise'],['tune','鼻歌採譜','Hum to MIDI']]
for(const [,ja,en] of shortcuts)translations[ja]=en
function showcase([id,,,,,,icon]){
 if(id==='un-denoise'){
  const links=shortcuts.map(([part,label])=>{
   const src='/software/un-denoise/show-'+({listen:'stars',tone:'vocal',tune:'drag'})[part]
   return `<a class="portal" href="${route(id)}#${part}"><img alt="" src="${src}-ja.png" data-english="${src}-en.png"><span>${label}</span></a>`
  })
  return '<div class="orbit trio"><div class="turntable">'+links.join('')+'</div></div>'
 }
 if(id==='un-avatar')return '<div class="orbit guideOrbit"><div class="turntable"><a class="portal" href="/software/un-avatar/"><img src="/software/un-avatar/portrait.png" alt="U.N. Avatar"></a></div></div>'
 const views=screens[id]||[icon]
 const kind=!screens[id]?'emblem':id==='usagi-avatar-maker'?'hares':'solo'
 const pics=views.map(src=>{
  const alt=src.endsWith('-cover.png')||id==='un-motion'||id==='un-virtual-eye-tracker'?' data-english="'+src.replace('.png','-en.png')+'"':''
  return '<img loading="lazy" alt="" src="'+src+'"'+alt+'>'
 }).join('')
 return '<div aria-hidden="true" class="orbit '+kind+'"><div class="turntable">'+pics+'</div></div>'
}
export function entrance(path){
 const id=productId(path),i=rooms.findIndex(r=>r[0]===id)
 if(i<0&&id)return ''
 const a=Math.max(i,0),room=rooms[a]
 const cards=rooms.map(([k,n,j,e,r,s,img,c],idx)=>`<a class="bay" data-app="${k}" style="--glint:${c}" href="${route(k)}" ${idx===i?'aria-current="page"':''}><img width="38" height="38" alt="" src="${img}"><span>${n}</span></a>`).join('')
 const top=`<div class="concourse"><a href="/software/">✦　<span>製作工房</span></a>${i<0?'<b class="purpose">配信・創作のためのアプリ</b>':`<b>${room[1]}</b>`}<a class="findApp" href="/software/#apps">☷　<span>製品索引</span></a><a href="${route(rooms[(a+rooms.length-1)%rooms.length][0])}" aria-label="前の製品">←</a><a href="${route(rooms[(a+1)%rooms.length][0])}" aria-label="次の製品">→</a></div>`
 const strip='<div class="bays">'+cards+'</div>'
 if(id==='un-packagemanager'||id==='un-agent-link'||id==='un-vrc-perfectsync'||i===0||id==='un-virtual-eye-tracker'||id===legacy||id==='un-motion'||id==='un-avatar'||id==='usagi-avatar-maker')return top+strip
 const posters=rooms.map((r,j)=>i>=0&&i!==j?'':`<div class="bill" style="--glint:${r[7]}" ${j!==a?'hidden':''}>
 ${showcase(r)}
 <div class="caption"><div class="signature"><img src="${r[6]}" alt="" width="68" height="68"><small>${r[0]==='usagi-avatar-maker'?'U.N. · ':''}${roles[r[0]]}</small></div>
 <h2 class="${r[1].length>=14||r[0]==='usagi-avatar-maker'?'longTitle':''}">${r[0]==='usagi-avatar-maker'?'':'<span class="seriesMark">U.N.</span>&nbsp;'}${r[1]}</h2><p>${r[2]}</p><a href="${i<0?route(r[0]):'#details'}"><span>${i<0?'展示室へ':'使い方と入手先'}</span>　→</a></div></div>`).join('')
 return (i<0?'<h1 style="position:absolute;clip-path:inset(100%)">製作工房</h1>':'')+top+'<div class="exStage"><canvas aria-hidden="true"></canvas>'+posters+'</div>'+strip
}
export function integrate(out,exhibits,routes,inventory,rows){
 render(out)
 for(const path of [...extra,route('un-vrc-perfectsync'),'/software/un-virtual-avatar-connect/',route('un-avatar'),route('un-motion'),route('un-virtual-eye-tracker')]){
  const id=productId(path),r=rooms.find(v=>v[0]===id)
  const title=name(r)
  routes[path]={title}
  inventory[path]={title,description:r[2]}
  let body
  if(['un-packagemanager','un-agent-link','un-vrc-perfectsync',legacy,'un-virtual-eye-tracker','un-motion','un-avatar','un-denoise','usagi-avatar-maker'].includes(id)){
   const den=id==='un-denoise'
   const read=lang=>{
    if(id==='un-vrc-perfectsync')return perfectSync(!!lang)
    if(id==='un-virtual-eye-tracker')return vet(!!lang)
    if(id==='un-packagemanager')return packageRoom(!!lang)
    if(id==='un-agent-link')return agentLink(!!lang)
    if(id===legacy)return connect(!!lang)
    if(id==='un-motion')return motion(!!lang)
    if(id==='un-avatar')return avatar(!!lang)
    const source=route(id)+lang
    const html=readFileSync((den?out:'inputs')+source+'index.html','utf8')
    const main=html.match(/<main>.*?<\/main>/s)?.[0]
    if(!main)throw Error(source)
    return (main+(den?html.match(/<dialog>.*?<\/dialog>/s)[0]:'')).replace(/(href|src)="([^"]+)"/g,(whole,key,v)=>{
     if(v.startsWith('#')||v.startsWith('/')||v.includes(':'))return whole
     return key+'="'+new URL(v,'https://usagi.network'+source).pathname+'"'
    })
   }
   const en=path.endsWith('/en/')
   body='<div class="immersive" data-id="'+(id===legacy?'un-connect':id)+'"><div data-language-body="'+(en?'en':'ja')+'">'+read(en?'en/':'')+'</div><template>'+read(en?'':'en/')+'</template></div>'
   if(id==='un-vrc-perfectsync')Object.assign(inventory[path],{description:en?'Build and check 52 Perfect Sync blendshapes in Unity using your avatar’s existing expressions.':'アバターの既存の表情から、Perfect Sync用の52個のBlendShapeをUnityで確認・作成します。',cover:route(id)+'perfectsync-share.png'})
   else if(id==='un-packagemanager'||id==='un-agent-link'||id==='un-virtual-eye-tracker'||id===legacy||id==='un-avatar'||id==='un-motion')inventory[path].description=en?r[3]:r[2]
   else inventory[path].cover=route(id)+'og-'+(en?'en':'ja')+'.png'
  }else{
   const row=rows.find(v=>v[0]===id)
   body='<div class="atelier exhibitDetail" id="details"><h1 class="roomLabel">'+esc(title)+'</h1><div class="plates">'+row[3]+'</div></div>'
  }
  let header=entrance(path)
  if(id==='un-packagemanager')header+=guideSlot
  if(path.endsWith('/en/')){
   header=header.replace('製作工房','Workshop').replace('製品索引','Product index').replace('前の製品','Previous app').replace('次の製品','Next app')
   header=header.replace(/href="(\/software\/un-(?:avatar|motion|connect|packagemanager|agent-link|virtual-eye-tracker|vrc-perfectsync|denoise)\/)"/g,'href="$1en/"')
  }
  exhibits.push([path,header+body])
  mkdir(out+path)
 }
}
import {mkdirSync} from 'node:fs'
function mkdir(path){mkdirSync(path,{recursive:true})}
