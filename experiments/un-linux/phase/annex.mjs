import {readFileSync,cpSync} from 'node:fs'

export async function specimens(out){
 cpSync('.build/vocabulary.json',out+'/vocabulary.json')
 for(const i of [0,1]){
  cpSync('inputs/attention-'+i+'.webp',out+'/attention-'+i+'.webp')
 }
}

export function trace(type){
 const {moves,seconds,wave}=JSON.parse(readFileSync('.build/traces.json'))
 const frame=(label,drawing)=>'<figure class="trace"><svg aria-hidden="true" viewBox="0 0 480 224">'+drawing+'</svg><figcaption>'+label+'</figcaption></figure>'
 if(type==='custom_sound'){
  const peak=Math.max(...wave)
  return frame('振幅の包絡線　 /　'+seconds.toFixed(2)+' s',
   '<path stroke="#a096b4" d="M12 112H468"/>'+wave.map((a,i)=>{
    const r=(a/peak*94).toFixed(2)
    return `<path stroke="hsl(${182+i*.82} 85% 75%)" stroke-width="1.7" d="M${16+i*2.5} ${112-r}v${r*2}"/>`
   }).join(''))
 }
 if(type!=='camera_script')return ''
 const point=({x,z})=>[Math.round(172+x*68+z*34),Math.round(129+x*27-z*20)]
 const points=moves.map(m=>point(m.StartPos))
 let grid=''
 for(let i=-5;i<6;i++)grid+='<path d="M'+point({x:i,z:-4})+'l340 -200M'+point({x:-5,z:i})+'l680 270"/>'
 return frame('カメラの移動経路（XZ 平面）　 /　'+moves.reduce((s,m)=>s+m.Duration+m.Delay,0)+' s',
  '<g stroke="#555081" opacity=".45">'+grid+'</g><polygon fill="#7863b522" stroke="#ffce86" stroke-width="2" points="'+points.join(' ')+'"/>'+
  points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5" fill="#80eff8"/><text x="${x}" y="${y+[22,-12,22,-12,-13,24][i]}" fill="#fff4d7" text-anchor="middle" font-size="15">${i+1}</text>`).join(''))
}
export const stage=`<div class="soundStage"><div><span>USAGI.NETWORK　 /　 CUSTOM ASSETS</span><h1>Beat Saber</h1>
<a href="#sabers">Vulpisfoglia.saber　↘</a></div></div>`

