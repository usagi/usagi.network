const presets=[
 ['配信と動き','(配信 OR VMC) AND NOT ゲーム'],
 ['Rust の道具','Rust AND NOT WebAssembly'],
 ['どちらか一方','表情 XOR VMC']
]
const dictionaryPresets=[
 ['茶と香り','分野:茶 AND (香 OR 花)'],
 ['山と川','地名 AND (山 OR 川)'],
 ['科学のことば','分野:科学・哲学 AND NOT 読み:か']
]
const decoder=new TextDecoder(),encoder=new TextEncoder()
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
const number=n=>n.toLocaleString('ja-JP')
function predicate(term){
 const key=normalize(term),i=key.indexOf(':')
 const field=i>0?key.slice(0,i):'',value=key.slice(i+1)
 if(field==='分野')return item=>item.field===value
 if(field==='表記'||field==='読み'||field==='品詞')return item=>item[field].includes(value)
 return item=>item.query.includes(key)
}

// ELES compiles each subtree once. The only domain-specific operation is
// forming one vector of matching records for each distinct literal.
async function engine(){
 const response=await fetch('/atelier-eles.wasm')
 if(!response.ok)throw Error('ELES HTTP '+response.status)
 let bytes,stack,error,cache,vectors,rows
 const read=(p,n)=>decoder.decode(new Uint8Array(instance.exports.memory.buffer,p,n))
 const {instance}=await WebAssembly.instantiate(await response.arrayBuffer(),{atelier:{
  byte_at:i=>bytes[i],
  literal(p,n){
   const term=read(p,n).toLowerCase()
   if(!cache.has(term)){
    const filter=rows[0].field?predicate(term):item=>item.query.includes(term)
    const bits=new Uint32Array(Math.ceil(rows.length/64)*2)
    for(let i=0;i<rows.length;i++)if(filter(rows[i]))bits[i>>>5]|=1<<(i&31)
    cache.set(term,vectors.length)
    vectors.push(new BigUint64Array(bits.buffer))
   }
   return cache.get(term)
  },
  matches:(id,block)=>vectors[id][block],
  node(p,n,arity,ptr){
   const children=stack.splice(stack.length-arity,arity)
   const bits=new Uint32Array(instance.exports.memory.buffer,ptr,Math.ceil(rows.length/32))
   const hits=[]
   for(let i=0;i<bits.length;i++){
    for(let word=bits[i];word;word&=word-1){
     const idx=i*32+31-Math.clz32(word&-word)
     if(idx<rows.length)hits.push(rows[idx])
    }
   }
   stack.push({label:read(p,n),children,hits})
  },
  error(p,n,offset){
   const pos=[...decoder.decode(bytes.subarray(0,offset))].length+1
   error=pos+'文字目付近　'+read(p,n)
  }
 }})
 return (text,records)=>{
  bytes=encoder.encode(text)
  rows=records;stack=[];cache=new Map();vectors=[];error=''
  instance.exports.evaluate(bytes.length,rows.length)
  return {root:stack[0],error}
 }
}
function element(tag,cls,text){
 const el=document.createElement(tag)
 el.className=cls
 if(text!=null)el.textContent=text
 return el
}
function quoteTerm(label){
 return !label||/^(?:and|or|xor|not)$|^[-!]|[\s()"\\]/i.test(label)?JSON.stringify(label):label
}

// Replace by identity: two occurrences of the same word can be edited separately.
// A deleted operand removes enclosing unary operators and promotes its sibling.
function replaceBranch(node,target,replacement){
 if(node===target)return replacement
 if(!node.children.length)return node
 const children=node.children.map(child=>replaceBranch(child,target,replacement)).filter(Boolean)
 if(children.length!==node.children.length)return children[0]||null
 return {label:node.label,children}
}
function formula(node,outer=true,focus=null){
 if(!node)return ''
 if(node===focus)return '【'+formula(node)+'】'
 const [a,b]=node.children
 if(!a)return quoteTerm(node.label)
 if(!b)return 'NOT '+formula(a,false,focus)
 const text=formula(a,false,focus)+' '+node.label+' '+formula(b,false,focus)
 return outer?text:'('+text+')'
}
function sameTree(a,b){
 return a.label===b.label&&a.children.length===b.children.length&&a.children.every((child,i)=>sameTree(child,b.children[i]))
}

function editBranch(panel,root,node,rows,unit,run,apply,close,maxLength){
 const parent=node.parent
 const negated=node.children.length===1
 const wrapped=!negated&&parent?.children.length===1
 const title=element('div','branchTitle')
 const exit=element('button','branchClose','×')
 exit.setAttribute('aria-label','編集を閉じて式全体に戻す')
 exit.onclick=close
 title.append(element('b','',node===root?'式全体を編集':'選んだ枝を編集'),exit)
 const selected=element('div','branchText',formula(node))
 const scope=element('div','branchScope',(node===root?'':'この枝 '+number(node.hits.length)+unit+'　／　')+'式全体 '+number(root.hits.length)+unit)
 const actions=element('div','branchActions')
 const preview=element('div','branchPreview')
 const hint='各操作には、変更後の式全体の件数を表示しています。'
 // Reserve the tallest preview so blur cannot shift the sky between touch and click.
 const line=element('span','',hint)
 preview.append(line)
 function reserve(text){
  const size=element('span','previewSize',text)
  size.setAttribute('aria-hidden','true')
  preview.append(size)
 }
 reserve(hint)
 panel.replaceChildren(title,selected,scope,actions,preview)
 panel.hidden=false
 panel.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
 }
 function offer(name,target,replacement,kind){
  const next=replaceBranch(root,target,replacement)
  const text=formula(next)
  const button=element('button',kind,name)
  const result=next&&text.length<=maxLength?run(text,rows):null
  const allowed=!next||!!result?.root&&sameTree(next,result.root)
  button.disabled=!allowed
  const note=!allowed?'上限超過':number(next?result.root.hits.length:rows.length)+' '+unit
  button.append(element('small','',note))
  button.title=text||'すべて表示'
  reserve(button.title)
  button.onfocus=button.onpointerenter=()=>{line.textContent=button.title}
  button.onblur=button.onpointerleave=()=>{line.textContent=hint}
  button.onclick=()=>apply(text)
  actions.append(button)
 }
 if(node.children.length===2){
  for(const label of ['AND','OR','XOR']){
   if(node.label===label){
    const current=element('button','present',label)
    current.disabled=true
    current.append(element('small','','選択中'))
    actions.append(current)
   }else offer(label,node,{label,children:node.children},'operator')
  }
 }
 if(negated)offer('NOT を外す',node,node.children[0],'negate')
 else if(wrapped)offer('NOT を外す',parent,node,'negate')
 else offer('NOT を付ける',node,{label:'NOT',children:[node]},'negate')
 offer(node===root?'式を消す':'枝を削除',node,null,'prune')
 panel.scrollIntoView({block:'nearest'})
}

function draw(box,root,pick,unit){
 let leaves=0,depth=0
 function layout(node,level){
  depth=Math.max(depth,level)
  node.y=30+level*82
  for(const child of node.children)layout(child,level+1)
  node.x=node.children.length?(node.children[0].x+node.children.at(-1).x)/2:(leaves++ + .5)
 }
 layout(root,0)
 const panel=element('div','branchMap')
 panel.style.minWidth=leaves*88+'px'
 panel.style.height=depth*82+60+'px'
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('aria-hidden','true')
 svg.setAttribute('viewBox','0 0 '+leaves*100+' '+(depth*82+60))
 svg.setAttribute('preserveAspectRatio','none')
 panel.append(svg)
 function place(node){
  const btn=element('button',node.children.length?'logic':'literal')
  btn.append(element('span','',node.label),element('small','',number(node.hits.length)+' '+unit))
  btn.title=node.label+'　選択して編集'
  btn.setAttribute('aria-label',node.label+'、'+number(node.hits.length)+unit+(node===root?'、式全体を編集':'、この枝を見て編集'))
  btn.style.left=node.x/leaves*100+'%'
  btn.style.top=node.y+'px'
  btn.setAttribute('aria-controls','branch-editor')
  btn.setAttribute('aria-expanded','false')
  btn.onclick=e=>pick(node,e.detail===0)
  node.button=btn
  panel.append(btn)
  for(const child of node.children){
   const path=document.createElementNS(svg.namespaceURI,'path')
   path.setAttribute('d','M'+node.x*100+' '+node.y+' C'+node.x*100+' '+(node.y+55)+' '+child.x*100+' '+(child.y-55)+' '+child.x*100+' '+child.y)
   child.parent=node
   child.edge=path
   svg.append(path)
   place(child)
  }
  const [a,b]=node.children
  if(b)node.expression='('+a.expression+' '+node.label+' '+b.expression+')'
  else if(a)node.expression='NOT '+a.expression
  else node.expression=quoteTerm(node.label)
 }
 place(root)
 box.replaceChildren(panel)
 box.scrollLeft=Math.max(0,root.x/leaves*panel.offsetWidth-box.clientWidth/2)
}

const duration=ms=>ms<.1?'0.1 ms 未満':ms.toFixed(1)+' ms'

// Picking changes a proposal, never the expression under the reader's hands.
function skyComposer(sky,input,run,records,history,commit,restore){
 const canvas=sky.querySelector('canvas')
 const marker=element('span','skyPin')
 marker.hidden=true
 canvas.after(marker)
 const panel=element('div','skyPick')
 panel.hidden=true
 panel.setAttribute('role','group')
 panel.setAttribute('aria-label','星図から条件を選ぶ')
 const current=element('div','skyFormula')
 current.hidden=true
 current.setAttribute('aria-live','polite')
 const undo=element('button','skyUndo')
 undo.hidden=true
 sky.append(panel,current,undo)
 let origin,branch
 const guide=sky.querySelector('.skyGuide'),defaultGuide=guide.textContent
 function scope(root,node){
  branch=node&&node!==root?{root,node}:null
  guide.textContent=branch?'選択中の枝に、星や分野から条件を追加・置換':defaultGuide
 }
 function close(){
  panel.hidden=marker.hidden=true
  panel.replaceChildren()
  current.hidden=undo.hidden
  sky.querySelectorAll('[aria-pressed]').forEach(b=>b.removeAttribute('aria-pressed'))
 }
 function reset(){
  scope()
  close()
  undo.hidden=history.at(-1)?.from!=='sky'
  current.hidden=undo.hidden
  current.textContent=input.value
  if(history.length)undo.textContent='↶ 直前の操作を戻す'
 }
 undo.onclick=()=>{
  restore()
  if(undo.hidden)sky.querySelector('.skyLegend button').focus({preventScroll:true})
 }
 function dismiss(){
  close()
  origin?.focus({preventScroll:true})
 }
 panel.onkeydown=e=>{
  if(e.key==='Escape'){e.stopPropagation();e.preventDefault();dismiss()}
 }
 function pick({group,near,trigger}){
  close()
  origin=trigger
  current.hidden=true
  panel.hidden=false
  panel.innerHTML=`<div class="pickHead"><b></b><button aria-label="選択を閉じる">×</button></div>
   <div class="pickWords"></div><div class="pickTerms"></div>
   <div class="pickSource"></div><div class="pickRule" aria-live="polite"></div><div class="pickActions"></div>`
  panel.querySelector('.pickHead button').onclick=dismiss
  const words=panel.querySelector('.pickWords'),terms=panel.querySelector('.pickTerms'),actions=panel.querySelector('.pickActions')
  const rule=panel.querySelector('.pickRule')
  const previous=input.value.trim()
  const source=panel.querySelector('.pickSource')
  const target=branch
  const context=target?'選択中　'+formula(target.root,true,target.node):previous?'現在の式　'+previous:''
  source.textContent=context
  const valid=input.getAttribute('aria-invalid')!=='true'
  function propose(term){
   actions.replaceChildren()
   const options=[]
   if(target){
    const {root,node}=target
    const leaf=run(term,records).root
    if(!leaf||leaf.children.length){rule.textContent='この語は条件にできません。';return}
    function offer(name,replacement){
     const next=replaceBranch(root,node,replacement)
     options.push([name,formula(next),next])
    }
    offer('AND',{label:'AND',children:[node,leaf]})
    offer('OR',{label:'OR',children:[node,leaf]})
    offer('除外',{label:'AND',children:[node,{label:'NOT',children:[leaf]}]})
    offer('置き換え',leaf)
    rule.textContent=term+'　／　変更後の式全体の件数'
   }else{
    if(previous&&valid)options.push(['AND','('+previous+') AND '+term],['OR','('+previous+') OR '+term],['除外','('+previous+') AND NOT '+term])
    options.push([previous?'これだけ':'この条件で検索',term])
    if(!previous)options.push(['除外','NOT '+term])
    rule.textContent=previous?(valid?'式全体に追加　':'入力エラーのため置き換えのみ　')+term:term
   }
   for(const [name,expr,next] of options){
    const btn=element('button','',name)
    const result=expr.length<=input.maxLength?run(expr,records):null
    btn.disabled=!result?.root||!!next&&!sameTree(next,result.root)
    btn.title=expr
    btn.append(element('small','',btn.disabled?'上限超過':number(result.root.hits.length)+' 語'))
    btn.onclick=()=>{
     commit(expr,'sky')
     undo.focus({preventScroll:true})
    }
    actions.append(btn)
   }
  }
  function choose(item){
   const title=panel.querySelector('b')
   terms.replaceChildren()
   if(!item){
    title.textContent='分野　'+group
    propose('分野:'+group)
    return
   }
   marker.hidden=false
   marker.style.left=item.star.x/9.6+'%'
   marker.style.top=item.star.y/7.4+'%'
   title.textContent=item.title+'　'+item.reading+'　·　'+item.field
   for(const [name,value] of [['表記',item.title],['読み',item.reading],['分野',item.field]]){
    const btn=element('button','',name)
    btn.onclick=()=>{
     for(const el of terms.children)el.setAttribute('aria-pressed',String(el===btn))
     const term=name+':'+value
     propose(/[\s()"\\]/.test(value)?JSON.stringify(term):term)
    }
    terms.append(btn)
   }
   terms.firstChild.click()
  }
  if(near?.length>1){
   words.append(element('span','','近くの星'))
   near.forEach(item=>{
    const btn=element('button','',item.title)
    btn.title=item.reading
    btn.onclick=()=>{
     words.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
     choose(item)
    }
    words.append(btn)
   })
   words.querySelector('button').click()
  }else choose(near?.[0])
  if(group)sky.querySelectorAll('.skyLegend button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.field===group)))
  panel.querySelector('.pickHead button').focus({preventScroll:true})
  panel.scrollIntoView({block:'nearest'})
 }
 return {pick,reset,close,scope}
}

function constellation(host,records,fields,{colors,starAt},pick){
 const canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d')
 const legend=host.querySelector('.skyLegend'),caption=host.querySelector('.skyCaption')
 const arc=2*Math.PI/records.length,startAngle=1.32-2
 let end=0
 const sectors=fields.map(([,n])=>{end+=n;return end*arc})
 const counts=fields.map(([name],g)=>{
  const entry=element('button','',name+' ')
  entry.dataset.field=name
  entry.onclick=()=>pick({group:name,trigger:entry})
  entry.style.setProperty('--star',colors[g])
  const n=element('b','')
  entry.append(n)
  legend.append(entry)
  return n
 })
 const base=document.createElement('canvas')
 base.width=canvas.width;base.height=canvas.height
 const bg=base.getContext('2d')
 const circle=(c,r)=>{c.beginPath();c.arc(480,370,r,0,Math.PI*2);c.stroke()}
 if(ctx&&bg){
  bg.strokeStyle='#d5c5ff48'
  for(const r of [98,112,326,337,356])circle(bg,r)
  for(let j=0;j<120;j++){
   bg.save();bg.translate(480,370);bg.rotate(j*Math.PI/60)
   bg.fillStyle=j%10?'#f1d59762':'#ffeaaa'
   bg.fillRect(-1,339,2,j%10?5:14);bg.restore()
  }
  bg.lineWidth=7
  sectors.forEach((angle,g)=>{
   bg.strokeStyle=colors[g]
   bg.beginPath()
   bg.arc(480,370,330,startAngle+(sectors[g-1]||0)+.002,startAngle+angle-.002)
   bg.stroke()
  })
  records.forEach((item,i)=>{
   const {x,y,r}=starAt(i,records.length)
   item.star={x,y,r}
   bg.fillStyle=colors[item.g]+'47'
   bg.fillRect(x-r/2,y-r/2,r,r)
  })
 }
 const glows=colors.map(color=>{
  const c=document.createElement('canvas')
  c.width=c.height=40
  const brush=c.getContext('2d')
  if(!brush)return c
  const gradient=brush.createRadialGradient(20,20,0,20,20,20)
  for(const [t,alpha] of [[0,'ff'],[.16,'ee'],[.31,'70'],[1,'00']])gradient.addColorStop(t,color+alpha)
  brush.fillStyle=gradient;brush.fillRect(0,0,40,40)
  return c
 })
 const message=(hits,title)=>title+'　'+number(hits.length)+' 語'
 let lit=[],heading=''
 function inspect(e){
  if(!ctx||!bg)return
  const rect=canvas.getBoundingClientRect()
  const x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height
  const radius=Math.hypot(x-480,y-370)
  const phase=(Math.atan2(y-370,x-480)-startAngle+Math.PI*2)%(Math.PI*2)
  const group=radius>=322&&radius<=360?fields[sectors.findIndex(end=>end>phase)]?.[0]:null
  const click=e.type==='click'
  const candidates=[]
  let near,dist=22**2
  if(!group&&radius>=100&&radius<322){
   for(const item of (click?records:lit)){
    const d=(item.star.x-x)**2+(item.star.y-y)**2
    if(d<dist){dist=d;near=item}
    if(click&&d<30**2)candidates.push({item,d})
   }
  }
  caption.textContent=group?'分野　'+group:near?near.title+'　'+near.reading+'　·　'+near.field:heading
  caption.title=caption.textContent
  if(!click)return
  if(group)pick({group,trigger:canvas})
  else if(candidates.length){
   candidates.sort((a,b)=>a.d-b.d)
   const nearestLit=candidates.find(c=>c.d<12**2&&lit.includes(c.item))
   if(nearestLit&&candidates[0].d>2.5**2)candidates.unshift(...candidates.splice(candidates.indexOf(nearestLit),1))
   pick({near:candidates.slice(0,5).map(c=>c.item),trigger:canvas})
  }
 }
 canvas.onpointermove=inspect
 canvas.onclick=inspect
 canvas.onpointerleave=()=>{caption.textContent=caption.title=heading}
 return (hits,title)=>{
  const totals=fields.map(()=>0)
  lit=hits||[]
  heading=hits?message(lit,title):'式の入力を待っています'
  caption.textContent=caption.title=heading
  canvas.setAttribute('aria-label','語彙星図　'+heading+'。分野は色見本から、語は結果一覧からも選べます。')
  for(const item of lit)totals[item.g]++
  counts.forEach((n,g)=>n.textContent=hits?number(totals[g]):'—')
  if(!ctx||!bg){canvas.hidden=true;return null}
  const start=performance.now()
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(base,0,0)
  ctx.save()
  // Draw all halos first. Keep the opaque cores distinct even in dense clusters.
  ctx.globalAlpha=.57
  const size=lit.length<10?54:lit.length<500?24:lit.length<2500?13:9
  for(const {star:{x,y},g} of lit){
   ctx.drawImage(glows[g],x-size/2,y-size/2,size,size)
  }
  ctx.globalAlpha=1
  for(const {star:{x,y,r},g} of lit){
   const d=lit.length<500?3.4:Math.max(2,r)
   ctx.fillStyle=colors[g]
   ctx.fillRect(x-d/2,y-d/2,d,d)
  }
  ctx.restore()
  ctx.textAlign='center';ctx.fillStyle='#fff0ce'
  ctx.font='52px Georgia,serif'
  ctx.fillText(hits?number(lit.length):'—',480,377)
  ctx.font='22px serif';ctx.fillStyle='#cfbfdc'
  ctx.fillText('全 '+number(records.length)+' 語',480,420)
  return performance.now()-start
 }
}

export async function mountLab(host,works,signal,geometry){
 const run=await engine()
 if(signal.aborted)return
 host.innerHTML=`<div class="labSources" role="group" aria-label="検索対象"><button>製作工房</button><button>Dictionary</button><span class="elapsed"></span></div>
 <div class="formulaHead"><label for="eles-query">検索式</label><span>ELES　2.0.0　 /　WASM</span></div>
 <input type="text" id="eles-query" maxlength="96" spellcheck="false" autocomplete="off" aria-describedby="logicHelp" placeholder="例　Rust AND 設計">
 <div class="samplesRow"></div><div class="loadStatus" role="status"></div>
 <div class="skyStats" hidden><span class="blockInfo"></span><span class="paintTime"></span><button class="measure">21回計測</button><span class="median" role="status"></span></div>
 <div class="logicDesk"><div class="underLens"><div class="treeWindow" role="group" aria-label="論理木"></div><div id="branch-editor" role="group" aria-label="論理木の編集" hidden></div><div class="branchHistory" hidden><span role="status"></span><button>↶ 直前の操作を戻す</button></div><p id="logicHelp">枝を選ぶと、その条件での結果が見えます。</p></div>
 <div class="sky" hidden><div class="skyCaption"></div><div class="skyDial"><canvas width="960" height="740" tabindex="-1" role="img"></canvas></div><div class="skyGuide">星でことばを、外環と色見本で分野を選択</div><div class="skyLegend"></div></div>
 <div class="matchesPane"><div class="hitCount" role="status" aria-atomic="true"></div><button class="whole">式全体に戻す</button><div class="hitLinks"></div><div class="labPages" hidden><button>‹ 前へ</button><span aria-live="polite"></span><button>次へ ›</button></div></div></div>
 <details><summary>式の書き方と検索範囲</summary>
 <p>工房では全展示を対象に、名前・紹介文・用途・技術などの索引を部分一致で調べます。英字の大文字と小文字は区別しません。</p>
 <p>Dictionary では読み・表記・品詞を部分一致で検索します。ひらがなとカタカナは同じ扱いです。分野:茶 は分野名の完全一致、表記:茶 や 読み:ちゃ は対象を限定します。</p><p>ELES は条件ごとに、最大64語の一致・不一致をひとつの64ビット整数にまとめて演算します。検索時間はこの端末での式の解析・語の照合・各枝の評価・結果の抽出の合計です。初回の通信と描画は含みません。星図の時間は Canvas への描画命令の発行までです。GPU の処理完了や画面表示は含みません。枝の選択は評価済みの結果を使い、検索時間は式全体の値を保ちます。21回計測は同じ式を再解析して検索時間の中央値を求めます。</p>
 <p>AND は両方、OR は少なくとも一方、XOR は片方だけ。NOT は続く条件を除きます。括弧でひとまとめにでき、空白で並べた語は AND として扱います。</p>
 <p>論理木の節点を選ぶと、その枝の結果と編集候補が表示されます。枝を削除すると相方の枝が残り、最後の一語を消すと全件に戻ります。Dictionary で枝を選ぶと、星図からの追加・置き換えは【 】の部分にだけ適用されます。「式全体に戻す」で選択を解除できます。星図と論理木の操作は検索対象ごとに32回まで戻せます。式を直接書き換えると、その対象の履歴は消えます。</p>
 <p>例　「Rust AND 設計」を入力し、AND を OR に替えてみてください。式は96文字、図は31節点までです。入力内容はこのタブ内で処理します。</p>
 <a href="/atelier-eles.txt" target="_blank" rel="noopener">ELES のライセンス ↗</a></details>`
 const one=s=>host.querySelector(s)
 const input=one('input'),tree=one('.treeWindow'),list=one('.hitLinks'),status=one('.hitCount'),back=one('.whole')
 const fields=JSON.parse(host.dataset.fields)
 const sources=[...host.querySelectorAll('.labSources button')]
 const sky=one('.sky'),stats=one('.skyStats'),paintTime=one('.paintTime')
 const measure=one('.measure'),median=one('.median')
 let paint,frame,composer
 const editor=one('#branch-editor'),lastEdit=one('.branchHistory'),undoTree=lastEdit.querySelector('button')
 const histories=[[],[]]
 function commit(text,from){
  const history=histories[mode]
  if(history.length===32)history.shift()
  history.push({before:input.value,after:text,from})
  input.value=text
  update()
 }
 function restore(){
  input.value=histories[mode].pop().before
  update()
 }
 undoTree.onclick=()=>{
  restore()
  if(lastEdit.hidden)(tree.querySelector('button')||input).focus({preventScroll:true})
 }
 const drafts=[presets[0][1],'']
 const pages=one('.labPages'),[prev,next]=pages.querySelectorAll('button')
 const timing=one('.elapsed'),loading=one('.loadStatus'),samples=one('.samplesRow')
 const vocabCount=fields.reduce((s,[,n])=>s+n,0)
 sources[0].textContent+='　'+works.length+' 件'
 sources[1].textContent+='　'+number(vocabCount)+' 語'
 let dict,mode=0,waiting=null,buttons,rows,choices
 const options=[
  [['用途',['配信','ゲーム','表情','設計','カメラ','地形']],['技術・環境',['Rust','VMC','Windows','WebAssembly','3D','KiCad']]],
  [['分野',fields.map(([name])=>'分野:'+name)],['ことば',['茶','香','山','川','水','地名','うさぎ']]]
 ]
 function set(text){
  input.value=text
  update()
  input.focus({preventScroll:true})
  input.setSelectionRange(text.length,text.length)
 }
 function activate(index){
  mode=index
  rows=index?dict:works
  sky.hidden=stats.hidden=!mode
  host.classList.toggle('skyMode',!!mode)
  if(mode){
   composer??=skyComposer(sky,input,run,rows,histories[1],commit,restore)
   paint??=constellation(sky,rows,fields,geometry,composer.pick)
   one('.blockInfo').textContent=number(rows.length)+' 語を64語ずつ、'+Math.ceil(rows.length/64)+' ブロックで評価'
  }
  sources.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  const examples=index?dictionaryPresets:presets
  input.placeholder='例　'+examples[0][1]
  input.value=drafts[index]
  buttons=examples.map(([name,expr])=>{
   const b=element('button','',name)
   b.title=expr
   b.onclick=()=>set(expr)
   return b
  })
  const clear=element('button','clearFormula','検索語から選ぶ')
  clear.onclick=()=>set('')
  samples.replaceChildren(...buttons,clear)
  choices=null
  update()
 }
 sources[0].onclick=()=>{waiting?.abort();waiting=null;loading.replaceChildren();if(mode)activate(0)}
 sources[1].onclick=async()=>{
  if(mode||waiting)return
  if(dict)return activate(1)
  const request=waiting=new AbortController()
  loading.textContent='Dictionary を読み込んでいます…'
  try{
   const res=await fetch('/vocabulary.json',{signal:AbortSignal.any([signal,request.signal])})
   if(!res.ok)throw Error('HTTP '+res.status)
   const groups=await res.json()
   if(waiting!==request||signal.aborted)return
   if(groups.length!==fields.length||groups.some((g,i)=>g.length!==fields[i][1]))throw Error('Vocabulary mismatch')
   dict=groups.flatMap((group,i)=>group.map(([reading,title,kind])=>({
    reading,title,kind,g:i,field:fields[i][0],読み:normalize(reading),表記:normalize(title),品詞:normalize(kind),
    query:normalize([reading,title,kind].join(' '))
   })))
   loading.textContent=''
   activate(1)
  }catch(e){
   if(waiting===request&&!signal.aborted)loading.textContent='辞書を読み込めません。Dictionary を押すと再試行します。'
  }finally{if(waiting===request)waiting=null}
 }
 function chart(hits,title){
  if(!mode)return
  composer.close()
  const cost=paint(hits,title)
  paintTime.textContent=cost==null?'星図を表示できません':'星図 '+duration(cost)
 }
 function results(hits,title){
  chart(hits,title)
  status.textContent=title+'　'+number(hits.length)+(hits===rows?'':' / '+number(rows.length))+(mode?' 語':' 件')
  const limit=mode?6:rows.length
  let page=0
  function display(){
   list.replaceChildren()
   for(const item of hits.slice(page,page+limit)){
    if(mode){
     const line=element('button','dictMatch')
     line.onclick=()=>composer.pick({near:[item],trigger:line})
     line.append(element('b','',item.title),element('span','',item.reading),element('small','',item.field+' · '+item.kind))
     list.append(line)
    }else{
     const a=element('a','')
     a.href='/software/#'+item.key
     a.append(element('small','',item.no),element('span','',item.title),element('span','','→'))
     list.append(a)
    }
   }
   if(!hits.length)list.append(element('p','','該当なし。条件を減らすか、別の枝を試してみてください。'))
   pages.hidden=hits.length<=limit
   prev.disabled=page===0
   next.disabled=page+limit>=hits.length
   pages.querySelector('span').textContent=hits.length?number(page+1)+' – '+number(Math.min(page+limit,hits.length)):''
  }
  prev.onclick=()=>{page=Math.max(0,page-limit);display()}
  next.onclick=()=>{page+=limit;display()}
  display()
 }
 const suggestions=one('#logicHelp')
 function suggest(target,base){
  choices??=options[mode].map(([title,terms])=>[title,terms.map(term=>run(term,rows).root)])
  const selected=base&&new Set(base.hits)
  const limit=base?4:Infinity
  let total=0
  for(const [title,terms] of choices){
   const group=element('span','termGroup')
   for(const term of terms){
    if(total>=limit)break
    const count=base?term.hits.filter(x=>selected.has(x)).length:term.hits.length
    if(!count||base&&count===base.hits.length)continue
    const name=base?term.label:term.label.replace(/^分野:/,'')
    const b=element('button','termChoice')
    b.title=term.label
    b.append(document.createTextNode(name+' '),element('small','',number(count)))
    b.onclick=()=>set(base?input.value.trim()+' AND '+term.label:term.label)
    group.append(b)
    total++
   }
   if(group.childElementCount){
    if(!base)target.append(element('b','',title))
    target.append(group)
   }
  }
  if(base&&total)target.prepend('AND で絞り込む')
 }
 measure.onclick=()=>{
  const text=input.value,samples=[]
  measure.disabled=true
  median.textContent='計測中…'
  function sample(){
   if(signal.aborted||!host.getClientRects().length||input.value!==text){
    measure.disabled=false;median.textContent='';return
   }
   const start=performance.now()
   run(text,rows)
   samples.push(performance.now()-start)
   if(samples.length<21){frame=requestAnimationFrame(sample);return}
   samples.sort((a,b)=>a-b)
   median.textContent='検索の中央値 '+duration(samples[10])
   measure.disabled=false
  }
  frame=requestAnimationFrame(sample)
 }
 signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true})
 function update(){
  cancelAnimationFrame(frame)
  median.textContent=''
  measure.hidden=measure.disabled=true
  editor.hidden=true
  editor.replaceChildren()
  const history=histories[mode]
  if(history.at(-1)?.after!==input.value)history.length=0
  lastEdit.hidden=history.at(-1)?.from!=='tree'
  lastEdit.querySelector('span').textContent=input.value||'全件表示'
  if(mode)composer.reset()
  const text=drafts[mode]=input.value
  const examples=mode?dictionaryPresets:presets
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(text===examples[i][1])))
  suggestions.hidden=false
  suggestions.replaceChildren()
  timing.textContent=''
  input.setAttribute('aria-invalid','false')
  tree.setAttribute('aria-label',text.trim()?'論理木':'検索語の候補')
  back.hidden=true
  if(!text.trim()){
   const menu=element('div','termMenu')
   suggest(menu)
   tree.replaceChildren(menu)
   suggestions.textContent='数字は一致する件数です。最初の検索語を選んでください。'
   results(rows,mode?'全分野':'全展示')
   return
  }
  const start=performance.now()
  const {root,error}=run(text,rows)
  const ms=performance.now()-start
  if(!root){
   chart(null,'')
   input.setAttribute('aria-invalid','true')
   tree.replaceChildren(element('p','prompt',error))
   status.textContent='入力エラー　'+error
   list.replaceChildren()
   pages.hidden=true
   return
  }
  measure.hidden=measure.disabled=false
  timing.textContent='検索 '+duration(ms)
  if(!root.children.length&&root.hits.length>1&&text.length<64)suggest(suggestions,root)
  if(!suggestions.childNodes.length)suggestions.textContent='節点を選ぶと、その条件の結果を見ながら式を編集できます。'
  function select(node,editing=false){
   if(mode)composer.scope(root,node)
   editor.hidden=!editing
   lastEdit.hidden=editing||history.at(-1)?.from!=='tree'
   suggestions.hidden=editing
   function highlight(item,inside){
    item.button.setAttribute('aria-pressed',String(item===node))
    item.button.setAttribute('aria-expanded',String(editing&&item===node))
    item.button.classList.toggle('outside',!inside&&item!==node)
    item.edge?.classList.toggle('outside',!inside)
    for(const child of item.children)highlight(child,inside||item===node)
   }
   highlight(root,false)
   back.hidden=node===root
   results(node.hits,node===root?'式全体':node.expression)
  }
  function edit(node,keyboard){
   select(node,true)
   editBranch(editor,root,node,rows,mode?'語':'件',run,expr=>{
    commit(expr,'tree')
    undoTree.focus({preventScroll:true})
    lastEdit.scrollIntoView({block:'nearest'})
   },()=>{
    select(root)
    node.button.focus({preventScroll:true})
   },input.maxLength)
   if(keyboard)editor.querySelector('.branchActions button:enabled')?.focus({preventScroll:true})
  }
  draw(tree,root,edit,mode?'語':'件')
  back.onclick=()=>{select(root);root.button.focus()}
  select(root)
 }
 input.oninput=e=>{if(!e.isComposing)update()}
 input.oncompositionend=update
 activate(0)
 host.closest('.plate').classList.add('labReady')
}
