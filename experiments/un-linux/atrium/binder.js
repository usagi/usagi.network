// Text only, one-way. The terminal cannot name a library path or approve a book.
;(()=>{
 const desk=$('#bindDesk'),title=$('#boundTitle'),preview=$('#bindPreview')
 const accept=$('#acceptBind'),back=$('#declineBind'),result=$('#bindResult')
 let body='',pending=false,id='',submitted=''
 function discard(){
  if(!pending)desk.close()
 }
 back.onclick=discard
 desk.oncancel=e=>{if(pending)e.preventDefault()}
 desk.onclose=()=>{preview.textContent=title.value=body=submitted=id=''}
 window.offerManuscript=payload=>{
  if(!$('#consoleRoom').open||desk.open||pending)return
  result.textContent=title.value=preview.textContent=body=submitted=id=''
  accept.disabled=true
  try{
   if(!payload||payload.length>349528)throw Error()
   const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0))
   const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes).replace(/\r\n?/g,'\n')
   if(bytes.length>262144||/[\x00-\x08\x0b-\x1f\x7f-\x9f]/.test(text))throw Error()
   const heading=text.match(/^# ([^\n]+)(?:\n|$)/)
   body=heading?text.slice(heading[0].length):text
   if(!body.trim())throw Error()
   title.value=(heading?.[1]||body.trim().split('\n')[0].replace(/^## /,'')).trim().slice(0,64)
   preview.textContent=body
   preview.scrollTop=0
   $('#bindInfo').textContent=Array.from(body).length.toLocaleString('ja-JP')+' 字　·　このブラウザーの「私の本」に一冊ずつ保存します。原稿を直しても製本した本は変わりません。'
   accept.disabled=false
  }catch{
   $('#bindInfo').textContent='本文のある UTF-8 テキストを指定してください。上限は 256 KiB です。'
  }
  desk.showModal()
  back.focus()
 }
 accept.onclick=async e=>{
  if(!e.isTrusted||pending||!body)return
  const name=title.value.trim()
  if(!name||/[\x00-\x1f\x7f-\x9f]/.test(name)){result.textContent='書名を入力してください。';title.focus();return}
  if(!id||submitted!==name){
   id=String(Date.now())+crypto.randomUUID().replaceAll('-','')
   submitted=name
  }
  const date=new Date(Number(id.slice(0,13))).toLocaleDateString('sv-SE')
  pending=accept.disabled=back.disabled=title.disabled=true
  result.textContent='製本しています…'
  try{
   const path=await leafRequest('BIND',[id,date,name,body.replaceAll('\n','\x1e')].join('\t'))
   if(path!=='/essay/private-'+id+'/')throw Error('書棚を確認できません。')
   loadedPath=''
   desk.close()
   $('#consoleRoom').close()
   turnPage('#/essay/#my-books')
  }catch(e){result.textContent='製本を確認できません。'+e.message}
  finally{pending=accept.disabled=back.disabled=title.disabled=false}
 }
})()

